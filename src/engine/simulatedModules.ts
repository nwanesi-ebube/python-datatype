import {
  handleMockApiRequest,
  MOCK_WEBSITES,
  simulatedApiState,
} from '../data/mockSandboxData';
import { virtualFs } from '../utils/virtualFs';
import {
  MemoryHeap,
  PyClassVal,
  PyDataFrameVal,
  PyDateTimeVal,
  PyError,
  PyFileIOVal,
  PyFunctionVal,
  PyInstanceVal,
  PyMatchVal,
  PyNdArrayVal,
  PyObj,
  PySeriesVal,
  PyTimeDeltaVal,
  pyBool,
  pyEquals,
  pyHashKey,
  pyRepr,
  pyStr,
} from './pyValues';

export interface SimModuleHelpers {
  toIterable: (obj: PyObj, line: number) => PyObj[];
  toNumber: (obj: PyObj, line: number) => number;
  appendOutput: (text: string) => void;
  setSceneHint: (hintPatch: Record<string, unknown>) => void;
  callCallable: (fnObj: PyObj, args: PyObj[], kwargs: Record<string, PyObj>, line: number) => PyObj;
}

interface ParsedHtmlNode {
  tag: string;
  attrs: Record<string, string>;
  text: string;
  children: ParsedHtmlNode[];
  parent?: ParsedHtmlNode | null;
}

function parseSimpleHtml(html: string): ParsedHtmlNode {
  const root: ParsedHtmlNode = { tag: 'document', attrs: {}, text: '', children: [], parent: null };
  const stack: ParsedHtmlNode[] = [root];
  const tokenRe = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)([^>]*?)(\/?)>|([^<]+)/g;
  const selfClosing = new Set(['meta', 'link', 'img', 'br', 'hr', 'input']);
  let m: RegExpExecArray | null;

  while ((m = tokenRe.exec(html)) !== null) {
    if (m[5] !== undefined) {
      const txt = m[5].replace(/\s+/g, ' ').trim();
      if (txt) {
        const cur = stack[stack.length - 1];
        cur.text = cur.text ? `${cur.text} ${txt}` : txt;
      }
      continue;
    }
    const isClose = m[1] === '/';
    const tag = m[2].toLowerCase();
    const attrStr = m[3] || '';
    const isSelf = m[4] === '/' || selfClosing.has(tag);

    if (isClose) {
      for (let i = stack.length - 1; i >= 1; i--) {
        if (stack[i].tag === tag) {
          stack.length = i;
          break;
        }
      }
      continue;
    }

    const attrs: Record<string, string> = {};
    const attrRe = /([a-zA-Z0-9_-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
    let am: RegExpExecArray | null;
    while ((am = attrRe.exec(attrStr)) !== null) {
      attrs[am[1].toLowerCase()] = am[2] ?? am[3] ?? am[4] ?? '';
    }

    const parentNode = stack[stack.length - 1];
    const node: ParsedHtmlNode = { tag, attrs, text: '', children: [], parent: parentNode };
    parentNode.children.push(node);
    if (!isSelf) {
      stack.push(node);
    }
  }

  const collectText = (n: ParsedHtmlNode): string => {
    const parts: string[] = [];
    if (n.text) parts.push(n.text);
    for (const c of n.children) {
      const ct = collectText(c);
      if (ct) parts.push(ct);
    }
    return parts.join(' ').replace(/\s+/g, ' ').trim();
  };

  const assignFullText = (n: ParsedHtmlNode) => {
    for (const c of n.children) assignFullText(c);
    n.text = collectText(n);
  };
  assignFullText(root);
  return root;
}

function querySoupNodes(
  node: ParsedHtmlNode,
  tagName?: string,
  classFilter?: string,
  idFilter?: string,
  attrFilters?: Record<string, string>
): ParsedHtmlNode[] {
  const results: ParsedHtmlNode[] = [];
  const walk = (n: ParsedHtmlNode) => {
    for (const c of n.children) {
      const tagOk = !tagName || c.tag === tagName.toLowerCase();
      const classOk =
        !classFilter ||
        (c.attrs.class ?? '')
          .split(/\s+/)
          .filter(Boolean)
          .includes(classFilter);
      const idOk = !idFilter || c.attrs.id === idFilter;
      const attrsOk =
        !attrFilters ||
        Object.entries(attrFilters).every(([k, v]) =>
          v === '' ? k in c.attrs : c.attrs[k.toLowerCase()] === v
        );
      if (tagOk && classOk && idOk && attrsOk) {
        results.push(c);
      }
      walk(c);
    }
  };
  walk(node);
  return results;
}

function matchesSimpleSelector(c: ParsedHtmlNode, part: string): boolean {
  let work = part.trim();
  if (!work) return false;
  let attrKey: string | undefined;
  let attrVal: string | undefined;
  const attrM = work.match(/\[([a-zA-Z0-9_-]+)(?:=["']?([^"'\]]+)["']?)?\]$/);
  if (attrM) {
    attrKey = attrM[1].toLowerCase();
    attrVal = attrM[2];
    work = work.slice(0, attrM.index);
  }
  let tag: string | undefined;
  let cls: string | undefined;
  let id: string | undefined;
  const clsIdx = work.indexOf('.');
  const idIdx = work.indexOf('#');
  if (clsIdx !== -1) {
    tag = clsIdx > 0 ? work.slice(0, clsIdx) : undefined;
    cls = work.slice(clsIdx + 1);
  } else if (idIdx !== -1) {
    tag = idIdx > 0 ? work.slice(0, idIdx) : undefined;
    id = work.slice(idIdx + 1);
  } else if (work) {
    tag = work;
  }
  const tagOk = !tag || c.tag === tag.toLowerCase();
  const classOk = !cls || (c.attrs.class ?? '').split(/\s+/).filter(Boolean).includes(cls);
  const idOk = !id || c.attrs.id === id;
  const attrOk = !attrKey || (attrVal === undefined ? attrKey in c.attrs : c.attrs[attrKey] === attrVal);
  return tagOk && classOk && idOk && attrOk;
}

function selectCssNodes(root: ParsedHtmlNode, selector: string): ParsedHtmlNode[] {
  const out: ParsedHtmlNode[] = [];
  const seen = new Set<ParsedHtmlNode>();
  for (const branch of selector.split(',')) {
    const tokens = branch.trim().replace(/\s*>\s*/g, ' > ').split(/\s+/).filter(Boolean);
    let current = [root];
    let directChildOnly = false;
    for (const token of tokens) {
      if (token === '>') {
        directChildOnly = true;
        continue;
      }
      const nextSet: ParsedHtmlNode[] = [];
      for (const ctx of current) {
        if (directChildOnly) {
          for (const child of ctx.children) {
            if (matchesSimpleSelector(child, token)) nextSet.push(child);
          }
        } else {
          const walk = (n: ParsedHtmlNode) => {
            for (const ch of n.children) {
              if (matchesSimpleSelector(ch, token)) nextSet.push(ch);
              walk(ch);
            }
          };
          walk(ctx);
        }
      }
      directChildOnly = false;
      current = nextSet;
    }
    for (const hit of current) {
      if (!seen.has(hit)) {
        seen.add(hit);
        out.push(hit);
      }
    }
  }
  return out;
}

function makeSoupTagInstance(node: ParsedHtmlNode, heap: MemoryHeap): PyObj {
  const cls: PyClassVal = {
    name: 'Tag',
    bases: [],
    methods: new Map(),
    classAttrs: new Map(),
  };
  const attrsMap = new Map<string, PyObj>();
  attrsMap.set('name', heap.makeStr(node.tag));
  attrsMap.set('text', heap.makeStr(node.text));
  attrsMap.set('string', heap.makeStr(node.text));
  const pyAttrDict = heap.makeDict(
    Object.entries(node.attrs).map(([k, v]) => [heap.makeStr(k), heap.makeStr(v)])
  );
  attrsMap.set('attrs', pyAttrDict);
  return heap.makeInstance({ cls, attrs: attrsMap, nativeData: { kind: 'bs4_tag', node } });
}

function pyToJs(obj: PyObj): unknown {
  switch (obj.type) {
    case 'NoneType':
      return null;
    case 'bool':
      return Boolean(obj.val);
    case 'int':
    case 'float':
      return Number(obj.val);
    case 'str':
      return String(obj.val);
    case 'list':
    case 'tuple':
      return (obj.val as PyObj[]).map(pyToJs);
    case 'dict': {
      const map = obj.val as Map<string, { key: PyObj; value: PyObj }>;
      const out: Record<string, unknown> = {};
      for (const e of map.values()) {
        out[pyStr(e.key)] = pyToJs(e.value);
      }
      return out;
    }
    case 'DataFrame': {
      const df = obj.val as PyDataFrameVal;
      return df.rows;
    }
    case 'ndarray':
      return (obj.val as PyNdArrayVal).data;
    default:
      return pyStr(obj);
  }
}

function jsToPy(val: unknown, heap: MemoryHeap): PyObj {
  if (val === null || val === undefined) return heap.makeNone();
  if (typeof val === 'boolean') return heap.makeBool(val);
  if (typeof val === 'number') {
    return Number.isInteger(val) ? heap.makeInt(val) : heap.makeFloat(val);
  }
  if (typeof val === 'string') return heap.makeStr(val);
  if (Array.isArray(val)) return heap.makeList(val.map((v) => jsToPy(v, heap)));
  if (typeof val === 'object') {
    const entries = Object.entries(val as Record<string, unknown>).map(
      ([k, v]): [PyObj, PyObj] => [heap.makeStr(k), jsToPy(v, heap)]
    );
    return heap.makeDict(entries);
  }
  return heap.makeStr(String(val));
}

function pyFlagsToJsFlags(flagVal: number): string {
  let flags = 'g';
  if (flagVal & 2) flags += 'i';
  if (flagVal & 8) flags += 'm';
  if (flagVal & 16) flags += 's';
  return flags;
}

function buildMatchObj(
  pattern: string,
  text: string,
  m: RegExpExecArray,
  heap: MemoryHeap
): PyObj {
  const start = m.index;
  const matchedText = m[0] ?? '';
  const end = start + matchedText.length;
  const groups = m.slice(1).map((g) => (g === undefined ? null : g));
  const namedGroups: Record<string, string | null> = {};
  if (m.groups) {
    for (const [k, v] of Object.entries(m.groups)) {
      namedGroups[k] = v === undefined ? null : v;
    }
  }
  return heap.makeMatch({
    pattern,
    text,
    matchedText,
    start,
    end,
    groups,
    namedGroups,
  });
}

function extractFlags(kwargs: Record<string, PyObj>, argPos?: PyObj, helpers?: SimModuleHelpers, line = 1): number {
  const f = kwargs.flags ?? argPos;
  if (!f || !helpers) return 0;
  return Math.trunc(helpers.toNumber(f, line));
}

function translatePythonRegex(pattern: string, flagsNum: number): string {
  let out = pattern;
  if (flagsNum & 64) {
    // Strip unescaped # comments and unescaped whitespace outside character classes for re.VERBOSE
    let cleaned = '';
    let inClass = false;
    let escaped = false;
    for (let i = 0; i < out.length; i++) {
      const ch = out[i];
      if (escaped) {
        cleaned += ch;
        escaped = false;
        continue;
      }
      if (ch === '\\') {
        cleaned += ch;
        escaped = true;
        continue;
      }
      if (ch === '[' && !inClass) {
        inClass = true;
        cleaned += ch;
        continue;
      }
      if (ch === ']' && inClass) {
        inClass = false;
        cleaned += ch;
        continue;
      }
      if (!inClass && ch === '#') {
        while (i < out.length && out[i] !== '\n') i++;
        continue;
      }
      if (!inClass && /\s/.test(ch)) continue;
      cleaned += ch;
    }
    out = cleaned;
  }
  out = out.replace(/\(\?P<([A-Za-z_]\w*)>/g, '(?<$1>');
  out = out.replace(/\(\?P=([A-Za-z_]\w*)\)/g, '\\k<$1>');
  return out;
}

function toJsRegex(pattern: string, flagsNum: number, globalMode: boolean, line: number): RegExp {
  try {
    let f = '';
    if (globalMode) f += 'g';
    if (flagsNum & 2) f += 'i';
    if (flagsNum & 8) f += 'm';
    if (flagsNum & 16) f += 's';
    return new RegExp(translatePythonRegex(pattern, flagsNum), f);
  } catch (err) {
    throw new PyError('ValueError', `invalid regular expression '${pattern}': ${err instanceof Error ? err.message : String(err)}`, line);
  }
}

export function createFileIOObject(path: string, mode: string, heap: MemoryHeap, line: number): PyObj {
  const norm = virtualFs.normalizePath(path);
  const cleanMode = mode.replace('b', '').replace('t', '') || 'r';
  if (virtualFs.isDir(norm)) {
    throw new PyError('IsADirectoryError', `[Errno 21] Is a directory: '${path}'`, line);
  }
  if (cleanMode.startsWith('r')) {
    let content = '';
    try {
      content = virtualFs.readFile(norm);
    } catch {
      throw new PyError('FileNotFoundError', `[Errno 2] No such file or directory: '${path}'`, line);
    }
    const lines = content === '' ? [] : content.split(/\r?\n/).map((l, idx, arr) => (idx < arr.length - 1 || content.endsWith('\n') ? l + '\n' : l));
    return heap.makeFileIO({
      path: norm,
      mode,
      lines,
      cursor: 0,
      buffer: content,
      closed: false,
    });
  }
  if (cleanMode.startsWith('x')) {
    if (virtualFs.exists(norm)) {
      throw new PyError('FileExistsError', `[Errno 17] File exists: '${path}'`, line);
    }
    virtualFs.writeFile(norm, '');
    return heap.makeFileIO({
      path: norm,
      mode,
      lines: [],
      cursor: 0,
      buffer: '',
      closed: false,
    });
  }
  if (cleanMode.startsWith('w')) {
    virtualFs.writeFile(norm, '');
    return heap.makeFileIO({
      path: norm,
      mode,
      lines: [],
      cursor: 0,
      buffer: '',
      closed: false,
    });
  }
  if (cleanMode.startsWith('a')) {
    let existing = '';
    try {
      existing = virtualFs.readFile(norm);
    } catch {
      existing = '';
    }
    if (!virtualFs.exists(norm)) {
      virtualFs.writeFile(norm, '');
    }
    return heap.makeFileIO({
      path: norm,
      mode,
      lines: existing === '' ? [] : existing.split(/\r?\n/).map((l, idx, arr) => (idx < arr.length - 1 || existing.endsWith('\n') ? l + '\n' : l)),
      cursor: existing.length,
      buffer: existing,
      closed: false,
    });
  }
  throw new PyError('ValueError', `invalid file mode: '${mode}'`, line);
}

const ZONE_OFFSETS_MIN: Record<string, number> = {
  UTC: 0,
  'Etc/UTC': 0,
  'Europe/London': 0,
  'Africa/Lagos': 60,
  'Europe/Paris': 60,
  'America/New_York': -300,
  'America/Los_Angeles': -480,
  'Asia/Tokyo': 540,
};

export function getTzOffsetMinutes(tzName?: string): number {
  if (!tzName) return 0;
  return ZONE_OFFSETS_MIN[tzName] ?? 0;
}

function dateValToEpochMs(d: PyDateTimeVal): number {
  const offsetMs = d.tzName ? getTzOffsetMinutes(d.tzName) * 60000 : 0;
  return Date.UTC(d.year, d.month - 1, d.day, d.hour, d.minute, d.second) - offsetMs;
}

function epochMsToDateVal(ms: number, kind: 'datetime' | 'date' | 'time', tzName?: string): PyDateTimeVal {
  const offsetMs = tzName ? getTzOffsetMinutes(tzName) * 60000 : 0;
  const dt = new Date(ms + offsetMs);
  return {
    kind,
    year: dt.getUTCFullYear(),
    month: dt.getUTCMonth() + 1,
    day: dt.getUTCDate(),
    hour: kind === 'datetime' || kind === 'time' ? dt.getUTCHours() : 0,
    minute: kind === 'datetime' || kind === 'time' ? dt.getUTCMinutes() : 0,
    second: kind === 'datetime' || kind === 'time' ? dt.getUTCSeconds() : 0,
    tzName,
  };
}

function isValidCalendarDate(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const check = new Date(Date.UTC(year, month - 1, day));
  return check.getUTCFullYear() === year && check.getUTCMonth() === month - 1 && check.getUTCDate() === day;
}

function formatStrftime(d: PyDateTimeVal, fmt: string): string {
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const shortMonths = months.map((m) => m.slice(0, 3));
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const shortDays = days.map((w) => w.slice(0, 3));
  const dt = new Date(Date.UTC(d.year, d.month - 1, d.day, d.hour, d.minute, d.second));
  const wd = dt.getUTCDay();
  const dayOfYear = Math.floor((Date.UTC(d.year, d.month - 1, d.day) - Date.UTC(d.year, 0, 1)) / 86400000) + 1;
  const pad2 = (n: number) => String(n).padStart(2, '0');
  const hour12 = d.hour % 12 === 0 ? 12 : d.hour % 12;
  return fmt
    .replace(/%Y/g, String(d.year).padStart(4, '0'))
    .replace(/%m/g, pad2(d.month))
    .replace(/%d/g, pad2(d.day))
    .replace(/%H/g, pad2(d.hour))
    .replace(/%I/g, pad2(hour12))
    .replace(/%M/g, pad2(d.minute))
    .replace(/%S/g, pad2(d.second))
    .replace(/%p/g, d.hour < 12 ? 'AM' : 'PM')
    .replace(/%j/g, String(dayOfYear).padStart(3, '0'))
    .replace(/%B/g, months[d.month - 1] ?? '')
    .replace(/%b/g, shortMonths[d.month - 1] ?? '')
    .replace(/%A/g, days[wd] ?? '')
    .replace(/%a/g, shortDays[wd] ?? '');
}

function parseStrptime(text: string, fmt: string | undefined, line: number): PyDateTimeVal {
  const cleanText = text.trim();
  if (!fmt) {
    const m = cleanText.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/);
    if (!m) throw new PyError('ValueError', `time data '${cleanText}' does not match format`, line);
    const y = +m[1], mo = +m[2], da = +m[3];
    if (!isValidCalendarDate(y, mo, da)) throw new PyError('ValueError', `day is out of range for month`, line);
    return { kind: 'datetime', year: y, month: mo, day: da, hour: m[4] ? +m[4] : 0, minute: m[5] ? +m[5] : 0, second: m[6] ? +m[6] : 0 };
  }
  const tokens: string[] = [];
  const escaped = fmt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%[YmdHIMS%BbpjAa]/g, (tok) => {
    if (tok === '%%') return '%';
    tokens.push(tok);
    switch (tok) {
      case '%Y': return '(\\d{4})';
      case '%m':
      case '%d':
      case '%H':
      case '%I':
      case '%M':
      case '%S': return '(\\d{1,2})';
      case '%j': return '(\\d{1,3})';
      case '%p': return '(AM|PM|am|pm)';
      case '%B':
      case '%b':
      case '%A':
      case '%a': return '([A-Za-z]+)';
      default: return '(.+?)';
    }
  });
  const m = cleanText.match(new RegExp(`^${escaped}$`));
  if (!m) {
    throw new PyError('ValueError', `time data '${cleanText}' does not match format '${fmt}'`, line);
  }
  const months = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
  const shortMonths = months.map((x) => x.slice(0, 3));
  let year = 1900, month = 1, day = 1, hour = 0, minute = 0, second = 0, isPm: boolean | null = null, hasHour12 = false;
  tokens.forEach((tok, i) => {
    const val = m[i + 1];
    if (tok === '%Y') year = +val;
    else if (tok === '%m') month = +val;
    else if (tok === '%d') day = +val;
    else if (tok === '%H') hour = +val;
    else if (tok === '%I') { hour = +val; hasHour12 = true; }
    else if (tok === '%M') minute = +val;
    else if (tok === '%S') second = +val;
    else if (tok === '%p') isPm = val.toUpperCase() === 'PM';
    else if (tok === '%B') {
      const idx = months.indexOf(val.toLowerCase());
      if (idx === -1) throw new PyError('ValueError', `time data '${cleanText}' does not match format '${fmt}'`, line);
      month = idx + 1;
    } else if (tok === '%b') {
      const idx = shortMonths.indexOf(val.toLowerCase());
      if (idx === -1) throw new PyError('ValueError', `time data '${cleanText}' does not match format '${fmt}'`, line);
      month = idx + 1;
    }
  });
  if (hasHour12 && isPm !== null) {
    if (isPm && hour < 12) hour += 12;
    if (!isPm && hour === 12) hour = 0;
  }
  if (!isValidCalendarDate(year, month, day) || hour > 23 || minute > 59 || second > 59) {
    throw new PyError('ValueError', `time data '${cleanText}' is out of calendar bounds`, line);
  }
  return { kind: 'datetime', year, month, day, hour, minute, second };
}

