import {
  CallFrameSnapshot,
  DecisionBranchSnapshot,
  DecoratorChainSnapshot,
  EngineStepYield,
  ExceptionEventSnapshot,
  LoopStateSnapshot,
  ScopeLayerSnapshot,
  TraceStep,
  TraceVariable,
  TracebackFrame,
} from '../types/lab';
import { CompClause, DefParam, ExprNode, parsePython, StmtNode, TargetNode } from './parser';
import { PYTHON_BUILTINS, translatePythonError } from './pythonMeta';
import {
  formatWithSpec,
  MemoryHeap,
  PyBuiltinVal,
  PyClassVal,
  PyComplexVal,
  PyDataFrameVal,
  PyDateTimeVal,
  PyError,
  PyExceptionVal,
  PyFileIOVal,
  PyFunctionVal,
  PyGeneratorVal,
  PyInstanceVal,
  PyModuleVal,
  PyNdArrayVal,
  PyObj,
  PyParamDef,
  PyRangeVal,
  PySeriesVal,
  PyTimeDeltaVal,
  pyBool,
  pyEquals,
  pyHashKey,
  pyRepr,
  pyStr,
  rangeLength,
  rangeToArray,
} from './pyValues';
import {
  applySimulatedBinaryOp,
  callSimulatedMethod,
  createFileIOObject,
  createSimulatedModule,
  getSimulatedAttr,
  getTzOffsetMinutes,
  SimModuleHelpers,
} from './simulatedModules';

const MAX_STEPS = 2500;
const MAX_CALL_DEPTH = 60;

class ControlSignal {
  kind: 'break' | 'continue' | 'return';
  value?: PyObj;
  constructor(kind: 'break' | 'continue' | 'return', value?: PyObj) {
    this.kind = kind;
    this.value = value;
  }
}

interface ActiveFrame {
  frameName: string;
  line: number;
  isModule: boolean;
  env: Map<string, PyObj>;
  enclosingEnvs: Map<string, PyObj>[];
  globalNames: Set<string>;
  nonlocalNames: Set<string>;
  freeVars: string[];
  currentClass?: PyClassVal;
  selfObj?: PyObj;
}

type EvalGen = Generator<EngineStepYield, PyObj, string | undefined>;
type StmtGen = Generator<EngineStepYield, ControlSignal | void, string | undefined>;

function astContainsYield(stmts: StmtNode[]): boolean {
  for (const s of stmts) {
    if (s.kind === 'Yield') return true;
    if (s.kind === 'If') {
      if (s.branches.some((b) => astContainsYield(b.body)) || astContainsYield(s.elseBody)) return true;
    } else if (s.kind === 'While' || s.kind === 'For') {
      if (astContainsYield(s.body) || (s.elseBody && astContainsYield(s.elseBody))) return true;
    } else if (s.kind === 'Try') {
      if (
        astContainsYield(s.body) ||
        s.handlers.some((h) => astContainsYield(h.body)) ||
        (s.elseBody && astContainsYield(s.elseBody)) ||
        astContainsYield(s.finallyBody)
      ) {
        return true;
      }
    } else if (s.kind === 'With' && astContainsYield(s.body)) {
      return true;
    } else if (s.kind === 'Match' && s.cases.some((c) => astContainsYield(c.body))) {
      return true;
    }
  }
  return false;
}