function buildPathObj(pathStr: string, heap: MemoryHeap): PyObj {
  const cls: PyClassVal = {
    name: 'Path',
    bases: [],
    methods: new Map(),
    classAttrs: new Map(),
  };
  const norm = virtualFs.normalizePath(pathStr);
  const base = norm === '/' ? '' : norm.split('/').pop() ?? '';
  const dotIdx = base.lastIndexOf('.');
  const stem = dotIdx > 0 ? base.slice(0, dotIdx) : base;
  const suffix = dotIdx > 0 ? base.slice(dotIdx) : '';
  const parentPath = norm === '/' ? '/' : norm.slice(0, norm.lastIndexOf('/')) || '/';

  const attrs = new Map<string, PyObj>();
  attrs.set('name', heap.makeStr(base));
  attrs.set('stem', heap.makeStr(stem));
  attrs.set('suffix', heap.makeStr(suffix));
  attrs.set('_raw', heap.makeStr(norm));
  if (parentPath !== norm) {
    attrs.set('_parentPath', heap.makeStr(parentPath));
  } else {
    attrs.set('_parentPath', heap.makeStr('/'));
  }
  return heap.makeInstance({ cls, attrs, nativeData: { kind: 'pathlib_path', path: norm } });
}

function makeCsvReaderRowList(content: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  for (const line of lines) {
    if (!line.trim()) continue;
    const row: string[] = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === delimiter && !inQuotes) {
        row.push(cur);
        cur = '';
      } else {
        cur += ch;
      }
    }
    row.push(cur);
    rows.push(row);
  }
  return rows;
}

const loggingStateByHeap = new WeakMap<MemoryHeap, { levelNum: number; logs: string[] }>();
function getLoggingState(heap: MemoryHeap) {
  let state = loggingStateByHeap.get(heap);
  if (!state) {
    state = { levelNum: 30, logs: [] };
    loggingStateByHeap.set(heap, state);
  }
  return state;
}
let RANDOM_SEED_VAL: number | null = null;

function nextRand(): number {
  if (RANDOM_SEED_VAL !== null) {
    RANDOM_SEED_VAL = (RANDOM_SEED_VAL * 1664525 + 1013904223) % 4294967296;
    return RANDOM_SEED_VAL / 4294967296;
  }
  return Math.random();
}

export function createSimulatedModule(
  moduleName: string,
  heap: MemoryHeap,
  helpers: SimModuleHelpers
): PyObj | null {
  const fn = (
    name: string,
    call: (args: PyObj[], kwargs: Record<string, PyObj>, line: number) => PyObj
  ) => heap.makeNativeFn(name, call);

  switch (moduleName) {
    case 'sys':
      return heap.makeModule('sys', {
        stdout: heap.makeStr('<sys.stdout>'),
        stderr: heap.makeStr('<sys.stderr>'),
        version: heap.makeStr('3.12 (Python Data Types Lab Built-in Engine)'),
        platform: heap.makeStr('browser-sandbox'),
        prefix: heap.makeStr('/project/.venv'),
        executable: heap.makeStr('/project/.venv/bin/python'),
      });

    case 'math':
      return heap.makeModule('math', {
        pi: heap.makeFloat(Math.PI),
        e: heap.makeFloat(Math.E),
        tau: heap.makeFloat(Math.PI * 2),
        inf: heap.makeFloat(Infinity),
        nan: heap.makeFloat(NaN),
        sqrt: fn('sqrt', (a, _k, l) => {
          const v = helpers.toNumber(a[0], l);
          if (v < 0) throw new PyError('ValueError', 'math domain error', l);
          return heap.makeFloat(Math.sqrt(v));
        }),
        floor: fn('floor', (a, _k, l) => heap.makeInt(Math.floor(helpers.toNumber(a[0], l)))),
        ceil: fn('ceil', (a, _k, l) => heap.makeInt(Math.ceil(helpers.toNumber(a[0], l)))),
        fabs: fn('fabs', (a, _k, l) => heap.makeFloat(Math.abs(helpers.toNumber(a[0], l)))),
        pow: fn('pow', (a, _k, l) => heap.makeFloat(Math.pow(helpers.toNumber(a[0], l), helpers.toNumber(a[1], l)))),
        sin: fn('sin', (a, _k, l) => heap.makeFloat(Math.sin(helpers.toNumber(a[0], l)))),
        cos: fn('cos', (a, _k, l) => heap.makeFloat(Math.cos(helpers.toNumber(a[0], l)))),
        tan: fn('tan', (a, _k, l) => heap.makeFloat(Math.tan(helpers.toNumber(a[0], l)))),
        log: fn('log', (a, _k, l) => {
          const v = helpers.toNumber(a[0], l);
          if (v <= 0) throw new PyError('ValueError', 'math domain error', l);
          return a[1] ? heap.makeFloat(Math.log(v) / Math.log(helpers.toNumber(a[1], l))) : heap.makeFloat(Math.log(v));
        }),
        log10: fn('log10', (a, _k, l) => heap.makeFloat(Math.log10(helpers.toNumber(a[0], l)))),
        exp: fn('exp', (a, _k, l) => heap.makeFloat(Math.exp(helpers.toNumber(a[0], l)))),
        radians: fn('radians', (a, _k, l) => heap.makeFloat((helpers.toNumber(a[0], l) * Math.PI) / 180)),
        degrees: fn('degrees', (a, _k, l) => heap.makeFloat((helpers.toNumber(a[0], l) * 180) / Math.PI)),
        factorial: fn('factorial', (a, _k, l) => {
          const n = Math.trunc(helpers.toNumber(a[0], l));
          if (n < 0) throw new PyError('ValueError', 'factorial() not defined for negative values', l);
          let res = 1;
          for (let i = 2; i <= Math.min(n, 20); i++) res *= i;
          return heap.makeInt(res);
        }),
        gcd: fn('gcd', (a, _k, l) => {
          const g = (x: number, y: number): number => (y === 0 ? Math.abs(x) : g(y, x % y));
          let ans = 0;
          for (const item of a) ans = g(ans, Math.trunc(helpers.toNumber(item, l)));
          return heap.makeInt(ans);
        }),
        isnan: fn('isnan', (a, _k, l) => heap.makeBool(Number.isNaN(helpers.toNumber(a[0], l)))),
        isinf: fn('isinf', (a, _k, l) => {
          const v = helpers.toNumber(a[0], l);
          return heap.makeBool(!Number.isFinite(v) && !Number.isNaN(v));
        }),
        isclose: fn('isclose', (a, kw, l) => {
          const x = helpers.toNumber(a[0], l);
          const y = helpers.toNumber(a[1], l);
          const relTol = kw.rel_tol ? helpers.toNumber(kw.rel_tol, l) : 1e-9;
          const absTol = kw.abs_tol ? helpers.toNumber(kw.abs_tol, l) : 0.0;
          return heap.makeBool(Math.abs(x - y) <= Math.max(relTol * Math.max(Math.abs(x), Math.abs(y)), absTol));
        }),
      });

    case 'random':
      return heap.makeModule('random', {
        seed: fn('seed', (a, _k, l) => {
          RANDOM_SEED_VAL = a[0] && a[0].type !== 'NoneType' ? Math.trunc(helpers.toNumber(a[0], l)) : null;
          return heap.makeNone();
        }),
        random: fn('random', () => heap.makeFloat(Number(nextRand().toFixed(6)))),
        uniform: fn('uniform', (a, _k, l) => {
          const lo = helpers.toNumber(a[0], l);
          const hi = helpers.toNumber(a[1], l);
          return heap.makeFloat(lo + nextRand() * (hi - lo));
        }),
        randint: fn('randint', (a, _k, l) => {
          if (a.length !== 2) throw new PyError('TypeError', 'randint() takes 2 arguments', l);
          const lo = Math.trunc(helpers.toNumber(a[0], l));
          const hi = Math.trunc(helpers.toNumber(a[1], l));
          if (lo > hi) throw new PyError('ValueError', 'empty range for randint()', l);
          return heap.makeInt(lo + Math.floor(nextRand() * (hi - lo + 1)));
        }),
        choice: fn('choice', (a, _k, l) => {
          const items = helpers.toIterable(a[0], l);
          if (items.length === 0) throw new PyError('IndexError', 'cannot choose from an empty sequence', l);
          return items[Math.floor(nextRand() * items.length)];
        }),
        sample: fn('sample', (a, _k, l) => {
          const items = [...helpers.toIterable(a[0], l)];
          const k = Math.trunc(helpers.toNumber(a[1], l));
          if (k < 0 || k > items.length) throw new PyError('ValueError', 'Sample larger than population or negative', l);
          const picked: PyObj[] = [];
          for (let i = 0; i < k; i++) {
            const idx = Math.floor(nextRand() * items.length);
            picked.push(items.splice(idx, 1)[0]);
          }
          return heap.makeList(picked);
        }),
        shuffle: fn('shuffle', (a, _k, l) => {
          if (a[0]?.type !== 'list') throw new PyError('TypeError', 'shuffle() requires a list', l);
          const arr = a[0].val as PyObj[];
          for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(nextRand() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
          }
          return heap.makeNone();
        }),
      });

    case 'copy':
      return heap.makeModule('copy', {
        copy: fn('copy', (args, _k, line) => {
          if (args.length !== 1) throw new PyError('TypeError', 'copy() takes exactly 1 argument', line);
          const x = args[0];
          if (x.type === 'list') return heap.makeList([...(x.val as PyObj[])]);
          if (x.type === 'dict') {
            const map = x.val as Map<string, { key: PyObj; value: PyObj }>;
            return heap.makeDict(Array.from(map.values()).map((e) => [e.key, e.value]));
          }
          if (x.type === 'set') return heap.makeSet([...(x.val as PyObj[])], false);
          if (x.type === 'bytearray') return heap.makeBytes(new Uint8Array(x.val as Uint8Array), true);
          return x;
        }),
        deepcopy: fn('deepcopy', (args, _k, line) => {
          if (args.length !== 1) throw new PyError('TypeError', 'deepcopy() takes exactly 1 argument', line);
          const memo = new Map<number, PyObj>();
          const cloneDeep = (obj: PyObj): PyObj => {
            const seen = memo.get(obj.id);
            if (seen) return seen;
            if (obj.type === 'list') {
              const arr: PyObj[] = [];
              const cloned = heap.makeList(arr);
              memo.set(obj.id, cloned);
              for (const el of obj.val as PyObj[]) arr.push(cloneDeep(el));
              return cloned;
            }
            if (obj.type === 'dict') {
              const cloned = heap.makeDict([]);
              memo.set(obj.id, cloned);
              const targetMap = cloned.val as Map<string, { key: PyObj; value: PyObj }>;
              const srcMap = obj.val as Map<string, { key: PyObj; value: PyObj }>;
              for (const entry of srcMap.values()) {
                const nk = cloneDeep(entry.key);
                const nv = cloneDeep(entry.value);
                targetMap.set(pyHashKey(nk), { key: nk, value: nv });
              }
              return cloned;
            }
            if (obj.type === 'set') return heap.makeSet((obj.val as PyObj[]).map(cloneDeep), false);
            if (obj.type === 'bytearray') return heap.makeBytes(new Uint8Array(obj.val as Uint8Array), true);
            if (obj.type === 'tuple') {
              const orig = obj.val as PyObj[];
              return heap.makeTuple(orig.map(cloneDeep));
            }
            return obj;
          };
          return cloneDeep(args[0]);
        }),
      });

    case 'datetime': {
      const makeDateCls = (): PyObj => {
        const cls: PyClassVal = {
          name: 'date',
          bases: [],
          methods: new Map(),
          classAttrs: new Map(),
          nativeConstruct: (args, kw, line) => {
            const year = Math.trunc(helpers.toNumber(kw.year ?? args[0], line));
            const month = Math.trunc(helpers.toNumber(kw.month ?? args[1], line));
            const day = Math.trunc(helpers.toNumber(kw.day ?? args[2], line));
            if (!isValidCalendarDate(year, month, day)) {
              throw new PyError('ValueError', `day is out of range for month (${year}-${month}-${day})`, line);
            }
            return heap.makeDateTime({ kind: 'date', year, month, day, hour: 0, minute: 0, second: 0 });
          },
        };
        cls.classAttrs.set('today', fn('today', () => {
          const now = new Date();
          return heap.makeDateTime({ kind: 'date', year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate(), hour: 0, minute: 0, second: 0 });
        }));
        cls.classAttrs.set('fromisoformat', fn('fromisoformat', (a, _k, line) => {
          const m = pyStr(a[0]).match(/^(\d{4})-(\d{2})-(\d{2})$/);
          if (!m) throw new PyError('ValueError', `Invalid isoformat string: '${pyStr(a[0])}'`, line);
          const y = +m[1], mo = +m[2], da = +m[3];
          if (!isValidCalendarDate(y, mo, da)) throw new PyError('ValueError', `Invalid date: ${pyStr(a[0])}`, line);
          return heap.makeDateTime({ kind: 'date', year: y, month: mo, day: da, hour: 0, minute: 0, second: 0 });
        }));
        return heap.makeClass(cls);
      };
      const makeTimeCls = (): PyObj => {
        const cls: PyClassVal = {
          name: 'time',
          bases: [],
          methods: new Map(),
          classAttrs: new Map(),
          nativeConstruct: (args, kw, line) => {
            const hour = args[0] || kw.hour ? Math.trunc(helpers.toNumber(kw.hour ?? args[0], line)) : 0;
            const minute = args[1] || kw.minute ? Math.trunc(helpers.toNumber(kw.minute ?? args[1], line)) : 0;
            const second = args[2] || kw.second ? Math.trunc(helpers.toNumber(kw.second ?? args[2], line)) : 0;
            if (hour < 0 || hour > 23 || minute < 0 || minute > 59 || second < 0 || second > 59) {
              throw new PyError('ValueError', 'hour/minute/second out of range', line);
            }
            return heap.makeDateTime({ kind: 'time', year: 1970, month: 1, day: 1, hour, minute, second });
          },
        };
        return heap.makeClass(cls);
      };
      const makeDatetimeCls = (): PyObj => {
        const cls: PyClassVal = {
          name: 'datetime',
          bases: [],
          methods: new Map(),
          classAttrs: new Map(),
          nativeConstruct: (args, kw, line) => {
            const year = Math.trunc(helpers.toNumber(kw.year ?? args[0], line));
            const month = Math.trunc(helpers.toNumber(kw.month ?? args[1], line));
            const day = Math.trunc(helpers.toNumber(kw.day ?? args[2], line));
            const hour = args[3] || kw.hour ? Math.trunc(helpers.toNumber(kw.hour ?? args[3], line)) : 0;
            const minute = args[4] || kw.minute ? Math.trunc(helpers.toNumber(kw.minute ?? args[4], line)) : 0;
            const second = args[5] || kw.second ? Math.trunc(helpers.toNumber(kw.second ?? args[5], line)) : 0;
            const tzObj = kw.tzinfo ?? args[6];
            const tzName = tzObj?.type === 'instance' ? pyStr((tzObj.val as PyInstanceVal).attrs.get('key') ?? heap.makeStr('UTC')) : undefined;
            if (!isValidCalendarDate(year, month, day)) {
              throw new PyError('ValueError', `day is out of range for month (${year}-${month}-${day})`, line);
            }
            if (hour < 0 || hour > 23 || minute < 0 || minute > 59 || second < 0 || second > 59) {
              throw new PyError('ValueError', 'time component out of range', line);
            }
            return heap.makeDateTime({ kind: 'datetime', year, month, day, hour, minute, second, tzName });
          },
        };
        cls.classAttrs.set('now', fn('now', (args) => {
          const now = new Date();
          const tzObj = args[0];
          const tzName = tzObj?.type === 'instance' ? pyStr((tzObj.val as PyInstanceVal).attrs.get('key') ?? heap.makeStr('UTC')) : undefined;
          if (tzName) {
            return heap.makeDateTime(epochMsToDateVal(now.getTime(), 'datetime', tzName));
          }
          return heap.makeDateTime({
            kind: 'datetime',
            year: now.getFullYear(),
            month: now.getMonth() + 1,
            day: now.getDate(),
            hour: now.getHours(),
            minute: now.getMinutes(),
            second: now.getSeconds(),
          });
        }));
        cls.classAttrs.set('combine', fn('combine', (args, _k, line) => {
          const dObj = args[0], tObj = args[1];
          if (dObj?.type !== 'date' && dObj?.type !== 'datetime') throw new PyError('TypeError', 'combine() argument 1 must be datetime.date', line);
          if (tObj?.type !== 'time' && tObj?.type !== 'datetime') throw new PyError('TypeError', 'combine() argument 2 must be datetime.time', line);
          const dv = dObj.val as PyDateTimeVal;
          const tv = tObj.val as PyDateTimeVal;
          return heap.makeDateTime({ kind: 'datetime', year: dv.year, month: dv.month, day: dv.day, hour: tv.hour, minute: tv.minute, second: tv.second, tzName: tv.tzName });
        }));
        cls.classAttrs.set('strptime', fn('strptime', (args, _k, line) => {
          const text = pyStr(args[0]);
          const fmt = args[1] ? pyStr(args[1]) : undefined;
          return heap.makeDateTime(parseStrptime(text, fmt, line));
        }));
        cls.classAttrs.set('fromisoformat', fn('fromisoformat', (args, _k, line) => {
          const text = pyStr(args[0]).trim();
          const m = text.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?(Z|[+-]\d{2}:\d{2})?$/);
          if (!m) throw new PyError('ValueError', `Invalid isoformat string: '${text}'`, line);
          const y = +m[1], mo = +m[2], da = +m[3];
          if (!isValidCalendarDate(y, mo, da)) throw new PyError('ValueError', `Invalid date: '${text}'`, line);
          return heap.makeDateTime({
            kind: 'datetime',
            year: y,
            month: mo,
            day: da,
            hour: m[4] ? +m[4] : 0,
            minute: m[5] ? +m[5] : 0,
            second: m[6] ? +m[6] : 0,
            tzName: m[7] === 'Z' ? 'UTC' : undefined,
          });
        }));
        return heap.makeClass(cls);
      };
      return heap.makeModule('datetime', {
        datetime: makeDatetimeCls(),
        date: makeDateCls(),
        time: makeTimeCls(),
        timedelta: fn('timedelta', (args, kw, line) => {
          const days = (kw.days ? helpers.toNumber(kw.days, line) : args[0] ? helpers.toNumber(args[0], line) : 0) + (kw.weeks ? helpers.toNumber(kw.weeks, line) * 7 : 0);
          const seconds = (kw.seconds ? helpers.toNumber(kw.seconds, line) : args[1] ? helpers.toNumber(args[1], line) : 0)
            + (kw.minutes ? helpers.toNumber(kw.minutes, line) * 60 : 0)
            + (kw.hours ? helpers.toNumber(kw.hours, line) * 3600 : 0);
          return heap.makeTimeDelta(days, seconds);
        }),
        timezone: heap.makeModule('timezone', {
          utc: (() => {
            const zCls: PyClassVal = { name: 'timezone', bases: [], methods: new Map(), classAttrs: new Map() };
            return heap.makeInstance({ cls: zCls, attrs: new Map([['key', heap.makeStr('UTC')]]) });
          })(),
        }),
      });
    }

    case 'zoneinfo': {
      const zCls: PyClassVal = {
        name: 'ZoneInfo',
        bases: [],
        methods: new Map(),
        classAttrs: new Map(),
        nativeConstruct: (args, _k, line) => {
          const key = args[0] ? pyStr(args[0]) : 'UTC';
          if (!key) throw new PyError('ValueError', 'ZoneInfo key cannot be empty', line);
          if (!(key in ZONE_OFFSETS_MIN)) {
            throw new PyError('ValueError', `ZoneInfoNotFoundError: No time zone found with key ${key} (available offline: ${Object.keys(ZONE_OFFSETS_MIN).join(', ')})`, line);
          }
          return heap.makeInstance({
            cls: { name: 'ZoneInfo', bases: [], methods: new Map(), classAttrs: new Map() },
            attrs: new Map([['key', heap.makeStr(key)]]),
          });
        },
      };
      return heap.makeModule('zoneinfo', { ZoneInfo: heap.makeClass(zCls) });
    }

    case 'time':
      return heap.makeModule('time', {
        time: fn('time', () => heap.makeFloat(Number((Date.now() / 1000).toFixed(3)))),
        perf_counter: fn('perf_counter', () => heap.makeFloat(Number((performance.now() / 1000).toFixed(6)))),
        monotonic: fn('monotonic', () => heap.makeFloat(Number((performance.now() / 1000).toFixed(4)))),
        sleep: fn('sleep', (args, _k, line) => {
          const secs = helpers.toNumber(args[0], line);
          if (secs < 0) throw new PyError('ValueError', 'sleep length must be non-negative', line);
          helpers.setSceneHint({ statusNote: `Simulated time.sleep(${secs}s) instantaneously` });
          return heap.makeNone();
        }),
        strftime: fn('strftime', (args) => {
          const fmt = pyStr(args[0]);
          const d = new Date();
          return heap.makeStr(formatStrftime({
            kind: 'datetime',
            year: d.getFullYear(),
            month: d.getMonth() + 1,
            day: d.getDate(),
            hour: d.getHours(),
            minute: d.getMinutes(),
            second: d.getSeconds(),
          }, fmt));
        }),
      });

    case 'calendar':
      return heap.makeModule('calendar', {
        isleap: fn('isleap', (a, _k, l) => {
          const y = Math.trunc(helpers.toNumber(a[0], l));
          return heap.makeBool((y % 4 === 0 && y % 100 !== 0) || y % 400 === 0);
        }),
        leapdays: fn('leapdays', (a, _k, l) => {
          const y1 = Math.trunc(helpers.toNumber(a[0], l));
          const y2 = Math.trunc(helpers.toNumber(a[1], l));
          let count = 0;
          for (let y = y1; y < y2; y++) {
            if ((y % 4 === 0 && y % 100 !== 0) || y % 400 === 0) count++;
          }
          return heap.makeInt(count);
        }),
        monthrange: fn('monthrange', (a, _k, l) => {
          const y = Math.trunc(helpers.toNumber(a[0], l));
          const m = Math.trunc(helpers.toNumber(a[1], l));
          if (m < 1 || m > 12) throw new PyError('ValueError', `bad month number ${m}; must be 1-12`, l);
          const firstDay = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
          const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
          return heap.makeTuple([heap.makeInt(firstDay), heap.makeInt(daysInMonth)]);
        }),
        weekday: fn('weekday', (a, _k, l) => {
          const y = Math.trunc(helpers.toNumber(a[0], l));
          const m = Math.trunc(helpers.toNumber(a[1], l));
          const d = Math.trunc(helpers.toNumber(a[2], l));
          return heap.makeInt((new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7);
        }),
        month: fn('month', (a, _k, l) => {
          const y = Math.trunc(helpers.toNumber(a[0], l));
          const m = Math.trunc(helpers.toNumber(a[1], l));
          if (m < 1 || m > 12) throw new PyError('ValueError', `bad month number ${m}; must be 1-12`, l);
          const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
          const header = `${months[m - 1]} ${y}`.padStart(Math.floor((20 + `${months[m - 1]} ${y}`.length) / 2)).padEnd(20);
          const firstDay = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
          const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
          const lines = [header, 'Mo Tu We Th Fr Sa Su'];
          let row = Array(firstDay).fill('  ');
          for (let d = 1; d <= daysInMonth; d++) {
            row.push(String(d).padStart(2, ' '));
            if (row.length === 7) {
              lines.push(row.join(' '));
              row = [];
            }
          }
          if (row.length > 0) lines.push(row.join(' '));
          return heap.makeStr(lines.join('\n') + '\n');
        }),
      });

    case 're':
      return heap.makeModule('re', {
        IGNORECASE: heap.makeInt(2),
        I: heap.makeInt(2),
        MULTILINE: heap.makeInt(8),
        M: heap.makeInt(8),
        DOTALL: heap.makeInt(16),
        S: heap.makeInt(16),
        VERBOSE: heap.makeInt(64),
        X: heap.makeInt(64),
        escape: fn('escape', (a) => heap.makeStr(pyStr(a[0]).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))),
        search: fn('search', (a, kw, l) => {
          const pat = pyStr(a[0]);
          const txt = pyStr(a[1]);
          const re = toJsRegex(pat, extractFlags(kw, a[2], helpers, l), false, l);
          const m = re.exec(txt);
          helpers.setSceneHint({ regexDemo: { pattern: pat, text: txt, matched: Boolean(m) } });
          return m ? buildMatchObj(pat, txt, m, heap) : heap.makeNone();
        }),
        match: fn('match', (a, kw, l) => {
          const pat = pyStr(a[0]);
          const txt = pyStr(a[1]);
          const flags = extractFlags(kw, a[2], helpers, l);
          const inner = translatePythonRegex(pat, flags);
          const anchored = inner.startsWith('^') ? inner : `^(?:${inner})`;
          const re = toJsRegex(anchored, flags & ~64, false, l);
          const m = re.exec(txt);
          helpers.setSceneHint({ regexDemo: { pattern: pat, text: txt, matched: Boolean(m) } });
          return m ? buildMatchObj(pat, txt, m, heap) : heap.makeNone();
        }),
        fullmatch: fn('fullmatch', (a, kw, l) => {
          const pat = pyStr(a[0]);
          const txt = pyStr(a[1]);
          const flags = extractFlags(kw, a[2], helpers, l);
          const inner = translatePythonRegex(pat, flags);
          const re = toJsRegex(`^(?:${inner})$`, flags & ~64, false, l);
          const m = re.exec(txt);
          return m ? buildMatchObj(pat, txt, m, heap) : heap.makeNone();
        }),
        findall: fn('findall', (a, kw, l) => {
          const pat = pyStr(a[0]);
          const txt = pyStr(a[1]);
          const re = toJsRegex(pat, extractFlags(kw, a[2], helpers, l), true, l);
          const out: PyObj[] = [];
          let m: RegExpExecArray | null;
          let guard = 0;
          while ((m = re.exec(txt)) !== null && guard++ < 500) {
            if (m[0] === '') re.lastIndex++;
            if (m.length > 2) {
              out.push(heap.makeTuple(m.slice(1).map((g) => heap.makeStr(g ?? ''))));
            } else if (m.length === 2) {
              out.push(heap.makeStr(m[1] ?? ''));
            } else {
              out.push(heap.makeStr(m[0]));
            }
          }
          return heap.makeList(out);
        }),
        finditer: fn('finditer', (a, kw, l) => {
          const pat = pyStr(a[0]);
          const txt = pyStr(a[1]);
          const re = toJsRegex(pat, extractFlags(kw, a[2], helpers, l), true, l);
          const out: PyObj[] = [];
          let m: RegExpExecArray | null;
          let guard = 0;
          while ((m = re.exec(txt)) !== null && guard++ < 500) {
            if (m[0] === '') re.lastIndex++;
            out.push(buildMatchObj(pat, txt, m, heap));
          }
          return heap.makeList(out);
        }),
        sub: fn('sub', (a, kw, l) => {
          const pat = pyStr(a[0]);
          const repl = a[1];
          const txt = pyStr(a[2]);
          const re = toJsRegex(pat, extractFlags(kw, a[3], helpers, l), true, l);
          if (repl.type === 'function') {
            return heap.makeStr(txt.replace(re, (...args) => {
              const offset = args[args.length - 2] as number;
              const maybeGroups = typeof args[args.length - 1] === 'object' ? (args[args.length - 1] as Record<string, string>) : undefined;
              const rawMatches = maybeGroups ? args.slice(1, -3) : args.slice(1, -2);
              const fakeArr = Object.assign([args[0], ...rawMatches], { index: offset, input: txt, groups: maybeGroups }) as RegExpExecArray;
              return pyStr(helpers.callCallable(repl, [buildMatchObj(pat, txt, fakeArr, heap)], {}, l));
            }));
          }
          const replStr = pyStr(repl);
          return heap.makeStr(txt.replace(re, replStr));
        }),
        split: fn('split', (a, kw, l) => {
          const pat = pyStr(a[0]);
          const txt = pyStr(a[1]);
          const re = toJsRegex(pat, extractFlags(kw, a[2], helpers, l), false, l);
          return heap.makeList(txt.split(re).map((p) => heap.makeStr(p)));
        }),
        compile: fn('compile', (a, kw, l) => {
          const pat = pyStr(a[0]);
          const flags = extractFlags(kw, a[1], helpers, l);
          const pCls: PyClassVal = { name: 'Pattern', bases: [], methods: new Map(), classAttrs: new Map() };
          return heap.makeInstance({
            cls: pCls,
            attrs: new Map([['pattern', heap.makeStr(pat)], ['flags', heap.makeInt(flags)]]),
            nativeData: { kind: 're_pattern', pattern: pat, flags },
          });
        }),
      });

    case 'os': {
      const osPathMod = createSimulatedModule('os.path', heap, helpers)!;
      const envEntries: Array<[PyObj, PyObj]> = [
        [heap.makeStr('SCHOOL_ENV'), heap.makeStr('development')],
        [heap.makeStr('VIRTUAL_ENV'), heap.makeStr('/project/.venv')],
        [heap.makeStr('NAIJA_API_KEY'), heap.makeStr('demo_school_key_local')],
      ];
      return heap.makeModule('os', {
        name: heap.makeStr('posix-sandbox'),
        path: osPathMod,
        environ: heap.makeDict(envEntries),
        getenv: fn('getenv', (a) => {
          const key = pyStr(a[0]);
          const found = envEntries.find(([k]) => pyStr(k) === key);
          if (found) return found[1];
          return a[1] ?? heap.makeNone();
        }),
        getcwd: fn('getcwd', () => heap.makeStr('/')),
        listdir: fn('listdir', (a) => {
          const dir = a[0] ? pyStr(a[0]) : '/';
          const items = virtualFs.listDir(dir);
          return heap.makeList(items.map((name) => heap.makeStr(name)));
        }),
        makedirs: fn('makedirs', (a) => {
          virtualFs.mkdir(pyStr(a[0]), true);
          return heap.makeNone();
        }),
        mkdir: fn('mkdir', (a) => {
          virtualFs.mkdir(pyStr(a[0]), true);
          return heap.makeNone();
        }),
        remove: fn('remove', (a, _k, l) => {
          const p = pyStr(a[0]);
          try {
            virtualFs.remove(p);
          } catch {
            throw new PyError('FileNotFoundError', `No such file: '${p}'`, l);
          }
          return heap.makeNone();
        }),
        rename: fn('rename', (a, _k, l) => {
          const src = pyStr(a[0]);
          const dst = pyStr(a[1]);
          try {
            virtualFs.rename(src, dst);
          } catch {
            throw new PyError('FileNotFoundError', `Cannot rename '${src}'`, l);
          }
          return heap.makeNone();
        }),
      });
    }

    case 'os.path':
      return heap.makeModule('os.path', {
        join: fn('join', (a) => heap.makeStr(virtualFs.normalizePath(a.map(pyStr).join('/')))),
        exists: fn('exists', (a) => heap.makeBool(virtualFs.exists(pyStr(a[0])))),
        isfile: fn('isfile', (a) => heap.makeBool(virtualFs.isFile(pyStr(a[0])))),
        isdir: fn('isdir', (a) => heap.makeBool(virtualFs.isDir(pyStr(a[0])))),
        basename: fn('basename', (a) => heap.makeStr(virtualFs.normalizePath(pyStr(a[0])).split('/').pop() ?? '')),
        dirname: fn('dirname', (a) => {
          const p = virtualFs.normalizePath(pyStr(a[0]));
          return heap.makeStr(p.slice(0, p.lastIndexOf('/')) || '/');
        }),
        splitext: fn('splitext', (a) => {
          const p = pyStr(a[0]);
          const idx = p.lastIndexOf('.');
          return idx > 0
            ? heap.makeTuple([heap.makeStr(p.slice(0, idx)), heap.makeStr(p.slice(idx))])
            : heap.makeTuple([heap.makeStr(p), heap.makeStr('')]);
        }),
      });

    case 'pathlib':
      return heap.makeModule('pathlib', {
        Path: fn('Path', (a) => buildPathObj(a[0] ? pyStr(a[0]) : '/', heap)),
      });

    case 'json':
      return heap.makeModule('json', {
        loads: fn('loads', (a, _k, l) => {
          const raw = pyStr(a[0]);
          try {
            return jsToPy(JSON.parse(raw), heap);
          } catch (err) {
            throw new PyError('ValueError', `JSONDecodeError: ${err instanceof Error ? err.message : String(err)}`, l);
          }
        }),
        dumps: fn('dumps', (a, kw, l) => {
          const indent = kw.indent ? Math.trunc(helpers.toNumber(kw.indent, l)) : undefined;
          return heap.makeStr(JSON.stringify(pyToJs(a[0]), null, indent));
        }),
        load: fn('load', (a, _k, l) => {
          const fileObj = a[0];
          if (fileObj?.type !== 'FileIO') throw new PyError('TypeError', 'json.load() expects an open file object', l);
          try {
            return jsToPy(JSON.parse((fileObj.val as PyFileIOVal).buffer), heap);
          } catch (err) {
            throw new PyError('ValueError', `JSONDecodeError: ${err instanceof Error ? err.message : String(err)}`, l);
          }
        }),
        dump: fn('dump', (a, kw, l) => {
          const data = a[0];
          const fileObj = a[1];
          if (fileObj?.type !== 'FileIO') throw new PyError('TypeError', 'json.dump() expects a writable file object', l);
          const f = fileObj.val as PyFileIOVal;
          const indent = kw.indent ? Math.trunc(helpers.toNumber(kw.indent, l)) : undefined;
          const text = JSON.stringify(pyToJs(data), null, indent);
          f.buffer = text;
          virtualFs.writeFile(f.path, text);
          return heap.makeNone();
        }),
      });

    case 'csv':
      return heap.makeModule('csv', {
        reader: fn('reader', (a, kw, l) => {
          const fileObj = a[0];
          const delim = kw.delimiter ? pyStr(kw.delimiter) : ',';
          let text = '';
          if (fileObj?.type === 'FileIO') text = (fileObj.val as PyFileIOVal).buffer;
          else if (fileObj?.type === 'list') text = (fileObj.val as PyObj[]).map(pyStr).join('\n');
          else throw new PyError('TypeError', 'csv.reader() expects an open file or list of strings', l);
          const rows = makeCsvReaderRowList(text, delim);
          return heap.makeList(rows.map((r) => heap.makeList(r.map((cell) => heap.makeStr(cell)))));
        }),
        DictReader: fn('DictReader', (a, kw, l) => {
          const fileObj = a[0];
          const delim = kw.delimiter ? pyStr(kw.delimiter) : ',';
          let text = '';
          if (fileObj?.type === 'FileIO') text = (fileObj.val as PyFileIOVal).buffer;
          else if (fileObj?.type === 'list') text = (fileObj.val as PyObj[]).map(pyStr).join('\n');
          else throw new PyError('TypeError', 'csv.DictReader() expects an open file', l);
          const rows = makeCsvReaderRowList(text, delim);
          if (rows.length === 0) return heap.makeList([]);
          const headers = rows[0];
          const dicts = rows.slice(1).map((r) => {
            const entries: Array<[PyObj, PyObj]> = headers.map((h, idx) => [heap.makeStr(h), heap.makeStr(r[idx] ?? '')]);
            return heap.makeDict(entries);
          });
          return heap.makeList(dicts);
        }),
        writer: fn('writer', (a, kw, l) => {
          const fileObj = a[0];
          const delim = kw.delimiter ? pyStr(kw.delimiter) : ',';
          if (fileObj?.type !== 'FileIO') throw new PyError('TypeError', 'csv.writer() expects an open file', l);
          const cls: PyClassVal = { name: 'csv_writer', bases: [], methods: new Map(), classAttrs: new Map() };
          return heap.makeInstance({ cls, attrs: new Map(), nativeData: { kind: 'csv_writer', file: fileObj.val, delimiter: delim } });
        }),
        DictWriter: fn('DictWriter', (a, kw, l) => {
          const fileObj = a[0];
          const fArg = kw.fieldnames ?? a[1];
          const delim = kw.delimiter ? pyStr(kw.delimiter) : ',';
          if (fileObj?.type !== 'FileIO') throw new PyError('TypeError', 'csv.DictWriter() expects an open file', l);
          if (!fArg) throw new PyError('TypeError', 'csv.DictWriter() requires fieldnames', l);
          const fieldnames = helpers.toIterable(fArg, l).map(pyStr);
          const cls: PyClassVal = { name: 'csv_dict_writer', bases: [], methods: new Map(), classAttrs: new Map() };
          return heap.makeInstance({ cls, attrs: new Map(), nativeData: { kind: 'csv_dict_writer', file: fileObj.val, fieldnames, delimiter: delim } });
        }),
      });

    case 'statistics':
      return heap.makeModule('statistics', {
        mean: fn('mean', (a, _k, l) => {
          const nums = helpers.toIterable(a[0], l).map((x) => helpers.toNumber(x, l));
          if (nums.length === 0) throw new PyError('ValueError', 'mean requires at least one data point', l);
          return heap.makeFloat(nums.reduce((s, v) => s + v, 0) / nums.length);
        }),
        median: fn('median', (a, _k, l) => {
          const nums = helpers.toIterable(a[0], l).map((x) => helpers.toNumber(x, l)).sort((x, y) => x - y);
          if (nums.length === 0) throw new PyError('ValueError', 'no median for empty data', l);
          const mid = Math.floor(nums.length / 2);
          return nums.length % 2 === 1
            ? heap.makeFloat(nums[mid])
            : heap.makeFloat((nums[mid - 1] + nums[mid]) / 2);
        }),
        mode: fn('mode', (a, _k, l) => {
          const items = helpers.toIterable(a[0], l);
          if (items.length === 0) throw new PyError('ValueError', 'no mode for empty data', l);
          const counts = new Map<string, { item: PyObj; count: number }>();
          let best = { item: items[0], count: 0 };
          for (const it of items) {
            const hk = pyHashKey(it);
            const cur = counts.get(hk) ?? { item: it, count: 0 };
            cur.count += 1;
            counts.set(hk, cur);
            if (cur.count > best.count) best = cur;
          }
          return best.item;
        }),
        multimode: fn('multimode', (a, _k, l) => {
          const items = helpers.toIterable(a[0], l);
          if (items.length === 0) return heap.makeList([]);
          const counts = new Map<string, { item: PyObj; count: number }>();
          let maxCount = 0;
          for (const it of items) {
            const hk = pyHashKey(it);
            const cur = counts.get(hk) ?? { item: it, count: 0 };
            cur.count += 1;
            counts.set(hk, cur);
            if (cur.count > maxCount) maxCount = cur.count;
          }
          const winners: PyObj[] = [];
          for (const entry of counts.values()) {
            if (entry.count === maxCount) winners.push(entry.item);
          }
          return heap.makeList(winners);
        }),
        stdev: fn('stdev', (a, _k, l) => {
          const nums = helpers.toIterable(a[0], l).map((x) => helpers.toNumber(x, l));
          if (nums.length < 2) throw new PyError('ValueError', 'stdev requires at least two data points', l);
          const m = nums.reduce((s, v) => s + v, 0) / nums.length;
          const variance = nums.reduce((s, v) => s + (v - m) ** 2, 0) / (nums.length - 1);
          return heap.makeFloat(Math.sqrt(variance));
        }),
        pstdev: fn('pstdev', (a, _k, l) => {
          const nums = helpers.toIterable(a[0], l).map((x) => helpers.toNumber(x, l));
          if (nums.length < 1) throw new PyError('ValueError', 'pstdev requires at least one data point', l);
          const m = nums.reduce((s, v) => s + v, 0) / nums.length;
          return heap.makeFloat(Math.sqrt(nums.reduce((s, v) => s + (v - m) ** 2, 0) / nums.length));
        }),
        variance: fn('variance', (a, _k, l) => {
          const nums = helpers.toIterable(a[0], l).map((x) => helpers.toNumber(x, l));
          if (nums.length < 2) throw new PyError('ValueError', 'variance requires at least two data points', l);
          const m = nums.reduce((s, v) => s + v, 0) / nums.length;
          return heap.makeFloat(nums.reduce((s, v) => s + (v - m) ** 2, 0) / (nums.length - 1));
        }),
        pvariance: fn('pvariance', (a, _k, l) => {
          const nums = helpers.toIterable(a[0], l).map((x) => helpers.toNumber(x, l));
          if (nums.length < 1) throw new PyError('ValueError', 'pvariance requires at least one data point', l);
          const m = nums.reduce((s, v) => s + v, 0) / nums.length;
          return heap.makeFloat(nums.reduce((s, v) => s + (v - m) ** 2, 0) / nums.length);
        }),
        quantiles: fn('quantiles', (a, kw, l) => {
          const nums = helpers.toIterable(a[0], l).map((x) => helpers.toNumber(x, l)).sort((x, y) => x - y);
          const n = kw.n ? Math.trunc(helpers.toNumber(kw.n, l)) : a[1] ? Math.trunc(helpers.toNumber(a[1], l)) : 4;
          if (nums.length < 2 || n < 1) throw new PyError('ValueError', 'must have at least two data points', l);
          const m = nums.length + 1;
          const out: PyObj[] = [];
          for (let i = 1; i < n; i++) {
            const pos = (i * m) / n;
            const j = Math.max(1, Math.min(nums.length - 1, Math.floor(pos)));
            const frac = pos - j;
            const qVal = nums[j - 1] + frac * (nums[j] - nums[j - 1]);
            out.push(heap.makeFloat(Number(qVal.toFixed(6))));
          }
          return heap.makeList(out);
        }),
        correlation: fn('correlation', (a, _k, l) => {
          const xs = helpers.toIterable(a[0], l).map((x) => helpers.toNumber(x, l));
          const ys = helpers.toIterable(a[1], l).map((x) => helpers.toNumber(x, l));
          if (xs.length !== ys.length || xs.length < 2) {
            throw new PyError('ValueError', 'correlation requires two equal-length sequences with at least 2 items', l);
          }
          const mx = xs.reduce((s, v) => s + v, 0) / xs.length;
          const my = ys.reduce((s, v) => s + v, 0) / ys.length;
          let num = 0, dx2 = 0, dy2 = 0;
          for (let i = 0; i < xs.length; i++) {
            const dx = xs[i] - mx;
            const dy = ys[i] - my;
            num += dx * dy;
            dx2 += dx * dx;
            dy2 += dy * dy;
          }
          if (dx2 === 0 || dy2 === 0) throw new PyError('ValueError', 'at least one input is constant', l);
          return heap.makeFloat(num / Math.sqrt(dx2 * dy2));
        }),
        linear_regression: fn('linear_regression', (a, _k, l) => {
          const xs = helpers.toIterable(a[0], l).map((x) => helpers.toNumber(x, l));
          const ys = helpers.toIterable(a[1], l).map((x) => helpers.toNumber(x, l));
          if (xs.length !== ys.length || xs.length < 2) {
            throw new PyError('ValueError', 'linear_regression requires two equal-length sequences with at least 2 items', l);
          }
          const mx = xs.reduce((s, v) => s + v, 0) / xs.length;
          const my = ys.reduce((s, v) => s + v, 0) / ys.length;
          let sxy = 0, sxx = 0;
          for (let i = 0; i < xs.length; i++) {
            sxy += (xs[i] - mx) * (ys[i] - my);
            sxx += (xs[i] - mx) ** 2;
          }
          if (sxx === 0) throw new PyError('ValueError', 'x is constant', l);
          const slope = sxy / sxx;
          const intercept = my - slope * mx;
          const cls: PyClassVal = { name: 'LinearRegression', bases: [], methods: new Map(), classAttrs: new Map() };
          return heap.makeInstance({
            cls,
            attrs: new Map([
              ['slope', heap.makeFloat(slope)],
              ['intercept', heap.makeFloat(intercept)],
            ]),
          });
        }),
      });

    case 'itertools':
      return heap.makeModule('itertools', {
        chain: fn('chain', (a, _k, l) => {
          const out: PyObj[] = [];
          for (const it of a) out.push(...helpers.toIterable(it, l));
          return heap.makeList(out);
        }),
        zip_longest: fn('zip_longest', (a, kw, l) => {
          if (a.length === 0) return heap.makeGenerator([], '<itertools.zip_longest>');
          const fill = kw.fillvalue ?? heap.makeNone();
          const lists = a.map((it) => helpers.toIterable(it, l));
          const maxLen = Math.max(...lists.map((arr) => arr.length));
          const out: PyObj[] = [];
          for (let i = 0; i < maxLen; i++) {
            out.push(heap.makeTuple(lists.map((arr) => (i < arr.length ? arr[i] : fill))));
          }
          return heap.makeGenerator(out, '<itertools.zip_longest>');
        }),
        repeat: fn('repeat', (a, _k, l) => {
          const times = a[1] ? Math.min(100, Math.trunc(helpers.toNumber(a[1], l))) : 5;
          return heap.makeList(Array.from({ length: Math.max(0, times) }, () => a[0]));
        }),
        count: fn('count', (a, _k, l) => {
          const start = a[0] ? helpers.toNumber(a[0], l) : 0;
          const step = a[1] ? helpers.toNumber(a[1], l) : 1;
          return heap.makeGenerator(
            Array.from({ length: 50 }, (_, i) => {
              const v = start + i * step;
              return Number.isInteger(v) ? heap.makeInt(v) : heap.makeFloat(v);
            }),
            'itertools.count'
          );
        }),
        islice: fn('islice', (a, _k, l) => {
          const items = helpers.toIterable(a[0], l);
          const start = a.length >= 3 ? Math.trunc(helpers.toNumber(a[1], l)) : 0;
          const stop = a.length >= 3 ? Math.trunc(helpers.toNumber(a[2], l)) : Math.trunc(helpers.toNumber(a[1], l));
          return heap.makeList(items.slice(start, stop));
        }),
        combinations: fn('combinations', (a, _k, l) => {
          const items = helpers.toIterable(a[0], l);
          const r = Math.trunc(helpers.toNumber(a[1], l));
          const res: PyObj[] = [];
          const walk = (start: number, cur: PyObj[]) => {
            if (cur.length === r) {
              res.push(heap.makeTuple([...cur]));
              return;
            }
            for (let i = start; i < items.length; i++) {
              cur.push(items[i]);
              walk(i + 1, cur);
              cur.pop();
            }
          };
          walk(0, []);
          return heap.makeList(res);
        }),
        permutations: fn('permutations', (a, _k, l) => {
          const items = helpers.toIterable(a[0], l);
          const r = a[1] ? Math.trunc(helpers.toNumber(a[1], l)) : items.length;
          const res: PyObj[] = [];
          const used = new Array(items.length).fill(false);
          const walk = (cur: PyObj[]) => {
            if (cur.length === r) {
              res.push(heap.makeTuple([...cur]));
              return;
            }
            for (let i = 0; i < items.length; i++) {
              if (used[i]) continue;
              used[i] = true;
              cur.push(items[i]);
              walk(cur);
              cur.pop();
              used[i] = false;
            }
          };
          walk([]);
          return heap.makeList(res);
        }),
        product: fn('product', (a, _k, l) => {
          const lists = a.map((x) => helpers.toIterable(x, l));
          let acc: PyObj[][] = [[]];
          for (const lst of lists) {
            const next: PyObj[][] = [];
            for (const prefix of acc) {
              for (const item of lst) next.push([...prefix, item]);
            }
            acc = next;
          }
          return heap.makeList(acc.map((t) => heap.makeTuple(t)));
        }),
      });

    case 'functools':
      return heap.makeModule('functools', {
        wraps: fn('wraps', (wrappedArgs) => {
          const target = wrappedArgs[0];
          return fn('wraps_decorator', (innerArgs) => {
            const wrapper = innerArgs[0];
            if (wrapper?.type === 'function' && target?.type === 'function') {
              const tv = target.val as { wrappedName?: string; name: string };
              const targetName = tv.wrappedName ?? tv.name;
              (wrapper.val as { wrappedName?: string; name: string }).wrappedName = targetName;
            }
            return wrapper;
          });
        }),
        lru_cache: fn('lru_cache', () => {
          return fn('lru_decorator', (fnArgs) => {
            const origFn = fnArgs[0];
            const cache = new Map<string, PyObj>();
            return heap.makeNativeFn(`${(origFn.val as { name?: string }).name ?? 'cached'}`, (args, kw, line) => {
              const cacheKey = args.map((x) => pyRepr(x)).join('|');
              if (cache.has(cacheKey)) return cache.get(cacheKey)!;
              const val = helpers.callCallable(origFn, args, kw, line);
              cache.set(cacheKey, val);
              return val;
            });
          });
        }),
        partial: fn('partial', (pArgs, pKw) => {
          const target = pArgs[0];
          const fixedArgs = pArgs.slice(1);
          return heap.makeNativeFn('partial', (args, kw, line) =>
            helpers.callCallable(target, [...fixedArgs, ...args], { ...pKw, ...kw }, line)
          );
        }),
        reduce: fn('reduce', (rArgs, _kw, line) => {
          const reducer = rArgs[0];
          const items = helpers.toIterable(rArgs[1], line);
          let acc: PyObj;
          let startIdx = 0;
          if (rArgs[2] !== undefined) {
            acc = rArgs[2];
          } else {
            if (items.length === 0) throw new PyError('TypeError', 'reduce() of empty sequence with no initial value', line);
            acc = items[0];
            startIdx = 1;
          }
          for (let i = startIdx; i < items.length; i++) {
            acc = helpers.callCallable(reducer, [acc, items[i]], {}, line);
          }
          return acc;
        }),
      });

    case 'collections':
      return heap.makeModule('collections', {
        Counter: fn('Counter', (a, _k, l) => {
          const counts = new Map<string, { key: PyObj; value: PyObj }>();
          if (a[0]) {
            if (a[0].type === 'dict') {
              const src = a[0].val as Map<string, { key: PyObj; value: PyObj }>;
              for (const [k, e] of src.entries()) counts.set(k, { key: e.key, value: e.value });
            } else {
              for (const item of helpers.toIterable(a[0], l)) {
                const hk = pyHashKey(item);
                const cur = counts.get(hk);
                const nextCount = cur ? Number(cur.value.val) + 1 : 1;
                counts.set(hk, { key: item, value: heap.makeInt(nextCount) });
              }
            }
          }
          return heap.makeDict(Array.from(counts.values()).map((e) => [e.key, e.value]));
        }),
        defaultdict: fn('defaultdict', (a) => {
          const factory = a[0];
          const cls: PyClassVal = { name: 'defaultdict', bases: [], methods: new Map(), classAttrs: new Map() };
          return heap.makeInstance({
            cls,
            attrs: new Map(),
            nativeData: { kind: 'defaultdict', factory, map: new Map<string, { key: PyObj; value: PyObj }>() },
          });
        }),
        deque: fn('deque', (a, _k, l) => {
          const items = a[0] ? [...helpers.toIterable(a[0], l)] : [];
          const cls: PyClassVal = { name: 'deque', bases: [], methods: new Map(), classAttrs: new Map() };
          return heap.makeInstance({ cls, attrs: new Map(), nativeData: { kind: 'deque', items } });
        }),
        namedtuple: fn('namedtuple', (a) => {
          const typeName = pyStr(a[0]);
          const fields = a[1].type === 'str'
            ? String(a[1].val).split(/[,\s]+/).filter(Boolean)
            : (a[1].val as PyObj[]).map(pyStr);
          const cls: PyClassVal = {
            name: typeName,
            bases: [],
            methods: new Map(),
            classAttrs: new Map(),
            fields,
            nativeConstruct: (args, kw) => {
              const attrs = new Map<string, PyObj>();
              fields.forEach((f, idx) => {
                attrs.set(f, kw[f] ?? args[idx] ?? heap.makeNone());
              });
              return heap.makeInstance({ cls, attrs });
            },
          };
          return heap.makeClass(cls);
        }),
      });

    case 'logging': {
      const state = getLoggingState(heap);
      const levelNums: Record<string, number> = { DEBUG: 10, INFO: 20, WARNING: 30, ERROR: 40, CRITICAL: 50 };
      const logMsg = (lvl: string, args: PyObj[]) => {
        if ((levelNums[lvl] ?? 30) < state.levelNum) return heap.makeNone();
        const msg = `${lvl}:root:${args.map(pyStr).join(' ')}`;
        state.logs.push(msg);
        helpers.appendOutput(msg + '\n');
        return heap.makeNone();
      };
      return heap.makeModule('logging', {
        DEBUG: heap.makeInt(10),
        INFO: heap.makeInt(20),
        WARNING: heap.makeInt(30),
        ERROR: heap.makeInt(40),
        CRITICAL: heap.makeInt(50),
        basicConfig: fn('basicConfig', (_a, kw) => {
          if (kw.level) {
            if (kw.level.type === 'int') state.levelNum = Number(kw.level.val);
            else state.levelNum = levelNums[pyStr(kw.level).toUpperCase()] ?? 20;
          }
          return heap.makeNone();
        }),
        getLogger: fn('getLogger', (a) => {
          const lname = a[0] ? pyStr(a[0]) : 'root';
          const cls: PyClassVal = { name: 'Logger', bases: [], methods: new Map(), classAttrs: new Map() };
          return heap.makeInstance({ cls, attrs: new Map([['name', heap.makeStr(lname)]]), nativeData: { kind: 'logger', name: lname, heap } });
        }),
        debug: fn('debug', (a) => logMsg('DEBUG', a)),
        info: fn('info', (a) => logMsg('INFO', a)),
        warning: fn('warning', (a) => logMsg('WARNING', a)),
        error: fn('error', (a) => logMsg('ERROR', a)),
        critical: fn('critical', (a) => logMsg('CRITICAL', a)),
      });
    }

    case 'dataclasses':
      return heap.makeModule('dataclasses', {
        dataclass: fn('dataclass', (a) => {
          const target = a[0];
          if (target?.type === 'class') {
            (target.val as PyClassVal).isDataclass = true;
          }
          return target ?? heap.makeNone();
        }),
        field: fn('field', (_a, kw) => kw.default ?? heap.makeNone()),
      });

    case 'numpy':
    case 'np': {
      const extractFlatNums = (obj: PyObj, line: number): { data: number[]; shape: number[]; dtype?: string } => {
        if (obj.type === 'ndarray') {
          const v = obj.val as PyNdArrayVal;
          return { data: [...v.data], shape: [...v.shape], dtype: v.dtype };
        }
        const outer = helpers.toIterable(obj, line);
        if (outer.length > 0 && (outer[0].type === 'list' || outer[0].type === 'tuple')) {
          const rows = outer.map((r) => helpers.toIterable(r, line).map((x) => helpers.toNumber(x, line)));
          const cols = rows[0]?.length ?? 0;
          if (rows.some((r) => r.length !== cols)) {
            throw new PyError('ValueError', 'setting an array element with a sequence (inhomogeneous 2D shape)', line);
          }
          return { data: rows.flat(), shape: [rows.length, cols] };
        }
        return { data: outer.map((x) => helpers.toNumber(x, line)), shape: [outer.length] };
      };
      const parseShapeArg = (arg: PyObj, line: number): number[] =>
        arg.type === 'tuple' || arg.type === 'list'
          ? (arg.val as PyObj[]).map((x) => Math.trunc(helpers.toNumber(x, line)))
          : [Math.trunc(helpers.toNumber(arg, line))];

      const aggregateNd = (
        arr: { data: number[]; shape: number[] },
        op: 'sum' | 'mean' | 'min' | 'max' | 'std' | 'cumsum',
        axisVal: PyObj | undefined,
        line: number
      ): PyObj => {
        const axis = axisVal && axisVal.type !== 'NoneType' ? Math.trunc(helpers.toNumber(axisVal, line)) : null;
        const calcOp = (vals: number[]): number => {
          if (vals.length === 0) return 0;
          if (op === 'sum') return vals.reduce((s, v) => s + v, 0);
          if (op === 'mean') return vals.reduce((s, v) => s + v, 0) / vals.length;
          if (op === 'min') return Math.min(...vals);
          if (op === 'max') return Math.max(...vals);
          const m = vals.reduce((s, v) => s + v, 0) / vals.length;
          return Math.sqrt(vals.reduce((s, v) => s + (v - m) ** 2, 0) / vals.length);
        };
        if (op === 'cumsum' && axis === null) {
          let run = 0;
          const out = arr.data.map((v) => (run += v));
          return heap.makeNdArray(out, [out.length]);
        }
        if (axis === null) {
          const val = calcOp(arr.data);
          return Number.isInteger(val) && (op === 'sum' || op === 'min' || op === 'max')
            ? heap.makeInt(val)
            : heap.makeFloat(val);
        }
        if (arr.shape.length !== 2) {
          if (axis !== 0) throw new PyError('AxisError', `axis ${axis} is out of bounds for array of dimension 1`, line);
          if (op === 'cumsum') {
            let run = 0;
            const out = arr.data.map((v) => (run += v));
            return heap.makeNdArray(out, [...arr.shape]);
          }
          return heap.makeFloat(calcOp(arr.data));
        }
        const [rows, cols] = arr.shape;
        if (axis === 0) {
          if (op === 'cumsum') {
            const out = [...arr.data];
            for (let r = 1; r < rows; r++) {
              for (let c = 0; c < cols; c++) out[r * cols + c] += out[(r - 1) * cols + c];
            }
            return heap.makeNdArray(out, [rows, cols]);
          }
          const out: number[] = [];
          for (let c = 0; c < cols; c++) {
            const colVals: number[] = [];
            for (let r = 0; r < rows; r++) colVals.push(arr.data[r * cols + c]);
            out.push(calcOp(colVals));
          }
          return heap.makeNdArray(out, [cols]);
        }
        if (axis === 1) {
          if (op === 'cumsum') {
            const out = [...arr.data];
            for (let r = 0; r < rows; r++) {
              for (let c = 1; c < cols; c++) out[r * cols + c] += out[r * cols + c - 1];
            }
            return heap.makeNdArray(out, [rows, cols]);
          }
          const out: number[] = [];
          for (let r = 0; r < rows; r++) {
            out.push(calcOp(arr.data.slice(r * cols, (r + 1) * cols)));
          }
          return heap.makeNdArray(out, [rows]);
        }
        throw new PyError('AxisError', `axis ${axis} is out of bounds for array of dimension 2`, line);
      };

      // Deterministic PRNG state for np.random
      let rngState = 123456789;
      const nextRand = () => {
        rngState = (rngState * 1664525 + 1013904223) >>> 0;
        return rngState / 4294967296;
      };
      const randomSubmod = heap.makeModule('numpy.random', {
        seed: fn('seed', (a, _k, l) => {
          rngState = (a[0] ? Math.trunc(helpers.toNumber(a[0], l)) : 42) >>> 0;
          return heap.makeNone();
        }),
        rand: fn('rand', (a, _k, l) => {
          if (a.length === 0) return heap.makeFloat(Number(nextRand().toFixed(4)));
          const dims = a.map((x) => Math.max(1, Math.trunc(helpers.toNumber(x, l))));
          const total = Math.min(2000, dims.reduce((p, v) => p * v, 1));
          return heap.makeNdArray(Array.from({ length: total }, () => Number(nextRand().toFixed(4))), dims);
        }),
        randint: fn('randint', (a, kw, l) => {
          const low = Math.trunc(helpers.toNumber(a[0], l));
          const high = Math.trunc(helpers.toNumber(a[1], l));
          if (high <= low) throw new PyError('ValueError', 'low >= high', l);
          const sizeArg = kw.size ?? a[2];
          if (!sizeArg || sizeArg.type === 'NoneType') {
            return heap.makeInt(low + Math.floor(nextRand() * (high - low)));
          }
          const shape = parseShapeArg(sizeArg, l);
          const total = Math.min(2000, shape.reduce((p, v) => p * v, 1));
          return heap.makeNdArray(
            Array.from({ length: total }, () => low + Math.floor(nextRand() * (high - low))),
            shape,
            'int64'
          );
        }),
        normal: fn('normal', (a, kw, l) => {
          const loc = kw.loc ? helpers.toNumber(kw.loc, l) : a[0] ? helpers.toNumber(a[0], l) : 0;
          const scale = kw.scale ? helpers.toNumber(kw.scale, l) : a[1] ? helpers.toNumber(a[1], l) : 1;
          const sizeArg = kw.size ?? a[2];
          const sample = () => {
            const u1 = Math.max(1e-7, nextRand());
            const u2 = nextRand();
            return Number((loc + scale * Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)).toFixed(4));
          };
          if (!sizeArg || sizeArg.type === 'NoneType') return heap.makeFloat(sample());
          const shape = parseShapeArg(sizeArg, l);
          const total = Math.min(2000, shape.reduce((p, v) => p * v, 1));
          return heap.makeNdArray(Array.from({ length: total }, sample), shape);
        }),
      });

      const linalgSubmod = heap.makeModule('numpy.linalg', {
        det: fn('det', (a, _k, l) => {
          const { data, shape } = extractFlatNums(a[0], l);
          if (shape.length !== 2 || shape[0] !== shape[1]) {
            throw new PyError('LinAlgError', 'Last 2 dimensions of the array must be square', l);
          }
          const n = shape[0];
          if (n === 2) return heap.makeFloat(data[0] * data[3] - data[1] * data[2]);
          if (n === 3) {
            const det3 =
              data[0] * (data[4] * data[8] - data[5] * data[7]) -
              data[1] * (data[3] * data[8] - data[5] * data[6]) +
              data[2] * (data[3] * data[7] - data[4] * data[6]);
            return heap.makeFloat(det3);
          }
          throw new PyError('LinAlgError', `Subset supports 2x2 or 3x3 det, got ${n}x${n}`, l);
        }),
        inv: fn('inv', (a, _k, l) => {
          const { data, shape } = extractFlatNums(a[0], l);
          if (shape.length !== 2 || shape[0] !== 2 || shape[1] !== 2) {
            throw new PyError('LinAlgError', 'Subset supports 2x2 square matrix inv()', l);
          }
          const d = data[0] * data[3] - data[1] * data[2];
          if (Math.abs(d) < 1e-12) throw new PyError('LinAlgError', 'Singular matrix', l);
          return heap.makeNdArray([data[3] / d, -data[1] / d, -data[2] / d, data[0] / d], [2, 2]);
        }),
      });

      return heap.makeModule('numpy', {
        pi: heap.makeFloat(Math.PI),
        e: heap.makeFloat(Math.E),
        random: randomSubmod,
        linalg: linalgSubmod,
        array: fn('array', (a, kw, l) => {
          const { data, shape, dtype } = extractFlatNums(a[0], l);
          const dt = kw.dtype ? pyStr(kw.dtype) : dtype;
          return heap.makeNdArray(data, shape, dt);
        }),
        zeros: fn('zeros', (a, _k, l) => {
          const shape = parseShapeArg(a[0], l);
          const len = shape.reduce((p, v) => p * v, 1);
          return heap.makeNdArray(new Array(Math.min(len, 5000)).fill(0), shape);
        }),
        ones: fn('ones', (a, _k, l) => {
          const shape = parseShapeArg(a[0], l);
          const len = shape.reduce((p, v) => p * v, 1);
          return heap.makeNdArray(new Array(Math.min(len, 5000)).fill(1), shape);
        }),
        full: fn('full', (a, _k, l) => {
          const shape = parseShapeArg(a[0], l);
          const fillVal = helpers.toNumber(a[1], l);
          const len = shape.reduce((p, v) => p * v, 1);
          return heap.makeNdArray(new Array(Math.min(len, 5000)).fill(fillVal), shape);
        }),
        eye: fn('eye', (a, _k, l) => {
          const n = Math.max(1, Math.min(20, Math.trunc(helpers.toNumber(a[0], l))));
          const out = new Array(n * n).fill(0);
          for (let i = 0; i < n; i++) out[i * n + i] = 1;
          return heap.makeNdArray(out, [n, n]);
        }),
        arange: fn('arange', (a, _k, l) => {
          const start = a.length >= 2 ? helpers.toNumber(a[0], l) : 0;
          const stop = a.length >= 2 ? helpers.toNumber(a[1], l) : helpers.toNumber(a[0], l);
          const step = a[2] ? helpers.toNumber(a[2], l) : 1;
          if (step === 0) throw new PyError('ZeroDivisionError', 'step must not be zero', l);
          const data: number[] = [];
          for (let v = start; step > 0 ? v < stop : v > stop; v += step) {
            data.push(Number(v.toFixed(10)));
            if (data.length >= 2000) break;
          }
          return heap.makeNdArray(data, [data.length]);
        }),
        linspace: fn('linspace', (a, _k, l) => {
          const start = helpers.toNumber(a[0], l);
          const stop = helpers.toNumber(a[1], l);
          const num = a[2] ? Math.max(1, Math.trunc(helpers.toNumber(a[2], l))) : 50;
          const data: number[] = [];
          for (let i = 0; i < num; i++) {
            const v = num === 1 ? start : start + ((stop - start) * i) / (num - 1);
            data.push(Number(v.toFixed(6)));
          }
          return heap.makeNdArray(data, [data.length]);
        }),
        mean: fn('mean', (a, kw, l) => aggregateNd(extractFlatNums(a[0], l), 'mean', kw.axis ?? a[1], l)),
        median: fn('median', (a, _k, l) => {
          const sorted = [...extractFlatNums(a[0], l).data].sort((x, y) => x - y);
          const mid = Math.floor(sorted.length / 2);
          return heap.makeFloat(sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2);
        }),
        std: fn('std', (a, kw, l) => aggregateNd(extractFlatNums(a[0], l), 'std', kw.axis ?? a[1], l)),
        sum: fn('sum', (a, kw, l) => aggregateNd(extractFlatNums(a[0], l), 'sum', kw.axis ?? a[1], l)),
        min: fn('min', (a, kw, l) => aggregateNd(extractFlatNums(a[0], l), 'min', kw.axis ?? a[1], l)),
        max: fn('max', (a, kw, l) => aggregateNd(extractFlatNums(a[0], l), 'max', kw.axis ?? a[1], l)),
        cumsum: fn('cumsum', (a, kw, l) => aggregateNd(extractFlatNums(a[0], l), 'cumsum', kw.axis ?? a[1], l)),
        sort: fn('sort', (a, _k, l) => {
          const { data, shape } = extractFlatNums(a[0], l);
          if (shape.length === 2) {
            const [rows, cols] = shape;
            const out: number[] = [];
            for (let r = 0; r < rows; r++) {
              out.push(...data.slice(r * cols, (r + 1) * cols).sort((x, y) => x - y));
            }
            return heap.makeNdArray(out, shape);
          }
          return heap.makeNdArray([...data].sort((x, y) => x - y), shape);
        }),
        where: fn('where', (a, _k, l) => {
          const cond = extractFlatNums(a[0], l);
          if (a.length === 1) {
            const idxs = cond.data.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
            return heap.makeNdArray(idxs, [idxs.length], 'int64');
          }
          const toOperand = (obj: PyObj) => {
            if (obj.type === 'int' || obj.type === 'float' || obj.type === 'bool') {
              return { data: [helpers.toNumber(obj, l)], shape: [1] };
            }
            return extractFlatNums(obj, l);
          };
          const xArr = toOperand(a[1]);
          const yArr = toOperand(a[2]);
          const out = cond.data.map((c, i) => (c ? xArr.data[i % xArr.data.length] : yArr.data[i % yArr.data.length]));
          return heap.makeNdArray(out, [...cond.shape]);
        }),
        concatenate: fn('concatenate', (a, kw, l) => {
          const seq = helpers.toIterable(a[0], l).map((item) => extractFlatNums(item, l));
          if (seq.length === 0) throw new PyError('ValueError', 'need at least one array to concatenate', l);
          const axis = kw.axis ? Math.trunc(helpers.toNumber(kw.axis, l)) : 0;
          if (seq[0].shape.length === 1) {
            const data = seq.flatMap((item) => item.data);
            return heap.makeNdArray(data, [data.length]);
          }
          const cols = seq[0].shape[1];
          const rows = seq[0].shape[0];
          if (axis === 0) {
            if (seq.some((s) => s.shape[1] !== cols)) {
              throw new PyError('ValueError', 'all input arrays must have matching column count for axis=0', l);
            }
            const totalRows = seq.reduce((s, item) => s + item.shape[0], 0);
            return heap.makeNdArray(seq.flatMap((s) => s.data), [totalRows, cols]);
          }
          if (seq.some((s) => s.shape[0] !== rows)) {
            throw new PyError('ValueError', 'all input arrays must have matching row count for axis=1', l);
          }
          const totalCols = seq.reduce((s, item) => s + item.shape[1], 0);
          const out: number[] = [];
          for (let r = 0; r < rows; r++) {
            for (const s of seq) {
              const c = s.shape[1];
              out.push(...s.data.slice(r * c, (r + 1) * c));
            }
          }
          return heap.makeNdArray(out, [rows, totalCols]);
        }),
        vstack: fn('vstack', (a, _k, l) => {
          const seq = helpers.toIterable(a[0], l).map((item) => extractFlatNums(item, l));
          const cols = seq[0]?.shape.length === 2 ? seq[0].shape[1] : seq[0]?.data.length ?? 0;
          const totalRows = seq.reduce((s, item) => s + (item.shape.length === 2 ? item.shape[0] : 1), 0);
          if (seq.some((s) => (s.shape.length === 2 ? s.shape[1] : s.data.length) !== cols)) {
            throw new PyError('ValueError', 'all input arrays must have the same width for vstack', l);
          }
          return heap.makeNdArray(seq.flatMap((s) => s.data), [totalRows, cols]);
        }),
        hstack: fn('hstack', (a, _k, l) => {
          const seq = helpers.toIterable(a[0], l).map((item) => extractFlatNums(item, l));
          if (seq.length > 0 && seq.every((s) => s.shape.length === 2)) {
            const rows = seq[0].shape[0];
            if (seq.some((s) => s.shape[0] !== rows)) {
              throw new PyError('ValueError', 'all input arrays must have the same row count for hstack', l);
            }
            const totalCols = seq.reduce((sum, s) => sum + s.shape[1], 0);
            const out: number[] = [];
            for (let r = 0; r < rows; r++) {
              for (const s of seq) {
                const c = s.shape[1];
                out.push(...s.data.slice(r * c, (r + 1) * c));
              }
            }
            return heap.makeNdArray(out, [rows, totalCols]);
          }
          const data = seq.flatMap((s) => s.data);
          return heap.makeNdArray(data, [data.length]);
        }),
        dot: fn('dot', (a, _k, l) => {
          const d1 = extractFlatNums(a[0], l);
          const d2 = extractFlatNums(a[1], l);
          if (d1.shape.length === 2 && d2.shape.length === 2) {
            const [m, k1] = d1.shape;
            const [k2, n] = d2.shape;
            if (k1 !== k2) {
              throw new PyError('ValueError', `shapes (${m},${k1}) and (${k2},${n}) not aligned`, l);
            }
            const out: number[] = [];
            for (let r = 0; r < m; r++) {
              for (let c = 0; c < n; c++) {
                let sum = 0;
                for (let k = 0; k < k1; k++) sum += d1.data[r * k1 + k] * d2.data[k * n + c];
                out.push(sum);
              }
            }
            return heap.makeNdArray(out, [m, n]);
          }
          if (d1.data.length !== d2.data.length) {
            throw new PyError('ValueError', `shapes (${d1.shape.join(',')}) and (${d2.shape.join(',')}) not aligned`, l);
          }
          const total = d1.data.reduce((s, v, idx) => s + v * d2.data[idx], 0);
          return heap.makeFloat(total);
        }),
        sqrt: fn('sqrt', (a, _k, l) => {
          const { data, shape } = extractFlatNums(a[0], l);
          return heap.makeNdArray(data.map((v) => Math.sqrt(v)), shape);
        }),
      });
    }

    case 'pandas':
    case 'pd': {
      const dfFromDict = (dictObj: PyObj): PyObj => {
        const map = dictObj.val as Map<string, { key: PyObj; value: PyObj }>;
        const columns = Array.from(map.values()).map((e) => pyStr(e.key));
        const colArrays = Array.from(map.values()).map((e) =>
          e.value.type === 'list' || e.value.type === 'tuple'
            ? (e.value.val as PyObj[]).map(pyToJs)
            : e.value.type === 'Series'
              ? [...(e.value.val as PySeriesVal).data]
              : [pyToJs(e.value)]
        );
        const rowCount = Math.max(0, ...colArrays.map((c) => c.length));
        const rows: Array<Record<string, string | number | boolean | null>> = [];
        for (let r = 0; r < rowCount; r++) {
          const row: Record<string, string | number | boolean | null> = {};
          columns.forEach((col, cIdx) => {
            const cell = colArrays[cIdx]?.[r];
            row[col] = (cell as string | number | boolean | null) ?? null;
          });
          rows.push(row);
        }
        return heap.makeDataFrame({ columns, rows });
      };
      return heap.makeModule('pandas', {
        Series: fn('Series', (a, kw, l) => {
          const raw = helpers.toIterable(a[0], l);
          const data = raw.map((x) => pyToJs(x) as string | number | boolean | null);
          const index = kw.index
            ? helpers.toIterable(kw.index, l).map((x) => pyToJs(x) as string | number)
            : data.map((_, i) => i);
          const name = kw.name ? pyStr(kw.name) : '';
          return heap.makeSeries({ name, index, data, dtype: typeof data[0] === 'number' ? 'float64' : 'object' });
        }),
        DataFrame: fn('DataFrame', (a, _k, l) => {
          if (!a[0]) return heap.makeDataFrame({ columns: [], rows: [] });
          if (a[0].type === 'dict') return dfFromDict(a[0]);
          if (a[0].type === 'list') {
            const listItems = a[0].val as PyObj[];
            if (listItems.length > 0 && listItems[0].type === 'dict') {
              const rows = listItems.map((d) => pyToJs(d) as Record<string, string | number | boolean | null>);
              const columns = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
              return heap.makeDataFrame({ columns, rows });
            }
          }
          throw new PyError('TypeError', 'DataFrame expects a dict of columns or list of row dicts', l);
        }),
        read_csv: fn('read_csv', (a, _k, l) => {
          const path = pyStr(a[0]);
          let content = '';
          try {
            content = virtualFs.readFile(path);
          } catch {
            throw new PyError('FileNotFoundError', `[Errno 2] No such file or directory: '${path}'`, l);
          }
          const rawRows = makeCsvReaderRowList(content, ',');
          if (rawRows.length === 0) return heap.makeDataFrame({ columns: [], rows: [] });
          const columns = rawRows[0];
          const rows = rawRows.slice(1).map((r) => {
            const obj: Record<string, string | number | boolean | null> = {};
            columns.forEach((col, i) => {
              const cell = r[i] ?? '';
              if (cell === '' || cell.toLowerCase() === 'nan' || cell.toLowerCase() === 'none') {
                obj[col] = null;
              } else {
                const num = Number(cell);
                obj[col] = !Number.isNaN(num) ? num : cell;
              }
            });
            return obj;
          });
          return heap.makeDataFrame({ columns, rows });
        }),
        concat: fn('concat', (a, kw, l) => {
          const dfs = helpers.toIterable(a[0], l).map((x) => {
            if (x.type !== 'DataFrame') throw new PyError('TypeError', 'concat expects DataFrame objects', l);
            return x.val as PyDataFrameVal;
          });
          if (dfs.length === 0) return heap.makeDataFrame({ columns: [], rows: [] });
          const axis = kw.axis ? Math.trunc(helpers.toNumber(kw.axis, l)) : 0;
          if (axis === 1) {
            const maxRows = Math.max(...dfs.map((d) => d.rows.length));
            const cols = Array.from(new Set(dfs.flatMap((d) => d.columns)));
            const rows: Array<Record<string, string | number | boolean | null>> = [];
            for (let i = 0; i < maxRows; i++) {
              const merged: Record<string, string | number | boolean | null> = {};
              for (const d of dfs) Object.assign(merged, d.rows[i] ?? {});
              rows.push(merged);
            }
            return heap.makeDataFrame({ columns: cols, rows });
          }
          const cols = Array.from(new Set(dfs.flatMap((d) => d.columns)));
          const rows = dfs.flatMap((d) =>
            d.rows.map((r) => {
              const row: Record<string, string | number | boolean | null> = {};
              cols.forEach((c) => { row[c] = r[c] ?? null; });
              return row;
            })
          );
          return heap.makeDataFrame({ columns: cols, rows });
        }),
        merge: fn('merge', (a, kw, l) => {
          if (a[0]?.type !== 'DataFrame' || a[1]?.type !== 'DataFrame') {
            throw new PyError('TypeError', 'merge expects two DataFrames', l);
          }
          const left = a[0].val as PyDataFrameVal;
          const right = a[1].val as PyDataFrameVal;
          const how = kw.how ? pyStr(kw.how) : 'inner';
          const onCol = kw.on ? pyStr(kw.on) : left.columns.find((c) => right.columns.includes(c)) ?? '';
          if (!onCol) throw new PyError('KeyError', 'No common columns to merge on', l);
          const cols = Array.from(new Set([...left.columns, ...right.columns]));
          const rows: Array<Record<string, string | number | boolean | null>> = [];
          for (const lr of left.rows) {
            const matches = right.rows.filter((rr) => String(rr[onCol]) === String(lr[onCol]));
            if (matches.length > 0) {
              for (const mr of matches) {
                rows.push({ ...lr, ...mr });
              }
            } else if (how === 'left' || how === 'outer') {
              const blank: Record<string, string | number | boolean | null> = { ...lr };
              cols.forEach((c) => { if (!(c in blank)) blank[c] = null; });
              rows.push(blank);
            }
          }
          return heap.makeDataFrame({ columns: cols, rows });
        }),
        to_datetime: fn('to_datetime', (a, _k, l) => {
          if (a[0]?.type === 'Series') {
            const s = a[0].val as PySeriesVal;
            return heap.makeSeries({ ...s, dtype: 'datetime64[ns]' });
          }
          const items = helpers.toIterable(a[0], l).map((x) => pyStr(x));
          return heap.makeSeries({
            name: '',
            index: items.map((_, i) => i),
            data: items,
            dtype: 'datetime64[ns]',
          });
        }),
      });
    }

    case 'requests': {
      const makeResponse = (status: number, text: string, jsonPayload: unknown, url: string) => {
        const cls: PyClassVal = { name: 'Response', bases: [], methods: new Map(), classAttrs: new Map() };
        const attrs = new Map<string, PyObj>();
        attrs.set('status_code', heap.makeInt(status));
        attrs.set('ok', heap.makeBool(status >= 200 && status < 300));
        attrs.set('text', heap.makeStr(text));
        attrs.set('url', heap.makeStr(url));
        attrs.set('headers', heap.makeDict([[heap.makeStr('Content-Type'), heap.makeStr(jsonPayload !== undefined ? 'application/json' : 'text/html')]]));
        return heap.makeInstance({ cls, attrs, nativeData: { kind: 'http_response', status, text, jsonPayload } });
      };
      const appendParams = (rawUrl: string, paramsObj?: PyObj): string => {
        if (!paramsObj || paramsObj.type !== 'dict') return rawUrl;
        const pairs = Array.from((paramsObj.val as Map<string, { key: PyObj; value: PyObj }>).values()).map(
          (e) => `${encodeURIComponent(pyStr(e.key))}=${encodeURIComponent(pyStr(e.value))}`
        );
        if (pairs.length === 0) return rawUrl;
        return `${rawUrl}${rawUrl.includes('?') ? '&' : '?'}${pairs.join('&')}`;
      };
      const performReq = (method: 'GET' | 'POST' | 'PUT' | 'DELETE', a: PyObj[], kw: Record<string, PyObj>) => {
        const url = appendParams(pyStr(a[0]), kw.params);
        const bodyObj = kw.json ?? kw.data;
        const bodyText = bodyObj ? JSON.stringify(pyToJs(bodyObj)) : undefined;
        const mockRes = handleMockApiRequest(method, url, bodyText);
        const rawText = typeof mockRes.body === 'string' ? mockRes.body : JSON.stringify(mockRes.body, null, 2);
        const jsonPayload = typeof mockRes.body === 'string' ? undefined : mockRes.body;
        helpers.setSceneHint({ statusNote: `${method} ${url} -> HTTP ${mockRes.status}` });
        return makeResponse(mockRes.status, rawText, jsonPayload, url);
      };
      return heap.makeModule('requests', {
        get: fn('get', (a, kw) => performReq('GET', a, kw)),
        post: fn('post', (a, kw) => performReq('POST', a, kw)),
        put: fn('put', (a, kw) => performReq('PUT', a, kw)),
        delete: fn('delete', (a, kw) => performReq('DELETE', a, kw)),
      });
    }

    case 'bs4':
      return heap.makeModule('bs4', {
        BeautifulSoup: fn('BeautifulSoup', (a) => {
          const html = a[0] ? pyStr(a[0]) : '';
          const parsed = parseSimpleHtml(html);
          const cls: PyClassVal = { name: 'BeautifulSoup', bases: [], methods: new Map(), classAttrs: new Map() };
          return heap.makeInstance({
            cls,
            attrs: new Map([['text', heap.makeStr(parsed.text)]]),
            nativeData: { kind: 'bs4_soup', root: parsed },
          });
        }),
      });

    case 'flask':
      return heap.makeModule('flask', {
        Flask: fn('Flask', (a) => {
          const appName = a[0] ? pyStr(a[0]) : '__main__';
          const cls: PyClassVal = { name: 'Flask', bases: [], methods: new Map(), classAttrs: new Map() };
          return heap.makeInstance({
            cls,
            attrs: new Map([['name', heap.makeStr(appName)]]),
            nativeData: { kind: 'web_app', framework: 'flask' },
          });
        }),
        jsonify: fn('jsonify', (a, kw) => {
          if (a[0]) return heap.makeStr(JSON.stringify(pyToJs(a[0]), null, 2));
          const obj: Record<string, unknown> = {};
          for (const [k, v] of Object.entries(kw)) obj[k] = pyToJs(v);
          return heap.makeStr(JSON.stringify(obj, null, 2));
        }),
      });

    case 'fastapi':
      return heap.makeModule('fastapi', {
        FastAPI: fn('FastAPI', () => {
          const cls: PyClassVal = { name: 'FastAPI', bases: [], methods: new Map(), classAttrs: new Map() };
          return heap.makeInstance({
            cls,
            attrs: new Map(),
            nativeData: { kind: 'web_app', framework: 'fastapi' },
          });
        }),
        HTTPException: fn('HTTPException', (_a, kw) => {
          const status = kw.status_code ? Number(kw.status_code.val) : 400;
          const detail = kw.detail ? pyStr(kw.detail) : 'Error';
          return heap.makeException('HTTPException', `${status}: ${detail}`);
        }),
      });

    case 'matplotlib':
    case 'matplotlib.pyplot': {
      const pendingPlot: { type: string; x: unknown[]; y: unknown[]; title?: string; xlabel?: string; ylabel?: string } = {
        type: 'line',
        x: [],
        y: [],
      };
      const recordChart = (chartType: string, xObj: PyObj, yObj?: PyObj) => {
        pendingPlot.type = chartType;
        if (yObj) {
          pendingPlot.x = pyToJs(xObj) as unknown[];
          pendingPlot.y = pyToJs(yObj) as unknown[];
        } else {
          const arr = pyToJs(xObj) as unknown[];
          pendingPlot.x = arr.map((_, i) => i);
          pendingPlot.y = arr;
        }
        return heap.makeNone();
      };
      const pyplotMod = heap.makeModule('matplotlib.pyplot', {
        plot: fn('plot', (a) => recordChart('line', a[0], a[1])),
        bar: fn('bar', (a) => recordChart('bar', a[0], a[1])),
        hist: fn('hist', (a) => recordChart('histogram', a[0])),
        scatter: fn('scatter', (a) => recordChart('scatter', a[0], a[1])),
        boxplot: fn('boxplot', (a) => recordChart('box', a[0])),
        title: fn('title', (a) => {
          pendingPlot.title = pyStr(a[0]);
          return heap.makeNone();
        }),
        xlabel: fn('xlabel', (a) => {
          pendingPlot.xlabel = pyStr(a[0]);
          return heap.makeNone();
        }),
        ylabel: fn('ylabel', (a) => {
          pendingPlot.ylabel = pyStr(a[0]);
          return heap.makeNone();
        }),
        show: fn('show', () => {
          helpers.setSceneHint({ chart: { ...pendingPlot } });
          return heap.makeNone();
        }),
      });
      if (moduleName === 'matplotlib') {
        return heap.makeModule('matplotlib', { pyplot: pyplotMod });
      }
      return pyplotMod;
    }

    default:
      return null;
  }
}