export function* executePythonGenerator(source: string): Generator<EngineStepYield, void, string | undefined> {
  const sourceLines = source.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const heap = new MemoryHeap();
  const globals = new Map<string, PyObj>();
  const steps: TraceStep[] = [];
  let outputSoFar = '';
  let stderrSoFar = '';
  let stepCounter = 0;
  let lastSceneHint: Record<string, unknown> | undefined = undefined;
  let currentLoopState: LoopStateSnapshot | undefined = undefined;
  let pendingExceptionPath: ExceptionEventSnapshot[] = [];
  let pendingDecoratorChain: DecoratorChainSnapshot | undefined = undefined;
  let pendingDecisionTrace: DecisionBranchSnapshot | undefined = undefined;
  let activeRaisedError: PyError | null = null;

  const BUILTIN_EXCEPTION_PARENTS: Record<string, string | null> = {
    BaseException: null,
    Exception: 'BaseException',
    ArithmeticError: 'Exception',
    ZeroDivisionError: 'ArithmeticError',
    LookupError: 'Exception',
    IndexError: 'LookupError',
    KeyError: 'LookupError',
    OSError: 'Exception',
    FileNotFoundError: 'OSError',
    FileExistsError: 'OSError',
    IsADirectoryError: 'OSError',
    PermissionError: 'OSError',
    UnicodeDecodeError: 'ValueError',
    ImportError: 'Exception',
    ModuleNotFoundError: 'ImportError',
    ValueError: 'Exception',
    TypeError: 'Exception',
    NameError: 'Exception',
    AttributeError: 'Exception',
    AssertionError: 'Exception',
    RuntimeError: 'Exception',
    RecursionError: 'RuntimeError',
    StopIteration: 'Exception',
  };
  const builtinExcClasses = new Map<string, PyClassVal>();

  for (const name of PYTHON_BUILTINS) {
    if (!(name in BUILTIN_EXCEPTION_PARENTS)) {
      globals.set(name, heap.makeBuiltin(name));
    }
  }
  for (const [excName, parentName] of Object.entries(BUILTIN_EXCEPTION_PARENTS)) {
    const parentCls = parentName ? builtinExcClasses.get(parentName) : undefined;
    const excCls: PyClassVal = {
      name: excName,
      bases: parentCls ? [parentCls] : [],
      methods: new Map(),
      classAttrs: new Map(),
      nativeConstruct: (args) =>
        heap.makeException(excName, args.map((a) => pyStr(a)).join(', '), excCls),
    };
    builtinExcClasses.set(excName, excCls);
    globals.set(excName, heap.makeClass(excCls));
  }
  globals.set('__name__', heap.makeStr('__main__'));

  function isClassSubclassOf(cls: PyClassVal, targetName: string): boolean {
    if (cls.name === targetName) return true;
    return cls.bases.some((b) => isClassSubclassOf(b, targetName));
  }

  function matchesExceptionHierarchy(raisedType: string, targetType: string, raisedCls?: PyClassVal): boolean {
    if (raisedType === targetType) return true;
    if (raisedCls && isClassSubclassOf(raisedCls, targetType)) return true;
    let cur: string | null | undefined = raisedType;
    while (cur) {
      if (cur === targetType) return true;
      cur = BUILTIN_EXCEPTION_PARENTS[cur];
    }
    return false;
  }

  const moduleFrame: ActiveFrame = {
    frameName: '<module>',
    line: 1,
    isModule: true,
    env: globals,
    enclosingEnvs: [],
    globalNames: new Set(),
    nonlocalNames: new Set(),
    freeVars: [],
  };
  const callFrames: ActiveFrame[] = [moduleFrame];

  function currentFrame(): ActiveFrame {
    return callFrames[callFrames.length - 1] ?? moduleFrame;
  }

  function buildTraceback(deepestLine: number): TracebackFrame[] {
    return callFrames.map((f, idx) => {
      const lineNo = idx === callFrames.length - 1 ? deepestLine : f.line;
      return {
        frameName: f.frameName,
        line: lineNo,
        codeLine: (sourceLines[lineNo - 1] ?? '').trim(),
      };
    });
  }

  function isHiddenInternal(k: string, v: PyObj): boolean {
    if (k === '__name__' && v.type === 'str' && v.val === '__main__') return true;
    if (v.type === 'function' && (v.val as PyBuiltinVal).name === k && (PYTHON_BUILTINS as readonly string[]).includes(k)) {
      return true;
    }
    if (v.type === 'module') return true;
    return false;
  }

  function currentEnvVars(
    env: Map<string, PyObj>,
    prevVars: Map<string, number>,
    deletedNames: string[] = []
  ): { list: TraceVariable[]; changed: string[] } {
    const idToNames = new Map<number, string[]>();
    const entries: Array<[string, PyObj]> = [];
    for (const [k, v] of env.entries()) {
      if (isHiddenInternal(k, v)) continue;
      entries.push([k, v]);
      const arr = idToNames.get(v.id) ?? [];
      arr.push(k);
      idToNames.set(v.id, arr);
    }

    const changed: string[] = [];
    const list: TraceVariable[] = entries.map(([name, obj]) => {
      const prevId = prevVars.get(name);
      const isNew = prevId === undefined;
      const isChanged = isNew || prevId !== obj.id;
      if (isChanged) changed.push(name);
      const peers = (idToNames.get(obj.id) ?? []).filter((n) => n !== name);
      return {
        name,
        objectId: obj.id,
        type: obj.type,
        repr: pyRepr(obj),
        mutable: obj.mutable,
        isNew,
        changed: isChanged,
        aliasedWith: peers,
      };
    });

    for (const d of deletedNames) {
      if (!changed.includes(d)) changed.push(d);
    }

    return { list, changed };
  }

  function snapshotVarIds(env: Map<string, PyObj>): Map<string, number> {
    const map = new Map<string, number>();
    for (const [k, v] of env.entries()) {
      if (v.type === 'function' && (v.val as PyBuiltinVal).name === k && (PYTHON_BUILTINS as readonly string[]).includes(k)) {
        continue;
      }
      map.set(k, v.id);
    }
    return map;
  }

  function buildCallStackSnapshot(line: number): CallFrameSnapshot[] {
    return callFrames.map((f, idx) => {
      const locals: Array<{ name: string; repr: string; type: string }> = [];
      for (const [k, v] of f.env.entries()) {
        if (isHiddenInternal(k, v)) continue;
        locals.push({ name: k, repr: pyRepr(v), type: v.type });
      }
      return {
        id: `frame-${idx}-${f.frameName}`,
        name: f.frameName,
        line: idx === callFrames.length - 1 ? line : f.line,
        isModule: f.isModule,
        locals,
      };
    });
  }

  function buildScopesSnapshot(): ScopeLayerSnapshot[] {
    const f = currentFrame();
    const layers: ScopeLayerSnapshot[] = [];
    if (!f.isModule) {
      const localVars: Array<{ name: string; repr: string; type: string }> = [];
      for (const [k, v] of f.env.entries()) {
        if (!isHiddenInternal(k, v)) localVars.push({ name: k, repr: pyRepr(v), type: v.type });
      }
      layers.push({ kind: 'Local', label: `Local (${f.frameName})`, variables: localVars });

      if (f.enclosingEnvs.length > 0) {
        const encVars: Array<{ name: string; repr: string; type: string }> = [];
        for (const enc of f.enclosingEnvs) {
          for (const [k, v] of enc.entries()) {
            if (!isHiddenInternal(k, v) && k !== '__builtins__' && !encVars.some((x) => x.name === k)) {
              encVars.push({ name: k, repr: pyRepr(v), type: v.type });
            }
          }
        }
        if (encVars.length > 0) {
          layers.push({ kind: 'Enclosing', label: 'Enclosing (closure)', variables: encVars });
        }
      }
    }

    const globalVars: Array<{ name: string; repr: string; type: string }> = [];
    for (const [k, v] of globals.entries()) {
      if (!isHiddenInternal(k, v)) globalVars.push({ name: k, repr: pyRepr(v), type: v.type });
    }
    layers.push({ kind: 'Global', label: 'Global (<module>)', variables: globalVars });
    layers.push({
      kind: 'Built-in',
      label: 'Built-in',
      variables: PYTHON_BUILTINS.slice(0, 8).map((b) => ({ name: b, repr: `<built-in function ${b}>`, type: 'function' })),
    });
    return layers;
  }

  function collectClosureCells(env: Map<string, PyObj>) {
    const cells: Array<{ owner: string; name: string; repr: string; objectId: number }> = [];
    for (const [k, v] of env.entries()) {
      if (v.type === 'function' && 'body' in (v.val as PyFunctionVal)) {
        const fn = v.val as PyFunctionVal;
        if (fn.freeVars && fn.freeVars.length > 0) {
          for (const fv of fn.freeVars) {
            const cellObj = fn.closure.get(fv);
            if (cellObj) {
              cells.push({
                owner: fn.name,
                name: fv,
                repr: pyRepr(cellObj),
                objectId: cellObj.id,
              });
            }
          }
        }
      }
    }
    return cells.length > 0 ? cells : undefined;
  }

  function emitStep(
    line: number,
    env: Map<string, PyObj>,
    prevIds: Map<string, number>,
    narration: string,
    explainMore: string,
    eventKind: TraceStep['eventKind'],
    outputDelta = '',
    stderrDelta = '',
    deletedNames: string[] = []
  ): TraceStep {
    if (stepCounter >= MAX_STEPS) {
      throw new PyError(
        'RuntimeError',
        `Program stopped after ${MAX_STEPS} steps: your loop may never end (paused safely at line ${line}).`,
        line
      );
    }
    const { list, changed } = currentEnvVars(env, prevIds, deletedNames);
    const trace: TraceStep = {
      stepIndex: stepCounter++,
      line,
      codeLine: (sourceLines[line - 1] ?? '').trim(),
      narration,
      explainMore,
      variables: list,
      heap: heap.snapshot(),
      outputSoFar,
      outputDelta,
      stderrDelta: stderrDelta || undefined,
      eventKind,
      changedNames: changed,
      deletedNames: deletedNames.length > 0 ? deletedNames : undefined,
      sceneHint: lastSceneHint,
      callStack: buildCallStackSnapshot(line),
      scopes: buildScopesSnapshot(),
      closureCells: collectClosureCells(env),
      loopState: currentLoopState ? { ...currentLoopState } : undefined,
      exceptionPath: pendingExceptionPath.length > 0 ? [...pendingExceptionPath] : undefined,
      decoratorChain: pendingDecoratorChain ? { ...pendingDecoratorChain } : undefined,
      decisionTrace: pendingDecisionTrace ? { ...pendingDecisionTrace } : undefined,
    };
    lastSceneHint = undefined;
    pendingExceptionPath = [];
    pendingDecoratorChain = undefined;
    pendingDecisionTrace = undefined;
    steps.push(trace);
    return trace;
  }

  function lookupName(name: string, env: Map<string, PyObj>, line: number): PyObj {
    const f = currentFrame();
    if (f.globalNames.has(name)) {
      if (globals.has(name)) return globals.get(name)!;
      throw new PyError('NameError', `name '${name}' is not defined`, line);
    }
    if (f.nonlocalNames.has(name)) {
      for (let i = f.enclosingEnvs.length - 1; i >= 0; i--) {
        if (f.enclosingEnvs[i].has(name)) return f.enclosingEnvs[i].get(name)!;
      }
    }
    if (env.has(name)) return env.get(name)!;
    for (let i = f.enclosingEnvs.length - 1; i >= 0; i--) {
      if (f.enclosingEnvs[i].has(name)) return f.enclosingEnvs[i].get(name)!;
    }
    if (globals.has(name)) return globals.get(name)!;
    throw new PyError('NameError', `name '${name}' is not defined`, line);
  }

  function assignName(name: string, value: PyObj, env: Map<string, PyObj>, line: number) {
    const f = currentFrame();
    if (f.globalNames.has(name)) {
      globals.set(name, value);
      return;
    }
    if (f.nonlocalNames.has(name)) {
      for (let i = f.enclosingEnvs.length - 1; i >= 0; i--) {
        if (f.enclosingEnvs[i].has(name)) {
          f.enclosingEnvs[i].set(name, value);
          return;
        }
      }
      throw new PyError('SyntaxError', `no binding for nonlocal '${name}' found`, line);
    }
    env.set(name, value);
  }

  function toIterable(obj: PyObj, line: number): PyObj[] {
    switch (obj.type) {
      case 'list':
      case 'tuple':
      case 'set':
      case 'frozenset':
        return [...(obj.val as PyObj[])];
      case 'str':
        return Array.from(obj.val as string).map((ch) => heap.makeStr(ch));
      case 'range':
        return rangeToArray(obj.val as PyRangeVal).map((n) => heap.makeInt(n));
      case 'dict': {
        const map = obj.val as Map<string, { key: PyObj; value: PyObj }>;
        return Array.from(map.values()).map((e) => e.key);
      }
      case 'bytes':
      case 'bytearray':
        return Array.from(obj.val as Uint8Array).map((b) => heap.makeInt(b));
      case 'generator': {
        const g = obj.val as PyGeneratorVal;
        const rest = g.items.slice(g.index);
        g.index = g.items.length;
        return rest;
      }
      case 'FileIO': {
        const f = obj.val as PyFileIOVal;
        return f.lines.map((l) => heap.makeStr(l));
      }
      case 'ndarray':
        return (obj.val as PyObj['val'] & { data: number[] }).data.map((n) =>
          Number.isInteger(n) ? heap.makeInt(n) : heap.makeFloat(n)
        );
      case 'Series':
        return (obj.val as PySeriesVal).data.map((v) =>
          typeof v === 'number'
            ? (Number.isInteger(v) ? heap.makeInt(v) : heap.makeFloat(v))
            : typeof v === 'boolean'
            ? heap.makeBool(v)
            : v === null
            ? heap.makeNone()
            : heap.makeStr(String(v))
        );
      default:
        throw new PyError('TypeError', `'${obj.type}' object is not iterable`, line);
    }
  }

  function toNumber(obj: PyObj, line: number): number {
    if (obj.type === 'int' || obj.type === 'float') return Number(obj.val);
    if (obj.type === 'bool') return obj.val ? 1 : 0;
    throw new PyError('TypeError', `expected number, got '${obj.type}'`, line);
  }

  const simHelpers: SimModuleHelpers = {
    toIterable,
    toNumber,
    appendOutput: (txt: string) => {
      outputSoFar += txt;
    },
    setSceneHint: (patch) => {
      lastSceneHint = { ...(lastSceneHint ?? {}), ...patch };
    },
    callCallable: (fnObj, args, kwargs, line) => callCallableSync(fnObj, args, kwargs, line),
  };

  function callCallableSync(
    fnObj: PyObj,
    args: PyObj[],
    kwargs: Record<string, PyObj>,
    line: number
  ): PyObj {
    const gen = callPyObjectGen(fnObj, args, kwargs, line, false);
    let next = gen.next();
    while (!next.done) {
      if (next.value && next.value.kind === 'input') {
        next = gen.next('');
      } else {
        next = gen.next();
      }
    }
    return next.value;
  }

  function computeMro(cls: PyClassVal): PyClassVal[] {
    const merge = (seqs: PyClassVal[][]): PyClassVal[] | null => {
      const result: PyClassVal[] = [];
      const work = seqs.map((s) => [...s]).filter((s) => s.length > 0);
      while (work.length > 0) {
        let candidate: PyClassVal | null = null;
        for (const seq of work) {
          const head = seq[0];
          const inTail = work.some((other) => other.slice(1).some((c) => c.name === head.name));
          if (!inTail) {
            candidate = head;
            break;
          }
        }
        if (!candidate) return null;
        result.push(candidate);
        for (let i = work.length - 1; i >= 0; i--) {
          if (work[i][0].name === candidate.name) work[i].shift();
          if (work[i].length === 0) work.splice(i, 1);
        }
      }
      return result;
    };

    const helper = (node: PyClassVal, seen: Set<string>): PyClassVal[] => {
      if (seen.has(node.name)) return [node];
      seen.add(node.name);
      if (node.bases.length === 0) return [node];
      const parentMros = node.bases.map((b) => helper(b, new Set(seen)));
      const merged = merge([...parentMros, [...node.bases]]);
      if (merged) return [node, ...merged];
      // Fallback BFS if cyclic or inconsistent
      const fallback: PyClassVal[] = [node];
      for (const pm of parentMros) {
        for (const c of pm) {
          if (!fallback.some((x) => x.name === c.name)) fallback.push(c);
        }
      }
      return fallback;
    };
    return helper(cls, new Set());
  }

  function mangleAttr(attrName: string): string {
    if (attrName.startsWith('__') && !attrName.endsWith('__') && attrName.length > 2) {
      const owner = currentFrame().currentClass?.name;
      if (owner) return `_${owner}${attrName}`;
    }
    return attrName;
  }

  function findMethodOnClassChain(cls: PyClassVal, attr: string): PyObj | undefined {
    const mro = computeMro(cls);
    for (const c of mro) {
      if (c.methods.has(attr)) return c.methods.get(attr);
      if (c.classAttrs.has(attr)) return c.classAttrs.get(attr);
    }
    return undefined;
  }

  function findNextMethodAfter(cls: PyClassVal, attr: string, afterCls?: PyClassVal): PyObj | undefined {
    const mro = computeMro(cls);
    let startIdx = 1;
    if (afterCls) {
      const idx = mro.findIndex((c) => c.name === afterCls.name);
      if (idx !== -1) startIdx = idx + 1;
    }
    for (let i = startIdx; i < mro.length; i++) {
      const c = mro[i];
      if (c.methods.has(attr)) return c.methods.get(attr);
      if (c.classAttrs.has(attr)) return c.classAttrs.get(attr);
    }
    return undefined;
  }

  function* bindTarget(target: TargetNode, value: PyObj, env: Map<string, PyObj>): EvalGen {
    if (target.kind === 'NameTarget') {
      assignName(target.name, value, env, target.line);
      return value;
    }
    if (target.kind === 'AttrTarget') {
      const obj = yield* evalExpr(target.object, env);
      const attrName = mangleAttr(target.attr);
      if (obj.type === 'instance') {
        const inst = obj.val as PyInstanceVal;
        const propFn = findMethodOnClassChain(inst.cls, attrName);
        if (propFn?.type === 'function' && 'isProperty' in (propFn.val as PyFunctionVal)) {
          const fval = propFn.val as PyFunctionVal;
          if (fval.isProperty) {
            if (fval.setterFn) {
              yield* callPyObjectGen(fval.setterFn, [obj, value], {}, target.line, true);
              return value;
            }
            throw new PyError('AttributeError', `property '${target.attr}' of '${inst.cls.name}' object has no setter`, target.line);
          }
        }
        inst.attrs.set(attrName, value);
        return value;
      }
      if (obj.type === 'class') {
        (obj.val as PyClassVal).classAttrs.set(target.attr, value);
        return value;
      }
      throw new PyError('AttributeError', `'${obj.type}' object has no attribute '${target.attr}'`, target.line);
    }
    if (target.kind === 'TupleTarget') {
      const items = toIterable(value, target.line);
      const starIdx = target.elements.findIndex((el) => el.kind === 'StarTarget');
      if (starIdx === -1) {
        if (items.length < target.elements.length) {
          throw new PyError('ValueError', `not enough values to unpack (expected ${target.elements.length}, got ${items.length})`, target.line);
        }
        if (items.length > target.elements.length) {
          throw new PyError('ValueError', `too many values to unpack (expected ${target.elements.length}, got ${items.length})`, target.line);
        }
        for (let i = 0; i < target.elements.length; i++) {
          yield* bindTarget(target.elements[i], items[i], env);
        }
      } else {
        const before = starIdx;
        const after = target.elements.length - starIdx - 1;
        if (items.length < before + after) {
          throw new PyError('ValueError', `not enough values to unpack (expected at least ${before + after}, got ${items.length})`, target.line);
        }
        for (let i = 0; i < before; i++) {
          yield* bindTarget(target.elements[i], items[i], env);
        }
        const starSlice = items.slice(before, items.length - after);
        const starTarget = target.elements[starIdx];
        if (starTarget.kind === 'StarTarget') {
          yield* bindTarget(starTarget.target, heap.makeList(starSlice), env);
        }
        for (let i = 0; i < after; i++) {
          yield* bindTarget(target.elements[starIdx + 1 + i], items[items.length - after + i], env);
        }
      }
      return value;
    }
    if (target.kind === 'SubscriptTarget') {
      const container = yield* evalExpr(target.object, env);
      const idxObj = yield* evalExpr(target.index, env);
      if (container.type === 'list') {
        const arr = container.val as PyObj[];
        let idx = Math.trunc(toNumber(idxObj, target.line));
        if (idx < 0) idx += arr.length;
        if (idx < 0 || idx >= arr.length) throw new PyError('IndexError', 'list assignment index out of range', target.line);
        arr[idx] = value;
        return value;
      }
      if (container.type === 'dict') {
        const map = container.val as Map<string, { key: PyObj; value: PyObj }>;
        map.set(pyHashKey(idxObj), { key: idxObj, value });
        return value;
      }
      if (container.type === 'bytearray') {
        const arr = container.val as Uint8Array;
        let idx = Math.trunc(toNumber(idxObj, target.line));
        if (idx < 0) idx += arr.length;
        if (idx < 0 || idx >= arr.length) throw new PyError('IndexError', 'bytearray index out of range', target.line);
        const bv = Math.trunc(toNumber(value, target.line));
        if (bv < 0 || bv > 255) throw new PyError('ValueError', 'byte must be in range(0, 256)', target.line);
        arr[idx] = bv;
        return value;
      }
      if (container.type === 'DataFrame') {
        const df = container.val as PyDataFrameVal;
        const colName = pyStr(idxObj);
        if (!df.columns.includes(colName)) df.columns.push(colName);
        if (value.type === 'Series') {
          const s = value.val as PySeriesVal;
          df.rows.forEach((r, idx) => {
            r[colName] = s.data[idx] ?? null;
          });
        } else if (value.type === 'list') {
          const items = value.val as PyObj[];
          df.rows.forEach((r, idx) => {
            const cell = items[idx];
            r[colName] = cell ? (cell.type === 'int' || cell.type === 'float' || cell.type === 'bool' ? (cell.val as number | boolean) : pyStr(cell)) : null;
          });
        } else {
          const scalar = value.type === 'int' || value.type === 'float' || value.type === 'bool' ? (value.val as number | boolean) : pyStr(value);
          df.rows.forEach((r) => {
            r[colName] = scalar;
          });
        }
        return value;
      }
      throw new PyError('TypeError', `'${container.type}' object does not support item assignment`, target.line);
    }
    if (target.kind === 'SubscriptSliceTarget') {
      const container = yield* evalExpr(target.object, env);
      if (container.type !== 'list') {
        throw new PyError('TypeError', `'${container.type}' object does not support slice assignment`, target.line);
      }
      const arr = container.val as PyObj[];
      const step = target.step ? Math.trunc(toNumber(yield* evalExpr(target.step, env), target.line)) : 1;
      if (step === 0) throw new PyError('ValueError', 'slice step cannot be zero', target.line);
      const len = arr.length;
      let start = target.lower ? Math.trunc(toNumber(yield* evalExpr(target.lower, env), target.line)) : step > 0 ? 0 : len - 1;
      let stop = target.upper ? Math.trunc(toNumber(yield* evalExpr(target.upper, env), target.line)) : step > 0 ? len : -len - 1;
      if (start < 0) start += len;
      if (stop < 0 && !(target.upper === null && step < 0)) stop += len;
      start = Math.max(0, Math.min(start, len));
      stop = Math.max(start, Math.min(stop, len));
      const rep = toIterable(value, target.line);
      if (step === 1) {
        arr.splice(start, stop - start, ...rep);
      } else {
        const indices: number[] = [];
        for (let i = start; step > 0 ? i < stop : i > stop; i += step) indices.push(i);
        if (rep.length !== indices.length) {
          throw new PyError('ValueError', `attempt to assign sequence of size ${rep.length} to extended slice of size ${indices.length}`, target.line);
        }
        indices.forEach((idx, k) => {
          arr[idx] = rep[k];
        });
      }
      return value;
    }
    throw new PyError('SyntaxError', 'unsupported assignment target', target.line);
  }

  function applyBinary(op: string, left: PyObj, right: PyObj, line: number): PyObj {
    const simResult = applySimulatedBinaryOp(op, left, right, heap, line, simHelpers);
    if (simResult) return simResult;

    // Dunder __add__ / __sub__ / __mul__ on class instances
    if (left.type === 'instance') {
      const dunderMap: Record<string, string> = { '+': '__add__', '-': '__sub__', '*': '__mul__' };
      const dName = dunderMap[op];
      if (dName) {
        const inst = left.val as PyInstanceVal;
        const mFn = findMethodOnClassChain(inst.cls, dName);
        if (mFn) return callCallableSync(mFn, [left, right], {}, line);
      }
    }

    // Series arithmetic
    if (left.type === 'Series') {
      const s = left.val as PySeriesVal;
      const rNums = right.type === 'Series' ? (right.val as PySeriesVal).data.map(Number) : null;
      const scalar = right.type === 'int' || right.type === 'float' ? Number(right.val) : null;
      if (rNums || scalar !== null) {
        const nextData = s.data.map((v, idx) => {
          const a = Number(v);
          const b = rNums ? rNums[idx] : scalar!;
          if (op === '+') return a + b;
          if (op === '-') return a - b;
          if (op === '*') return a * b;
          if (op === '/') return b !== 0 ? a / b : NaN;
          return a;
        });
        return heap.makeSeries({ ...s, data: nextData });
      }
    }

    if (op === '+') {
      if (left.type === 'str' && right.type === 'str') {
        return heap.makeStr(String(left.val) + String(right.val));
      }
      if (left.type === 'list' && right.type === 'list') {
        return heap.makeList([...(left.val as PyObj[]), ...(right.val as PyObj[])]);
      }
      if (left.type === 'tuple' && right.type === 'tuple') {
        return heap.makeTuple([...(left.val as PyObj[]), ...(right.val as PyObj[])]);
      }
      if ((left.type === 'bytes' || left.type === 'bytearray') && (right.type === 'bytes' || right.type === 'bytearray')) {
        const ba = left.val as Uint8Array;
        const bb = right.val as Uint8Array;
        const out = new Uint8Array(ba.length + bb.length);
        out.set(ba, 0);
        out.set(bb, ba.length);
        return heap.makeBytes(out, left.type === 'bytearray');
      }
      if (left.type === 'complex' || right.type === 'complex') {
        const lc = left.type === 'complex' ? (left.val as PyComplexVal) : { real: toNumber(left, line), imag: 0 };
        const rc = right.type === 'complex' ? (right.val as PyComplexVal) : { real: toNumber(right, line), imag: 0 };
        return heap.makeComplex(lc.real + rc.real, lc.imag + rc.imag);
      }
      if ((left.type === 'int' || left.type === 'float' || left.type === 'bool') &&
          (right.type === 'int' || right.type === 'float' || right.type === 'bool')) {
        const sum = toNumber(left, line) + toNumber(right, line);
        return left.type === 'float' || right.type === 'float' ? heap.makeFloat(sum) : heap.makeInt(sum);
      }
      throw new PyError('TypeError', `unsupported operand type(s) for +: '${left.type}' and '${right.type}'`, line);
    }

    if (op === '*') {
      if (left.type === 'str' && (right.type === 'int' || right.type === 'bool')) {
        return heap.makeStr(String(left.val).repeat(Math.max(0, toNumber(right, line))));
      }
      if (right.type === 'str' && (left.type === 'int' || left.type === 'bool')) {
        return heap.makeStr(String(right.val).repeat(Math.max(0, toNumber(left, line))));
      }
      if ((left.type === 'bytes' || left.type === 'bytearray') && (right.type === 'int' || right.type === 'bool')) {
        const count = Math.max(0, Math.trunc(toNumber(right, line)));
        const src = left.val as Uint8Array;
        const out = new Uint8Array(src.length * count);
        for (let i = 0; i < count; i++) out.set(src, i * src.length);
        return heap.makeBytes(out, left.type === 'bytearray');
      }
      if (left.type === 'list' && (right.type === 'int' || right.type === 'bool')) {
        const count = Math.max(0, toNumber(right, line));
        const res: PyObj[] = [];
        for (let i = 0; i < count; i++) res.push(...(left.val as PyObj[]));
        return heap.makeList(res);
      }
      if (left.type === 'tuple' && (right.type === 'int' || right.type === 'bool')) {
        const count = Math.max(0, toNumber(right, line));
        const res: PyObj[] = [];
        for (let i = 0; i < count; i++) res.push(...(left.val as PyObj[]));
        return heap.makeTuple(res);
      }
      if (left.type === 'complex' || right.type === 'complex') {
        const lc = left.type === 'complex' ? (left.val as PyComplexVal) : { real: toNumber(left, line), imag: 0 };
        const rc = right.type === 'complex' ? (right.val as PyComplexVal) : { real: toNumber(right, line), imag: 0 };
        return heap.makeComplex(lc.real * rc.real - lc.imag * rc.imag, lc.real * rc.imag + lc.imag * rc.real);
      }
      if ((left.type === 'int' || left.type === 'float' || left.type === 'bool') &&
          (right.type === 'int' || right.type === 'float' || right.type === 'bool')) {
        const prod = toNumber(left, line) * toNumber(right, line);
        return left.type === 'float' || right.type === 'float' ? heap.makeFloat(prod) : heap.makeInt(prod);
      }
      throw new PyError('TypeError', `can't multiply sequence by non-int of type '${right.type}'`, line);
    }

    if (left.type === 'dict' && right.type === 'dict' && op === '|') {
      const ma = left.val as Map<string, { key: PyObj; value: PyObj }>;
      const mb = right.val as Map<string, { key: PyObj; value: PyObj }>;
      return heap.makeDict([
        ...Array.from(ma.values()).map((e): [PyObj, PyObj] => [e.key, e.value]),
        ...Array.from(mb.values()).map((e): [PyObj, PyObj] => [e.key, e.value]),
      ]);
    }

    if ((left.type === 'set' || left.type === 'frozenset') && (right.type === 'set' || right.type === 'frozenset')) {
      const a = left.val as PyObj[];
      const b = right.val as PyObj[];
      const frozen = left.type === 'frozenset';
      if (op === '|') return heap.makeSet([...a, ...b], frozen);
      if (op === '&') {
        const bKeys = new Set(b.map(pyHashKey));
        return heap.makeSet(a.filter((x) => bKeys.has(pyHashKey(x))), frozen);
      }
      if (op === '-') {
        const bKeys = new Set(b.map(pyHashKey));
        return heap.makeSet(a.filter((x) => !bKeys.has(pyHashKey(x))), frozen);
      }
      if (op === '^') {
        const aKeys = new Set(a.map(pyHashKey));
        const bKeys = new Set(b.map(pyHashKey));
        return heap.makeSet([...a.filter((x) => !bKeys.has(pyHashKey(x))), ...b.filter((x) => !aKeys.has(pyHashKey(x)))], frozen);
      }
    }

    if (left.type === 'str' && op === '%') {
      const template = String(left.val);
      const argsList = right.type === 'tuple' ? (right.val as PyObj[]) : [right];
      let argIdx = 0;
      const formatted = template.replace(/%(%|0?\d*(?:\.\d+)?[sdf])/g, (full, spec: string) => {
        if (spec === '%') return '%';
        if (argIdx >= argsList.length) throw new PyError('TypeError', 'not enough arguments for format string', line);
        const val = argsList[argIdx++];
        const code = spec[spec.length - 1];
        if (code === 's') return pyStr(val);
        if (code === 'd') {
          const n = Math.trunc(toNumber(val, line));
          const widthMatch = spec.match(/^(0)?(\d+)/);
          if (widthMatch) {
            const pad = widthMatch[1] === '0' ? '0' : ' ';
            return String(n).padStart(parseInt(widthMatch[2], 10), pad);
          }
          return String(n);
        }
        if (code === 'f') {
          const n = toNumber(val, line);
          const precMatch = spec.match(/\.(\d+)/);
          return n.toFixed(precMatch ? parseInt(precMatch[1], 10) : 6);
        }
        return full;
      });
      return heap.makeStr(formatted);
    }

    if (left.type === 'complex' || right.type === 'complex') {
      const lc = left.type === 'complex' ? (left.val as PyComplexVal) : { real: toNumber(left, line), imag: 0 };
      const rc = right.type === 'complex' ? (right.val as PyComplexVal) : { real: toNumber(right, line), imag: 0 };
      if (op === '-') return heap.makeComplex(lc.real - rc.real, lc.imag - rc.imag);
      if (op === '/') {
        const denom = rc.real * rc.real + rc.imag * rc.imag;
        if (denom === 0) throw new PyError('ZeroDivisionError', 'complex division by zero', line);
        return heap.makeComplex(
          (lc.real * rc.real + lc.imag * rc.imag) / denom,
          (lc.imag * rc.real - lc.real * rc.imag) / denom
        );
      }
      if (op === '**' && right.type === 'int' && Number(right.val) >= 0) {
        let resR = 1;
        let resI = 0;
        const exp = Math.trunc(Number(right.val));
        for (let k = 0; k < exp; k++) {
          const nr = resR * lc.real - resI * lc.imag;
          const ni = resR * lc.imag + resI * lc.real;
          resR = nr;
          resI = ni;
        }
        return heap.makeComplex(resR, resI);
      }
      throw new PyError('TypeError', `unsupported operand type(s) for ${op}: '${left.type}' and '${right.type}'`, line);
    }

    if (['&', '|', '^', '<<', '>>'].includes(op)) {
      if ((left.type === 'int' || left.type === 'bool') && (right.type === 'int' || right.type === 'bool')) {
        const ia = Math.trunc(toNumber(left, line));
        const ib = Math.trunc(toNumber(right, line));
        let res = 0;
        if (op === '&') res = ia & ib;
        else if (op === '|') res = ia | ib;
        else if (op === '^') res = ia ^ ib;
        else if (op === '<<') {
          if (ib < 0) throw new PyError('ValueError', 'negative shift count', line);
          res = ia << ib;
        } else {
          if (ib < 0) throw new PyError('ValueError', 'negative shift count', line);
          res = ia >> ib;
        }
        if (left.type === 'bool' && right.type === 'bool' && (op === '&' || op === '|' || op === '^')) {
          return heap.makeBool(Boolean(res));
        }
        return heap.makeInt(res);
      }
      throw new PyError('TypeError', `unsupported operand type(s) for ${op}: '${left.type}' and '${right.type}'`, line);
    }

    const a = toNumber(left, line);
    const b = toNumber(right, line);
    const isFloat = left.type === 'float' || right.type === 'float';

    switch (op) {
      case '-': {
        const res = a - b;
        return isFloat ? heap.makeFloat(res) : heap.makeInt(res);
      }
      case '/': {
        if (b === 0) throw new PyError('ZeroDivisionError', 'division by zero', line);
        return heap.makeFloat(a / b);
      }
      case '//': {
        if (b === 0) throw new PyError('ZeroDivisionError', 'integer division or modulo by zero', line);
        const res = Math.floor(a / b);
        return isFloat ? heap.makeFloat(res) : heap.makeInt(res);
      }
      case '%': {
        if (b === 0) throw new PyError('ZeroDivisionError', 'integer division or modulo by zero', line);
        const res = ((a % b) + b) % b;
        return isFloat ? heap.makeFloat(res) : heap.makeInt(res);
      }
      case '**': {
        const res = Math.pow(a, b);
        return isFloat || b < 0 ? heap.makeFloat(res) : heap.makeInt(res);
      }
      default:
        throw new PyError('TypeError', `unsupported operand type(s) for ${op}: '${left.type}' and '${right.type}'`, line);
    }
  }

  function* evalCompClauses(
    clauses: CompClause[],
    clauseIdx: number,
    localEnv: Map<string, PyObj>,
    onLeaf: (leafEnv: Map<string, PyObj>) => Generator<EngineStepYield, void, string | undefined>,
    line: number
  ): Generator<EngineStepYield, void, string | undefined> {
    if (clauseIdx >= clauses.length) {
      yield* onLeaf(localEnv);
      return;
    }
    const cl = clauses[clauseIdx];
    const iterVal = yield* evalExpr(cl.iter, localEnv);
    const items = toIterable(iterVal, line);
    for (const item of items) {
      yield* bindTarget(cl.target, item, localEnv);
      let pass = true;
      for (const condExpr of cl.conds) {
        const c = yield* evalExpr(condExpr, localEnv);
        if (!pyBool(c)) {
          pass = false;
          break;
        }
      }
      if (!pass) continue;
      yield* evalCompClauses(clauses, clauseIdx + 1, localEnv, onLeaf, line);
    }
  }

  function* callPyObjectGen(
    fnObj: PyObj,
    evalArgs: PyObj[],
    kwargs: Record<string, PyObj>,
    line: number,
    emitSteps: boolean
  ): EvalGen {
    // 1. Class instantiation
    if (fnObj.type === 'class') {
      const cls = fnObj.val as PyClassVal;
      if (cls.nativeConstruct) {
        return cls.nativeConstruct(evalArgs, kwargs, line);
      }
      const instAttrs = new Map<string, PyObj>();
      if (cls.isDataclass && cls.fields) {
        cls.fields.forEach((fName, idx) => {
          const defVal = cls.classAttrs.get(fName) ?? heap.makeNone();
          instAttrs.set(fName, kwargs[fName] ?? evalArgs[idx] ?? defVal);
        });
      }
      const instObj = heap.makeInstance({ cls, attrs: instAttrs });
      const initFn = findMethodOnClassChain(cls, '__init__');
      if (initFn) {
        yield* callPyObjectGen(initFn, [instObj, ...evalArgs], kwargs, line, emitSteps);
      } else if (isClassSubclassOf(cls, 'BaseException')) {
        instAttrs.set('args', heap.makeTuple(evalArgs));
        instAttrs.set('message', heap.makeStr(evalArgs[0] ? pyStr(evalArgs[0]) : ''));
      }
      return instObj;
    }

    if (fnObj.type !== 'function') {
      throw new PyError('TypeError', `'${fnObj.type}' object is not callable`, line);
    }

    const fnVal = fnObj.val as PyFunctionVal | PyBuiltinVal;

    // 2. Native JS helper function attached to simulated modules
    if ('nativeCall' in fnVal && fnVal.nativeCall) {
      return fnVal.nativeCall(evalArgs, kwargs, line);
    }

    // 3. User-defined Python function / lambda / generator
    if ('body' in fnVal) {
      if (callFrames.length >= MAX_CALL_DEPTH) {
        throw new PyError('RecursionError', 'maximum recursion depth exceeded', line);
      }
      const callEnv = new Map<string, PyObj>();
      const paramDefs = fnVal.paramDefs ?? fnVal.params.map((name): PyParamDef => ({ name }));

      // Bind parameters cleanly (positional, defaults, *args, **kwargs)
      let posIdx = 0;
      const usedKw = new Set<string>();
      const extraKw = new Map<string, { key: PyObj; value: PyObj }>();

      for (const p of paramDefs) {
        if (p.isStarArgs) {
          const rest = evalArgs.slice(posIdx);
          posIdx = evalArgs.length;
          callEnv.set(p.name, heap.makeTuple(rest));
        } else if (p.isKwArgs) {
          // populated after loop
        } else if (!p.kwOnly && posIdx < evalArgs.length) {
          callEnv.set(p.name, evalArgs[posIdx++]);
        } else if (p.name in kwargs) {
          callEnv.set(p.name, kwargs[p.name]);
          usedKw.add(p.name);
        } else if (p.defaultObj) {
          callEnv.set(p.name, p.defaultObj);
        } else {
          throw new PyError('TypeError', `${fnVal.name}() missing 1 required positional argument: '${p.name}'`, line);
        }
      }

      const kwParam = paramDefs.find((p) => p.isKwArgs);
      for (const [k, v] of Object.entries(kwargs)) {
        if (!usedKw.has(k)) {
          if (kwParam) {
            const kObj = heap.makeStr(k);
            extraKw.set(pyHashKey(kObj), { key: kObj, value: v });
          } else {
            throw new PyError('TypeError', `${fnVal.name}() got an unexpected keyword argument '${k}'`, line);
          }
        }
      }
      if (kwParam) {
        callEnv.set(kwParam.name, heap.makeDict(Array.from(extraKw.values()).map((e) => [e.key, e.value])));
      }

      const caller = currentFrame();
      caller.line = line;
      const frame: ActiveFrame = {
        frameName: fnVal.name,
        line,
        isModule: false,
        env: callEnv,
        enclosingEnvs: fnVal.enclosingEnvs ?? (fnVal.closure.size > 0 ? [fnVal.closure] : []),
        globalNames: new Set(),
        nonlocalNames: new Set(),
        freeVars: fnVal.freeVars ?? [],
        currentClass: fnVal.ownerClass,
      };
      callFrames.push(frame);

      try {
        if (fnVal.isLambda) {
          return yield* evalExpr(fnVal.body as unknown as ExprNode, callEnv);
        }

        if (fnVal.isGenerator) {
          const yieldedItems: PyObj[] = [];
          const runGenStmt = function* (stmts: StmtNode[]): Generator<EngineStepYield, void, string | undefined> {
            for (const s of stmts) {
              if (s.kind === 'Yield') {
                yieldedItems.push(s.value ? yield* evalExpr(s.value, callEnv) : heap.makeNone());
              } else if (s.kind === 'For') {
                const itObj = yield* evalExpr(s.iter, callEnv);
                for (const item of toIterable(itObj, s.line)) {
                  yield* bindTarget(s.target, item, callEnv);
                  yield* runGenStmt(s.body);
                }
              } else if (s.kind === 'While') {
                let guard = 0;
                while (pyBool(yield* evalExpr(s.test, callEnv)) && guard++ < 500) {
                  yield* runGenStmt(s.body);
                }
              } else if (s.kind === 'If') {
                for (const br of s.branches) {
                  if (pyBool(yield* evalExpr(br.test, callEnv))) {
                    yield* runGenStmt(br.body);
                    return;
                  }
                }
                yield* runGenStmt(s.elseBody);
              } else {
                const sig = yield* execStmt(s, callEnv, false);
                if (sig?.kind === 'return') return;
              }
            }
          };
          yield* runGenStmt(fnVal.body as StmtNode[]);
          return heap.makeGenerator(yieldedItems, fnVal.name);
        }

        const sig = yield* execBlock(fnVal.body as StmtNode[], callEnv, emitSteps && callFrames.length <= 4);
        if (sig && sig.kind === 'return') return sig.value ?? heap.makeNone();
        return heap.makeNone();
      } catch (err) {
        if (err instanceof PyError && !err.capturedTraceback) {
          err.capturedTraceback = buildTraceback(err.line);
        }
        throw err;
      } finally {
        callFrames.pop();
      }
    }

    // 4. Standard built-in
    const bName = (fnVal as PyBuiltinVal).name;
    if (bName === 'input') {
      const prompt = evalArgs[0] ? pyStr(evalArgs[0]) : '';
      outputSoFar += prompt;
      const userAnswer = yield {
        kind: 'input',
        prompt,
        line,
        partialOutput: outputSoFar,
      };
      const clean = (userAnswer ?? '').replace(/\r?\n$/, '');
      outputSoFar += clean + '\n';
      lastSceneHint = {
        ...(lastSceneHint ?? {}),
        inputEvent: { prompt, typed: clean, returnedType: 'str' },
      };
      return heap.makeStr(clean);
    }

    if (bName === 'print') {
      const sep = kwargs.sep ? pyStr(kwargs.sep) : ' ';
      const end = kwargs.end ? pyStr(kwargs.end) : '\n';
      const flush = kwargs.flush ? pyBool(kwargs.flush) : false;
      const parts = evalArgs.map((o) => {
        if (o.type === 'instance') {
          const strFn = findMethodOnClassChain((o.val as PyInstanceVal).cls, '__str__') ??
            findMethodOnClassChain((o.val as PyInstanceVal).cls, '__repr__');
          if (strFn) return pyStr(callCallableSync(strFn, [o], {}, line));
        }
        return pyStr(o);
      });
      const text = parts.join(sep) + end;
      const fileDesc = kwargs.file ? pyStr(kwargs.file) : 'sys.stdout';
      const isStderr = fileDesc.includes('stderr');
      if (isStderr) stderrSoFar += text;
      else outputSoFar += text;

      lastSceneHint = {
        ...(lastSceneHint ?? {}),
        printEvent: {
          rawArgs: evalArgs.map((o) => ({ repr: pyRepr(o), text: pyStr(o), type: o.type })),
          sep,
          end,
          file: isStderr ? 'sys.stderr' : 'sys.stdout',
          flush,
          finalText: text,
        },
      };
      return heap.makeNone();
    }

    return callBuiltin(bName, evalArgs, kwargs, line);
  }

  function* evalExpr(expr: ExprNode, env: Map<string, PyObj>): EvalGen {
    switch (expr.kind) {
      case 'Literal': {
        switch (expr.pyType) {
          case 'int': return heap.makeInt(Number(expr.value));
          case 'float': return heap.makeFloat(Number(expr.value));
          case 'complex': return heap.makeComplex(0, Number(expr.value));
          case 'str': return heap.makeStr(String(expr.value));
          case 'bool': return heap.makeBool(Boolean(expr.value));
          case 'None': return heap.makeNone();
          case 'bytes': {
            const raw = String(expr.value);
            return heap.makeBytes(Uint8Array.from(Array.from(raw).map((ch) => ch.charCodeAt(0) & 0xff)), false);
          }
        }
      }
      case 'FString': {
        let out = '';
        for (const part of expr.parts) {
          if (part.type === 'text') {
            out += part.value;
          } else {
            const val = yield* evalExpr(part.expr, env);
            out += formatWithSpec(val, part.spec);
          }
        }
        return heap.makeStr(out);
      }
      case 'Name':
        return lookupName(expr.name, env, expr.line);

      case 'Lambda': {
        const paramDefs: PyParamDef[] = [];
        for (const p of expr.params) {
          paramDefs.push({
            name: p.name,
            defaultObj: p.defaultVal ? yield* evalExpr(p.defaultVal, env) : undefined,
            isStarArgs: p.isStarArgs,
            isKwArgs: p.isKwArgs,
            kwOnly: p.kwOnly,
          });
        }
        const parentEnclosing = [...currentFrame().enclosingEnvs];
        if (!parentEnclosing.includes(env)) parentEnclosing.push(env);
        return heap.makeFunction({
          name: '<lambda>',
          params: paramDefs.map((p) => p.name),
          paramDefs,
          body: expr.body as unknown as unknown[],
          isLambda: true,
          closure: env,
          enclosingEnvs: parentEnclosing,
        });
      }

      case 'List': {
        const items: PyObj[] = [];
        for (const el of expr.elements) {
          if (el.kind === 'Starred') {
            const inner = yield* evalExpr(el.value, env);
            items.push(...toIterable(inner, expr.line));
          } else {
            items.push(yield* evalExpr(el, env));
          }
        }
        return heap.makeList(items);
      }

      case 'ListComp': {
        const clauses: CompClause[] = expr.clauses ?? [
          { target: expr.target, iter: expr.iter, conds: expr.cond ? [expr.cond] : [] },
        ];
        const result: PyObj[] = [];
        const localEnv = new Map(env);
        yield* evalCompClauses(
          clauses,
          0,
          localEnv,
          function* (leafEnv) {
            result.push(yield* evalExpr(expr.elt, leafEnv));
          },
          expr.line
        );
        return heap.makeList(result);
      }

      case 'SetComp': {
        const result: PyObj[] = [];
        const localEnv = new Map(env);
        yield* evalCompClauses(
          expr.clauses,
          0,
          localEnv,
          function* (leafEnv) {
            result.push(yield* evalExpr(expr.elt, leafEnv));
          },
          expr.line
        );
        return heap.makeSet(result, false);
      }

      case 'DictComp': {
        const entries: Array<[PyObj, PyObj]> = [];
        const localEnv = new Map(env);
        yield* evalCompClauses(
          expr.clauses,
          0,
          localEnv,
          function* (leafEnv) {
            const k = yield* evalExpr(expr.key, leafEnv);
            const v = yield* evalExpr(expr.value, leafEnv);
            entries.push([k, v]);
          },
          expr.line
        );
        return heap.makeDict(entries);
      }

      case 'GenExpr': {
        const result: PyObj[] = [];
        const localEnv = new Map(env);
        yield* evalCompClauses(
          expr.clauses,
          0,
          localEnv,
          function* (leafEnv) {
            result.push(yield* evalExpr(expr.elt, leafEnv));
          },
          expr.line
        );
        return heap.makeGenerator(result, '<genexpr>');
      }

      case 'Slice': {
        const sObj = expr.lower ? yield* evalExpr(expr.lower, env) : null;
        const eObj = expr.upper ? yield* evalExpr(expr.upper, env) : null;
        const stObj = expr.step ? yield* evalExpr(expr.step, env) : null;
        const start = sObj && sObj.type !== 'NoneType' ? Math.trunc(toNumber(sObj, expr.line)) : null;
        const stop = eObj && eObj.type !== 'NoneType' ? Math.trunc(toNumber(eObj, expr.line)) : null;
        const step = stObj && stObj.type !== 'NoneType' ? Math.trunc(toNumber(stObj, expr.line)) : null;
        const sliceCls: PyClassVal = { name: 'slice', bases: [], methods: new Map(), classAttrs: new Map() };
        return heap.makeInstance({
          cls: sliceCls,
          attrs: new Map(),
          nativeData: { kind: 'slice_obj', start, stop, step },
        });
      }

      case 'Tuple': {
        const items: PyObj[] = [];
        for (const el of expr.elements) {
          if (el.kind === 'Starred') {
            const inner = yield* evalExpr(el.value, env);
            items.push(...toIterable(inner, expr.line));
          } else {
            items.push(yield* evalExpr(el, env));
          }
        }
        return heap.makeTuple(items);
      }

      case 'Dict': {
        const entries: Array<[PyObj, PyObj]> = [];
        for (const e of expr.entries) {
          if (e.isDoubleStar || !e.key) {
            const spread = yield* evalExpr(e.value, env);
            if (spread.type !== 'dict') {
              throw new PyError('TypeError', `'${spread.type}' object is not a mapping`, expr.line);
            }
            const map = spread.val as Map<string, { key: PyObj; value: PyObj }>;
            for (const pair of map.values()) entries.push([pair.key, pair.value]);
          } else {
            const k = yield* evalExpr(e.key, env);
            const v = yield* evalExpr(e.value, env);
            entries.push([k, v]);
          }
        }
        return heap.makeDict(entries);
      }

      case 'Set': {
        const items: PyObj[] = [];
        for (const el of expr.elements) items.push(yield* evalExpr(el, env));
        return heap.makeSet(items, false);
      }

      case 'Unary': {
        const operand = yield* evalExpr(expr.operand, env);
        if (expr.op === 'not') return heap.makeBool(!pyBool(operand));
        if (expr.op === '-') {
          if (operand.type === 'int') return heap.makeInt(-Number(operand.val));
          if (operand.type === 'float') return heap.makeFloat(-Number(operand.val));
          if (operand.type === 'bool') return heap.makeInt(operand.val ? -1 : 0);
          if (operand.type === 'complex') {
            const c = operand.val as PyComplexVal;
            return heap.makeComplex(-c.real, -c.imag);
          }
          throw new PyError('TypeError', `bad operand type for unary -: '${operand.type}'`, expr.line);
        }
        if (expr.op === '+') {
          if (operand.type === 'int' || operand.type === 'float' || operand.type === 'complex') return operand;
          if (operand.type === 'bool') return heap.makeInt(operand.val ? 1 : 0);
        }
        if (expr.op === '~') {
          if (operand.type === 'int' || operand.type === 'bool') {
            return heap.makeInt(~Math.trunc(toNumber(operand, expr.line)));
          }
        }
        throw new PyError('TypeError', `bad operand type for unary ${expr.op}: '${operand.type}'`, expr.line);
      }

      case 'Binary': {
        const left = yield* evalExpr(expr.left, env);
        const right = yield* evalExpr(expr.right, env);
        return applyBinary(expr.op, left, right, expr.line);
      }

      case 'BoolOp': {
        let last = heap.makeNone();
        for (const valNode of expr.values) {
          last = yield* evalExpr(valNode, env);
          const truth = pyBool(last);
          if (expr.op === 'and' && !truth) return last;
          if (expr.op === 'or' && truth) return last;
        }
        return last;
      }

      case 'Compare': {
        let left = yield* evalExpr(expr.left, env);
        // Vectorized comparison on pandas Series (e.g. df["score"] > 70)
        if (left.type === 'Series' && expr.ops.length === 1) {
          const op = expr.ops[0];
          const right = yield* evalExpr(expr.comparators[0], env);
          const s = left.val as PySeriesVal;
          const rNums = right.type === 'Series' ? (right.val as PySeriesVal).data : null;
          const rVal = right.type === 'int' || right.type === 'float' ? Number(right.val) : pyStr(right);
          const mask = s.data.map((cell, idx) => {
            if (cell === null) return false;
            const rhs = rNums ? rNums[idx] : rVal;
            if (rhs === null) return false;
            if (typeof cell === 'number' && typeof rhs === 'number') {
              return op === '==' ? cell === rhs : op === '!=' ? cell !== rhs : op === '>' ? cell > rhs : op === '>=' ? cell >= rhs : op === '<' ? cell < rhs : cell <= rhs;
            }
            const sc = String(cell), sr = String(rhs);
            return op === '==' ? sc === sr : op === '!=' ? sc !== sr : op === '>' ? sc > sr : op === '>=' ? sc >= sr : op === '<' ? sc < sr : sc <= sr;
          });
          return heap.makeSeries({ name: '', index: [...s.index], data: mask, dtype: 'bool' });
        }
        // Vectorized comparison on NumPy ndarray (e.g. scores >= 70)
        if (left.type === 'ndarray' && expr.ops.length === 1) {
          const op = expr.ops[0];
          const right = yield* evalExpr(expr.comparators[0], env);
          const arr = left.val as PyNdArrayVal;
          const rArr = right.type === 'ndarray' ? (right.val as PyNdArrayVal) : null;
          const rScalar = rArr ? 0 : toNumber(right, expr.line);
          const mask = arr.data.map((v, i) => {
            const rv = rArr ? (rArr.data[i % rArr.data.length] ?? 0) : rScalar;
            return (
              op === '==' ? v === rv : op === '!=' ? v !== rv : op === '>' ? v > rv : op === '>=' ? v >= rv : op === '<' ? v < rv : v <= rv
            ) ? 1 : 0;
          });
          return heap.makeNdArray(mask, [...arr.shape], 'bool');
        }

        for (let i = 0; i < expr.ops.length; i++) {
          const op = expr.ops[i];
          const right = yield* evalExpr(expr.comparators[i], env);
          let ok = false;
          if (op === '==' || op === '!=') {
            let eqResult: boolean | null = null;
            if (left.type === 'instance') {
              const lInst = left.val as PyInstanceVal;
              if (op === '!=') {
                const neFn = findMethodOnClassChain(lInst.cls, '__ne__');
                if (neFn) eqResult = pyBool(yield* callPyObjectGen(neFn, [left, right], {}, expr.line, false));
              }
              if (eqResult === null) {
                const eqFn = findMethodOnClassChain(lInst.cls, '__eq__');
                if (eqFn) {
                  const res = pyBool(yield* callPyObjectGen(eqFn, [left, right], {}, expr.line, false));
                  eqResult = op === '==' ? res : !res;
                }
              }
            }
            if (eqResult !== null) {
              ok = eqResult;
            } else {
              ok = op === '==' ? pyEquals(left, right) : !pyEquals(left, right);
            }
          }
          else if (op === 'is') ok = left.id === right.id;
          else if (op === 'is not') ok = left.id !== right.id;
          else if (op === 'in' || op === 'not in') {
            let found = false;
            if (right.type === 'str' && left.type === 'str') {
              found = String(right.val).includes(String(left.val));
            } else if ((right.type === 'bytes' || right.type === 'bytearray') && (left.type === 'bytes' || left.type === 'bytearray')) {
              const hay = Array.from(right.val as Uint8Array).map((b) => String.fromCharCode(b)).join('');
              const needle = Array.from(left.val as Uint8Array).map((b) => String.fromCharCode(b)).join('');
              found = hay.includes(needle);
            } else if (right.type === 'dict') {
              const map = right.val as Map<string, { key: PyObj; value: PyObj }>;
              found = map.has(pyHashKey(left));
            } else {
              const items = toIterable(right, expr.line);
              found = items.some((x) => pyEquals(x, left));
            }
            ok = op === 'in' ? found : !found;
          } else {
            if (left.type === 'instance') {
              const lInst = left.val as PyInstanceVal;
              const dMap: Record<string, string> = { '<': '__lt__', '<=': '__le__', '>': '__gt__', '>=': '__ge__' };
              const dunder = dMap[op];
              const mFn = dunder ? findMethodOnClassChain(lInst.cls, dunder) : undefined;
              if (mFn) {
                ok = pyBool(yield* callPyObjectGen(mFn, [left, right], {}, expr.line, false));
              } else if (op === '>' || op === '>=') {
                const ltFn = findMethodOnClassChain(lInst.cls, op === '>' ? '__lt__' : '__le__');
                if (ltFn && right.type === 'instance') {
                  ok = pyBool(yield* callPyObjectGen(ltFn, [right, left], {}, expr.line, false));
                } else {
                  throw new PyError('TypeError', `'${op}' not supported between instances of '${lInst.cls.name}' and '${right.type}'`, expr.line);
                }
              } else {
                throw new PyError('TypeError', `'${op}' not supported between instances of '${lInst.cls.name}' and '${right.type}'`, expr.line);
              }
            } else if ((left.type === 'set' || left.type === 'frozenset') && (right.type === 'set' || right.type === 'frozenset')) {
              const lk = new Set((left.val as PyObj[]).map(pyHashKey));
              const rk = new Set((right.val as PyObj[]).map(pyHashKey));
              const isSub = Array.from(lk).every((k) => rk.has(k));
              const isSup = Array.from(rk).every((k) => lk.has(k));
              ok = op === '<=' ? isSub : op === '<' ? isSub && lk.size < rk.size : op === '>=' ? isSup : isSup && lk.size > rk.size;
            } else if ((left.type === 'date' || left.type === 'datetime') && (right.type === 'date' || right.type === 'datetime')) {
              if (left.type !== right.type) {
                throw new PyError('TypeError', `'${op}' not supported between instances of 'datetime.${left.type}' and 'datetime.${right.type}'`, expr.line);
              }
              const lv = left.val as PyDateTimeVal;
              const rv = right.val as PyDateTimeVal;
              if (Boolean(lv.tzName) !== Boolean(rv.tzName)) {
                throw new PyError('TypeError', "can't compare offset-naive and offset-aware datetimes", expr.line);
              }
              const lMs = Date.UTC(lv.year, lv.month - 1, lv.day, lv.hour, lv.minute, lv.second) - (lv.tzName ? getTzOffsetMinutes(lv.tzName) * 60000 : 0);
              const rMs = Date.UTC(rv.year, rv.month - 1, rv.day, rv.hour, rv.minute, rv.second) - (rv.tzName ? getTzOffsetMinutes(rv.tzName) * 60000 : 0);
              ok = op === '<' ? lMs < rMs : op === '<=' ? lMs <= rMs : op === '>' ? lMs > rMs : lMs >= rMs;
            } else if (left.type === 'timedelta' && right.type === 'timedelta') {
              const lt = (left.val as PyTimeDeltaVal).totalSeconds;
              const rt = (right.val as PyTimeDeltaVal).totalSeconds;
              ok = op === '<' ? lt < rt : op === '<=' ? lt <= rt : op === '>' ? lt > rt : lt >= rt;
            } else if (left.type === 'str' && right.type === 'str') {
              const ls = String(left.val), rs = String(right.val);
              ok = op === '<' ? ls < rs : op === '<=' ? ls <= rs : op === '>' ? ls > rs : ls >= rs;
            } else if ((left.type === 'tuple' && right.type === 'tuple') || (left.type === 'list' && right.type === 'list')) {
              const d = pyCompare(left, right, expr.line);
              ok = op === '<' ? d < 0 : op === '<=' ? d <= 0 : op === '>' ? d > 0 : d >= 0;
            } else {
              const ln = toNumber(left, expr.line), rn = toNumber(right, expr.line);
              ok = op === '<' ? ln < rn : op === '<=' ? ln <= rn : op === '>' ? ln > rn : ln >= rn;
            }
          }
          if (!ok) return heap.makeBool(false);
          left = right;
        }
        return heap.makeBool(true);
      }

      case 'IfExpr': {
        const cond = yield* evalExpr(expr.test, env);
        return pyBool(cond) ? (yield* evalExpr(expr.body, env)) : (yield* evalExpr(expr.orelse, env));
      }

      case 'Subscript': {
        const obj = yield* evalExpr(expr.object, env);
        if (!expr.slice.isSlice) {
          const idxObj = yield* evalExpr(expr.slice.index, env);
          if (obj.type === 'DataFrame') {
            const df = obj.val as PyDataFrameVal;
            if (idxObj.type === 'Series') {
              const mask = (idxObj.val as PySeriesVal).data;
              return heap.makeDataFrame({
                columns: [...df.columns],
                rows: df.rows.filter((_, idx) => Boolean(mask[idx])),
              });
            }
            if (idxObj.type === 'list') {
              const cols = (idxObj.val as PyObj[]).map(pyStr);
              return heap.makeDataFrame({
                columns: cols,
                rows: df.rows.map((r) => {
                  const row: Record<string, string | number | boolean | null> = {};
                  cols.forEach((c) => { row[c] = r[c] ?? null; });
                  return row;
                }),
              });
            }
            const colName = pyStr(idxObj);
            if (!df.columns.includes(colName)) throw new PyError('KeyError', `'${colName}'`, expr.line);
            return heap.makeSeries({
              name: colName,
              index: df.rows.map((_, i) => i),
              data: df.rows.map((r) => r[colName] ?? null),
              dtype: typeof df.rows[0]?.[colName] === 'number' ? 'float64' : 'object',
            });
          }
          if (obj.type === 'Series') {
            const s = obj.val as PySeriesVal;
            const i = Math.trunc(toNumber(idxObj, expr.line));
            const cell = s.data[i < 0 ? s.data.length + i : i];
            if (cell === undefined) throw new PyError('IndexError', 'Series index out of range', expr.line);
            return typeof cell === 'number' ? (Number.isInteger(cell) ? heap.makeInt(cell) : heap.makeFloat(cell)) : typeof cell === 'boolean' ? heap.makeBool(cell) : cell === null ? heap.makeNone() : heap.makeStr(String(cell));
          }
          if (obj.type === 'ndarray') {
            const nd = obj.val as PyNdArrayVal;
            // Boolean mask indexing: arr[mask]
            if (idxObj.type === 'ndarray') {
              const mask = idxObj.val as PyNdArrayVal;
              const picked = nd.data.filter((_, i) => Boolean(mask.data[i]));
              return heap.makeNdArray(picked, [picked.length], nd.dtype);
            }
            // 2D indexing/slicing: arr[row, col] or arr[:, col]
            if (nd.shape.length === 2 && idxObj.type === 'tuple') {
              const [rows, cols] = nd.shape;
              const [rSpec, cSpec] = idxObj.val as PyObj[];
              const resolveIndices = (spec: PyObj, total: number): number[] | number => {
                const specNd = spec.type === 'instance' ? ((spec.val as PyInstanceVal).nativeData as { kind?: string; start: number | null; stop: number | null; step: number | null } | undefined) : undefined;
                if (specNd?.kind === 'slice_obj') {
                  const s = specNd;
                  const stp = s.step ?? 1;
                  let lo = s.start ?? (stp > 0 ? 0 : total - 1);
                  let hi = s.stop ?? (stp > 0 ? total : -total - 1);
                  if (lo < 0) lo += total;
                  if (hi < 0 && s.stop !== null) hi += total;
                  lo = Math.max(0, Math.min(total, lo));
                  hi = Math.max(0, Math.min(total, hi));
                  const idxs: number[] = [];
                  for (let k = lo; stp > 0 ? k < hi : k > hi; k += stp) idxs.push(k);
                  return idxs;
                }
                let idx = Math.trunc(toNumber(spec, expr.line));
                if (idx < 0) idx += total;
                if (idx < 0 || idx >= total) throw new PyError('IndexError', 'index out of bounds', expr.line);
                return idx;
              };
              const rSel = resolveIndices(rSpec, rows);
              const cSel = resolveIndices(cSpec, cols);
              if (typeof rSel === 'number' && typeof cSel === 'number') {
                const v = nd.data[rSel * cols + cSel];
                return Number.isInteger(v) ? heap.makeInt(v) : heap.makeFloat(v);
              }
              const rArr = typeof rSel === 'number' ? [rSel] : rSel;
              const cArr = typeof cSel === 'number' ? [cSel] : cSel;
              const picked: number[] = [];
              for (const r of rArr) for (const c of cArr) picked.push(nd.data[r * cols + c]);
              if (typeof rSel === 'number' || typeof cSel === 'number') {
                return heap.makeNdArray(picked, [picked.length], nd.dtype);
              }
              return heap.makeNdArray(picked, [rArr.length, cArr.length], nd.dtype);
            }
            if (nd.shape.length === 2) {
              const [rows, cols] = nd.shape;
              let rIdx = Math.trunc(toNumber(idxObj, expr.line));
              if (rIdx < 0) rIdx += rows;
              if (rIdx < 0 || rIdx >= rows) throw new PyError('IndexError', 'row index out of bounds', expr.line);
              return heap.makeNdArray(nd.data.slice(rIdx * cols, (rIdx + 1) * cols), [cols], nd.dtype);
            }
            let idx = Math.trunc(toNumber(idxObj, expr.line));
            if (idx < 0) idx += nd.data.length;
            if (idx < 0 || idx >= nd.data.length) throw new PyError('IndexError', 'index out of bounds', expr.line);
            const v = nd.data[idx];
            return Number.isInteger(v) ? heap.makeInt(v) : heap.makeFloat(v);
          }
          if (obj.type === 'dict') {
            const map = obj.val as Map<string, { key: PyObj; value: PyObj }>;
            const entry = map.get(pyHashKey(idxObj));
            if (!entry) throw new PyError('KeyError', pyRepr(idxObj), expr.line);
            return entry.value;
          }
          if (obj.type === 'str') {
            const s = String(obj.val);
            let idx = Math.trunc(toNumber(idxObj, expr.line));
            if (idx < 0) idx += s.length;
            if (idx < 0 || idx >= s.length) throw new PyError('IndexError', 'string index out of range', expr.line);
            return heap.makeStr(s[idx]);
          }
          if (obj.type === 'bytes' || obj.type === 'bytearray') {
            const arr = obj.val as Uint8Array;
            let idx = Math.trunc(toNumber(idxObj, expr.line));
            if (idx < 0) idx += arr.length;
            if (idx < 0 || idx >= arr.length) throw new PyError('IndexError', 'index out of range', expr.line);
            return heap.makeInt(arr[idx]);
          }
          if (obj.type === 'list' || obj.type === 'tuple') {
            const arr = obj.val as PyObj[];
            let idx = Math.trunc(toNumber(idxObj, expr.line));
            if (idx < 0) idx += arr.length;
            if (idx < 0 || idx >= arr.length) throw new PyError('IndexError', `${obj.type} index out of range`, expr.line);
            return arr[idx];
          }
          if (obj.type === 'range') {
            const r = obj.val as PyRangeVal;
            const len = rangeLength(r);
            let idx = Math.trunc(toNumber(idxObj, expr.line));
            if (idx < 0) idx += len;
            if (idx < 0 || idx >= len) throw new PyError('IndexError', 'range object index out of range', expr.line);
            return heap.makeInt(r.start + idx * r.step);
          }
          if (obj.type === 'instance') {
            const inst = obj.val as PyInstanceVal;
            const nd = inst.nativeData as { kind?: string; df?: PyDataFrameVal; map?: Map<string, { key: PyObj; value: PyObj }>; factory?: PyObj } | undefined;
            if (nd?.kind === 'df_groupby' && nd.df) {
              const gNd = inst.nativeData as { kind: 'df_groupby'; df: PyDataFrameVal; byCol: string };
              const selCols = idxObj.type === 'list' ? (idxObj.val as PyObj[]).map(pyStr) : [pyStr(idxObj)];
              for (const sc of selCols) {
                if (!gNd.df.columns.includes(sc)) {
                  throw new PyError('KeyError', `Column not found: ${sc}`, expr.line);
                }
              }
              return heap.makeInstance({
                cls: inst.cls,
                attrs: new Map(),
                nativeData: {
                  kind: 'df_groupby',
                  df: gNd.df,
                  byCol: gNd.byCol,
                  selectedCol: idxObj.type === 'list' ? undefined : selCols[0],
                  selectedCols: selCols,
                },
              });
            }
            if (nd?.kind === 'bs4_tag') {
              const node = (inst.nativeData as { node: { attrs: Record<string, string> } }).node;
              const attrKey = pyStr(idxObj).toLowerCase();
              if (!(attrKey in node.attrs)) {
                throw new PyError('KeyError', `'${attrKey}'`, expr.line);
              }
              return heap.makeStr(node.attrs[attrKey]);
            }
            if (nd?.kind === 'defaultdict' && nd.map) {
              const hk = pyHashKey(idxObj);
              if (!nd.map.has(hk)) {
                const defVal = nd.factory ? callCallableSync(nd.factory, [], {}, expr.line) : heap.makeNone();
                nd.map.set(hk, { key: idxObj, value: defVal });
              }
              return nd.map.get(hk)!.value;
            }
            if ((nd?.kind === 'df_loc' || nd?.kind === 'df_iloc') && nd.df) {
              const df = nd.df;
              const isIloc = nd.kind === 'df_iloc';
              const [rPart, cPart] = idxObj.type === 'tuple' ? (idxObj.val as PyObj[]) : [idxObj, null];
              const resolveRows = (): number[] | number => {
                if (rPart.type === 'Series') {
                  const mask = (rPart.val as PySeriesVal).data;
                  return df.rows.map((_, i) => i).filter((i) => Boolean(mask[i]));
                }
                const rNd = rPart.type === 'instance' ? ((rPart.val as PyInstanceVal).nativeData as { kind?: string; start: number | null; stop: number | null } | undefined) : undefined;
                if (rNd?.kind === 'slice_obj') {
                  const s = rNd;
                  const lo = Math.max(0, s.start ?? 0);
                  const stopVal = s.stop === null ? df.rows.length : isIloc ? s.stop : s.stop + 1;
                  const hi = Math.min(df.rows.length, stopVal);
                  return Array.from({ length: Math.max(0, hi - lo) }, (_, k) => lo + k);
                }
                let r = Math.trunc(toNumber(rPart, expr.line));
                if (r < 0) r += df.rows.length;
                if (r < 0 || r >= df.rows.length) throw new PyError('IndexError', 'row index out of range', expr.line);
                return r;
              };
              const resolveCols = (): string[] | string => {
                if (!cPart) return [...df.columns];
                if (cPart.type === 'list') {
                  const items = cPart.val as PyObj[];
                  if (isIloc) {
                    return items.map((it) => {
                      if (it.type !== 'int' && it.type !== 'float') {
                        throw new PyError('TypeError', 'iloc requires integer positions, not column names', expr.line);
                      }
                      const ci = Math.trunc(Number(it.val));
                      const col = df.columns[ci < 0 ? df.columns.length + ci : ci];
                      if (!col) throw new PyError('IndexError', 'column index out of range', expr.line);
                      return col;
                    });
                  }
                  return items.map(pyStr);
                }
                const cNd = cPart.type === 'instance' ? ((cPart.val as PyInstanceVal).nativeData as { kind?: string; start: number | null; stop: number | null } | undefined) : undefined;
                if (cNd?.kind === 'slice_obj') {
                  const s = cNd;
                  return df.columns.slice(s.start ?? 0, s.stop ?? df.columns.length);
                }
                if (isIloc) {
                  if (cPart.type !== 'int' && cPart.type !== 'float') {
                    throw new PyError('TypeError', 'Cannot index iloc by non-integer column label (use .loc instead)', expr.line);
                  }
                  const ci = Math.trunc(Number(cPart.val));
                  const col = df.columns[ci < 0 ? df.columns.length + ci : ci];
                  if (!col) throw new PyError('IndexError', 'column index out of range', expr.line);
                  return col;
                }
                const colName = pyStr(cPart);
                if (!df.columns.includes(colName)) throw new PyError('KeyError', `'${colName}'`, expr.line);
                return colName;
              };
              const rSel = resolveRows();
              const cSel = resolveCols();
              if (typeof rSel === 'number' && typeof cSel === 'string') {
                const cell = df.rows[rSel]?.[cSel] ?? null;
                return typeof cell === 'number' ? (Number.isInteger(cell) ? heap.makeInt(cell) : heap.makeFloat(cell)) : typeof cell === 'boolean' ? heap.makeBool(cell) : cell === null ? heap.makeNone() : heap.makeStr(String(cell));
              }
              if (typeof rSel === 'number') {
                const cols = Array.isArray(cSel) ? cSel : [cSel];
                return heap.makeSeries({
                  name: String(rSel),
                  index: cols,
                  data: cols.map((c) => df.rows[rSel]?.[c] ?? null),
                  dtype: 'object',
                });
              }
              const cols = Array.isArray(cSel) ? cSel : [cSel];
              if (!Array.isArray(cSel) && typeof cSel === 'string') {
                return heap.makeSeries({
                  name: cSel,
                  index: rSel,
                  data: rSel.map((r) => df.rows[r]?.[cSel] ?? null),
                  dtype: 'object',
                });
              }
              return heap.makeDataFrame({
                columns: cols,
                rows: rSel.map((r) => {
                  const nr: Record<string, string | number | boolean | null> = {};
                  cols.forEach((c) => { nr[c] = df.rows[r]?.[c] ?? null; });
                  return nr;
                }),
              });
            }
            const getItemFn = findMethodOnClassChain(inst.cls, '__getitem__');
            if (getItemFn) return yield* callPyObjectGen(getItemFn, [obj, idxObj], {}, expr.line, true);
          }
          throw new PyError('TypeError', `'${obj.type}' object is not subscriptable`, expr.line);
        } else {
          const step = expr.slice.step ? Math.trunc(toNumber(yield* evalExpr(expr.slice.step, env), expr.line)) : 1;
          if (step === 0) throw new PyError('ValueError', 'slice step cannot be zero', expr.line);
          if (obj.type === 'instance') {
            const inst = obj.val as PyInstanceVal;
            const nd = inst.nativeData as { kind?: string; df?: PyDataFrameVal } | undefined;
            if ((nd?.kind === 'df_loc' || nd?.kind === 'df_iloc') && nd.df) {
              const df = nd.df;
              const start = expr.slice.lower ? Math.trunc(toNumber(yield* evalExpr(expr.slice.lower, env), expr.line)) : 0;
              const stop = expr.slice.upper ? Math.trunc(toNumber(yield* evalExpr(expr.slice.upper, env), expr.line)) : df.rows.length;
              return heap.makeDataFrame({ columns: [...df.columns], rows: df.rows.slice(start, stop) });
            }
          }
          if (obj.type === 'ndarray') {
            const nd = obj.val as PyNdArrayVal;
            if (nd.shape.length === 2) {
              const [rows, cols] = nd.shape;
              let start = expr.slice.lower ? Math.trunc(toNumber(yield* evalExpr(expr.slice.lower, env), expr.line)) : 0;
              let stop = expr.slice.upper ? Math.trunc(toNumber(yield* evalExpr(expr.slice.upper, env), expr.line)) : rows;
              if (start < 0) start += rows;
              if (stop < 0) stop += rows;
              start = Math.max(0, start);
              stop = Math.min(rows, stop);
              return heap.makeNdArray(nd.data.slice(start * cols, stop * cols), [Math.max(0, stop - start), cols], nd.dtype);
            }
            const len = nd.data.length;
            let start = expr.slice.lower ? Math.trunc(toNumber(yield* evalExpr(expr.slice.lower, env), expr.line)) : 0;
            let stop = expr.slice.upper ? Math.trunc(toNumber(yield* evalExpr(expr.slice.upper, env), expr.line)) : len;
            if (start < 0) start += len;
            if (stop < 0) stop += len;
            const sliced = nd.data.slice(Math.max(0, start), Math.min(len, stop));
            return heap.makeNdArray(sliced, [sliced.length], nd.dtype);
          }
          if (obj.type === 'range') {
            const r = obj.val as PyRangeVal;
            const len = rangeLength(r);
            let start = expr.slice.lower ? Math.trunc(toNumber(yield* evalExpr(expr.slice.lower, env), expr.line)) : step > 0 ? 0 : len - 1;
            let stop = expr.slice.upper ? Math.trunc(toNumber(yield* evalExpr(expr.slice.upper, env), expr.line)) : step > 0 ? len : -len - 1;
            if (start < 0) start += len;
            if (stop < 0 && !(expr.slice.upper === null && step < 0)) stop += len;
            start = Math.max(step > 0 ? 0 : -1, Math.min(start, step > 0 ? len : len - 1));
            stop = Math.max(step > 0 ? 0 : -1, Math.min(stop, step > 0 ? len : len - 1));
            return heap.makeRange(r.start + start * r.step, r.start + stop * r.step, r.step * step);
          }
          if (obj.type === 'bytes' || obj.type === 'bytearray') {
            const arr = obj.val as Uint8Array;
            const len = arr.length;
            let start = expr.slice.lower ? Math.trunc(toNumber(yield* evalExpr(expr.slice.lower, env), expr.line)) : step > 0 ? 0 : len - 1;
            let stop = expr.slice.upper ? Math.trunc(toNumber(yield* evalExpr(expr.slice.upper, env), expr.line)) : step > 0 ? len : -len - 1;
            if (start < 0) start += len;
            if (stop < 0 && !(expr.slice.upper === null && step < 0)) stop += len;
            start = Math.max(step > 0 ? 0 : -1, Math.min(start, step > 0 ? len : len - 1));
            stop = Math.max(step > 0 ? 0 : -1, Math.min(stop, step > 0 ? len : len - 1));
            const out: number[] = [];
            if (step > 0) for (let i = start; i < stop; i += step) out.push(arr[i]);
            else for (let i = start; i > stop; i += step) out.push(arr[i]);
            return heap.makeBytes(new Uint8Array(out), obj.type === 'bytearray');
          }
          if (obj.type !== 'str' && obj.type !== 'list' && obj.type !== 'tuple') {
            throw new PyError('TypeError', `'${obj.type}' object is not subscriptable`, expr.line);
          }
          const arr = obj.type === 'str' ? Array.from(String(obj.val)).map((c) => heap.makeStr(c)) : (obj.val as PyObj[]);
          const len = arr.length;
          let start = expr.slice.lower ? Math.trunc(toNumber(yield* evalExpr(expr.slice.lower, env), expr.line)) : step > 0 ? 0 : len - 1;
          let stop = expr.slice.upper ? Math.trunc(toNumber(yield* evalExpr(expr.slice.upper, env), expr.line)) : step > 0 ? len : -len - 1;
          if (start < 0) start += len;
          if (stop < 0 && !(expr.slice.upper === null && step < 0)) stop += len;
          start = Math.max(step > 0 ? 0 : -1, Math.min(start, step > 0 ? len : len - 1));
          stop = Math.max(step > 0 ? 0 : -1, Math.min(stop, step > 0 ? len : len - 1));
          const sliced: PyObj[] = [];
          if (step > 0) for (let i = start; i < stop; i += step) sliced.push(arr[i]);
          else for (let i = start; i > stop; i += step) sliced.push(arr[i]);
          if (obj.type === 'str') return heap.makeStr(sliced.map((x) => String(x.val)).join(''));
          if (obj.type === 'tuple') return heap.makeTuple(sliced);
          return heap.makeList(sliced);
        }
      }

      case 'Attribute': {
        const obj = yield* evalExpr(expr.object, env);
        if (obj.type === 'function') {
          const fv = obj.val as PyFunctionVal | PyBuiltinVal;
          if (expr.attr === '__name__') return heap.makeStr(('wrappedName' in fv && fv.wrappedName) ? fv.wrappedName : fv.name);
          if (expr.attr === '__doc__') return 'docstring' in fv && fv.docstring ? heap.makeStr(fv.docstring) : heap.makeNone();
          if (expr.attr === 'setter' && 'body' in fv) {
            return heap.makeNativeFn(`${fv.name}_setter`, (setterArgs) => {
              fv.setterFn = setterArgs[0];
              return obj;
            });
          }
        }
        if (obj.type === 'range') {
          const r = obj.val as PyRangeVal;
          if (expr.attr === 'start') return heap.makeInt(r.start);
          if (expr.attr === 'stop') return heap.makeInt(r.stop);
          if (expr.attr === 'step') return heap.makeInt(r.step);
        }
        if (obj.type === 'complex') {
          const c = obj.val as PyComplexVal;
          if (expr.attr === 'real') return heap.makeFloat(c.real);
          if (expr.attr === 'imag') return heap.makeFloat(c.imag);
        }
        if (obj.type === 'int' || obj.type === 'bool') {
          const n = obj.type === 'bool' ? (obj.val ? 1 : 0) : Number(obj.val);
          if (expr.attr === 'real') return heap.makeInt(n);
          if (expr.attr === 'imag') return heap.makeInt(0);
        }
        if (obj.type === 'float') {
          if (expr.attr === 'real') return obj;
          if (expr.attr === 'imag') return heap.makeFloat(0.0);
        }
        if (obj.type === 'module') {
          const mod = obj.val as PyModuleVal;
          if (expr.attr in mod.attrs) return mod.attrs[expr.attr];
          throw new PyError('AttributeError', `module '${mod.name}' has no attribute '${expr.attr}'`, expr.line);
        }
        if (obj.type === 'class') {
          const cls = obj.val as PyClassVal;
          if (expr.attr === '__name__') return heap.makeStr(cls.name);
          if (expr.attr === '__mro__') {
            const objCls = heap.makeClass({ name: 'object', bases: [], methods: new Map(), classAttrs: new Map() });
            return heap.makeTuple([...computeMro(cls).map((c) => heap.makeClass(c)), objCls]);
          }
          const found = findMethodOnClassChain(cls, expr.attr);
          if (found) return found;
          throw new PyError('AttributeError', `type object '${cls.name}' has no attribute '${expr.attr}'`, expr.line);
        }
        if (obj.type === 'instance') {
          const inst = obj.val as PyInstanceVal;
          const attrName = mangleAttr(expr.attr);
          if (inst.attrs.has(attrName)) return inst.attrs.get(attrName)!;
          const member = findMethodOnClassChain(inst.cls, attrName);
          if (member) {
            if (member.type === 'function' && 'isProperty' in (member.val as PyFunctionVal) && (member.val as PyFunctionVal).isProperty) {
              return yield* callPyObjectGen(member, [obj], {}, expr.line, true);
            }
            return member;
          }
          const simAttr = getSimulatedAttr(obj, expr.attr, heap, expr.line);
          if (simAttr) return simAttr;
        }
        if (obj.type === 'exception') {
          const ex = obj.val as PyExceptionVal;
          if (expr.attr === 'args') return heap.makeTuple([heap.makeStr(ex.message)]);
        }
        const simAttr = getSimulatedAttr(obj, expr.attr, heap, expr.line);
        if (simAttr) return simAttr;
        throw new PyError('AttributeError', `'${obj.type === 'instance' ? (obj.val as PyInstanceVal).cls.name : obj.type}' object has no attribute '${expr.attr}'`, expr.line);
      }

      case 'Call': {
        // super().method(...)
        if (
          expr.func.kind === 'Attribute' &&
          expr.func.object.kind === 'Call' &&
          expr.func.object.func.kind === 'Name' &&
          expr.func.object.func.name === 'super'
        ) {
          const f = currentFrame();
          const selfObj = f.env.get('self');
          if (!selfObj || selfObj.type !== 'instance') {
            throw new PyError('RuntimeError', 'super(): no self instance in current method', expr.line);
          }
          const inst = selfObj.val as PyInstanceVal;
          const m = findNextMethodAfter(inst.cls, expr.func.attr, f.currentClass);
          if (!m) {
            throw new PyError('AttributeError', `'super' object has no attribute '${expr.func.attr}'`, expr.line);
          }
          const evalArgs: PyObj[] = [];
          for (const a of expr.args) evalArgs.push(yield* evalExpr(a, env));
          const kwargs: Record<string, PyObj> = {};
          for (const kw of expr.kwargs) kwargs[kw.name] = yield* evalExpr(kw.value, env);
          return yield* callPyObjectGen(m, [selfObj, ...evalArgs], kwargs, expr.line, true);
        }

        // Method call on an object
        if (expr.func.kind === 'Attribute') {
          const targetObj = yield* evalExpr(expr.func.object, env);
          const method = expr.func.attr;
          const evalArgs: PyObj[] = [];
          for (const a of expr.args) {
            if (a.kind === 'Starred') {
              evalArgs.push(...toIterable(yield* evalExpr(a.value, env), expr.line));
            } else {
              evalArgs.push(yield* evalExpr(a, env));
            }
          }
          const kwargs: Record<string, PyObj> = {};
          for (const kw of expr.kwargs) {
            if (kw.isDoubleStar) {
              const d = yield* evalExpr(kw.value, env);
              if (d.type === 'dict') {
                for (const entry of (d.val as Map<string, { key: PyObj; value: PyObj }>).values()) {
                  kwargs[pyStr(entry.key)] = entry.value;
                }
              }
            } else {
              kwargs[kw.name] = yield* evalExpr(kw.value, env);
            }
          }

          if (targetObj.type === 'module') {
            const mod = targetObj.val as PyModuleVal;
            const member = mod.attrs[method];
            if (!member) {
              throw new PyError('AttributeError', `module '${mod.name}' has no attribute '${method}'`, expr.line);
            }
            return yield* callPyObjectGen(member, evalArgs, kwargs, expr.line, true);
          }

          if (targetObj.type === 'class') {
            const cls = targetObj.val as PyClassVal;
            if (method === 'mro') {
              const objCls = heap.makeClass({ name: 'object', bases: [], methods: new Map(), classAttrs: new Map() });
              return heap.makeList([...computeMro(cls).map((c) => heap.makeClass(c)), objCls]);
            }
            const member = findMethodOnClassChain(cls, method);
            if (!member) {
              throw new PyError('AttributeError', `type object '${cls.name}' has no attribute '${method}'`, expr.line);
            }
            if (member.type === 'function' && (member.val as PyFunctionVal).isClassMethod) {
              return yield* callPyObjectGen(member, [targetObj, ...evalArgs], kwargs, expr.line, true);
            }
            return yield* callPyObjectGen(member, evalArgs, kwargs, expr.line, true);
          }

          if (targetObj.type === 'instance') {
            const inst = targetObj.val as PyInstanceVal;
            const mangled = mangleAttr(method);
            // @property.setter decorator
            if (method === 'setter' && evalArgs[0]?.type === 'function') {
              return evalArgs[0];
            }
            const userMethod = findMethodOnClassChain(inst.cls, mangled);
            const isDataDescriptor =
              userMethod?.type === 'function' && Boolean((userMethod.val as PyFunctionVal).isProperty);
            if (!isDataDescriptor && inst.attrs.has(mangled)) {
              const instCallable = inst.attrs.get(mangled)!;
              return yield* callPyObjectGen(instCallable, evalArgs, kwargs, expr.line, true);
            }
            if (userMethod && userMethod.type === 'function') {
              const fv = userMethod.val as PyFunctionVal;
              if (fv.isProperty) {
                const propVal = yield* callPyObjectGen(userMethod, [targetObj], {}, expr.line, true);
                return yield* callPyObjectGen(propVal, evalArgs, kwargs, expr.line, true);
              }
              if (fv.isStaticMethod) {
                return yield* callPyObjectGen(userMethod, evalArgs, kwargs, expr.line, true);
              }
              if (fv.isClassMethod) {
                return yield* callPyObjectGen(userMethod, [heap.makeClass(inst.cls), ...evalArgs], kwargs, expr.line, true);
              }
              return yield* callPyObjectGen(userMethod, [targetObj, ...evalArgs], kwargs, expr.line, true);
            }
            const simRes = callSimulatedMethod(targetObj, method, evalArgs, kwargs, heap, expr.line, simHelpers);
            if (simRes) return simRes;
          }

          // @prop.setter syntax on function with isProperty
          if (targetObj.type === 'function' && method === 'setter') {
            const fv = targetObj.val as PyFunctionVal;
            return heap.makeNativeFn(`${fv.name}_setter`, (setterArgs) => {
              fv.setterFn = setterArgs[0];
              return targetObj;
            });
          }

          const simBuiltRes = callSimulatedMethod(targetObj, method, evalArgs, kwargs, heap, expr.line, simHelpers);
          if (simBuiltRes) return simBuiltRes;

          return callMethod(targetObj, method, evalArgs, kwargs, expr.line);
        }

        const fnObj = yield* evalExpr(expr.func, env);
        const evalArgs: PyObj[] = [];
        for (const a of expr.args) {
          if (a.kind === 'Starred') {
            const inner = yield* evalExpr(a.value, env);
            evalArgs.push(...toIterable(inner, expr.line));
          } else {
            evalArgs.push(yield* evalExpr(a, env));
          }
        }
        const kwargs: Record<string, PyObj> = {};
        for (const kw of expr.kwargs) {
          if (kw.isDoubleStar) {
            const spread = yield* evalExpr(kw.value, env);
            if (spread.type !== 'dict') throw new PyError('TypeError', `argument after ** must be a mapping, not ${spread.type}`, expr.line);
            for (const entry of (spread.val as Map<string, { key: PyObj; value: PyObj }>).values()) {
              kwargs[pyStr(entry.key)] = entry.value;
            }
          } else {
            kwargs[kw.name] = yield* evalExpr(kw.value, env);
          }
        }

        return yield* callPyObjectGen(fnObj, evalArgs, kwargs, expr.line, true);
      }

      default:
        return heap.makeNone();
    }
  }

  function pyCompare(a: PyObj, b: PyObj, line: number): number {
    if (a.type === 'str' && b.type === 'str') {
      const sa = String(a.val), sb = String(b.val);
      return sa < sb ? -1 : sa > sb ? 1 : 0;
    }
    if ((a.type === 'tuple' && b.type === 'tuple') || (a.type === 'list' && b.type === 'list')) {
      const arrA = a.val as PyObj[];
      const arrB = b.val as PyObj[];
      const minLen = Math.min(arrA.length, arrB.length);
      for (let i = 0; i < minLen; i++) {
        const d = pyCompare(arrA[i], arrB[i], line);
        if (d !== 0) return d;
      }
      return arrA.length - arrB.length;
    }
    if (a.type === 'instance' && b.type === 'instance') {
      const ia = a.val as PyInstanceVal;
      const ltFn = findMethodOnClassChain(ia.cls, '__lt__');
      if (ltFn) {
        if (pyBool(callCallableSync(ltFn, [a, b], {}, line))) return -1;
        if (pyBool(callCallableSync(ltFn, [b, a], {}, line))) return 1;
        return 0;
      }
    }
    const isNum = (o: PyObj) => o.type === 'int' || o.type === 'float' || o.type === 'bool';
    if (isNum(a) && isNum(b)) {
      return toNumber(a, line) - toNumber(b, line);
    }
    throw new PyError('TypeError', `'<' not supported between instances of '${a.type}' and '${b.type}'`, line);
  }

  function callBuiltin(name: string, args: PyObj[], kwargs: Record<string, PyObj>, line: number): PyObj {
    switch (name) {
      case 'type': {
        if (args.length !== 1) throw new PyError('TypeError', 'type() takes 1 argument', line);
        const arg = args[0];
        if (arg.type === 'instance') return heap.makeClass((arg.val as PyInstanceVal).cls);
        if (arg.type === 'exception') {
          const ex = arg.val as PyExceptionVal;
          if (ex.excClass) return heap.makeClass(ex.excClass);
          const gCls = globals.get(ex.errorType);
          if (gCls && gCls.type === 'class') return gCls;
          return heap.makeClass({ name: ex.errorType, bases: [], methods: new Map(), classAttrs: new Map() });
        }
        return heap.makeClass({ name: arg.type, bases: [], methods: new Map(), classAttrs: new Map() });
      }
      case 'id':
        if (args.length !== 1) throw new PyError('TypeError', 'id() takes 1 argument', line);
        return heap.makeInt(args[0].id);
      case 'len': {
        if (args.length !== 1) throw new PyError('TypeError', 'len() takes exactly one argument', line);
        const x = args[0];
        if (x.type === 'str') return heap.makeInt((x.val as string).length);
        if (x.type === 'list' || x.type === 'tuple' || x.type === 'set' || x.type === 'frozenset') {
          return heap.makeInt((x.val as PyObj[]).length);
        }
        if (x.type === 'dict') return heap.makeInt((x.val as Map<string, unknown>).size);
        if (x.type === 'range') return heap.makeInt(rangeLength(x.val as PyRangeVal));
        if (x.type === 'bytes' || x.type === 'bytearray') return heap.makeInt((x.val as Uint8Array).length);
        if (x.type === 'DataFrame') return heap.makeInt((x.val as PyDataFrameVal).rows.length);
        if (x.type === 'Series') return heap.makeInt((x.val as PySeriesVal).data.length);
        if (x.type === 'ndarray') return heap.makeInt((x.val as PyObj['val'] & { shape: number[] }).shape[0] ?? 0);
        if (x.type === 'instance') {
          const lenFn = findMethodOnClassChain((x.val as PyInstanceVal).cls, '__len__');
          if (lenFn) return callCallableSync(lenFn, [x], {}, line);
        }
        throw new PyError('TypeError', `object of type '${x.type}' has no len()`, line);
      }
      case 'open': {
        const path = pyStr(args[0]);
        const mode = kwargs.mode ? pyStr(kwargs.mode) : args[1] ? pyStr(args[1]) : 'r';
        return createFileIOObject(path, mode, heap, line);
      }
      case 'callable':
        return heap.makeBool(args[0]?.type === 'function' || args[0]?.type === 'class');
      case 'iter':
        if (args[0]?.type === 'generator') return args[0];
        return heap.makeGenerator(toIterable(args[0], line), '<iterator>');
      case 'next': {
        const it = args[0];
        if (it?.type === 'generator') {
          const g = it.val as PyGeneratorVal;
          if (g.index < g.items.length) return g.items[g.index++];
          if (args[1] !== undefined) return args[1];
          throw new PyError('StopIteration', 'iterator exhausted', line);
        }
        throw new PyError('TypeError', `'${it?.type}' object is not an iterator`, line);
      }
      case 'any':
        return heap.makeBool(toIterable(args[0], line).some((item) => pyBool(item)));
      case 'all':
        return heap.makeBool(toIterable(args[0], line).every((item) => pyBool(item)));
      case 'filter': {
        if (args.length < 2) throw new PyError('TypeError', 'filter expected 2 arguments', line);
        const fn = args[0];
        const items = toIterable(args[1], line);
        return heap.makeList(
          items.filter((item) =>
            fn.type === 'NoneType' ? pyBool(item) : pyBool(callCallableSync(fn, [item], {}, line))
          )
        );
      }
      case 'property': {
        const f = args[0];
        if (f?.type === 'function' && 'body' in (f.val as PyFunctionVal)) {
          (f.val as PyFunctionVal).isProperty = true;
          return f;
        }
        return heap.makeNativeFn('property_decorator', (dArgs) => {
          const fn = dArgs[0];
          if (fn?.type === 'function' && 'body' in (fn.val as PyFunctionVal)) {
            (fn.val as PyFunctionVal).isProperty = true;
          }
          return fn ?? heap.makeNone();
        });
      }
      case 'classmethod': {
        const f = args[0];
        if (f?.type === 'function' && 'body' in (f.val as PyFunctionVal)) {
          (f.val as PyFunctionVal).isClassMethod = true;
          return f;
        }
        return heap.makeNativeFn('classmethod_decorator', (dArgs) => {
          const fn = dArgs[0];
          if (fn?.type === 'function' && 'body' in (fn.val as PyFunctionVal)) {
            (fn.val as PyFunctionVal).isClassMethod = true;
          }
          return fn ?? heap.makeNone();
        });
      }
      case 'staticmethod': {
        const f = args[0];
        if (f?.type === 'function' && 'body' in (f.val as PyFunctionVal)) {
          (f.val as PyFunctionVal).isStaticMethod = true;
          return f;
        }
        return heap.makeNativeFn('staticmethod_decorator', (dArgs) => {
          const fn = dArgs[0];
          if (fn?.type === 'function' && 'body' in (fn.val as PyFunctionVal)) {
            (fn.val as PyFunctionVal).isStaticMethod = true;
          }
          return fn ?? heap.makeNone();
        });
      }
      case 'hasattr': {
        const obj = args[0];
        const attr = mangleAttr(pyStr(args[1]));
        if (obj.type === 'instance') {
          const inst = obj.val as PyInstanceVal;
          return heap.makeBool(inst.attrs.has(attr) || Boolean(findMethodOnClassChain(inst.cls, attr)));
        }
        return heap.makeBool(false);
      }
      case 'getattr': {
        const obj = args[0];
        const rawAttr = pyStr(args[1]);
        const attr = mangleAttr(rawAttr);
        if (obj.type === 'instance') {
          const inst = obj.val as PyInstanceVal;
          if (inst.attrs.has(attr)) return inst.attrs.get(attr)!;
          const m = findMethodOnClassChain(inst.cls, attr);
          if (m) return m;
        }
        if (args[2] !== undefined) return args[2];
        throw new PyError('AttributeError', `'${obj.type === 'instance' ? (obj.val as PyInstanceVal).cls.name : obj.type}' object has no attribute '${rawAttr}'`, line);
      }
      case 'setattr': {
        if (args[0].type === 'instance') {
          (args[0].val as PyInstanceVal).attrs.set(mangleAttr(pyStr(args[1])), args[2]);
          return heap.makeNone();
        }
        throw new PyError('AttributeError', `can't set attributes of built-in/extension type '${args[0].type}'`, line);
      }
      case 'issubclass': {
        if (args[0]?.type !== 'class' || args[1]?.type !== 'class') return heap.makeBool(false);
        const sub = args[0].val as PyClassVal;
        const sup = args[1].val as PyClassVal;
        const check = (c: PyClassVal): boolean => c.name === sup.name || c.bases.some(check);
        return heap.makeBool(check(sub));
      }
      case 'object':
        return heap.makeClass({ name: 'object', bases: [], methods: new Map(), classAttrs: new Map() });
      case 'format':
        return heap.makeStr(formatWithSpec(args[0], args[1] ? pyStr(args[1]) : ''));
      case 'int': {
        if (args.length === 0) return heap.makeInt(0);
        const x = args[0];
        if (args.length === 2) {
          if (x.type !== 'str') throw new PyError('TypeError', "int() can't convert non-string with explicit base", line);
          const base = Math.trunc(toNumber(args[1], line));
          if (base < 2 || base > 36) throw new PyError('ValueError', 'int() base must be >= 2 and <= 36', line);
          const raw = String(x.val).trim().replace(/^(?:0[bBxXoO])/, '');
          const parsed = parseInt(String(x.val).trim(), base);
          if (!raw || Number.isNaN(parsed)) {
            throw new PyError('ValueError', `invalid literal for int() with base ${base}: ${pyRepr(x)}`, line);
          }
          return heap.makeInt(parsed);
        }
        if (x.type === 'int') return x;
        if (x.type === 'float') return heap.makeInt(Math.trunc(Number(x.val)));
        if (x.type === 'bool') return heap.makeInt(x.val ? 1 : 0);
        if (x.type === 'str') {
          const s = String(x.val).trim();
          if (!/^[+-]?\d+$/.test(s)) throw new PyError('ValueError', `invalid literal for int() with base 10: ${pyRepr(x)}`, line);
          return heap.makeInt(parseInt(s, 10));
        }
        throw new PyError('TypeError', `int() argument must be a string or a number, not '${x.type}'`, line);
      }
      case 'float': {
        if (args.length === 0) return heap.makeFloat(0.0);
        const x = args[0];
        if (x.type === 'float') return x;
        if (x.type === 'int') return heap.makeFloat(Number(x.val));
        if (x.type === 'bool') return heap.makeFloat(x.val ? 1.0 : 0.0);
        if (x.type === 'str') {
          const s = String(x.val).trim().toLowerCase();
          if (s === 'inf' || s === '+inf' || s === 'infinity' || s === '+infinity') return heap.makeFloat(Infinity);
          if (s === '-inf' || s === '-infinity') return heap.makeFloat(-Infinity);
          if (s === 'nan' || s === '+nan' || s === '-nan') return heap.makeFloat(NaN);
          const n = Number(s);
          if (s === '' || Number.isNaN(n)) throw new PyError('ValueError', `could not convert string to float: ${pyRepr(x)}`, line);
          return heap.makeFloat(n);
        }
        throw new PyError('TypeError', `float() argument must be a string or a real number, not '${x.type}'`, line);
      }
      case 'complex': {
        if (args.length === 0) return heap.makeComplex(0, 0);
        if (args.length === 1) {
          const x = args[0];
          if (x.type === 'complex') return x;
          if (x.type === 'int' || x.type === 'float' || x.type === 'bool') return heap.makeComplex(toNumber(x, line), 0);
          if (x.type === 'str') {
            const s = String(x.val).replace(/\s+/g, '');
            const m = s.match(/^([+-]?\d+(?:\.\d+)?)([+-]\d+(?:\.\d+)?)j$/i);
            if (m) return heap.makeComplex(parseFloat(m[1]), parseFloat(m[2]));
            const imagOnly = s.match(/^([+-]?\d+(?:\.\d+)?)j$/i);
            if (imagOnly) return heap.makeComplex(0, parseFloat(imagOnly[1]));
            const realOnly = Number(s);
            if (s !== '' && !Number.isNaN(realOnly)) return heap.makeComplex(realOnly, 0);
            throw new PyError('ValueError', 'complex() arg is a malformed string', line);
          }
          throw new PyError('TypeError', `complex() first argument must be a string or a number, not '${x.type}'`, line);
        }
        return heap.makeComplex(toNumber(args[0], line), toNumber(args[1], line));
      }
      case 'str':
        if (args[0]?.type === 'instance') {
          const strFn = findMethodOnClassChain((args[0].val as PyInstanceVal).cls, '__str__') ??
            findMethodOnClassChain((args[0].val as PyInstanceVal).cls, '__repr__');
          if (strFn) return callCallableSync(strFn, [args[0]], {}, line);
        }
        return args.length === 0 ? heap.makeStr('') : heap.makeStr(pyStr(args[0]));
      case 'bool':
        return args.length === 0 ? heap.makeBool(false) : heap.makeBool(pyBool(args[0]));
      case 'list':
        return args.length === 0 ? heap.makeList([]) : heap.makeList(toIterable(args[0], line));
      case 'tuple':
        return args.length === 0 ? heap.makeTuple([]) : heap.makeTuple(toIterable(args[0], line));
      case 'set':
        return args.length === 0 ? heap.makeSet([], false) : heap.makeSet(toIterable(args[0], line), false);
      case 'frozenset':
        return args.length === 0 ? heap.makeSet([], true) : heap.makeSet(toIterable(args[0], line), true);
      case 'dict': {
        const entries: Array<[PyObj, PyObj]> = [];
        if (args[0]) {
          if (args[0].type === 'dict') {
            const src = args[0].val as Map<string, { key: PyObj; value: PyObj }>;
            for (const e of src.values()) entries.push([e.key, e.value]);
          } else {
            for (const item of toIterable(args[0], line)) {
              const pair = toIterable(item, line);
              if (pair.length !== 2) throw new PyError('ValueError', 'dictionary update sequence element has wrong length', line);
              entries.push([pair[0], pair[1]]);
            }
          }
        }
        for (const [k, v] of Object.entries(kwargs)) entries.push([heap.makeStr(k), v]);
        return heap.makeDict(entries);
      }
      case 'bytes':
      case 'bytearray': {
        const isMutable = name === 'bytearray';
        if (args.length === 0) return heap.makeBytes(new Uint8Array(0), isMutable);
        const first = args[0];
        if (first.type === 'int' || first.type === 'bool') {
          const n = Math.trunc(toNumber(first, line));
          if (n < 0) throw new PyError('ValueError', 'negative count', line);
          return heap.makeBytes(new Uint8Array(n), isMutable);
        }
        if (first.type === 'str') return heap.makeBytes(new TextEncoder().encode(String(first.val)), isMutable);
        if (first.type === 'bytes' || first.type === 'bytearray') return heap.makeBytes(new Uint8Array(first.val as Uint8Array), isMutable);
        const items = toIterable(first, line).map((item) => {
          const b = Math.trunc(toNumber(item, line));
          if (b < 0 || b > 255) throw new PyError('ValueError', 'bytes must be in range(0, 256)', line);
          return b;
        });
        return heap.makeBytes(new Uint8Array(items), isMutable);
      }
      case 'range': {
        const requireInt = (arg: PyObj): number => {
          if (arg.type === 'int') return Math.trunc(Number(arg.val));
          if (arg.type === 'bool') return arg.val ? 1 : 0;
          throw new PyError('TypeError', `'${arg.type}' object cannot be interpreted as an integer`, line);
        };
        if (args.length === 1) return heap.makeRange(0, requireInt(args[0]), 1);
        if (args.length === 2) return heap.makeRange(requireInt(args[0]), requireInt(args[1]), 1);
        if (args.length === 3) {
          const step = requireInt(args[2]);
          if (step === 0) throw new PyError('ValueError', 'range() arg 3 must not be zero', line);
          return heap.makeRange(requireInt(args[0]), requireInt(args[1]), step);
        }
        throw new PyError('TypeError', 'range expected at most 3 arguments', line);
      }
      case 'abs': {
        const x = args[0];
        if (x.type === 'complex') {
          const c = x.val as PyComplexVal;
          return heap.makeFloat(Math.hypot(c.real, c.imag));
        }
        const n = Math.abs(toNumber(x, line));
        return x.type === 'float' ? heap.makeFloat(n) : heap.makeInt(n);
      }
      case 'round': {
        const n = toNumber(args[0], line);
        const ndigits = args[1] ? Math.trunc(toNumber(args[1], line)) : 0;
        const factor = Math.pow(10, ndigits);
        const rounded = Math.round(n * factor) / factor;
        return args[1] ? heap.makeFloat(rounded) : heap.makeInt(rounded);
      }
      case 'divmod': {
        if (args.length !== 2) throw new PyError('TypeError', 'divmod expected 2 arguments', line);
        const a = toNumber(args[0], line);
        const b = toNumber(args[1], line);
        if (b === 0) throw new PyError('ZeroDivisionError', 'integer division or modulo by zero', line);
        const q = Math.floor(a / b);
        const r = ((a % b) + b) % b;
        const isFl = args[0].type === 'float' || args[1].type === 'float';
        return heap.makeTuple([isFl ? heap.makeFloat(q) : heap.makeInt(q), isFl ? heap.makeFloat(r) : heap.makeInt(r)]);
      }
      case 'pow': {
        const a = toNumber(args[0], line);
        const b = toNumber(args[1], line);
        if (args[2]) {
          const mod = Math.trunc(toNumber(args[2], line));
          if (mod === 0) throw new PyError('ValueError', 'pow() 3rd argument cannot be 0', line);
          return heap.makeInt(((Math.pow(Math.trunc(a), Math.trunc(b)) % mod) + mod) % mod);
        }
        const res = Math.pow(a, b);
        return args[0].type === 'float' || args[1].type === 'float' || b < 0 ? heap.makeFloat(res) : heap.makeInt(res);
      }
      case 'bin': {
        const n = Math.trunc(toNumber(args[0], line));
        return heap.makeStr(n < 0 ? `-0b${Math.abs(n).toString(2)}` : `0b${n.toString(2)}`);
      }
      case 'hex': {
        const n = Math.trunc(toNumber(args[0], line));
        return heap.makeStr(n < 0 ? `-0x${Math.abs(n).toString(16)}` : `0x${n.toString(16)}`);
      }
      case 'oct': {
        const n = Math.trunc(toNumber(args[0], line));
        return heap.makeStr(n < 0 ? `-0o${Math.abs(n).toString(8)}` : `0o${n.toString(8)}`);
      }
      case 'ord': {
        if (args[0].type !== 'str' || String(args[0].val).length !== 1) throw new PyError('TypeError', 'ord() expected a character', line);
        return heap.makeInt(String(args[0].val).charCodeAt(0));
      }
      case 'chr': {
        const code = Math.trunc(toNumber(args[0], line));
        if (code < 0 || code > 0x10ffff) throw new PyError('ValueError', 'chr() arg not in range(0x110000)', line);
        return heap.makeStr(String.fromCodePoint(code));
      }
      case 'isinstance': {
        if (args.length !== 2) throw new PyError('TypeError', 'isinstance expected 2 arguments', line);
        const obj = args[0];
        const targets = args[1].type === 'tuple' ? (args[1].val as PyObj[]) : [args[1]];
        const matchType = targets.some((cls) => {
          if (cls.type === 'NoneType') return obj.type === 'NoneType';
          if (cls.type === 'class') {
            const targetName = (cls.val as PyClassVal).name;
            if (obj.type === 'instance') {
              return isClassSubclassOf((obj.val as PyInstanceVal).cls, targetName);
            }
            if (obj.type === 'exception') {
              const ex = obj.val as PyExceptionVal;
              return matchesExceptionHierarchy(ex.errorType, targetName, ex.excClass);
            }
          }
          if (cls.type === 'function') {
            const cname = (cls.val as PyBuiltinVal).name;
            if (cname === 'int' && obj.type === 'bool') return true;
            if (cname === 'object') return true;
            return obj.type === cname;
          }
          return false;
        });
        return heap.makeBool(matchType);
      }
      case 'min':
      case 'max': {
        const items = args.length === 1 ? toIterable(args[0], line) : args;
        if (items.length === 0) throw new PyError('ValueError', `${name}() iterable argument is empty`, line);
        const keyFn = kwargs.key;
        const proj = (x: PyObj) => (keyFn ? callCallableSync(keyFn, [x], {}, line) : x);
        let best = items[0];
        let bestK = proj(best);
        for (const item of items.slice(1)) {
          const itemK = proj(item);
          const cmp = pyCompare(itemK, bestK, line);
          if ((name === 'min' && cmp < 0) || (name === 'max' && cmp > 0)) {
            best = item;
            bestK = itemK;
          }
        }
        return best;
      }
      case 'sum': {
        const items = toIterable(args[0], line);
        let total = args[1] ? toNumber(args[1], line) : 0;
        let hasFloat = false;
        for (const item of items) {
          if (item.type === 'float') hasFloat = true;
          total += toNumber(item, line);
        }
        return hasFloat ? heap.makeFloat(total) : heap.makeInt(total);
      }
      case 'sorted': {
        const items = toIterable(args[0], line);
        const rev = kwargs.reverse ? pyBool(kwargs.reverse) : false;
        const keyFn = kwargs.key;
        const pairs = items.map((item) => ({ item, k: keyFn ? callCallableSync(keyFn, [item], {}, line) : item }));
        pairs.sort((a, b) => pyCompare(a.k, b.k, line));
        if (rev) pairs.reverse();
        return heap.makeList(pairs.map((p) => p.item));
      }
      case 'reversed': {
        if (args.length !== 1) throw new PyError('TypeError', 'reversed() takes exactly one argument', line);
        return heap.makeList(toIterable(args[0], line).reverse());
      }
      case 'enumerate': {
        if (args.length < 1) throw new PyError('TypeError', 'enumerate() missing required argument', line);
        const items = toIterable(args[0], line);
        const start = kwargs.start ? Math.trunc(toNumber(kwargs.start, line)) : args[1] ? Math.trunc(toNumber(args[1], line)) : 0;
        return heap.makeGenerator(
          items.map((item, i) => heap.makeTuple([heap.makeInt(start + i), item])),
          '<enumerate>'
        );
      }
      case 'zip': {
        if (args.length === 0) return heap.makeGenerator([], '<zip>');
        const strict = kwargs.strict ? pyBool(kwargs.strict) : false;
        const lists = args.map((a) => toIterable(a, line));
        if (strict && lists.length > 1) {
          const baseLen = lists[0].length;
          for (let i = 1; i < lists.length; i++) {
            if (lists[i].length !== baseLen) {
              const relation = lists[i].length < baseLen ? 'shorter' : 'longer';
              throw new PyError('ValueError', `zip() argument ${i + 1} is ${relation} than argument 1`, line);
            }
          }
        }
        const minLen = Math.min(...lists.map((l) => l.length));
        const zipped: PyObj[] = [];
        for (let i = 0; i < minLen; i++) zipped.push(heap.makeTuple(lists.map((l) => l[i])));
        return heap.makeGenerator(zipped, '<zip>');
      }
      case 'repr': {
        if (args[0]?.type === 'instance') {
          const reprFn = findMethodOnClassChain((args[0].val as PyInstanceVal).cls, '__repr__');
          if (reprFn) return callCallableSync(reprFn, [args[0]], {}, line);
        }
        return heap.makeStr(pyRepr(args[0]));
      }
      case 'map': {
        if (args.length < 2) throw new PyError('TypeError', 'map() must have at least two arguments', line);
        const fn = args[0];
        const items = toIterable(args[1], line);
        return heap.makeList(items.map((item) => callCallableSync(fn, [item], {}, line)));
      }
      default:
        throw new PyError('NameError', `name '${name}' is not defined`, line);
    }
  }

  function callMethod(obj: PyObj, method: string, args: PyObj[], kwargs: Record<string, PyObj>, line: number): PyObj {
    if (obj.type === 'str') {
      const s = String(obj.val);
      const escapeReg = (raw: string) => raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const sliceRange = () => {
        const start = args[1] ? Math.trunc(toNumber(args[1], line)) : 0;
        const end = args[2] ? Math.trunc(toNumber(args[2], line)) : s.length;
        return {
          normStart: start < 0 ? Math.max(0, s.length + start) : Math.min(s.length, start),
          normEnd: end < 0 ? Math.max(0, s.length + end) : Math.min(s.length, end),
        };
      };
      switch (method) {
        case 'upper': return heap.makeStr(s.toUpperCase());
        case 'lower': return heap.makeStr(s.toLowerCase());
        case 'casefold': return heap.makeStr(s.toLowerCase());
        case 'swapcase': return heap.makeStr(Array.from(s).map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join(''));
        case 'title': return heap.makeStr(s.replace(/\b[A-Za-z0-9_]+/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase()));
        case 'capitalize': return heap.makeStr(s ? s[0].toUpperCase() + s.slice(1).toLowerCase() : '');
        case 'strip': {
          if (!args[0]) return heap.makeStr(s.trim());
          const chars = escapeReg(pyStr(args[0]));
          return heap.makeStr(s.replace(new RegExp(`^[${chars}]+|[${chars}]+$`, 'g'), ''));
        }
        case 'lstrip': {
          if (!args[0]) return heap.makeStr(s.trimStart());
          const chars = escapeReg(pyStr(args[0]));
          return heap.makeStr(s.replace(new RegExp(`^[${chars}]+`, 'g'), ''));
        }
        case 'rstrip': {
          if (!args[0]) return heap.makeStr(s.trimEnd());
          const chars = escapeReg(pyStr(args[0]));
          return heap.makeStr(s.replace(new RegExp(`[${chars}]+$`, 'g'), ''));
        }
        case 'removeprefix': {
          const p = pyStr(args[0]);
          return heap.makeStr(s.startsWith(p) ? s.slice(p.length) : s);
        }
        case 'removesuffix': {
          const suf = pyStr(args[0]);
          return heap.makeStr(suf && s.endsWith(suf) ? s.slice(0, s.length - suf.length) : s);
        }
        case 'split': {
          const sep = args[0] && args[0].type !== 'NoneType' ? pyStr(args[0]) : null;
          const maxsplit = args[1] ? Math.trunc(toNumber(args[1], line)) : -1;
          if (sep === '') throw new PyError('ValueError', 'empty separator', line);
          let parts: string[];
          if (sep === null) {
            const trimmed = s.trim();
            if (!trimmed) parts = [];
            else if (maxsplit >= 0) {
              parts = [];
              let rest = s.trimStart();
              for (let k = 0; k < maxsplit && rest.length > 0; k++) {
                const m = rest.match(/^(\S+)\s+([\s\S]*)$/);
                if (!m) break;
                parts.push(m[1]);
                rest = m[2];
              }
              if (rest.length > 0) parts.push(rest.trimEnd());
            } else parts = trimmed.split(/\s+/);
          } else if (maxsplit >= 0) {
            parts = [];
            let rem = s;
            for (let k = 0; k < maxsplit; k++) {
              const idx = rem.indexOf(sep);
              if (idx === -1) break;
              parts.push(rem.slice(0, idx));
              rem = rem.slice(idx + sep.length);
            }
            parts.push(rem);
          } else parts = s.split(sep);
          return heap.makeList(parts.map((p) => heap.makeStr(p)));
        }
        case 'rsplit': {
          const sep = args[0] && args[0].type !== 'NoneType' ? pyStr(args[0]) : null;
          const maxsplit = args[1] ? Math.trunc(toNumber(args[1], line)) : -1;
          if (sep === '') throw new PyError('ValueError', 'empty separator', line);
          const allParts = sep === null ? (s.trim() ? s.trim().split(/\s+/) : []) : s.split(sep);
          if (maxsplit >= 0 && allParts.length > maxsplit + 1) {
            const cut = allParts.length - maxsplit;
            return heap.makeList([allParts.slice(0, cut).join(sep ?? ' '), ...allParts.slice(cut)].map((p) => heap.makeStr(p)));
          }
          return heap.makeList(allParts.map((p) => heap.makeStr(p)));
        }
        case 'splitlines': {
          if (!s) return heap.makeList([]);
          return heap.makeList(s.replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n').map((l) => heap.makeStr(l)));
        }
        case 'join': {
          const items = toIterable(args[0], line).map((x) => {
            if (x.type !== 'str') throw new PyError('TypeError', `sequence item: expected str instance, ${x.type} found`, line);
            return String(x.val);
          });
          return heap.makeStr(items.join(s));
        }
        case 'replace': {
          const oldSub = pyStr(args[0]);
          const newSub = pyStr(args[1]);
          if (args[2]) {
            let count = Math.trunc(toNumber(args[2], line));
            let res = '';
            let rem = s;
            while (count-- > 0) {
              const idx = rem.indexOf(oldSub);
              if (idx === -1) break;
              res += rem.slice(0, idx) + newSub;
              rem = rem.slice(idx + oldSub.length);
            }
            return heap.makeStr(res + rem);
          }
          return heap.makeStr(s.split(oldSub).join(newSub));
        }
        case 'startswith': {
          const target = args[0];
          if (target.type === 'tuple') return heap.makeBool((target.val as PyObj[]).some((p) => s.startsWith(pyStr(p))));
          return heap.makeBool(s.startsWith(pyStr(target)));
        }
        case 'endswith': {
          const target = args[0];
          if (target.type === 'tuple') return heap.makeBool((target.val as PyObj[]).some((p) => s.endsWith(pyStr(p))));
          return heap.makeBool(s.endsWith(pyStr(target)));
        }
        case 'find': {
          const { normStart, normEnd } = sliceRange();
          return heap.makeInt(s.slice(0, normEnd).indexOf(pyStr(args[0]), normStart));
        }
        case 'rfind': {
          const { normStart, normEnd } = sliceRange();
          const idx = s.slice(normStart, normEnd).lastIndexOf(pyStr(args[0]));
          return heap.makeInt(idx === -1 ? -1 : idx + normStart);
        }
        case 'index': {
          const { normStart, normEnd } = sliceRange();
          const idx = s.slice(0, normEnd).indexOf(pyStr(args[0]), normStart);
          if (idx === -1) throw new PyError('ValueError', 'substring not found', line);
          return heap.makeInt(idx);
        }
        case 'rindex': {
          const { normStart, normEnd } = sliceRange();
          const idx = s.slice(normStart, normEnd).lastIndexOf(pyStr(args[0]));
          if (idx === -1) throw new PyError('ValueError', 'substring not found', line);
          return heap.makeInt(idx + normStart);
        }
        case 'count': {
          const sub = pyStr(args[0]);
          const { normStart, normEnd } = sliceRange();
          const target = s.slice(normStart, normEnd);
          if (sub === '') return heap.makeInt(target.length + 1);
          let cnt = 0, pos = 0;
          while ((pos = target.indexOf(sub, pos)) !== -1) { cnt++; pos += sub.length; }
          return heap.makeInt(cnt);
        }
        case 'center': {
          const width = Math.trunc(toNumber(args[0], line));
          const fill = args[1] ? pyStr(args[1])[0] ?? ' ' : ' ';
          if (s.length >= width) return obj;
          const totalPad = width - s.length;
          const left = Math.floor(totalPad / 2);
          return heap.makeStr(fill.repeat(left) + s + fill.repeat(totalPad - left));
        }
        case 'ljust': {
          const width = Math.trunc(toNumber(args[0], line));
          const fill = args[1] ? pyStr(args[1])[0] ?? ' ' : ' ';
          return heap.makeStr(s.length >= width ? s : s + fill.repeat(width - s.length));
        }
        case 'rjust': {
          const width = Math.trunc(toNumber(args[0], line));
          const fill = args[1] ? pyStr(args[1])[0] ?? ' ' : ' ';
          return heap.makeStr(s.length >= width ? s : fill.repeat(width - s.length) + s);
        }
        case 'zfill': {
          const width = Math.trunc(toNumber(args[0], line));
          if (s.length >= width) return obj;
          if (s.startsWith('-') || s.startsWith('+')) return heap.makeStr(s[0] + '0'.repeat(width - s.length) + s.slice(1));
          return heap.makeStr(s.padStart(width, '0'));
        }
        case 'isdigit': return heap.makeBool(s.length > 0 && /^\d+$/.test(s));
        case 'isalpha': return heap.makeBool(s.length > 0 && /^[A-Za-z]+$/.test(s));
        case 'isalnum': return heap.makeBool(s.length > 0 && /^[A-Za-z0-9]+$/.test(s));
        case 'isspace': return heap.makeBool(s.length > 0 && /^\s+$/.test(s));
        case 'isupper': return heap.makeBool(/[A-Z]/.test(s) && s === s.toUpperCase());
        case 'islower': return heap.makeBool(/[a-z]/.test(s) && s === s.toLowerCase());
        case 'istitle': return heap.makeBool(s.length > 0 && s === s.replace(/\b\w+/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase()));
        case 'isidentifier': return heap.makeBool(/^[A-Za-z_][A-Za-z0-9_]*$/.test(s));
        case 'encode': return heap.makeBytes(new TextEncoder().encode(s), false);
        case 'format': {
          let autoIdx = 0;
          const out = s.replace(/\{([^{}:]*)(?::([^{}]*))?\}/g, (_full, key: string, spec: string) => {
            const val = key === '' ? args[autoIdx++] : /^\d+$/.test(key) ? args[parseInt(key, 10)] : kwargs[key];
            if (!val) throw new PyError('IndexError', `Replacement index or key '${key}' out of range`, line);
            return spec ? formatWithSpec(val, spec) : pyStr(val);
          });
          return heap.makeStr(out);
        }
      }
    }
    if (obj.type === 'list') {
      const arr = obj.val as PyObj[];
      switch (method) {
        case 'append': arr.push(args[0]); return heap.makeNone();
        case 'extend': arr.push(...toIterable(args[0], line)); return heap.makeNone();
        case 'insert': {
          let idx = Math.trunc(toNumber(args[0], line));
          if (idx < 0) idx = Math.max(0, arr.length + idx);
          arr.splice(Math.min(arr.length, idx), 0, args[1]);
          return heap.makeNone();
        }
        case 'pop': {
          if (arr.length === 0) throw new PyError('IndexError', 'pop from empty list', line);
          let idx = args[0] ? Math.trunc(toNumber(args[0], line)) : arr.length - 1;
          if (idx < 0) idx += arr.length;
          if (idx < 0 || idx >= arr.length) throw new PyError('IndexError', 'pop index out of range', line);
          return arr.splice(idx, 1)[0];
        }
        case 'remove': {
          const idx = arr.findIndex((x) => pyEquals(x, args[0]));
          if (idx === -1) throw new PyError('ValueError', 'list.remove(x): x not in list', line);
          arr.splice(idx, 1);
          return heap.makeNone();
        }
        case 'clear': arr.length = 0; return heap.makeNone();
        case 'copy': return heap.makeList([...arr]);
        case 'reverse': arr.reverse(); return heap.makeNone();
        case 'sort': {
          const rev = kwargs.reverse ? pyBool(kwargs.reverse) : false;
          const keyFn = kwargs.key;
          const keyed = arr.map((item) => ({ item, k: keyFn ? callCallableSync(keyFn, [item], {}, line) : item }));
          keyed.sort((a, b) => pyCompare(a.k, b.k, line));
          if (rev) keyed.reverse();
          arr.splice(0, arr.length, ...keyed.map((k) => k.item));
          return heap.makeNone();
        }
        case 'count': return heap.makeInt(arr.filter((x) => pyEquals(x, args[0])).length);
        case 'index': {
          const startRaw = args[1] ? Math.trunc(toNumber(args[1], line)) : 0;
          const endRaw = args[2] ? Math.trunc(toNumber(args[2], line)) : arr.length;
          const normStart = startRaw < 0 ? Math.max(0, arr.length + startRaw) : Math.min(arr.length, startRaw);
          const normEnd = endRaw < 0 ? Math.max(0, arr.length + endRaw) : Math.min(arr.length, endRaw);
          for (let i = normStart; i < normEnd; i++) {
            if (pyEquals(arr[i], args[0])) return heap.makeInt(i);
          }
          throw new PyError('ValueError', `${pyRepr(args[0])} is not in list`, line);
        }
      }
    }
    if (obj.type === 'tuple') {
      const arr = obj.val as PyObj[];
      switch (method) {
        case 'count': return heap.makeInt(arr.filter((x) => pyEquals(x, args[0])).length);
        case 'index': {
          const startRaw = args[1] ? Math.trunc(toNumber(args[1], line)) : 0;
          const endRaw = args[2] ? Math.trunc(toNumber(args[2], line)) : arr.length;
          const normStart = startRaw < 0 ? Math.max(0, arr.length + startRaw) : Math.min(arr.length, startRaw);
          const normEnd = endRaw < 0 ? Math.max(0, arr.length + endRaw) : Math.min(arr.length, endRaw);
          for (let i = normStart; i < normEnd; i++) {
            if (pyEquals(arr[i], args[0])) return heap.makeInt(i);
          }
          throw new PyError('ValueError', 'tuple.index(x): x not in tuple', line);
        }
      }
    }
    if (obj.type === 'range') {
      const vals = rangeToArray(obj.val as PyRangeVal);
      if (method === 'count') {
        if (args[0].type !== 'int' && args[0].type !== 'bool') return heap.makeInt(0);
        const target = args[0].type === 'bool' ? (args[0].val ? 1 : 0) : Number(args[0].val);
        return heap.makeInt(vals.includes(target) ? 1 : 0);
      }
      if (method === 'index') {
        if (args[0].type !== 'int' && args[0].type !== 'bool') throw new PyError('ValueError', `${pyRepr(args[0])} is not in range`, line);
        const target = args[0].type === 'bool' ? (args[0].val ? 1 : 0) : Number(args[0].val);
        const idx = vals.indexOf(target);
        if (idx === -1) throw new PyError('ValueError', `${target} is not in range`, line);
        return heap.makeInt(idx);
      }
    }
    if (obj.type === 'dict') {
      const map = obj.val as Map<string, { key: PyObj; value: PyObj }>;
      switch (method) {
        case 'get': {
          const entry = map.get(pyHashKey(args[0]));
          return entry ? entry.value : (args[1] ?? heap.makeNone());
        }
        case 'keys': return heap.makeList(Array.from(map.values()).map((e) => e.key));
        case 'values': return heap.makeList(Array.from(map.values()).map((e) => e.value));
        case 'items': return heap.makeList(Array.from(map.values()).map((e) => heap.makeTuple([e.key, e.value])));
        case 'pop': {
          const hk = pyHashKey(args[0]);
          const entry = map.get(hk);
          if (entry) { map.delete(hk); return entry.value; }
          if (args.length >= 2) return args[1];
          throw new PyError('KeyError', pyRepr(args[0]), line);
        }
        case 'popitem': {
          const entries = Array.from(map.entries());
          if (entries.length === 0) throw new PyError('KeyError', 'popitem(): dictionary is empty', line);
          const [lastKey, lastEntry] = entries[entries.length - 1];
          map.delete(lastKey);
          return heap.makeTuple([lastEntry.key, lastEntry.value]);
        }
        case 'setdefault': {
          const hk = pyHashKey(args[0]);
          const existing = map.get(hk);
          if (existing) return existing.value;
          const defVal = args[1] ?? heap.makeNone();
          map.set(hk, { key: args[0], value: defVal });
          return defVal;
        }
        case 'update': {
          if (args[0]) {
            if (args[0].type === 'dict') {
              const src = args[0].val as Map<string, { key: PyObj; value: PyObj }>;
              for (const [k, e] of src.entries()) map.set(k, { key: e.key, value: e.value });
            } else {
              for (const item of toIterable(args[0], line)) {
                const pair = toIterable(item, line);
                if (pair.length !== 2) throw new PyError('ValueError', 'dictionary update sequence element has wrong length', line);
                map.set(pyHashKey(pair[0]), { key: pair[0], value: pair[1] });
              }
            }
          }
          for (const [k, v] of Object.entries(kwargs)) {
            const keyObj = heap.makeStr(k);
            map.set(pyHashKey(keyObj), { key: keyObj, value: v });
          }
          return heap.makeNone();
        }
        case 'copy': return heap.makeDict(Array.from(map.values()).map((e) => [e.key, e.value]));
        case 'clear': map.clear(); return heap.makeNone();
        case 'most_common': {
          const pairs = Array.from(map.values())
            .sort((a, b) => Number(b.value.val) - Number(a.value.val))
            .map((e) => heap.makeTuple([e.key, e.value]));
          return args[0] ? heap.makeList(pairs.slice(0, Math.trunc(toNumber(args[0], line)))) : heap.makeList(pairs);
        }
      }
    }
    if (obj.type === 'set' || obj.type === 'frozenset') {
      const arr = obj.val as PyObj[];
      const isFrozen = obj.type === 'frozenset';
      const setKeys = (items: PyObj[]) => new Set(items.map(pyHashKey));
      switch (method) {
        case 'union': {
          const combined = [...arr];
          for (const other of args) combined.push(...toIterable(other, line));
          return heap.makeSet(combined, isFrozen);
        }
        case 'intersection': {
          let current = [...arr];
          for (const other of args) {
            const keys = setKeys(toIterable(other, line));
            current = current.filter((x) => keys.has(pyHashKey(x)));
          }
          return heap.makeSet(current, isFrozen);
        }
        case 'difference': {
          let current = [...arr];
          for (const other of args) {
            const keys = setKeys(toIterable(other, line));
            current = current.filter((x) => !keys.has(pyHashKey(x)));
          }
          return heap.makeSet(current, isFrozen);
        }
        case 'symmetric_difference': {
          const otherItems = toIterable(args[0], line);
          const aKeys = setKeys(arr);
          const bKeys = setKeys(otherItems);
          return heap.makeSet(
            [...arr.filter((x) => !bKeys.has(pyHashKey(x))), ...otherItems.filter((x) => !aKeys.has(pyHashKey(x)))],
            isFrozen
          );
        }
        case 'issubset': {
          const bKeys = setKeys(toIterable(args[0], line));
          return heap.makeBool(arr.every((x) => bKeys.has(pyHashKey(x))));
        }
        case 'issuperset': {
          const aKeys = setKeys(arr);
          return heap.makeBool(toIterable(args[0], line).every((x) => aKeys.has(pyHashKey(x))));
        }
        case 'isdisjoint': {
          const aKeys = setKeys(arr);
          return heap.makeBool(!toIterable(args[0], line).some((x) => aKeys.has(pyHashKey(x))));
        }
        case 'copy': return heap.makeSet([...arr], isFrozen);
      }
      if (!isFrozen) {
        switch (method) {
          case 'add': {
            const k = pyHashKey(args[0]);
            if (!arr.some((x) => pyHashKey(x) === k)) arr.push(args[0]);
            return heap.makeNone();
          }
          case 'remove': {
            const k = pyHashKey(args[0]);
            const idx = arr.findIndex((x) => pyHashKey(x) === k);
            if (idx === -1) throw new PyError('KeyError', pyRepr(args[0]), line);
            arr.splice(idx, 1);
            return heap.makeNone();
          }
          case 'discard': {
            const k = pyHashKey(args[0]);
            const idx = arr.findIndex((x) => pyHashKey(x) === k);
            if (idx !== -1) arr.splice(idx, 1);
            return heap.makeNone();
          }
          case 'pop': {
            if (arr.length === 0) throw new PyError('KeyError', 'pop from an empty set', line);
            return arr.shift()!;
          }
          case 'clear': arr.length = 0; return heap.makeNone();
          case 'update': {
            for (const other of args) {
              for (const item of toIterable(other, line)) {
                const k = pyHashKey(item);
                if (!arr.some((x) => pyHashKey(x) === k)) arr.push(item);
              }
            }
            return heap.makeNone();
          }
        }
      }
    }
    if (obj.type === 'bytes' || obj.type === 'bytearray') {
      const arr = obj.val as Uint8Array;
      const isMutable = obj.type === 'bytearray';
      const asLatin = (u: Uint8Array) => Array.from(u).map((b) => String.fromCharCode(b)).join('');
      const fromLatin = (s: string) => Uint8Array.from(Array.from(s).map((c) => c.charCodeAt(0) & 0xff));
      switch (method) {
        case 'decode': return heap.makeStr(new TextDecoder().decode(arr));
        case 'hex': return heap.makeStr(Array.from(arr).map((b) => b.toString(16).padStart(2, '0')).join(''));
        case 'upper': return heap.makeBytes(fromLatin(asLatin(arr).toUpperCase()), isMutable);
        case 'lower': return heap.makeBytes(fromLatin(asLatin(arr).toLowerCase()), isMutable);
        case 'strip': return heap.makeBytes(fromLatin(asLatin(arr).trim()), isMutable);
        case 'split': {
          const sep = args[0] ? asLatin(args[0].val as Uint8Array) : null;
          const parts = sep === null ? (asLatin(arr).trim() ? asLatin(arr).trim().split(/\s+/) : []) : asLatin(arr).split(sep);
          return heap.makeList(parts.map((p) => heap.makeBytes(fromLatin(p), isMutable)));
        }
        case 'replace':
          return heap.makeBytes(fromLatin(asLatin(arr).split(asLatin(args[0].val as Uint8Array)).join(asLatin(args[1].val as Uint8Array))), isMutable);
        case 'startswith': return heap.makeBool(asLatin(arr).startsWith(asLatin(args[0].val as Uint8Array)));
        case 'endswith': return heap.makeBool(asLatin(arr).endsWith(asLatin(args[0].val as Uint8Array)));
        case 'find': return heap.makeInt(asLatin(arr).indexOf(asLatin(args[0].val as Uint8Array)));
        case 'count': {
          if (args[0].type === 'int' || args[0].type === 'bool') {
            const target = Math.trunc(toNumber(args[0], line));
            return heap.makeInt(Array.from(arr).filter((b) => b === target).length);
          }
          const sub = asLatin(args[0].val as Uint8Array);
          const hay = asLatin(arr);
          if (!sub) return heap.makeInt(hay.length + 1);
          let cnt = 0, pos = 0;
          while ((pos = hay.indexOf(sub, pos)) !== -1) { cnt++; pos += sub.length; }
          return heap.makeInt(cnt);
        }
        case 'copy': return heap.makeBytes(new Uint8Array(arr), isMutable);
      }
      if (isMutable) {
        switch (method) {
          case 'append': {
            const b = Math.trunc(toNumber(args[0], line));
            if (b < 0 || b > 255) throw new PyError('ValueError', 'byte must be in range(0, 256)', line);
            const next = new Uint8Array(arr.length + 1);
            next.set(arr, 0); next[arr.length] = b; obj.val = next;
            return heap.makeNone();
          }
          case 'extend': {
            const extra = toIterable(args[0], line).map((x) => {
              const b = Math.trunc(toNumber(x, line));
              if (b < 0 || b > 255) throw new PyError('ValueError', 'byte must be in range(0, 256)', line);
              return b;
            });
            const next = new Uint8Array(arr.length + extra.length);
            next.set(arr, 0); next.set(extra, arr.length); obj.val = next;
            return heap.makeNone();
          }
          case 'pop': {
            if (arr.length === 0) throw new PyError('IndexError', 'pop from empty bytearray', line);
            let idx = args[0] ? Math.trunc(toNumber(args[0], line)) : arr.length - 1;
            if (idx < 0) idx += arr.length;
            if (idx < 0 || idx >= arr.length) throw new PyError('IndexError', 'pop index out of range', line);
            const popped = arr[idx];
            const next = new Uint8Array(arr.length - 1);
            next.set(arr.slice(0, idx), 0); next.set(arr.slice(idx + 1), idx); obj.val = next;
            return heap.makeInt(popped);
          }
          case 'clear': obj.val = new Uint8Array(0); return heap.makeNone();
          case 'reverse': arr.reverse(); return heap.makeNone();
        }
      }
    }
    if (obj.type === 'int' || obj.type === 'bool') {
      const n = Math.abs(obj.type === 'bool' ? (obj.val ? 1 : 0) : Math.trunc(Number(obj.val)));
      switch (method) {
        case 'bit_length': return heap.makeInt(n === 0 ? 0 : n.toString(2).length);
        case 'conjugate': return heap.makeInt(obj.type === 'bool' ? (obj.val ? 1 : 0) : Number(obj.val));
        case 'to_bytes': {
          const length = args[0] ? Math.trunc(toNumber(args[0], line)) : 1;
          const order = args[1] ? pyStr(args[1]) : 'big';
          const out = new Uint8Array(Math.max(0, length));
          let rem = obj.type === 'bool' ? (obj.val ? 1 : 0) : Math.trunc(Number(obj.val));
          for (let i = 0; i < out.length; i++) {
            out[order === 'little' ? i : out.length - 1 - i] = rem & 0xff;
            rem >>= 8;
          }
          return heap.makeBytes(out, false);
        }
      }
    }
    if (obj.type === 'float') {
      const n = Number(obj.val);
      switch (method) {
        case 'is_integer': return heap.makeBool(Number.isFinite(n) && Number.isInteger(n));
        case 'conjugate': return obj;
        case 'as_integer_ratio': {
          if (!Number.isFinite(n)) throw new PyError('OverflowError', 'cannot convert Infinity/NaN to integer ratio', line);
          if (Number.isInteger(n)) return heap.makeTuple([heap.makeInt(n), heap.makeInt(1)]);
          let den = 1, num = n;
          for (let k = 0; k < 24 && Math.abs(num - Math.round(num)) > 1e-12; k++) { num *= 2; den *= 2; }
          num = Math.round(num);
          const gcd = (x: number, y: number): number => (y === 0 ? Math.abs(x) : gcd(y, x % y));
          const g = gcd(num, den) || 1;
          return heap.makeTuple([heap.makeInt(num / g), heap.makeInt(den / g)]);
        }
      }
    }
    if (obj.type === 'complex' && method === 'conjugate') {
      const c = obj.val as PyComplexVal;
      return heap.makeComplex(c.real, -c.imag);
    }
    throw new PyError('AttributeError', `'${obj.type}' object has no attribute '${method}'`, line);
  }

  function describeTarget(t: TargetNode): string {
    if (t.kind === 'NameTarget') return t.name;
    if (t.kind === 'StarTarget') return `*${describeTarget(t.target)}`;
    if (t.kind === 'TupleTarget') return t.elements.map(describeTarget).join(', ');
    if (t.kind === 'AttrTarget') return `${t.object.kind === 'Name' ? t.object.name : 'obj'}.${t.attr}`;
    if (t.kind === 'SubscriptTarget' || t.kind === 'SubscriptSliceTarget') {
      return t.object.kind === 'Name' ? `${t.object.name}[...]` : 'container[...]';
    }
    return 'item';
  }

  function matchesPattern(subject: PyObj, pattern: ExprNode | null, isWildcard: boolean, env: Map<string, PyObj>, line: number): boolean {
    if (isWildcard) return true;
    if (!pattern) return false;
    // BitOr union pattern: case 200 | 201 | 202:
    if (pattern.kind === 'Binary' && pattern.op === '|') {
      return (
        matchesPattern(subject, pattern.left, false, env, line) ||
        matchesPattern(subject, pattern.right, false, env, line)
      );
    }
    if (pattern.kind === 'Tuple') {
      const subItems = toIterable(subject, line);
      if (subItems.length !== pattern.elements.length) return false;
      return pattern.elements.every((el, idx) => matchesPattern(subItems[idx], el, el.kind === 'Name' && el.name === '_', env, line));
    }
    if (pattern.kind === 'Literal') {
      const litGen = evalExpr(pattern, env);
      let step = litGen.next();
      while (!step.done) step = litGen.next();
      return pyEquals(subject, step.value);
    }
    if (pattern.kind === 'Name') {
      // Name capture binds variable!
      env.set(pattern.name, subject);
      return true;
    }
    const g = evalExpr(pattern, env);
    let step = g.next();
    while (!step.done) step = g.next();
    return pyEquals(subject, step.value);
  }

  function* execBlock(stmts: StmtNode[], env: Map<string, PyObj>, emitSteps = true): StmtGen {
    for (const stmt of stmts) {
      const sig = yield* execStmt(stmt, env, emitSteps);
      if (sig) return sig;
    }
  }

  function* execStmt(stmt: StmtNode, env: Map<string, PyObj>, emitSteps = true): StmtGen {
    const prevIds = snapshotVarIds(env);
    const outBefore = outputSoFar;
    const errBefore = stderrSoFar;
    currentFrame().line = stmt.line;

    switch (stmt.kind) {
      case 'Pass': {
        if (emitSteps) {
          const trace = emitStep(stmt.line, env, prevIds, `Line ${stmt.line}: pass — Python does nothing here and moves on.`, 'pass is a placeholder statement when Python expects an indented line.', 'control');
          yield { kind: 'step', trace };
        }
        return;
      }
      case 'Break':
        return new ControlSignal('break');
      case 'Continue':
        return new ControlSignal('continue');
      case 'Return': {
        const val = stmt.value ? yield* evalExpr(stmt.value, env) : heap.makeNone();
        if (emitSteps) {
          const trace = emitStep(stmt.line, env, prevIds, `Line ${stmt.line}: Returned ${pyRepr(val)} from ${currentFrame().frameName}().`, 'return exits the current function and sends its result back to the caller.', 'control');
          yield { kind: 'step', trace };
        }
        return new ControlSignal('return', val);
      }
      case 'Yield': {
        const val = stmt.value ? yield* evalExpr(stmt.value, env) : heap.makeNone();
        if (emitSteps) {
          const trace = emitStep(stmt.line, env, prevIds, `Line ${stmt.line}: Yielded ${pyRepr(val)}.`, 'yield pauses a generator function and produces one item at a time.', 'control');
          yield { kind: 'step', trace };
        }
        return;
      }
      case 'Global': {
        const f = currentFrame();
        stmt.names.forEach((n) => f.globalNames.add(n));
        if (emitSteps) {
          const trace = emitStep(stmt.line, env, prevIds, `Line ${stmt.line}: Marked ${stmt.names.join(', ')} as global inside this function.`, 'global tells Python to read and update the module-level variable instead of creating a new local one.', 'control');
          yield { kind: 'step', trace };
        }
        return;
      }
      case 'Nonlocal': {
        const f = currentFrame();
        stmt.names.forEach((n) => f.nonlocalNames.add(n));
        if (emitSteps) {
          const trace = emitStep(stmt.line, env, prevIds, `Line ${stmt.line}: Marked ${stmt.names.join(', ')} as nonlocal.`, 'nonlocal lets a nested function rebind a variable from its enclosing function scope.', 'control');
          yield { kind: 'step', trace };
        }
        return;
      }
      case 'Assert': {
        const ok = pyBool(yield* evalExpr(stmt.test, env));
        if (!ok) {
          const msg = stmt.message ? pyStr(yield* evalExpr(stmt.message, env)) : 'assertion failed';
          throw new PyError('AssertionError', msg, stmt.line);
        }
        if (emitSteps) {
          const trace = emitStep(stmt.line, env, prevIds, `Line ${stmt.line}: Assertion passed (condition is True).`, 'assert verifies that a condition holds true during execution.', 'control');
          yield { kind: 'step', trace };
        }
        return;
      }
      case 'Import': {
        const loadMod = (modName: string): PyObj => {
          const m = createSimulatedModule(modName, heap, simHelpers);
          if (!m) {
            throw new PyError('ModuleNotFoundError', `No module named '${modName}'`, stmt.line);
          }
          return m;
        };

        for (const item of stmt.names) {
          const bindName = item.alias || item.module;
          if (!stmt.fromModule) {
            const modObj = loadMod(item.module);
            if (!item.alias && item.module.includes('.')) {
              const rootName = item.module.split('.')[0];
              const rootMod = loadMod(rootName);
              env.set(rootName, rootMod);
            } else {
              env.set(bindName, modObj);
            }
          } else {
            const modObj = loadMod(stmt.fromModule);
            const attrs = (modObj.val as PyModuleVal).attrs;
            if (item.module === '*') {
              for (const [k, v] of Object.entries(attrs)) env.set(k, v);
            } else if (item.module in attrs) {
              env.set(bindName, attrs[item.module]);
            } else {
              throw new PyError('ImportError', `cannot import name '${item.module}' from '${stmt.fromModule}'`, stmt.line);
            }
          }
        }
        if (emitSteps) {
          const mods = stmt.names.map((n) => n.module).join(', ');
          const trace = emitStep(stmt.line, env, prevIds, `Line ${stmt.line}: Imported ${mods} so its tools are ready to use.`, `Python loads the ${stmt.fromModule || mods} module into memory.`, 'control');
          yield { kind: 'step', trace };
        }
        return;
      }
      case 'AnnAssign': {
        if (stmt.value) {
          const val = yield* evalExpr(stmt.value, env);
          assignName(stmt.name, val, env, stmt.line);
          if (emitSteps) {
            const trace = emitStep(stmt.line, env, prevIds, `Line ${stmt.line}: Assigned ${stmt.name} = ${pyRepr(val)} (${val.type}).`, 'Type hints document expected types while Python runs the assignment dynamically.', 'assign');
            yield { kind: 'step', trace };
          }
        }
        return;
      }
      case 'Assign': {
        const value = yield* evalExpr(stmt.value, env);
        for (const group of stmt.targets) {
          for (const tgt of group) {
            yield* bindTarget(tgt, value, env);
          }
        }
        if (emitSteps) {
          let narration = '';
          let explainMore = '';
          let kind: TraceStep['eventKind'] = 'assign';
          const flatTargets = stmt.targets.flat();
          if (stmt.targets.length > 1) {
            const names = flatTargets.map(describeTarget).join(', ');
            kind = 'alias';
            narration = `Line ${stmt.line}: Python points ${names} to the exact same ${value.type} object (${pyRepr(value)}) with id ${value.id}.`;
            explainMore = `Chained assignment (= ... =) evaluates the right-hand value once and attaches multiple name tags to that single object in memory.`;
          } else if (flatTargets.length === 1 && flatTargets[0].kind === 'TupleTarget') {
            const names = flatTargets[0].elements.map(describeTarget);
            const isSwap =
              stmt.value.kind === 'Tuple' &&
              stmt.value.elements.every((e) => e.kind === 'Name') &&
              names.every((n) => stmt.value.kind === 'Tuple' && stmt.value.elements.some((e) => e.kind === 'Name' && e.name === n));
            kind = isSwap ? 'swap' : 'unpack';
            narration = isSwap
              ? `Line ${stmt.line}: Swapped ${names.join(' and ')} cleanly in one step — Python evaluated the right side first before reattaching the tags.`
              : `Line ${stmt.line}: Unpacked ${pyRepr(value)} into ${names.join(', ')}.`;
            explainMore = isSwap
              ? 'Because Python builds the right-hand tuple before binding the left-hand names, swapping needs no temporary third variable!'
              : 'Tuple/list unpacking matches each item on the right to each name on the left (and * collects leftovers into a list).';
          } else if (flatTargets.length === 1 && (flatTargets[0].kind === 'SubscriptTarget' || flatTargets[0].kind === 'SubscriptSliceTarget')) {
            const containerName = flatTargets[0].object.kind === 'Name' ? flatTargets[0].object.name : 'container';
            const containerObj = env.get(containerName);
            kind = 'reassign';
            narration = `Line ${stmt.line}: Mutated "${containerName}" in place — now ${containerObj ? pyRepr(containerObj) : pyRepr(value)} (same id ${containerObj?.id ?? ''}).`;
            explainMore = `Mutable containers let you update entries without changing their object ID.`;
          } else {
            const targetName = describeTarget(flatTargets[0]);
            const hadBefore = prevIds.has(targetName);
            const oldId = prevIds.get(targetName);
            if (stmt.value.kind === 'Name') {
              kind = 'alias';
              narration = `Line ${stmt.line}: "${targetName}" now points to the same ${value.type} object (${pyRepr(value)}) as "${stmt.value.name}".`;
              explainMore = `No copy was made! Both names share object id ${value.id}.`;
            } else if (hadBefore) {
              kind = 'reassign';
              narration = `Line ${stmt.line}: Moved the "${targetName}" tag to ${pyRepr(value)} (${value.type}). Memory id changed from ${oldId} to ${value.id}.`;
              explainMore = `Reassigning moves the name tag onto the new object in memory.`;
            } else {
              kind = 'assign';
              narration = `Line ${stmt.line}: Created tag "${targetName}" and attached it to ${pyRepr(value)} (type ${value.type}, id ${value.id}).`;
              explainMore = `Writing ${targetName} = ... creates the name tag and links it to the object in memory.`;
            }
          }
          const trace = emitStep(stmt.line, env, prevIds, narration, explainMore, kind);
          if (flatTargets.length === 1 && (flatTargets[0].kind === 'SubscriptTarget' || flatTargets[0].kind === 'SubscriptSliceTarget') && flatTargets[0].object.kind === 'Name') {
            const cName = flatTargets[0].object.name;
            if (!trace.changedNames.includes(cName)) trace.changedNames.push(cName);
            const vEntry = trace.variables.find((v) => v.name === cName);
            if (vEntry) vEntry.changed = true;
          }
          yield { kind: 'step', trace };
        }
        return;
      }
      case 'AugAssign': {
        const rightVal = yield* evalExpr(stmt.value, env);
        const baseOp = stmt.op.slice(0, -1);
        if (stmt.target.kind === 'NameTarget') {
          const tName = stmt.target.name;
          const cur = lookupName(tName, env, stmt.line);
          if (cur.type === 'list' && stmt.op === '+=') {
            (cur.val as PyObj[]).push(...toIterable(rightVal, stmt.line));
            if (emitSteps) {
              const trace = emitStep(
                stmt.line, env, prevIds,
                `Line ${stmt.line}: Extended list "${tName}" in place with += — now ${pyRepr(cur)} (same id ${cur.id}).`,
                `For a mutable list, += modifies the existing list in place like .extend(), so any alias sees the update too!`,
                'reassign'
              );
              if (!trace.changedNames.includes(tName)) trace.changedNames.push(tName);
              const vEntry = trace.variables.find((v) => v.name === tName);
              if (vEntry) vEntry.changed = true;
              yield { kind: 'step', trace };
            }
            return;
          }
          const nextVal = applyBinary(baseOp, cur, rightVal, stmt.line);
          assignName(tName, nextVal, env, stmt.line);
          if (emitSteps) {
            const trace = emitStep(
              stmt.line, env, prevIds,
              `Line ${stmt.line}: Updated "${tName}" with ${stmt.op} ${pyRepr(rightVal)} — now ${pyRepr(nextVal)} (${nextVal.type}).`,
              `${tName} ${stmt.op} ... updates the variable using ${baseOp}.`,
              'reassign'
            );
            yield { kind: 'step', trace };
          }
          return;
        }
        if (stmt.target.kind === 'AttrTarget') {
          const obj = yield* evalExpr(stmt.target.object, env);
          const attrName = mangleAttr(stmt.target.attr);
          if (obj.type === 'instance') {
            const inst = obj.val as PyInstanceVal;
            const cur = inst.attrs.get(attrName);
            if (!cur) throw new PyError('AttributeError', `'${inst.cls.name}' object has no attribute '${stmt.target.attr}'`, stmt.line);
            const nextVal = applyBinary(baseOp, cur, rightVal, stmt.line);
            inst.attrs.set(attrName, nextVal);
            if (emitSteps) {
              const trace = emitStep(stmt.line, env, prevIds, `Line ${stmt.line}: Updated attribute .${stmt.target.attr} to ${pyRepr(nextVal)}.`, 'Augmented attribute update.', 'reassign');
              yield { kind: 'step', trace };
            }
          }
          return;
        }
        if (stmt.target.kind === 'SubscriptTarget') {
          const container = yield* evalExpr(stmt.target.object, env);
          const key = yield* evalExpr(stmt.target.index, env);
          if (container.type === 'dict') {
            const map = container.val as Map<string, { key: PyObj; value: PyObj }>;
            const entry = map.get(pyHashKey(key));
            if (!entry) throw new PyError('KeyError', pyRepr(key), stmt.line);
            const nextVal = applyBinary(baseOp, entry.value, rightVal, stmt.line);
            map.set(pyHashKey(key), { key, value: nextVal });
          } else if (container.type === 'list') {
            const arr = container.val as PyObj[];
            let idx = Math.trunc(toNumber(key, stmt.line));
            if (idx < 0) idx += arr.length;
            arr[idx] = applyBinary(baseOp, arr[idx], rightVal, stmt.line);
          }
          if (emitSteps) {
            const trace = emitStep(stmt.line, env, prevIds, `Line ${stmt.line}: Updated item in place with ${stmt.op}.`, 'Container item augmented assignment.', 'reassign');
            yield { kind: 'step', trace };
          }
        }
        return;
      }
      case 'Del': {
        const deleted: string[] = [];
        for (const t of stmt.targets) {
          if (t.kind === 'NameTarget') {
            if (!env.has(t.name)) throw new PyError('NameError', `name '${t.name}' is not defined`, stmt.line);
            env.delete(t.name);
            deleted.push(t.name);
          } else if (t.kind === 'SubscriptTarget') {
            const obj = yield* evalExpr(t.object, env);
            const idx = yield* evalExpr(t.index, env);
            if (obj.type === 'list') {
              const arr = obj.val as PyObj[];
              let i = Math.trunc(toNumber(idx, stmt.line));
              if (i < 0) i += arr.length;
              if (i < 0 || i >= arr.length) throw new PyError('IndexError', 'list assignment index out of range', stmt.line);
              arr.splice(i, 1);
            } else if (obj.type === 'dict') {
              const map = obj.val as Map<string, { key: PyObj; value: PyObj }>;
              const hk = pyHashKey(idx);
              if (!map.has(hk)) throw new PyError('KeyError', pyRepr(idx), stmt.line);
              map.delete(hk);
            } else {
              throw new PyError('TypeError', `'${obj.type}' object does not support item deletion`, stmt.line);
            }
          } else if (t.kind === 'SubscriptSliceTarget') {
            const obj = yield* evalExpr(t.object, env);
            if (obj.type !== 'list') throw new PyError('TypeError', `'${obj.type}' object does not support slice deletion`, stmt.line);
            const arr = obj.val as PyObj[];
            const len = arr.length;
            let start = t.lower ? Math.trunc(toNumber(yield* evalExpr(t.lower, env), stmt.line)) : 0;
            let stop = t.upper ? Math.trunc(toNumber(yield* evalExpr(t.upper, env), stmt.line)) : len;
            if (start < 0) start += len;
            if (stop < 0) stop += len;
            arr.splice(Math.max(0, Math.min(start, len)), Math.max(0, Math.min(stop, len) - Math.max(0, Math.min(start, len))));
          }
        }
        if (emitSteps) {
          const msg = deleted.length > 0
            ? `Line ${stmt.line}: Removed name tag ${deleted.map((n) => `"${n}"`).join(', ')} with del. Using it later will raise NameError.`
            : `Line ${stmt.line}: Deleted item(s) in place using del.`;
          const trace = emitStep(stmt.line, env, prevIds, msg, 'del removes a variable label or deletes items from a mutable container.', 'del', '', '', deleted);
          yield { kind: 'step', trace };
        }
        return;
      }
      case 'ExprStmt': {
        const val = yield* evalExpr(stmt.expr, env);
        const outDelta = outputSoFar.slice(outBefore.length);
        const errDelta = stderrSoFar.slice(errBefore.length);
        if (emitSteps) {
          const isPrint = outDelta.length > 0 || errDelta.length > 0;
          const isInput = stmt.expr.kind === 'Call' && stmt.expr.func.kind === 'Name' && stmt.expr.func.name === 'input';
          const isMutatingAttr =
            stmt.expr.kind === 'Call' &&
            stmt.expr.func.kind === 'Attribute' &&
            stmt.expr.func.object.kind === 'Name' &&
            ['append', 'extend', 'insert', 'pop', 'remove', 'clear', 'reverse', 'sort', 'update', 'popitem', 'setdefault', 'add', 'discard'].includes(stmt.expr.func.attr);
          const mutatedName =
            isMutatingAttr && stmt.expr.kind === 'Call' && stmt.expr.func.kind === 'Attribute' && stmt.expr.func.object.kind === 'Name'
              ? stmt.expr.func.object.name
              : null;
          const mutatedMethod =
            isMutatingAttr && stmt.expr.kind === 'Call' && stmt.expr.func.kind === 'Attribute'
              ? stmt.expr.func.attr
              : '';
          const mutatedObj = mutatedName ? env.get(mutatedName) : undefined;
          const narration = isPrint
            ? `Line ${stmt.line}: Printed ${JSON.stringify(outDelta.replace(/\n$/, ''))} to the console.`
            : isInput
            ? `Line ${stmt.line}: Collected text input from the learner.`
            : mutatedName && mutatedObj
            ? `Line ${stmt.line}: Mutated "${mutatedName}" in place with .${mutatedMethod}() — now ${pyRepr(mutatedObj)} (same id ${mutatedObj.id}).`
            : `Line ${stmt.line}: Evaluated expression -> ${pyRepr(val)} (${val.type}).`;
          const explainMore = isPrint
            ? 'print() converts each argument to text with str(), joins them with sep, and ends with end.'
            : mutatedName
            ? `This method changed the ${mutatedObj?.type ?? 'container'} right inside memory without changing its object ID.`
            : 'An expression was evaluated and returned a value.';
          const trace = emitStep(stmt.line, env, prevIds, narration, explainMore, isPrint ? 'print' : 'expr', outDelta, errDelta);
          if (mutatedName) {
            if (!trace.changedNames.includes(mutatedName)) trace.changedNames.push(mutatedName);
            const vEntry = trace.variables.find((v) => v.name === mutatedName);
            if (vEntry) vEntry.changed = true;
          }
          yield { kind: 'step', trace };
        }
        return;
      }
      case 'If': {
        let taken = false;
        const checks: Array<{ label: string; result: boolean; selected: boolean }> = [];
        for (let idx = 0; idx < stmt.branches.length; idx++) {
          const br = stmt.branches[idx];
          const cond = yield* evalExpr(br.test, env);
          const isTrue = pyBool(cond);
          checks.push({ label: idx === 0 ? `if (line ${stmt.line})` : `elif #${idx}`, result: isTrue, selected: isTrue && !taken });
          if (isTrue) {
            pendingDecisionTrace = { kind: 'if', conditionText: (sourceLines[stmt.line - 1] ?? '').trim(), branches: checks };
            if (emitSteps) {
              const trace = emitStep(stmt.line, env, prevIds, `Line ${stmt.line}: Condition was True, so Python enters this branch.`, 'if checks whether the condition evaluates to True.', 'control');
              yield { kind: 'step', trace };
            }
            const sig = yield* execBlock(br.body, env, emitSteps);
            taken = true;
            if (sig) return sig;
            break;
          }
        }
        if (!taken && stmt.elseBody.length > 0) {
          checks.push({ label: 'else', result: true, selected: true });
          pendingDecisionTrace = { kind: 'if', conditionText: (sourceLines[stmt.line - 1] ?? '').trim(), branches: checks };
          if (emitSteps) {
            const trace = emitStep(stmt.line, env, prevIds, `Line ${stmt.line}: Condition was False, so Python runs the else branch.`, 'else runs when none of the earlier conditions matched.', 'control');
            yield { kind: 'step', trace };
          }
          const sig = yield* execBlock(stmt.elseBody, env, emitSteps);
          if (sig) return sig;
        } else if (!taken && emitSteps) {
          pendingDecisionTrace = { kind: 'if', conditionText: (sourceLines[stmt.line - 1] ?? '').trim(), branches: checks };
          const trace = emitStep(stmt.line, env, prevIds, `Line ${stmt.line}: Condition was False — skipping if block.`, 'Neither if nor any elif matched.', 'control');
          yield { kind: 'step', trace };
        }
        return;
      }
      case 'Match': {
        const subject = yield* evalExpr(stmt.subject, env);
        const branches: Array<{ label: string; result: boolean; selected: boolean }> = [];
        for (let i = 0; i < stmt.cases.length; i++) {
          const c = stmt.cases[i];
          const caseEnv = new Map(env);
          let matched = matchesPattern(subject, c.pattern, c.isWildcard, caseEnv, stmt.line);
          if (matched && c.guard) {
            matched = pyBool(yield* evalExpr(c.guard, caseEnv));
          }
          branches.push({ label: c.isWildcard ? 'case _' : `case #${i + 1}`, result: matched, selected: matched });
          if (matched) {
            for (const [k, v] of caseEnv.entries()) env.set(k, v);
            pendingDecisionTrace = { kind: 'match', conditionText: `match ${pyRepr(subject)}`, branches };
            if (emitSteps) {
              const trace = emitStep(stmt.line, env, prevIds, `Line ${stmt.line}: Matched pattern against ${pyRepr(subject)}.`, 'match/case tests patterns top-to-bottom and runs the first case that fits.', 'control');
              yield { kind: 'step', trace };
            }
            const sig = yield* execBlock(c.body, env, emitSteps);
            if (sig) return sig;
            break;
          }
        }
        return;
      }
      case 'While': {
        let iter = 0;
        let broke = false;
        while (true) {
          const cond = yield* evalExpr(stmt.test, env);
          if (!pyBool(cond)) break;
          currentLoopState = { kind: 'while', iteration: iter++, line: stmt.line, status: 'running' };
          if (emitSteps) {
            const trace = emitStep(stmt.line, env, prevIds, `Line ${stmt.line}: while condition is True (iteration ${iter}) — running loop body.`, 'while repeats its block as long as the condition stays True.', 'control');
            yield { kind: 'step', trace };
          }
          const sig = yield* execBlock(stmt.body, env, emitSteps);
          if (sig?.kind === 'break') {
            broke = true;
            currentLoopState = { kind: 'while', iteration: iter, line: stmt.line, status: 'break' };
            break;
          }
          if (sig?.kind === 'return') {
            currentLoopState = undefined;
            return sig;
          }
        }
        if (!broke && stmt.elseBody && stmt.elseBody.length > 0) {
          currentLoopState = { kind: 'while', iteration: iter, line: stmt.line, status: 'completed' };
          const sig = yield* execBlock(stmt.elseBody, env, emitSteps);
          currentLoopState = undefined;
          if (sig) return sig;
        }
        currentLoopState = undefined;
        return;
      }
      case 'For': {
        const iterObj = yield* evalExpr(stmt.iter, env);
        const items = toIterable(iterObj, stmt.line);
        let broke = false;
        for (let idx = 0; idx < items.length; idx++) {
          const item = items[idx];
          yield* bindTarget(stmt.target, item, env);
          currentLoopState = {
            kind: 'for',
            iteration: idx + 1,
            totalItems: items.length,
            currentItem: pyRepr(item),
            line: stmt.line,
            status: 'running',
          };
          if (emitSteps) {
            const trace = emitStep(stmt.line, env, prevIds, `Line ${stmt.line}: Loop picks item ${idx + 1}/${items.length}: ${pyRepr(item)} (${item.type}).`, 'for loops walk through each element of a sequence one by one.', 'control');
            yield { kind: 'step', trace };
          }
          const sig = yield* execBlock(stmt.body, env, emitSteps);
          if (sig?.kind === 'break') {
            broke = true;
            currentLoopState = { kind: 'for', iteration: idx + 1, totalItems: items.length, currentItem: pyRepr(item), line: stmt.line, status: 'break' };
            break;
          }
          if (sig?.kind === 'return') {
            currentLoopState = undefined;
            return sig;
          }
        }
        if (!broke && stmt.elseBody && stmt.elseBody.length > 0) {
          currentLoopState = { kind: 'for', iteration: items.length, totalItems: items.length, line: stmt.line, status: 'completed' };
          const sig = yield* execBlock(stmt.elseBody, env, emitSteps);
          currentLoopState = undefined;
          if (sig) return sig;
        }
        currentLoopState = undefined;
        return;
      }
      case 'Def': {
        const rawDefs: DefParam[] = stmt.paramDefs ?? stmt.params.map((name) => ({ name }));
        const paramDefs: PyParamDef[] = [];
        for (const p of rawDefs) {
          paramDefs.push({
            name: p.name,
            defaultObj: p.defaultVal ? yield* evalExpr(p.defaultVal, env) : undefined,
            isStarArgs: p.isStarArgs,
            isKwArgs: p.isKwArgs,
            kwOnly: p.kwOnly,
          });
        }
        let docstring: string | undefined;
        if (stmt.body[0]?.kind === 'ExprStmt' && stmt.body[0].expr.kind === 'Literal' && stmt.body[0].expr.pyType === 'str') {
          docstring = String(stmt.body[0].expr.value);
        }
        const closureSnapshot = env;
        const parentEnclosing = [...currentFrame().enclosingEnvs];
        if (env !== globals && !parentEnclosing.includes(env)) parentEnclosing.push(env);
        const freeVars: string[] = [];
        for (const [k, v] of env.entries()) {
          if (!isHiddenInternal(k, v) && !paramDefs.some((p) => p.name === k) && k !== stmt.name) {
            freeVars.push(k);
          }
        }
        let fnObj: PyObj = heap.makeFunction({
          name: stmt.name,
          params: stmt.params,
          paramDefs,
          body: stmt.body,
          isGenerator: astContainsYield(stmt.body),
          closure: closureSnapshot,
          enclosingEnvs: parentEnclosing,
          freeVars,
          docstring,
        });

        const decNames: string[] = [];
        if (stmt.decorators && stmt.decorators.length > 0) {
          for (let d = stmt.decorators.length - 1; d >= 0; d--) {
            const decExpr = stmt.decorators[d];
            decNames.push((sourceLines[decExpr.line - 1] ?? '@decorator').trim());
            const decFn = yield* evalExpr(decExpr, env);
            fnObj = yield* callPyObjectGen(decFn, [fnObj], {}, decExpr.line, false);
          }
          pendingDecoratorChain = { targetName: stmt.name, decorators: decNames.reverse() };
        }
        assignName(stmt.name, fnObj, env, stmt.line);
        if (emitSteps) {
          const decMsg = decNames.length > 0 ? ` (wrapped with ${decNames.join(', ')})` : '';
          const trace = emitStep(stmt.line, env, prevIds, `Line ${stmt.line}: Defined function ${stmt.name}(${stmt.params.join(', ')})${decMsg}.`, 'def stores a reusable function in memory; decorators wrap or enhance it right when defined.', 'assign');
          yield { kind: 'step', trace };
        }
        return;
      }
      case 'ClassDef': {
        const bases: PyClassVal[] = [];
        for (const b of stmt.bases) {
          const baseVal = yield* evalExpr(b, env);
          if (baseVal.type === 'class') bases.push(baseVal.val as PyClassVal);
        }
        const methods = new Map<string, PyObj>();
        const classAttrs = new Map<string, PyObj>();
        const fields: string[] = [];
        const classEnv = new Map(env);
        const clsVal: PyClassVal = {
          name: stmt.name,
          bases,
          methods,
          classAttrs,
        };
        for (const s of stmt.body) {
          if (s.kind === 'Def') {
            yield* execStmt(s, classEnv, false);
            const m = classEnv.get(s.name);
            if (m) {
              if (m.type === 'function' && 'body' in (m.val as PyFunctionVal)) {
                (m.val as PyFunctionVal).ownerClass = clsVal;
                if ((m.val as PyFunctionVal).setterFn?.type === 'function') {
                  ((m.val as PyFunctionVal).setterFn!.val as PyFunctionVal).ownerClass = clsVal;
                }
              }
              methods.set(s.name, m);
            }
          } else if (s.kind === 'AnnAssign') {
            fields.push(s.name);
            if (s.value) {
              const v = yield* evalExpr(s.value, classEnv);
              classEnv.set(s.name, v);
              classAttrs.set(s.name, v);
            }
          } else if (s.kind === 'Assign') {
            yield* execStmt(s, classEnv, false);
            for (const grp of s.targets) {
              for (const t of grp) {
                if (t.kind === 'NameTarget') {
                  fields.push(t.name);
                  const v = classEnv.get(t.name);
                  if (v) classAttrs.set(t.name, v);
                }
              }
            }
          }
        }
        if (fields.length > 0) clsVal.fields = fields;
        let clsObj: PyObj = heap.makeClass(clsVal);
        if (stmt.decorators && stmt.decorators.length > 0) {
          for (let d = stmt.decorators.length - 1; d >= 0; d--) {
            const decFn = yield* evalExpr(stmt.decorators[d], env);
            clsObj = yield* callPyObjectGen(decFn, [clsObj], {}, stmt.decorators[d].line, false);
          }
        }
        assignName(stmt.name, clsObj, env, stmt.line);
        if (emitSteps) {
          const trace = emitStep(stmt.line, env, prevIds, `Line ${stmt.line}: Defined blueprint class ${stmt.name}.`, 'class creates a reusable template combining attributes (data) and methods (actions).', 'assign');
          yield { kind: 'step', trace };
        }
        return;
      }
      case 'With': {
        const opened: PyObj[] = [];
        for (const item of stmt.items) {
          const res = yield* evalExpr(item.expr, env);
          opened.push(res);
          if (item.alias) assignName(item.alias, res, env, stmt.line);
          if (res.type === 'instance') {
            const enterFn = findMethodOnClassChain((res.val as PyInstanceVal).cls, '__enter__');
            if (enterFn) {
              const entered = yield* callPyObjectGen(enterFn, [res], {}, stmt.line, false);
              if (item.alias) assignName(item.alias, entered, env, stmt.line);
            }
          }
        }
        if (emitSteps) {
          const trace = emitStep(stmt.line, env, prevIds, `Line ${stmt.line}: Entered with-block context manager.`, 'with automatically opens the resource and guarantees cleanup when leaving the block.', 'control');
          yield { kind: 'step', trace };
        }
        try {
          const sig = yield* execBlock(stmt.body, env, emitSteps);
          if (sig) return sig;
        } finally {
          for (const res of opened.reverse()) {
            if (res.type === 'FileIO') {
              (res.val as { closed: boolean }).closed = true;
            } else if (res.type === 'instance') {
              const exitFn = findMethodOnClassChain((res.val as PyInstanceVal).cls, '__exit__');
              if (exitFn) yield* callPyObjectGen(exitFn, [res, heap.makeNone(), heap.makeNone(), heap.makeNone()], {}, stmt.line, false);
            }
          }
        }
        return;
      }
      case 'Try': {
        let threw = false;
        let caughtErr: PyError | null = null;
        try {
          const sig = yield* execBlock(stmt.body, env, emitSteps);
          if (sig) return sig;
        } catch (err) {
          threw = true;
          if (err instanceof PyError) {
            caughtErr = err;
            activeRaisedError = err;
            let handled = false;
            for (const h of stmt.handlers) {
              const matchesAny =
                !h.excType ||
                matchesExceptionHierarchy(err.errorType, h.excType, err.excClass) ||
                (h.excTypes ? h.excTypes.some((et) => matchesExceptionHierarchy(err.errorType, et, err.excClass)) : false);
              if (matchesAny) {
                if (h.alias) env.set(h.alias, heap.makeException(err.errorType, err.message, err.excClass));
                pendingExceptionPath.push({
                  stage: 'caught',
                  errorType: err.errorType,
                  message: err.message,
                  line: err.line,
                });
                if (emitSteps) {
                  const trace = emitStep(stmt.line, env, prevIds, `Line ${stmt.line}: Caught ${err.errorType} safely in except block.`, 'try/except catches errors cleanly instead of crashing.', 'control');
                  yield { kind: 'step', trace };
                }
                const sig = yield* execBlock(h.body, env, emitSteps);
                handled = true;
                activeRaisedError = null;
                if (sig) return sig;
                break;
              }
            }
            if (!handled) {
              pendingExceptionPath.push({ stage: 'raised', errorType: err.errorType, message: err.message, line: err.line });
              throw err;
            }
          } else {
            throw err;
          }
        } finally {
          if (!threw && !caughtErr && stmt.elseBody && stmt.elseBody.length > 0) {
            const sig = yield* execBlock(stmt.elseBody, env, emitSteps);
            if (sig) return sig;
          }
          if (stmt.finallyBody.length > 0) {
            pendingExceptionPath.push({ stage: 'finally', line: stmt.line });
            yield* execBlock(stmt.finallyBody, env, emitSteps);
          }
        }
        return;
      }
      case 'Raise': {
        if (!stmt.message && activeRaisedError) {
          throw activeRaisedError;
        }
        const msgObj = stmt.message ? yield* evalExpr(stmt.message, env) : null;
        if (msgObj?.type === 'exception') {
          const ex = msgObj.val as PyExceptionVal;
          throw new PyError(ex.errorType, ex.message || ex.errorType, stmt.line, ex.excClass);
        }
        if (msgObj?.type === 'class') {
          const cls = msgObj.val as PyClassVal;
          if (isClassSubclassOf(cls, 'BaseException')) {
            throw new PyError(cls.name, cls.name, stmt.line, cls);
          }
        }
        if (msgObj?.type === 'instance') {
          const inst = msgObj.val as PyInstanceVal;
          if (isClassSubclassOf(inst.cls, 'BaseException')) {
            const msgAttr = inst.attrs.get('message');
            const argsAttr = inst.attrs.get('args');
            let msgText = '';
            if (msgAttr && pyStr(msgAttr)) {
              msgText = pyStr(msgAttr);
            } else if (argsAttr?.type === 'tuple' && (argsAttr.val as PyObj[]).length > 0) {
              msgText = (argsAttr.val as PyObj[]).map((a) => pyStr(a)).join(', ');
            }
            throw new PyError(inst.cls.name, msgText || inst.cls.name, stmt.line, inst.cls);
          }
          throw new PyError('TypeError', 'exceptions must derive from BaseException', stmt.line);
        }
        throw new PyError('RuntimeError', msgObj ? pyStr(msgObj) : 'raised error', stmt.line);
      }
    }
  }

  let deepestLine = 1;
  try {
    const ast = parsePython(source);
    yield* execBlock(ast, globals, true);
    yield {
      kind: 'done',
      steps,
      finalOutput: outputSoFar,
      finalStderr: stderrSoFar,
    };
  } catch (err) {
    if (err instanceof PyError) {
      deepestLine = err.line;
      const friendly = translatePythonError(err.errorType, err.message, err.line);
      friendly.traceback = err.capturedTraceback ?? buildTraceback(deepestLine);
      yield {
        kind: 'error',
        error: friendly,
        steps,
        finalOutput: outputSoFar,
      };
      return;
    }
    const friendly = translatePythonError('RuntimeError', err instanceof Error ? err.message : String(err), deepestLine);
    friendly.traceback = buildTraceback(deepestLine);
    yield {
      kind: 'error',
      error: friendly,
      steps,
      finalOutput: outputSoFar,
    };
  }
}