export function applySimulatedBinaryOp(
  op: string,
  left: PyObj,
  right: PyObj,
  heap: MemoryHeap,
  line: number,
  helpers: SimModuleHelpers
): PyObj | null {
  // pathlib.Path / "sub"
  if (
    op === '/' &&
    left.type === 'instance' &&
    ((left.val as PyInstanceVal).nativeData as { kind?: string } | undefined)?.kind === 'pathlib_path'
  ) {
    const base = String((left.val as PyInstanceVal).nativeData ? ((left.val as PyInstanceVal).nativeData as { path: string }).path : '/');
    const sub = pyStr(right);
    return buildPathObj(`${base}/${sub}`, heap);
  }

  // datetime arithmetic (+ timedelta, - timedelta, - datetime, timedelta ops)
  if ((left.type === 'datetime' || left.type === 'date') && right.type === 'timedelta') {
    const d = left.val as PyDateTimeVal;
    const td = right.val as PyTimeDeltaVal;
    if (op === '+' || op === '-') {
      const sign = op === '+' ? 1 : -1;
      return heap.makeDateTime(epochMsToDateVal(dateValToEpochMs(d) + sign * td.totalSeconds * 1000, d.kind, d.tzName));
    }
  }
  if ((left.type === 'datetime' || left.type === 'date') && (right.type === 'datetime' || right.type === 'date') && op === '-') {
    if (left.type !== right.type) {
      throw new PyError('TypeError', `unsupported operand type(s) for -: 'datetime.${left.type}' and 'datetime.${right.type}'`, line);
    }
    const lv = left.val as PyDateTimeVal;
    const rv = right.val as PyDateTimeVal;
    if (Boolean(lv.tzName) !== Boolean(rv.tzName)) {
      throw new PyError('TypeError', "can't subtract offset-naive and offset-aware datetimes", line);
    }
    const diffSecs = Math.round((dateValToEpochMs(lv) - dateValToEpochMs(rv)) / 1000);
    const days = Math.floor(diffSecs / 86400);
    return heap.makeTimeDelta(days, diffSecs - days * 86400);
  }
  if (left.type === 'timedelta' && right.type === 'timedelta' && (op === '+' || op === '-')) {
    const lt = (left.val as PyTimeDeltaVal).totalSeconds;
    const rt = (right.val as PyTimeDeltaVal).totalSeconds;
    return heap.makeTimeDelta(0, op === '+' ? lt + rt : lt - rt);
  }
  if (left.type === 'timedelta' && (right.type === 'int' || right.type === 'float') && op === '*') {
    return heap.makeTimeDelta(0, Math.round((left.val as PyTimeDeltaVal).totalSeconds * Number(right.val)));
  }

  // NumPy ndarray vectorized operations with strict broadcasting & 2D matrix @
  if (left.type === 'ndarray' || right.type === 'ndarray') {
    if (op === '@' && left.type === 'ndarray' && right.type === 'ndarray') {
      const la = left.val as PyNdArrayVal;
      const ra = right.val as PyNdArrayVal;
      if (la.shape.length === 2 && ra.shape.length === 2) {
        const [m, k1] = la.shape;
        const [k2, n] = ra.shape;
        if (k1 !== k2) {
          throw new PyError('ValueError', `matmul: Input operand 1 has a mismatch in its core dimension (${k1} != ${k2})`, line);
        }
        const out: number[] = [];
        for (let r = 0; r < m; r++) {
          for (let c = 0; c < n; c++) {
            let s = 0;
            for (let k = 0; k < k1; k++) s += la.data[r * k1 + k] * ra.data[k * n + c];
            out.push(s);
          }
        }
        return heap.makeNdArray(out, [m, n]);
      }
      if (la.data.length !== ra.data.length) {
        throw new PyError('ValueError', `matmul shape mismatch (${la.shape.join(',')}) @ (${ra.shape.join(',')})`, line);
      }
      const total = la.data.reduce((s, v, i) => s + v * ra.data[i], 0);
      return heap.makeFloat(total);
    }

    const applyElemOp = (a: number, b: number) => {
      if (op === '+') return a + b;
      if (op === '-') return a - b;
      if (op === '*') return a * b;
      if (op === '/') {
        if (b === 0) throw new PyError('ZeroDivisionError', 'division by zero in array operation', line);
        return a / b;
      }
      if (op === '**') return Math.pow(a, b);
      return a;
    };

    if (['+', '-', '*', '/', '**'].includes(op)) {
      const lArr = left.type === 'ndarray' ? (left.val as PyNdArrayVal) : null;
      const rArr = right.type === 'ndarray' ? (right.val as PyNdArrayVal) : null;

      if (lArr && rArr) {
        const ls = lArr.shape;
        const rs = rArr.shape;
        // Exact match
        if (ls.length === rs.length && ls.every((d, i) => d === rs[i])) {
          return heap.makeNdArray(
            lArr.data.map((v, i) => applyElemOp(v, rArr.data[i])),
            [...ls]
          );
        }
        // 2D + 1D row broadcast: (R, C) op (C,) or (C,) op (R, C)
        if (ls.length === 2 && rs.length === 1 && ls[1] === rs[0]) {
          const [rows, cols] = ls;
          return heap.makeNdArray(
            lArr.data.map((v, i) => applyElemOp(v, rArr.data[i % cols])),
            [rows, cols]
          );
        }
        if (rs.length === 2 && ls.length === 1 && rs[1] === ls[0]) {
          const [rows, cols] = rs;
          return heap.makeNdArray(
            rArr.data.map((v, i) => applyElemOp(lArr.data[i % cols], v)),
            [rows, cols]
          );
        }
        // 2D (R, C) op (R, 1) column broadcast
        if (ls.length === 2 && rs.length === 2 && ls[0] === rs[0] && rs[1] === 1) {
          const [rows, cols] = ls;
          return heap.makeNdArray(
            lArr.data.map((v, i) => applyElemOp(v, rArr.data[Math.floor(i / cols)])),
            [rows, cols]
          );
        }
        if (rs.length === 2 && ls.length === 2 && ls[0] === rs[0] && ls[1] === 1) {
          const [rows, cols] = rs;
          return heap.makeNdArray(
            rArr.data.map((v, i) => applyElemOp(lArr.data[Math.floor(i / cols)], v)),
            [rows, cols]
          );
        }
        throw new PyError(
          'ValueError',
          `operands could not be broadcast together with shapes (${ls.join(',')}) (${rs.join(',')})`,
          line
        );
      }

      const arr = lArr ?? rArr!;
      const other = lArr ? right : left;
      const rev = !lArr;
      const scalar = helpers.toNumber(other, line);
      return heap.makeNdArray(
        arr.data.map((v) => (rev ? applyElemOp(scalar, v) : applyElemOp(v, scalar))),
        [...arr.shape]
      );
    }
  }

  return null;
}

export function getSimulatedAttr(obj: PyObj, attr: string, heap: MemoryHeap, line: number): PyObj | null {
  if (obj.type === 'date' || obj.type === 'datetime' || obj.type === 'time') {
    const d = obj.val as PyDateTimeVal;
    if (attr === 'year') return heap.makeInt(d.year);
    if (attr === 'month') return heap.makeInt(d.month);
    if (attr === 'day') return heap.makeInt(d.day);
    if (attr === 'hour') return heap.makeInt(d.hour);
    if (attr === 'minute') return heap.makeInt(d.minute);
    if (attr === 'second') return heap.makeInt(d.second);
    if (attr === 'tzinfo') {
      if (!d.tzName) return heap.makeNone();
      const zCls: PyClassVal = { name: 'ZoneInfo', bases: [], methods: new Map(), classAttrs: new Map() };
      return heap.makeInstance({ cls: zCls, attrs: new Map([['key', heap.makeStr(d.tzName)]]) });
    }
  }
  if (obj.type === 'timedelta') {
    const td = obj.val as PyTimeDeltaVal;
    if (attr === 'days') return heap.makeInt(td.days);
    if (attr === 'seconds') return heap.makeInt(td.seconds);
  }
  if (obj.type === 'FileIO') {
    const f = obj.val as PyFileIOVal;
    if (attr === 'name') return heap.makeStr(f.path);
    if (attr === 'mode') return heap.makeStr(f.mode);
    if (attr === 'closed') return heap.makeBool(f.closed);
  }
  if (obj.type === 'ndarray') {
    const arr = obj.val as PyNdArrayVal;
    if (attr === 'shape') return heap.makeTuple(arr.shape.map((n) => heap.makeInt(n)));
    if (attr === 'ndim') return heap.makeInt(arr.shape.length);
    if (attr === 'size') return heap.makeInt(arr.data.length);
    if (attr === 'dtype') return heap.makeStr(arr.dtype);
    if (attr === 'T') {
      if (arr.shape.length === 2) {
        const [r, c] = arr.shape;
        const transposed: number[] = [];
        for (let ci = 0; ci < c; ci++) {
          for (let ri = 0; ri < r; ri++) transposed.push(arr.data[ri * c + ci]);
        }
        return heap.makeNdArray(transposed, [c, r]);
      }
      return obj;
    }
  }
  if (obj.type === 'Series') {
    const s = obj.val as PySeriesVal;
    if (attr === 'name') return heap.makeStr(s.name);
    if (attr === 'values') return heap.makeList(s.data.map((v) => jsToPy(v, heap)));
    if (attr === 'index') return heap.makeList(s.index.map((v) => jsToPy(v, heap)));
    if (attr === 'dtype') return heap.makeStr(s.dtype);
    if (attr === 'str') {
      const cls: PyClassVal = { name: 'StringMethods', bases: [], methods: new Map(), classAttrs: new Map() };
      return heap.makeInstance({ cls, attrs: new Map(), nativeData: { kind: 'series_str', series: s } });
    }
    if (attr === 'dt') {
      const cls: PyClassVal = { name: 'DatetimeProperties', bases: [], methods: new Map(), classAttrs: new Map() };
      const getPart = (part: 'year' | 'month' | 'day') =>
        heap.makeSeries({
          name: part,
          index: [...s.index],
          data: s.data.map((raw) => {
            const m = String(raw ?? '').match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
            if (!m) return null;
            return part === 'year' ? Number(m[1]) : part === 'month' ? Number(m[2]) : Number(m[3]);
          }),
          dtype: 'int64',
        });
      return heap.makeInstance({
        cls,
        attrs: new Map([
          ['year', getPart('year')],
          ['month', getPart('month')],
          ['day', getPart('day')],
        ]),
        nativeData: { kind: 'series_dt', series: s },
      });
    }
  }
  if (obj.type === 'DataFrame') {
    const df = obj.val as PyDataFrameVal;
    if (attr === 'columns') return heap.makeList(df.columns.map((c) => heap.makeStr(c)));
    if (attr === 'shape') return heap.makeTuple([heap.makeInt(df.rows.length), heap.makeInt(df.columns.length)]);
    if (attr === 'empty') return heap.makeBool(df.rows.length === 0);
    if (attr === 'index') return heap.makeList(df.rows.map((_, i) => heap.makeInt(i)));
    if (attr === 'dtypes') {
      const dtypes = df.columns.map((c) => {
        const firstValid = df.rows.find((r) => r[c] !== null && r[c] !== undefined)?.[c];
        if (typeof firstValid === 'number') return Number.isInteger(firstValid) ? 'int64' : 'float64';
        if (typeof firstValid === 'boolean') return 'bool';
        return 'object';
      });
      return heap.makeSeries({ name: 'dtypes', index: [...df.columns], data: dtypes, dtype: 'object' });
    }
    if (attr === 'loc' || attr === 'iloc') {
      const cls: PyClassVal = { name: `${attr}Indexer`, bases: [], methods: new Map(), classAttrs: new Map() };
      return heap.makeInstance({ cls, attrs: new Map(), nativeData: { kind: `df_${attr}`, df } });
    }
  }
  if (obj.type === 'instance') {
    const inst = obj.val as PyInstanceVal;
    const nd = inst.nativeData as { kind?: string; path?: string } | undefined;
    if (nd?.kind === 'pathlib_path' && attr === 'parent') {
      const parentPath = virtualFs.normalizePath(pyStr(inst.attrs.get('_parentPath') ?? heap.makeStr('/')));
      return buildPathObj(parentPath, heap);
    }
    if (nd?.kind === 'bs4_soup' && attr === 'title') {
      const hits = querySoupNodes((nd as unknown as { root: ParsedHtmlNode }).root, 'title');
      return hits[0] ? makeSoupTagInstance(hits[0], heap) : heap.makeNone();
    }
    if (nd?.kind === 'bs4_tag') {
      const node = (nd as unknown as { node: ParsedHtmlNode }).node;
      if (attr === 'parent') {
        return node.parent && node.parent.tag !== 'document' ? makeSoupTagInstance(node.parent, heap) : heap.makeNone();
      }
      if (attr === 'children') {
        return heap.makeList(node.children.map((ch) => makeSoupTagInstance(ch, heap)));
      }
      if (attr === 'next_sibling') {
        const siblings = node.parent?.children ?? [];
        const idx = siblings.indexOf(node);
        return idx >= 0 && siblings[idx + 1] ? makeSoupTagInstance(siblings[idx + 1], heap) : heap.makeNone();
      }
    }
    if (inst.attrs.has(attr)) return inst.attrs.get(attr)!;
    throw new PyError('AttributeError', `'${inst.cls.name}' object has no attribute '${attr}'`, line);
  }
  return null;
}

export function callSimulatedMethod(
  obj: PyObj,
  method: string,
  args: PyObj[],
  kwargs: Record<string, PyObj>,
  heap: MemoryHeap,
  line: number,
  helpers: SimModuleHelpers
): PyObj | null {
  if (obj.type === 'datetime' || obj.type === 'date' || obj.type === 'time') {
    const d = obj.val as PyDateTimeVal;
    switch (method) {
      case 'strftime':
        return heap.makeStr(formatStrftime(d, pyStr(args[0])));
      case 'isoformat':
        return heap.makeStr(pyRepr(obj));
      case 'weekday': {
        const dt = new Date(Date.UTC(d.year, d.month - 1, d.day));
        return heap.makeInt((dt.getUTCDay() + 6) % 7);
      }
      case 'date':
        return heap.makeDateTime({ ...d, kind: 'date', hour: 0, minute: 0, second: 0, tzName: undefined });
      case 'time':
        return heap.makeDateTime({ kind: 'time', year: 1970, month: 1, day: 1, hour: d.hour, minute: d.minute, second: d.second });
      case 'replace': {
        const year = kwargs.year ? Math.trunc(helpers.toNumber(kwargs.year, line)) : d.year;
        const month = kwargs.month ? Math.trunc(helpers.toNumber(kwargs.month, line)) : d.month;
        const day = kwargs.day ? Math.trunc(helpers.toNumber(kwargs.day, line)) : d.day;
        const hour = kwargs.hour ? Math.trunc(helpers.toNumber(kwargs.hour, line)) : d.hour;
        const minute = kwargs.minute ? Math.trunc(helpers.toNumber(kwargs.minute, line)) : d.minute;
        const second = kwargs.second ? Math.trunc(helpers.toNumber(kwargs.second, line)) : d.second;
        const tzObj = kwargs.tzinfo;
        const tzName = tzObj
          ? (tzObj.type === 'NoneType' ? undefined : pyStr((tzObj.val as PyInstanceVal).attrs.get('key') ?? heap.makeStr('UTC')))
          : d.tzName;
        if (!isValidCalendarDate(year, month, day)) throw new PyError('ValueError', 'day is out of range for month', line);
        return heap.makeDateTime({ kind: d.kind, year, month, day, hour, minute, second, tzName });
      }
      case 'astimezone': {
        const tzObj = args[0];
        const nextTz = tzObj?.type === 'instance' ? pyStr((tzObj.val as PyInstanceVal).attrs.get('key') ?? heap.makeStr('UTC')) : 'UTC';
        const utcMs = dateValToEpochMs(d);
        return heap.makeDateTime(epochMsToDateVal(utcMs, 'datetime', nextTz));
      }
    }
  }
  if (obj.type === 'timedelta') {
    if (method === 'total_seconds') {
      return heap.makeFloat((obj.val as PyTimeDeltaVal).totalSeconds);
    }
  }

  if (obj.type === 'Match') {
    const m = obj.val as PyMatchVal;
    switch (method) {
      case 'group': {
        const gArg = args[0];
        if (!gArg || Number(gArg.val) === 0) return heap.makeStr(m.matchedText);
        if (gArg.type === 'str') {
          const key = String(gArg.val);
          if (!(key in m.namedGroups)) throw new PyError('IndexError', `no such group '${key}'`, line);
          return m.namedGroups[key] === null ? heap.makeNone() : heap.makeStr(m.namedGroups[key]!);
        }
        const idx = Math.trunc(helpers.toNumber(gArg, line));
        if (idx < 0 || idx > m.groups.length) throw new PyError('IndexError', 'no such group', line);
        const val = m.groups[idx - 1];
        return val === null ? heap.makeNone() : heap.makeStr(val);
      }
      case 'groups':
        return heap.makeTuple(m.groups.map((g) => (g === null ? heap.makeNone() : heap.makeStr(g))));
      case 'groupdict': {
        const entries: Array<[PyObj, PyObj]> = Object.entries(m.namedGroups).map(([k, v]) => [
          heap.makeStr(k),
          v === null ? heap.makeNone() : heap.makeStr(v),
        ]);
        return heap.makeDict(entries);
      }
      case 'start':
        return heap.makeInt(m.start);
      case 'end':
        return heap.makeInt(m.end);
      case 'span':
        return heap.makeTuple([heap.makeInt(m.start), heap.makeInt(m.end)]);
    }
  }

  if (obj.type === 'FileIO') {
    const f = obj.val as PyFileIOVal;
    switch (method) {
      case 'read': {
        if (f.closed) throw new PyError('ValueError', 'I/O operation on closed file.', line);
        let content = f.buffer;
        try {
          content = virtualFs.readFile(f.path);
        } catch {
          content = f.buffer;
        }
        const rem = content.slice(f.cursor);
        f.cursor = content.length;
        return heap.makeStr(rem);
      }
      case 'readline': {
        if (f.closed) throw new PyError('ValueError', 'I/O operation on closed file.', line);
        let content = f.buffer;
        try {
          content = virtualFs.readFile(f.path);
        } catch {
          content = f.buffer;
        }
        if (f.cursor >= content.length) return heap.makeStr('');
        const nl = content.indexOf('\n', f.cursor);
        if (nl === -1) {
          const lineTxt = content.slice(f.cursor);
          f.cursor = content.length;
          return heap.makeStr(lineTxt);
        }
        const lineTxt = content.slice(f.cursor, nl + 1);
        f.cursor = nl + 1;
        return heap.makeStr(lineTxt);
      }
      case 'readlines': {
        if (f.closed) throw new PyError('ValueError', 'I/O operation on closed file.', line);
        let content = f.buffer;
        try {
          content = virtualFs.readFile(f.path);
        } catch {
          content = f.buffer;
        }
        const rem = content.slice(f.cursor);
        f.cursor = content.length;
        if (rem === '') return heap.makeList([]);
        const remLines = rem.split(/\r?\n/).map((l, idx, arr) => (idx < arr.length - 1 || rem.endsWith('\n') ? l + '\n' : l));
        if (remLines.length > 0 && remLines[remLines.length - 1] === '') remLines.pop();
        return heap.makeList(remLines.map((l) => heap.makeStr(l)));
      }
      case 'seek': {
        if (f.closed) throw new PyError('ValueError', 'I/O operation on closed file.', line);
        const target = Math.max(0, Math.trunc(helpers.toNumber(args[0], line)));
        f.cursor = Math.min(target, f.buffer.length);
        return heap.makeInt(f.cursor);
      }
      case 'tell': {
        if (f.closed) throw new PyError('ValueError', 'I/O operation on closed file.', line);
        return heap.makeInt(f.cursor);
      }
      case 'write': {
        if (f.closed) throw new PyError('ValueError', 'I/O operation on closed file.', line);
        const txt = pyStr(args[0]);
        f.buffer += txt;
        f.cursor = f.buffer.length;
        f.lines = f.buffer === '' ? [] : f.buffer.split(/\r?\n/).map((l, idx, arr) => (idx < arr.length - 1 || f.buffer.endsWith('\n') ? l + '\n' : l));
        virtualFs.writeFile(f.path, f.buffer);
        return heap.makeInt(txt.length);
      }
      case 'writelines': {
        if (f.closed) throw new PyError('ValueError', 'I/O operation on closed file.', line);
        const items = helpers.toIterable(args[0], line).map(pyStr).join('');
        f.buffer += items;
        f.cursor = f.buffer.length;
        f.lines = f.buffer === '' ? [] : f.buffer.split(/\r?\n/).map((l, idx, arr) => (idx < arr.length - 1 || f.buffer.endsWith('\n') ? l + '\n' : l));
        virtualFs.writeFile(f.path, f.buffer);
        return heap.makeNone();
      }
      case 'close':
        f.closed = true;
        return heap.makeNone();
    }
  }

  if (obj.type === 'ndarray') {
    const arr = obj.val as PyNdArrayVal;
    const axis = kwargs.axis && kwargs.axis.type !== 'NoneType'
      ? Math.trunc(helpers.toNumber(kwargs.axis, line))
      : args[0] && args[0].type !== 'NoneType'
        ? Math.trunc(helpers.toNumber(args[0], line))
        : null;
    const calcAxis = (op: 'sum' | 'mean' | 'min' | 'max' | 'std' | 'cumsum'): PyObj => {
      const agg = (vals: number[]) => {
        if (op === 'sum') return vals.reduce((s, v) => s + v, 0);
        if (op === 'mean') return vals.reduce((s, v) => s + v, 0) / (vals.length || 1);
        if (op === 'min') return Math.min(...vals);
        if (op === 'max') return Math.max(...vals);
        const m = vals.reduce((s, v) => s + v, 0) / (vals.length || 1);
        return Math.sqrt(vals.reduce((s, v) => s + (v - m) ** 2, 0) / (vals.length || 1));
      };
      if (axis === null || arr.shape.length !== 2) {
        if (op === 'cumsum') {
          let run = 0;
          return heap.makeNdArray(arr.data.map((v) => (run += v)), [arr.data.length]);
        }
        const v = agg(arr.data);
        return Number.isInteger(v) && (op === 'sum' || op === 'min' || op === 'max') ? heap.makeInt(v) : heap.makeFloat(v);
      }
      const [rows, cols] = arr.shape;
      if (axis === 0) {
        if (op === 'cumsum') {
          const out = [...arr.data];
          for (let r = 1; r < rows; r++) for (let c = 0; c < cols; c++) out[r * cols + c] += out[(r - 1) * cols + c];
          return heap.makeNdArray(out, [rows, cols]);
        }
        const out: number[] = [];
        for (let c = 0; c < cols; c++) {
          const colVals: number[] = [];
          for (let r = 0; r < rows; r++) colVals.push(arr.data[r * cols + c]);
          out.push(agg(colVals));
        }
        return heap.makeNdArray(out, [cols]);
      }
      if (axis === 1) {
        if (op === 'cumsum') {
          const out = [...arr.data];
          for (let r = 0; r < rows; r++) for (let c = 1; c < cols; c++) out[r * cols + c] += out[r * cols + c - 1];
          return heap.makeNdArray(out, [rows, cols]);
        }
        const out: number[] = [];
        for (let r = 0; r < rows; r++) out.push(agg(arr.data.slice(r * cols, (r + 1) * cols)));
        return heap.makeNdArray(out, [rows]);
      }
      throw new PyError('AxisError', `axis ${axis} is out of bounds for array of dimension 2`, line);
    };
    switch (method) {
      case 'mean': return calcAxis('mean');
      case 'sum': return calcAxis('sum');
      case 'min': return calcAxis('min');
      case 'max': return calcAxis('max');
      case 'std': return calcAxis('std');
      case 'cumsum': return calcAxis('cumsum');
      case 'flatten':
        return heap.makeNdArray([...arr.data], [arr.data.length], arr.dtype);
      case 'sort':
        arr.data.sort((a, b) => a - b);
        return heap.makeNone();
      case 'reshape': {
        const rawDims = args.length === 1 && (args[0].type === 'tuple' || args[0].type === 'list')
          ? (args[0].val as PyObj[]).map((x) => Math.trunc(helpers.toNumber(x, line)))
          : args.map((x) => Math.trunc(helpers.toNumber(x, line)));
        const negIdx = rawDims.indexOf(-1);
        const dims = [...rawDims];
        if (negIdx !== -1) {
          const knownProd = dims.reduce((p, v, i) => (i === negIdx ? p : p * v), 1);
          if (knownProd <= 0 || arr.data.length % knownProd !== 0) {
            throw new PyError('ValueError', `cannot reshape array of size ${arr.data.length}`, line);
          }
          dims[negIdx] = arr.data.length / knownProd;
        }
        const prod = dims.reduce((p, v) => p * v, 1);
        if (prod !== arr.data.length) throw new PyError('ValueError', `cannot reshape array of size ${arr.data.length} into shape (${dims.join(',')})`, line);
        return heap.makeNdArray([...arr.data], dims, arr.dtype);
      }
      case 'tolist':
        return heap.makeList(arr.data.map((v) => (Number.isInteger(v) ? heap.makeInt(v) : heap.makeFloat(v))));
    }
  }

  if (obj.type === 'Series') {
    const s = obj.val as PySeriesVal;
    const nums = s.data.map((v) => Number(v)).filter((n) => !Number.isNaN(n));
    switch (method) {
      case 'mean': return heap.makeFloat(nums.reduce((a, b) => a + b, 0) / (nums.length || 1));
      case 'sum': return heap.makeFloat(nums.reduce((a, b) => a + b, 0));
      case 'min': return heap.makeFloat(Math.min(...nums));
      case 'max': return heap.makeFloat(Math.max(...nums));
      case 'head': {
        const n = args[0] ? Math.trunc(helpers.toNumber(args[0], line)) : 5;
        return heap.makeSeries({ ...s, index: s.index.slice(0, n), data: s.data.slice(0, n) });
      }
      case 'isna':
      case 'isnull':
        return heap.makeSeries({
          ...s,
          data: s.data.map((v) => v === null || v === undefined || v === ''),
          dtype: 'bool',
        });
      case 'fillna': {
        const fill = args[0] ? (pyToJs(args[0]) as string | number | boolean) : 0;
        return heap.makeSeries({
          ...s,
          data: s.data.map((v) => (v === null || v === undefined || v === '' ? fill : v)),
        });
      }
      case 'dropna':
        return heap.makeSeries({
          ...s,
          index: s.index.filter((_, idx) => s.data[idx] !== null && s.data[idx] !== undefined && s.data[idx] !== ''),
          data: s.data.filter((v) => v !== null && v !== undefined && v !== ''),
        });
      case 'sort_values': {
        const asc = kwargs.ascending ? pyBool(kwargs.ascending) : true;
        const pairs = s.data.map((val, idx) => ({ idx: s.index[idx], val }));
        pairs.sort((a, b) => {
          const cmp =
            typeof a.val === 'number' && typeof b.val === 'number'
              ? a.val - b.val
              : String(a.val ?? '').localeCompare(String(b.val ?? ''));
          return asc ? cmp : -cmp;
        });
        return heap.makeSeries({
          ...s,
          index: pairs.map((p) => p.idx),
          data: pairs.map((p) => p.val),
        });
      }
      case 'tolist': return heap.makeList(s.data.map((v) => jsToPy(v, heap)));
      case 'apply': {
        const fnObj = args[0];
        const nextData = s.data.map((v) => pyToJs(helpers.callCallable(fnObj, [jsToPy(v, heap)], {}, line)) as string | number | boolean | null);
        return heap.makeSeries({ ...s, data: nextData });
      }
      case 'value_counts': {
        const counts = new Map<string, number>();
        for (const v of s.data) {
          const k = String(v);
          counts.set(k, (counts.get(k) ?? 0) + 1);
        }
        return heap.makeSeries({
          name: 'count',
          index: Array.from(counts.keys()),
          data: Array.from(counts.values()),
          dtype: 'int64',
        });
      }
      case 'plot': {
        const kind = kwargs.kind ? pyStr(kwargs.kind) : 'line';
        const chartType = kind === 'hist' ? 'histogram' : (kind as 'line' | 'bar' | 'histogram' | 'scatter' | 'box');
        helpers.setSceneHint({
          chart: {
            type: chartType,
            x: s.index,
            y: s.data.map((v) => Number(v) || 0),
            title: kwargs.title ? pyStr(kwargs.title) : s.name || 'Series Plot',
          },
        });
        return heap.makeNone();
      }
    }
  }

  if (obj.type === 'DataFrame') {
    const df = obj.val as PyDataFrameVal;
    switch (method) {
      case 'head': {
        const n = args[0] ? Math.trunc(helpers.toNumber(args[0], line)) : 5;
        return heap.makeDataFrame({ columns: [...df.columns], rows: df.rows.slice(0, n) });
      }
      case 'tail': {
        const n = args[0] ? Math.trunc(helpers.toNumber(args[0], line)) : 5;
        return heap.makeDataFrame({ columns: [...df.columns], rows: df.rows.slice(-n) });
      }
      case 'info': {
        const lines = [
          `<class 'pandas.DataFrame'>`,
          `RangeIndex: ${df.rows.length} entries, 0 to ${Math.max(0, df.rows.length - 1)}`,
          `Columns (${df.columns.length}):`,
          ...df.columns.map((c) => {
            const nonNull = df.rows.filter((r) => r[c] !== null && r[c] !== undefined && r[c] !== '').length;
            const sample = df.rows.find((r) => r[c] !== null && r[c] !== undefined)?.[c];
            const dt = typeof sample === 'number' ? (Number.isInteger(sample) ? 'int64' : 'float64') : 'object';
            return `  ${c}: ${nonNull} non-null (${dt})`;
          }),
        ];
        helpers.appendOutput(lines.join('\n') + '\n');
        return heap.makeNone();
      }
      case 'isna':
      case 'isnull': {
        const maskRows = df.rows.map((r) => {
          const next: Record<string, string | number | boolean | null> = {};
          for (const c of df.columns) next[c] = r[c] === null || r[c] === undefined || r[c] === '';
          return next;
        });
        return heap.makeDataFrame({ columns: [...df.columns], rows: maskRows });
      }
      case 'dropna': {
        const cleaned = df.rows.filter((r) => df.columns.every((c) => r[c] !== null && r[c] !== undefined && r[c] !== ''));
        return heap.makeDataFrame({ columns: [...df.columns], rows: cleaned });
      }
      case 'fillna': {
        const fill = args[0] ? pyToJs(args[0]) as string | number | boolean : 0;
        const filled = df.rows.map((r) => {
          const next = { ...r };
          for (const c of df.columns) {
            if (next[c] === null || next[c] === undefined || next[c] === '') next[c] = fill;
          }
          return next;
        });
        return heap.makeDataFrame({ columns: [...df.columns], rows: filled });
      }
      case 'drop_duplicates': {
        const subCols = kwargs.subset ? helpers.toIterable(kwargs.subset, line).map(pyStr) : df.columns;
        const seen = new Set<string>();
        const uniqueRows = df.rows.filter((r) => {
          const key = JSON.stringify(subCols.map((c) => r[c]));
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });
        return heap.makeDataFrame({ columns: [...df.columns], rows: uniqueRows });
      }
      case 'drop': {
        const dropCols = kwargs.columns
          ? helpers.toIterable(kwargs.columns, line).map(pyStr)
          : args[0]
            ? helpers.toIterable(args[0], line).map(pyStr)
            : [];
        const keepCols = df.columns.filter((c) => !dropCols.includes(c));
        const nextRows = df.rows.map((r) => {
          const nr: Record<string, string | number | boolean | null> = {};
          keepCols.forEach((c) => { nr[c] = r[c] ?? null; });
          return nr;
        });
        return heap.makeDataFrame({ columns: keepCols, rows: nextRows });
      }
      case 'rename': {
        const colMapObj = kwargs.columns ?? args[0];
        const renameMap = new Map<string, string>();
        if (colMapObj?.type === 'dict') {
          const dm = colMapObj.val as Map<string, { key: PyObj; value: PyObj }>;
          for (const e of dm.values()) renameMap.set(pyStr(e.key), pyStr(e.value));
        }
        const nextCols = df.columns.map((c) => renameMap.get(c) ?? c);
        const nextRows = df.rows.map((r) => {
          const nr: Record<string, string | number | boolean | null> = {};
          df.columns.forEach((c, idx) => { nr[nextCols[idx]] = r[c] ?? null; });
          return nr;
        });
        return heap.makeDataFrame({ columns: nextCols, rows: nextRows });
      }
      case 'query': {
        const q = pyStr(args[0]).trim();
        const m = q.match(/^([A-Za-z_]\w*)\s*(==|!=|>=|<=|>|<)\s*(.+)$/);
        if (!m) throw new PyError('ValueError', `Subset query() expects 'col op value', got: ${q}`, line);
        const [, col, op, rawVal] = m;
        if (!df.columns.includes(col)) throw new PyError('KeyError', `'${col}'`, line);
        const clean = rawVal.trim().replace(/^['"]|['"]$/g, '');
        const numVal = Number(clean);
        const isNum = clean !== '' && !Number.isNaN(numVal);
        const rows = df.rows.filter((r) => {
          const cell = r[col];
          if (cell === null || cell === undefined) return false;
          if (isNum && typeof cell === 'number') {
            return op === '==' ? cell === numVal : op === '!=' ? cell !== numVal : op === '>' ? cell > numVal : op === '>=' ? cell >= numVal : op === '<' ? cell < numVal : cell <= numVal;
          }
          const sc = String(cell);
          return op === '==' ? sc === clean : op === '!=' ? sc !== clean : op === '>' ? sc > clean : op === '>=' ? sc >= clean : op === '<' ? sc < clean : sc <= clean;
        });
        return heap.makeDataFrame({ columns: [...df.columns], rows });
      }
      case 'sort_values': {
        const byCol = pyStr(kwOrArg(args, kwargs, 'by', 0, heap));
        if (!df.columns.includes(byCol)) throw new PyError('KeyError', `'${byCol}'`, line);
        const asc = kwargs.ascending ? pyBool(kwargs.ascending) : true;
        const sorted = [...df.rows].sort((a, b) => {
          const va = a[byCol] ?? '';
          const vb = b[byCol] ?? '';
          const cmp = typeof va === 'number' && typeof vb === 'number' ? va - vb : String(va).localeCompare(String(vb));
          return asc ? cmp : -cmp;
        });
        return heap.makeDataFrame({ columns: [...df.columns], rows: sorted });
      }
      case 'groupby': {
        const byCol = pyStr(args[0]);
        if (!df.columns.includes(byCol)) throw new PyError('KeyError', `'${byCol}'`, line);
        const cls: PyClassVal = { name: 'DataFrameGroupBy', bases: [], methods: new Map(), classAttrs: new Map() };
        return heap.makeInstance({ cls, attrs: new Map(), nativeData: { kind: 'df_groupby', df, byCol } });
      }
      case 'pivot_table': {
        const idxCol = pyStr(kwargs.index ?? args[0]);
        const valCol = pyStr(kwargs.values ?? args[1]);
        const aggFn = kwargs.aggfunc ? pyStr(kwargs.aggfunc) : 'mean';
        const groups = new Map<string, number[]>();
        for (const r of df.rows) {
          const k = String(r[idxCol] ?? 'None');
          const num = Number(r[valCol]);
          if (!Number.isNaN(num)) {
            const arr = groups.get(k) ?? [];
            arr.push(num);
            groups.set(k, arr);
          }
        }
        const rows = Array.from(groups.entries()).map(([k, nums]) => {
          const total = nums.reduce((a, b) => a + b, 0);
          const aggVal =
            aggFn === 'sum' ? total : aggFn === 'count' ? nums.length : aggFn === 'min' ? Math.min(...nums) : aggFn === 'max' ? Math.max(...nums) : Number((total / (nums.length || 1)).toFixed(2));
          return { [idxCol]: k, [valCol]: aggVal };
        });
        return heap.makeDataFrame({ columns: [idxCol, valCol], rows });
      }
      case 'to_csv': {
        const path = pyStr(args[0]);
        const lines = [
          df.columns.join(','),
          ...df.rows.map((r) => df.columns.map((c) => String(r[c] ?? '')).join(',')),
        ];
        virtualFs.writeFile(path, lines.join('\n') + '\n');
        return heap.makeNone();
      }
      case 'plot': {
        const kind = kwargs.kind ? pyStr(kwargs.kind) : 'bar';
        const xCol = kwargs.x ? pyStr(kwargs.x) : df.columns[0];
        const yCol = kwargs.y ? pyStr(kwargs.y) : df.columns.find((c) => typeof df.rows[0]?.[c] === 'number') ?? df.columns[1] ?? df.columns[0];
        helpers.setSceneHint({
          chart: {
            type: kind === 'hist' ? 'histogram' : (kind as 'line' | 'bar' | 'histogram' | 'scatter' | 'box'),
            x: df.rows.map((r, i) => String(r[xCol] ?? i)),
            y: df.rows.map((r) => Number(r[yCol]) || 0),
            title: kwargs.title ? pyStr(kwargs.title) : `${yCol} by ${xCol}`,
            xlabel: xCol,
            ylabel: yCol,
          },
        });
        return heap.makeNone();
      }
      case 'describe': {
        const numericCols = df.columns.filter((col) => df.rows.some((r) => typeof r[col] === 'number'));
        const statsCols = ['stat', ...numericCols];
        const calc = (statName: string, fnStat: (nums: number[]) => number) => {
          const row: Record<string, string | number | boolean | null> = { stat: statName };
          for (const col of numericCols) {
            const nums = df.rows.map((r) => r[col]).filter((v): v is number => typeof v === 'number');
            row[col] = nums.length ? Number(fnStat(nums).toFixed(2)) : 0;
          }
          return row;
        };
        return heap.makeDataFrame({
          columns: statsCols,
          rows: [
            calc('count', (ns) => ns.length),
            calc('mean', (ns) => ns.reduce((a, b) => a + b, 0) / ns.length),
            calc('min', (ns) => Math.min(...ns)),
            calc('max', (ns) => Math.max(...ns)),
          ],
        });
      }
    }
  }

  if (obj.type === 'instance') {
    const inst = obj.val as PyInstanceVal;
    const nd = inst.nativeData as Record<string, unknown> | undefined;
    if (!nd) return null;

    if (nd.kind === 'series_str') {
      const s = nd.series as PySeriesVal;
      if (method === 'upper') return heap.makeSeries({ ...s, data: s.data.map((v) => (v === null ? null : String(v).toUpperCase())) });
      if (method === 'lower') return heap.makeSeries({ ...s, data: s.data.map((v) => (v === null ? null : String(v).toLowerCase())) });
      if (method === 'strip') return heap.makeSeries({ ...s, data: s.data.map((v) => (v === null ? null : String(v).trim())) });
      if (method === 'len') return heap.makeSeries({ ...s, data: s.data.map((v) => (v === null ? 0 : String(v).length)), dtype: 'int64' });
      if (method === 'contains') {
        const pat = pyStr(args[0]);
        return heap.makeSeries({ ...s, data: s.data.map((v) => String(v ?? '').includes(pat)), dtype: 'bool' });
      }
      if (method === 'replace') {
        const a1 = pyStr(args[0]);
        const a2 = pyStr(args[1]);
        return heap.makeSeries({ ...s, data: s.data.map((v) => (v === null ? null : String(v).replaceAll(a1, a2))) });
      }
    }

    if (nd.kind === 'df_groupby') {
      const df = nd.df as PyDataFrameVal;
      const byCol = nd.byCol as string;
      const groups = new Map<string, Array<Record<string, string | number | boolean | null>>>();
      for (const r of df.rows) {
        const key = String(r[byCol] ?? 'None');
        const list = groups.get(key) ?? [];
        list.push(r);
        groups.set(key, list);
      }
      if (method === 'agg') {
        const specObj = args[0];
        if (specObj?.type === 'dict') {
          const specMap = specObj.val as Map<string, { key: PyObj; value: PyObj }>;
          const aggCols: Array<{ col: string; fnName: string }> = Array.from(specMap.values()).map((e) => ({
            col: pyStr(e.key),
            fnName: pyStr(e.value),
          }));
          const rows = Array.from(groups.entries()).map(([k, grp]) => {
            const row: Record<string, string | number | boolean | null> = { [byCol]: k };
            for (const { col, fnName } of aggCols) {
              const nums = grp.map((r) => r[col]).filter((v): v is number => typeof v === 'number');
              const total = nums.reduce((a, b) => a + b, 0);
              row[col] =
                fnName === 'sum' ? total : fnName === 'count' ? grp.length : fnName === 'min' ? Math.min(...nums) : fnName === 'max' ? Math.max(...nums) : Number((total / (nums.length || 1)).toFixed(2));
            }
            return row;
          });
          return heap.makeDataFrame({ columns: [byCol, ...aggCols.map((c) => c.col)], rows });
        }
      }
      if (method === 'mean' || method === 'sum' || method === 'count' || method === 'min' || method === 'max') {
        const selectedCol = typeof nd.selectedCol === 'string' ? nd.selectedCol : undefined;
        const selectedCols = Array.isArray(nd.selectedCols) ? (nd.selectedCols as string[]) : undefined;
        const baseCandidates = selectedCols
          ? selectedCols
          : df.columns.filter((c) => c !== byCol);
        const colsToShow = method === 'count'
          ? baseCandidates
          : baseCandidates.filter((c) => df.rows.some((r) => typeof r[c] === 'number'));
        const rows = Array.from(groups.entries()).map(([k, grp]) => {
          const row: Record<string, string | number | boolean | null> = { [byCol]: k };
          for (const col of colsToShow) {
            if (method === 'count') {
              row[col] = grp.length;
            } else {
              const nums = grp.map((r) => r[col]).filter((v): v is number => typeof v === 'number');
              const total = nums.reduce((a, b) => a + b, 0);
              row[col] =
                method === 'sum' ? total : method === 'min' ? Math.min(...nums) : method === 'max' ? Math.max(...nums) : Number((total / (nums.length || 1)).toFixed(2));
            }
          }
          return row;
        });
        if (selectedCol && colsToShow.length === 1) {
          const targetCol = colsToShow[0];
          return heap.makeSeries({
            name: targetCol,
            index: rows.map((r) => String(r[byCol])),
            data: rows.map((r) => r[targetCol] ?? null),
            dtype: 'float64',
          });
        }
        return heap.makeDataFrame({ columns: [byCol, ...colsToShow], rows });
      }
    }

    if (nd.kind === 'pathlib_path') {
      const p = String(nd.path);
      switch (method) {
        case 'exists': return heap.makeBool(virtualFs.exists(p));
        case 'is_file': return heap.makeBool(virtualFs.isFile(p));
        case 'is_dir': return heap.makeBool(virtualFs.isDir(p));
        case 'read_text': {
          try {
            return heap.makeStr(virtualFs.readFile(p));
          } catch {
            throw new PyError('FileNotFoundError', `No such file: '${p}'`, line);
          }
        }
        case 'write_text': {
          const txt = pyStr(args[0]);
          virtualFs.writeFile(p, txt);
          return heap.makeInt(txt.length);
        }
        case 'mkdir':
          virtualFs.mkdir(p, true);
          return heap.makeNone();
        case 'iterdir':
          return heap.makeList(virtualFs.listDir(p).map((name) => buildPathObj(`${p === '/' ? '' : p}/${name}`, heap)));
      }
    }

    if (nd.kind === 'http_response') {
      switch (method) {
        case 'json':
          if (nd.jsonPayload === undefined) {
            throw new PyError('ValueError', 'Response body is not valid JSON', line);
          }
          return jsToPy(nd.jsonPayload, heap);
        case 'raise_for_status':
          if (Number(nd.status) >= 400) {
            throw new PyError('RuntimeError', `HTTPError: ${nd.status} Client/Server Error`, line);
          }
          return heap.makeNone();
      }
    }

    if (nd.kind === 'bs4_soup' || nd.kind === 'bs4_tag') {
      const node = (nd.kind === 'bs4_soup' ? nd.root : nd.node) as ParsedHtmlNode;
      const tagArg = args[0] && args[0].type !== 'NoneType' ? pyStr(args[0]) : undefined;
      const clsArg = kwargs.class_ ? pyStr(kwargs.class_) : undefined;
      const idArg = kwargs.id ? pyStr(kwargs.id) : undefined;
      const attrsObj = kwargs.attrs && kwargs.attrs.type === 'dict'
        ? Object.fromEntries(Array.from((kwargs.attrs.val as Map<string, { key: PyObj; value: PyObj }>).values()).map((e) => [pyStr(e.key), pyStr(e.value)]))
        : undefined;
      switch (method) {
        case 'find': {
          const hits = querySoupNodes(node, tagArg, clsArg, idArg, attrsObj);
          return hits[0] ? makeSoupTagInstance(hits[0], heap) : heap.makeNone();
        }
        case 'find_all':
          return heap.makeList(querySoupNodes(node, tagArg, clsArg, idArg, attrsObj).map((h) => makeSoupTagInstance(h, heap)));
        case 'select':
          return heap.makeList(selectCssNodes(node, pyStr(args[0])).map((h) => makeSoupTagInstance(h, heap)));
        case 'select_one': {
          const hits = selectCssNodes(node, pyStr(args[0]));
          return hits[0] ? makeSoupTagInstance(hits[0], heap) : heap.makeNone();
        }
        case 'get_text': {
          const text = node.text;
          return kwargs.strip && pyBool(kwargs.strip) ? heap.makeStr(text.trim()) : heap.makeStr(text);
        }
        case 'get': {
          const k = pyStr(args[0]).toLowerCase();
          return k in node.attrs ? heap.makeStr(node.attrs[k]) : (args[1] ?? heap.makeNone());
        }
      }
    }

    if (nd.kind === 'web_app') {
      if (['route', 'get', 'post', 'put', 'delete'].includes(method)) {
        const routePath = args[0] ? pyStr(args[0]) : '/';
        const httpMethod = method === 'route'
          ? (kwargs.methods?.type === 'list' && (kwargs.methods.val as PyObj[]).length > 0
            ? pyStr((kwargs.methods.val as PyObj[])[0]).toUpperCase()
            : 'GET')
          : method.toUpperCase();
        return heap.makeNativeFn(`${method}_decorator`, (decArgs) => {
          const handler = decArgs[0];
          const routeKey = `${httpMethod} ${routePath}`;
          simulatedApiState.customRoutes.set(routeKey, {
            method: httpMethod,
            path: routePath,
            handlerDesc: `${httpMethod} ${routePath}`,
            run: (reqBody, pathParams = {}, queryParams = {}) => {
              const fnVal = handler.type === 'function' ? (handler.val as PyFunctionVal) : null;
              const paramNames = fnVal?.paramDefs?.map((p) => p.name) ?? fnVal?.params ?? [];
              const callArgs: PyObj[] = paramNames.map((pName) => {
                if (pName in pathParams) {
                  const raw = pathParams[pName];
                  if (routePath.includes(`<int:${pName}>`) && /^-?\d+$/.test(raw)) {
                    return heap.makeInt(parseInt(raw, 10));
                  }
                  return heap.makeStr(raw);
                }
                if (pName in queryParams) {
                  return heap.makeStr(queryParams[pName]);
                }
                if (reqBody !== undefined) return jsToPy(reqBody, heap);
                return heap.makeDict([]);
              });
              try {
                const res = helpers.callCallable(handler, callArgs, {}, line);
                if (res.type === 'tuple' && (res.val as PyObj[]).length === 2) {
                  const [bodyPart, codePart] = res.val as PyObj[];
                  const status = Number(codePart.val) || 200;
                  const parsed = bodyPart.type === 'str' ? (() => { try { return JSON.parse(String(bodyPart.val)); } catch { return bodyPart.val; } })() : pyToJs(bodyPart);
                  return { status, json: parsed };
                }
                const parsed = res.type === 'str' ? (() => { try { return JSON.parse(String(res.val)); } catch { return res.val; } })() : pyToJs(res);
                return { status: httpMethod === 'POST' ? 201 : 200, json: parsed };
              } catch (err) {
                if (err instanceof PyError) {
                  const statusMatch = /^(\d{3}):\s*(.+)$/.exec(err.message);
                  return {
                    status: statusMatch ? parseInt(statusMatch[1], 10) : 400,
                    json: { error: err.name, detail: statusMatch ? statusMatch[2] : err.message },
                  };
                }
                throw err;
              }
            },
          });
          helpers.setSceneHint({ statusNote: `Registered ${httpMethod} route ${routePath} in simulated Web & API Tester` });
          return handler;
        });
      }
      if (method === 'run') {
        helpers.appendOutput(`* Simulated ${String(nd.framework).toUpperCase()} server active in the Web & API tab\n`);
        return heap.makeNone();
      }
    }

    if (nd.kind === 'csv_writer') {
      const f = nd.file as PyFileIOVal;
      const delim = String(nd.delimiter ?? ',');
      if (method === 'writerow') {
        const cells = helpers.toIterable(args[0], line).map(pyStr);
        const rowLine = cells.join(delim) + '\n';
        f.buffer += rowLine;
        virtualFs.writeFile(f.path, f.buffer);
        return heap.makeInt(rowLine.length);
      }
      if (method === 'writerows') {
        const rows = helpers.toIterable(args[0], line).map((r) => helpers.toIterable(r, line).map(pyStr).join(delim));
        const text = rows.join('\n') + '\n';
        f.buffer += text;
        virtualFs.writeFile(f.path, f.buffer);
        return heap.makeNone();
      }
    }

    if (nd.kind === 'csv_dict_writer') {
      const f = nd.file as PyFileIOVal;
      const fieldnames = nd.fieldnames as string[];
      const delim = String(nd.delimiter ?? ',');
      if (method === 'writeheader') {
        const hdr = fieldnames.join(delim) + '\n';
        f.buffer += hdr;
        f.cursor = f.buffer.length;
        virtualFs.writeFile(f.path, f.buffer);
        return heap.makeInt(hdr.length);
      }
      if (method === 'writerow') {
        if (args[0]?.type !== 'dict') throw new PyError('TypeError', 'DictWriter.writerow() expects a dict', line);
        const dMap = args[0].val as Map<string, { key: PyObj; value: PyObj }>;
        const byKey = new Map<string, string>();
        for (const entry of dMap.values()) byKey.set(pyStr(entry.key), pyStr(entry.value));
        const rowLine = fieldnames.map((fnm) => byKey.get(fnm) ?? '').join(delim) + '\n';
        f.buffer += rowLine;
        f.cursor = f.buffer.length;
        virtualFs.writeFile(f.path, f.buffer);
        return heap.makeInt(rowLine.length);
      }
      if (method === 'writerows') {
        for (const r of helpers.toIterable(args[0], line)) {
          if (r.type !== 'dict') throw new PyError('TypeError', 'DictWriter.writerows() expects dicts', line);
          const dMap = r.val as Map<string, { key: PyObj; value: PyObj }>;
          const byKey = new Map<string, string>();
          for (const entry of dMap.values()) byKey.set(pyStr(entry.key), pyStr(entry.value));
          f.buffer += fieldnames.map((fnm) => byKey.get(fnm) ?? '').join(delim) + '\n';
        }
        f.cursor = f.buffer.length;
        virtualFs.writeFile(f.path, f.buffer);
        return heap.makeNone();
      }
    }

    if (nd.kind === 'deque') {
      const items = nd.items as PyObj[];
      switch (method) {
        case 'append': items.push(args[0]); return heap.makeNone();
        case 'appendleft': items.unshift(args[0]); return heap.makeNone();
        case 'pop':
          if (items.length === 0) throw new PyError('IndexError', 'pop from an empty deque', line);
          return items.pop()!;
        case 'popleft':
          if (items.length === 0) throw new PyError('IndexError', 'pop from an empty deque', line);
          return items.shift()!;
      }
    }

    if (nd.kind === 're_pattern') {
      const pat = String(nd.pattern);
      const flags = Number(nd.flags ?? 0);
      if (method === 'search') {
        const text = pyStr(args[0]);
        const m = toJsRegex(pat, flags, false, line).exec(text);
        return m ? buildMatchObj(pat, text, m, heap) : heap.makeNone();
      }
      if (method === 'match') {
        const text = pyStr(args[0]);
        const inner = translatePythonRegex(pat, flags);
        const m = toJsRegex(inner.startsWith('^') ? inner : `^(?:${inner})`, flags & ~64, false, line).exec(text);
        return m ? buildMatchObj(pat, text, m, heap) : heap.makeNone();
      }
      if (method === 'fullmatch') {
        const text = pyStr(args[0]);
        const inner = translatePythonRegex(pat, flags);
        const m = toJsRegex(`^(?:${inner})$`, flags & ~64, false, line).exec(text);
        return m ? buildMatchObj(pat, text, m, heap) : heap.makeNone();
      }
      if (method === 'findall') {
        const text = pyStr(args[0]);
        const re = toJsRegex(pat, flags, true, line);
        const matches: PyObj[] = [];
        let m: RegExpExecArray | null;
        while ((m = re.exec(text)) !== null) {
          if (m[0] === '') re.lastIndex++;
          if (m.length > 2) {
            matches.push(heap.makeTuple(m.slice(1).map((g) => heap.makeStr(g ?? ''))));
          } else {
            matches.push(heap.makeStr(m[1] ?? m[0]));
          }
        }
        return heap.makeList(matches);
      }
      if (method === 'finditer') {
        const text = pyStr(args[0]);
        const re = toJsRegex(pat, flags, true, line);
        const out: PyObj[] = [];
        let m: RegExpExecArray | null;
        while ((m = re.exec(text)) !== null) {
          if (m[0] === '') re.lastIndex++;
          out.push(buildMatchObj(pat, text, m, heap));
        }
        return heap.makeList(out);
      }
      if (method === 'sub') {
        const repl = args[0];
        const text = pyStr(args[1]);
        const re = toJsRegex(pat, flags, true, line);
        if (repl.type === 'function') {
          return heap.makeStr(text.replace(re, (...cbArgs) => {
            const offset = cbArgs[cbArgs.length - 2] as number;
            const maybeGroups = typeof cbArgs[cbArgs.length - 1] === 'object' ? (cbArgs[cbArgs.length - 1] as Record<string, string>) : undefined;
            const rawMatches = maybeGroups ? cbArgs.slice(1, -3) : cbArgs.slice(1, -2);
            const fakeArr = Object.assign([cbArgs[0], ...rawMatches], { index: offset, input: text, groups: maybeGroups }) as RegExpExecArray;
            return pyStr(helpers.callCallable(repl, [buildMatchObj(pat, text, fakeArr, heap)], {}, line));
          }));
        }
        return heap.makeStr(text.replace(re, pyStr(repl)));
      }
      if (method === 'split') {
        const text = pyStr(args[0]);
        const re = toJsRegex(pat, flags, false, line);
        return heap.makeList(text.split(re).map((p) => heap.makeStr(p)));
      }
    }

    if (nd.kind === 'logger') {
      const logLevel = method.toUpperCase();
      const levelNums: Record<string, number> = { DEBUG: 10, INFO: 20, WARNING: 30, ERROR: 40, CRITICAL: 50 };
      if (logLevel in levelNums) {
        const state = getLoggingState(heap);
        if (levelNums[logLevel] >= state.levelNum) {
          const msg = `${logLevel}:${String(nd.name)}:${args.map(pyStr).join(' ')}\n`;
          state.logs.push(msg.trimEnd());
          helpers.appendOutput(msg);
        }
        return heap.makeNone();
      }
    }
  }

  return null;
}

function kwOrArg(args: PyObj[], kwargs: Record<string, PyObj>, name: string, idx: number, heap: MemoryHeap): PyObj {
  return kwargs[name] ?? args[idx] ?? heap.makeStr('');
}

export function isSimulatedMatchEqual(a: PyObj, b: PyObj): boolean {
  return pyEquals(a, b);
}
