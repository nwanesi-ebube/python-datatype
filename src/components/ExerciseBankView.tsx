import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  Bug,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Eye,
  EyeOff,
  FileText,
  Globe,
  HelpCircle,
  Lightbulb,
  Play,
  RefreshCw,
  RotateCcw,
  Send,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { MODULES } from '../data/curriculum';
import { MOCK_API_DOCS, handleMockApiRequest } from '../data/mockSandboxData';
import { MODULE_EXERCISE_BANKS } from '../data/moduleSummaries';
import {
  PART2_MODULE_META,
  loadPart2ExerciseBank,
  loadPart2FinalReview,
} from '../data/part2Exercises/contextRegistry';
import { buildModuleCheckpointQuestions } from '../data/part2Exercises/part2Review';
import { executePythonGenerator } from '../engine/interpreter';
import { CodingExercise, MCQExercise, ModuleExerciseBank } from '../types/lab';

const CodeEditor = lazy(() => import('./CodeEditor').then((m) => ({ default: m.CodeEditor })));

export type ExerciseTab = 'mcq' | 'theory' | 'coding' | 'debugging' | 'checkpoint' | 'review';

interface ExerciseBankViewProps {
  initialModuleId?: string;
  teachingMode?: boolean;
  persistedSolvedIds?: string[];
  checkpointScores?: Record<string, number>;
  onRunInTheatre: (code: string) => void;
  onAwardXP?: (xp: number) => void;
  onMarkSolved?: (exerciseId: string, xp: number) => void;
  onSaveCheckpointScore?: (key: string, score: number, total: number, xp: number) => void;
  onOpenSummary?: (moduleId: string) => void;
}

interface CheckResult {
  passed: boolean;
  actualOutput: string;
  errorMsg?: string;
  errorHint?: string;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function deterministicShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  let s = hashSeed(seedStr) || 1;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function shuffleMcqOptions(q: MCQExercise, seedStr: string): MCQExercise {
  const indexed = q.options.map((opt, idx) => ({ opt, isCorrect: idx === q.correctIndex }));
  const mixed = deterministicShuffle(indexed, `${seedStr}:${q.id}`);
  return {
    ...q,
    options: mixed.map((m) => m.opt),
    correctIndex: mixed.findIndex((m) => m.isCorrect),
  };
}

function runExerciseCode(code: string): { output: string; errorMsg?: string; errorHint?: string } {
  const gen = executePythonGenerator(code);
  let output = '';
  let guard = 0;
  while (guard++ < 3500) {
    const res = gen.next('100');
    if (res.done) break;
    const val = res.value;
    if (val.kind === 'step') {
      output = val.trace.outputSoFar;
    } else if (val.kind === 'done') {
      output = val.finalOutput;
      break;
    } else if (val.kind === 'error') {
      return {
        output: val.finalOutput,
        errorMsg: `${val.error.errorType}: ${val.error.message} (line ${val.error.line})`,
        errorHint: val.error.hint,
      };
    }
  }
  return { output };
}

function isPart2Module(id?: string): boolean {
  return Boolean(id && id.startsWith('p2-'));
}

export const ExerciseBankView: React.FC<ExerciseBankViewProps> = ({
  initialModuleId,
  teachingMode = false,
  persistedSolvedIds = [],
  checkpointScores = {},
  onRunInTheatre,
  onAwardXP,
  onMarkSolved,
  onSaveCheckpointScore,
  onOpenSummary,
}) => {
  const initialPart: 1 | 2 = isPart2Module(initialModuleId) ? 2 : 1;
  const [selectedPart, setSelectedPart] = useState<1 | 2>(initialPart);
  const [selectedModuleId, setSelectedModuleId] = useState<string>(() => {
    if (initialPart === 2 && initialModuleId && PART2_MODULE_META.some((m) => m.id === initialModuleId)) {
      return initialModuleId;
    }
    if (initialPart === 1 && initialModuleId && MODULES.some((m) => m.id === initialModuleId)) {
      return initialModuleId;
    }
    return initialPart === 2 ? PART2_MODULE_META[0].id : MODULES[0].id;
  });

  const [activeTab, setActiveTab] = useState<ExerciseTab>('mcq');
  const [showTeacherKeys, setShowTeacherKeys] = useState(false);
  const [shuffleAttempt, setShuffleAttempt] = useState(0);

  // Lazy-loaded Part 2 banks cache + Final Review cache
  const [part2Cache, setPart2Cache] = useState<Record<string, ModuleExerciseBank>>({});
  const [reviewQuestions, setReviewQuestions] = useState<MCQExercise[] | null>(null);
  const [loadingBank, setLoadingBank] = useState(false);

  // Question interaction state
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [theoryDrafts, setTheoryDrafts] = useState<Record<string, string>>({});
  const [theoryRevealed, setTheoryRevealed] = useState<Record<string, boolean>>({});
  const [codeDrafts, setCodeDrafts] = useState<Record<string, string>>({});
  const [hintLevels, setHintLevels] = useState<Record<string, number>>({});
  const [checkResults, setCheckResults] = useState<Record<string, CheckResult>>({});
  const [localSolvedIds, setLocalSolvedIds] = useState<Record<string, boolean>>({});

  // Special Part 2 interactive drill states (terminal / api)
  const [apiMethods, setApiMethods] = useState<Record<string, 'GET' | 'POST' | 'PUT' | 'DELETE'>>({});
  const [apiUrls, setApiUrls] = useState<Record<string, string>>({});
  const [apiBodies, setApiBodies] = useState<Record<string, string>>({});
  const [apiResponses, setApiResponses] = useState<
    Record<string, { status: number; bodyText: string; latencyMs: number; passed: boolean; feedback: string }>
  >({});

  useEffect(() => {
    if (!initialModuleId) return;
    if (isPart2Module(initialModuleId) && PART2_MODULE_META.some((m) => m.id === initialModuleId)) {
      setSelectedPart(2);
      setSelectedModuleId(initialModuleId);
      if (activeTab === 'review') setActiveTab('mcq');
    } else if (MODULES.some((m) => m.id === initialModuleId)) {
      setSelectedPart(1);
      setSelectedModuleId(initialModuleId);
      if (activeTab === 'checkpoint' || activeTab === 'review') setActiveTab('mcq');
    }
  }, [initialModuleId]);

  useEffect(() => {
    let active = true;
    if (selectedPart === 2 && activeTab !== 'review' && !part2Cache[selectedModuleId]) {
      setLoadingBank(true);
      loadPart2ExerciseBank(selectedModuleId).then((loaded) => {
        if (!active) return;
        if (loaded) {
          setPart2Cache((prev) => ({ ...prev, [selectedModuleId]: loaded }));
        }
        setLoadingBank(false);
      });
    }
    return () => {
      active = false;
    };
  }, [activeTab, part2Cache, selectedModuleId, selectedPart]);

  useEffect(() => {
    let active = true;
    if (activeTab === 'review' && !reviewQuestions) {
      setLoadingBank(true);
      loadPart2FinalReview().then((qs) => {
        if (!active) return;
        setReviewQuestions(qs);
        setLoadingBank(false);
      });
    }
    return () => {
      active = false;
    };
  }, [activeTab, reviewQuestions]);

  const activeModuleMeta = useMemo(() => {
    if (selectedPart === 2) {
      const m = PART2_MODULE_META.find((item) => item.id === selectedModuleId) ?? PART2_MODULE_META[0];
      return { id: m.id, code: m.code, title: m.title };
    }
    const m = MODULES.find((item) => item.id === selectedModuleId) ?? MODULES[0];
    return { id: m.id, code: m.code, title: m.title };
  }, [selectedModuleId, selectedPart]);

  const rawBank: ModuleExerciseBank | null = useMemo(() => {
    if (selectedPart === 1) {
      return MODULE_EXERCISE_BANKS.find((b) => b.moduleId === selectedModuleId) ?? MODULE_EXERCISE_BANKS[0];
    }
    return part2Cache[selectedModuleId] ?? null;
  }, [part2Cache, selectedModuleId, selectedPart]);

  // Shuffled views (Part 1 keeps stable order when shuffleAttempt === 0; Part 2 & Checkpoints shuffle cleanly per attempt)
  const displayMcq = useMemo(() => {
    if (!rawBank) return [];
    if (selectedPart === 1 && shuffleAttempt === 0) return rawBank.mcq;
    const seed = `${selectedModuleId}:mcq:${shuffleAttempt}`;
    return deterministicShuffle(rawBank.mcq, seed).map((q) => shuffleMcqOptions(q, seed));
  }, [rawBank, selectedModuleId, selectedPart, shuffleAttempt]);

  const displayCheckpoint = useMemo(() => {
    if (!rawBank || selectedPart !== 2) return [];
    const base = buildModuleCheckpointQuestions(rawBank);
    const seed = `${selectedModuleId}:chk:${shuffleAttempt}`;
    return deterministicShuffle(base, seed).map((q) => shuffleMcqOptions(q, seed));
  }, [rawBank, selectedModuleId, selectedPart, shuffleAttempt]);

  const displayReview = useMemo(() => {
    if (!reviewQuestions) return [];
    const seed = `part2-review:${shuffleAttempt}`;
    return deterministicShuffle(reviewQuestions, seed).map((q) => shuffleMcqOptions(q, seed));
  }, [reviewQuestions, shuffleAttempt]);

  const isSolved = (id: string): boolean =>
    Boolean(localSolvedIds[id]) || persistedSolvedIds.includes(id);

  const awardOnce = (id: string, amount: number) => {
    if (isSolved(id)) return;
    setLocalSolvedIds((prev) => ({ ...prev, [id]: true }));
    if (onMarkSolved) {
      onMarkSolved(id, amount);
    } else {
      onAwardXP?.(amount);
    }
  };

  const cycleHintLevel = (id: string, maxHints: number) => {
    setHintLevels((prev) => {
      const cur = prev[id] ?? 0;
      const next = cur >= maxHints ? 0 : cur + 1;
      return { ...prev, [id]: next };
    });
  };

  const handleSelectMcq = (
    questionId: string,
    optionIdx: number,
    correctIdx: number,
    checkpointKey?: string,
    questionPool?: MCQExercise[]
  ) => {
    const nextAnswers = { ...mcqAnswers, [questionId]: optionIdx };
    setMcqAnswers(nextAnswers);
    if (optionIdx === correctIdx) {
      awardOnce(questionId, 10);
    }
    if (checkpointKey && questionPool && questionPool.length > 0 && onSaveCheckpointScore) {
      const answeredCount = questionPool.filter((q) => nextAnswers[q.id] !== undefined).length;
      if (answeredCount === questionPool.length) {
        const correctTotal = questionPool.filter((q) => nextAnswers[q.id] === q.correctIndex).length;
        const pct = Math.round((correctTotal / questionPool.length) * 100);
        onSaveCheckpointScore(checkpointKey, pct, questionPool.length, correctTotal * 5);
      }
    }
  };

  const handleCheckPython = (id: string, sourceCode: string, expectedOutput: string) => {
    const run = runExerciseCode(sourceCode);
    const passed = !run.errorMsg && run.output.trim() === expectedOutput.trim();
    setCheckResults((prev) => ({
      ...prev,
      [id]: {
        passed,
        actualOutput: run.output,
        errorMsg: run.errorMsg,
        errorHint: run.errorHint,
      },
    }));
    if (passed) {
      awardOnce(id, 20);
    }
  };

  const handleCheckTerminal = (ex: CodingExercise, cmdText: string) => {
    const spec = ex.terminalSpec;
    if (!spec) return;
    const norm = cmdText.trim().replace(/\s+/g, ' ');
    const prefixOk = spec.acceptedPrefixes.some((p) => norm.startsWith(p));
    const tokensOk = spec.requiredTokens.every((t) => norm.includes(t));
    const passed = prefixOk && tokensOk;
    setCheckResults((prev) => ({
      ...prev,
      [ex.id]: {
        passed,
        actualOutput: passed
          ? `(.venv) $ ${norm}\n[OK] Command matches standard Python tooling syntax.`
          : `(.venv) $ ${norm || '(empty)'}\nNot quite yet — expected command like: ${spec.sampleCommand}`,
      },
    }));
    if (passed) {
      awardOnce(ex.id, 20);
    }
  };

  const handleSendApiExercise = (ex: CodingExercise) => {
    const spec = ex.apiSpec;
    if (!spec) return;
    const method = apiMethods[ex.id] ?? spec.expectedMethod;
    const url = apiUrls[ex.id] ?? `https://api.naija.mock${spec.expectedUrlContains}`;
    const body = apiBodies[ex.id] ?? ex.starterCode ?? spec.sampleBody ?? '';
    const res = handleMockApiRequest(method, url, body);
    const methodMatch = method === spec.expectedMethod;
    const urlMatch = url.includes(spec.expectedUrlContains);
    let jsonFieldOk = true;
    if (spec.requireJsonField) {
      try {
        const parsed = JSON.parse(body || '{}');
        jsonFieldOk = Boolean(parsed && parsed[spec.requireJsonField]);
      } catch {
        jsonFieldOk = false;
      }
    }
    const statusOk = res.status >= 200 && res.status < 300;
    const passed = methodMatch && urlMatch && jsonFieldOk && statusOk;
    const bodyStr = typeof res.body === 'string' ? res.body : JSON.stringify(res.body, null, 2);
    const feedback = passed
      ? `HTTP ${res.status} received cleanly (${res.latencyMs}ms) — contract matched!`
      : !methodMatch
        ? `Check HTTP method: expected ${spec.expectedMethod}, sent ${method}.`
        : !urlMatch
          ? `Check URL path: expected to include "${spec.expectedUrlContains}".`
          : !jsonFieldOk
            ? `Ensure valid JSON body includes "${spec.requireJsonField}".`
            : `Server responded HTTP ${res.status} — inspect body below.`;
    setApiResponses((prev) => ({
      ...prev,
      [ex.id]: { status: res.status, bodyText: bodyStr, latencyMs: res.latencyMs, passed, feedback },
    }));
    setCheckResults((prev) => ({
      ...prev,
      [ex.id]: { passed, actualOutput: `HTTP ${res.status}\n${bodyStr}` },
    }));
    if (passed) {
      awardOnce(ex.id, 20);
    }
  };

  const handleReshuffle = (clearAnswersForKeys?: string[]) => {
    if (clearAnswersForKeys && clearAnswersForKeys.length > 0) {
      setMcqAnswers((prev) => {
        const next = { ...prev };
        for (const k of clearAnswersForKeys) delete next[k];
        return next;
      });
    }
    setShuffleAttempt((n) => n + 1);
  };

  const handleSwitchPart = (part: 1 | 2) => {
    setSelectedPart(part);
    if (part === 1) {
      setSelectedModuleId(MODULES[0].id);
      if (activeTab === 'checkpoint' || activeTab === 'review') setActiveTab('mcq');
    } else {
      setSelectedModuleId(PART2_MODULE_META[0].id);
      if (activeTab === 'review') setActiveTab('mcq');
    }
  };

  const mcqCorrectCount = (rawBank?.mcq ?? []).filter(
    (q) => mcqAnswers[q.id] === q.correctIndex || isSolved(q.id)
  ).length;
  const codingPassedCount = (rawBank?.coding ?? []).filter(
    (c) => checkResults[c.id]?.passed || isSolved(c.id)
  ).length;
  const debugPassedCount = (rawBank?.debugging ?? []).filter(
    (d) => checkResults[d.id]?.passed || isSolved(d.id)
  ).length;
  const theoryDoneCount = (rawBank?.theory ?? []).filter((t) => isSolved(t.id)).length;
  const chkCorrectCount = displayCheckpoint.filter((q) => mcqAnswers[q.id] === q.correctIndex).length;
  const reviewCorrectCount = displayReview.filter((q) => mcqAnswers[q.id] === q.correctIndex).length;

  const renderMcqCard = (
    q: MCQExercise,
    idx: number,
    badgePrefix: string,
    checkpointKey?: string,
    pool?: MCQExercise[]
  ) => {
    const chosen = mcqAnswers[q.id];
    const isChosen = chosen !== undefined;
    const isCorrect = chosen === q.correctIndex;
    const revealKey = teachingMode && showTeacherKeys;
    const hints = q.hints ?? [];
    const hintStep = hintLevels[q.id] ?? 0;

    return (
      <article
        key={q.id}
        className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            {q.context && (
              <div className="text-[11px] font-medium text-[var(--text-muted)]">
                {q.context}
                {q.kindTag === 'numpy-pandas' ? ' · Output Prediction' : ''}
              </div>
            )}
            <h2 className="text-sm font-semibold leading-snug">
              <span className="font-mono-tabular text-[var(--accent-primary)] mr-1.5">
                {badgePrefix}{idx + 1}.
              </span>
              {q.prompt}
            </h2>
          </div>
          {((isChosen && isCorrect) || isSolved(q.id)) && (
            <CheckCircle2
              className="w-4 h-4 text-[var(--semantic-success)] shrink-0 mt-0.5"
              aria-label="Solved cleanly"
            />
          )}
        </div>

        {q.code && (
          <pre className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 text-xs font-mono-tabular overflow-x-auto whitespace-pre-wrap">
            {q.code}
          </pre>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {q.options.map((opt, optIdx) => {
            const selected = chosen === optIdx;
            const correctOpt = optIdx === q.correctIndex;
            let style =
              'border-[var(--border-hairline)] bg-[var(--bg-elevated)] hover:border-[var(--accent-primary)]';
            if (selected && isCorrect) {
              style =
                'border-[var(--semantic-success)] bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)] font-semibold';
            } else if (selected && !isCorrect) {
              style =
                'border-[var(--semantic-warning)] bg-[var(--semantic-warning-soft)] text-[var(--semantic-warning-text)] font-medium';
            } else if (revealKey && correctOpt) {
              style =
                'border-[var(--semantic-success)] bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)] font-semibold';
            }

            return (
              <button
                key={`${q.id}-${optIdx}`}
                type="button"
                onClick={() => handleSelectMcq(q.id, optIdx, q.correctIndex, checkpointKey, pool)}
                className={`text-left px-3 py-2.5 rounded-lg border text-xs transition-colors min-h-[42px] ${style}`}
              >
                <span className="font-mono-tabular font-bold mr-2">
                  {String.fromCharCode(65 + optIdx)}.
                </span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>

        {hints.length > 0 && !isCorrect && (
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => cycleHintLevel(q.id, hints.length)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>
                {hintStep === 0
                  ? `Show Hint (1/${hints.length})`
                  : hintStep < hints.length
                    ? `Next Hint (${hintStep + 1}/${hints.length})`
                    : 'Hide Hints'}
              </span>
            </button>
            {hintStep > 0 && (
              <div className="rounded-lg bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-secondary)] space-y-1">
                {hints.slice(0, hintStep).map((h, hi) => (
                  <div key={hi}>
                    <strong>Hint {hi + 1}:</strong> {h}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {(isChosen || revealKey) && (
          <div
            className={`rounded-lg px-3 py-2 text-xs ${
              isChosen && !isCorrect
                ? 'bg-[var(--semantic-warning-soft)] text-[var(--semantic-warning-text)]'
                : 'bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)]'
            }`}
          >
            <strong>
              {isChosen
                ? isCorrect
                  ? 'Spot on! '
                  : 'Not quite yet — '
                : 'Teacher Key: '}
            </strong>
            {q.explanation}
          </div>
        )}
      </article>
    );
  };

  const renderThreeStepHints = (id: string, fallbackHint: string, hints?: [string, string, string]) => {
    const list = hints && hints.length > 0 ? hints : [fallbackHint];
    const revealAll = teachingMode && showTeacherKeys;
    const step = revealAll ? list.length : (hintLevels[id] ?? 0);

    return (
      <>
        <button
          type="button"
          onClick={() => cycleHintLevel(id, list.length)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-medium hover:bg-[var(--bg-elevated)]"
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>
            {list.length > 1
              ? step === 0
                ? `Hint (1/${list.length})`
                : step < list.length
                  ? `Next Hint (${step + 1}/${list.length})`
                  : 'Hide Hints'
              : step > 0
                ? 'Hide Hint'
                : 'Hint'}
          </span>
        </button>

        {step > 0 && (
          <div className="w-full rounded-lg bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-secondary)] space-y-1">
            {list.slice(0, step).map((h, i) => (
              <div key={i}>
                <strong>{list.length > 1 ? `Hint ${i + 1}:` : 'Hint:'}</strong>{' '}
                <span className="font-mono-tabular">{h}</span>
              </div>
            ))}
          </div>
        )}
      </>
    );
  };

  const renderRegexExercise = (ex: CodingExercise, idx: number) => {
    const pattern = codeDrafts[ex.id] ?? '';
    const samples = ex.regexSamples!;
    let compiled: RegExp | null = null;
    let compileErr: string | null = null;
    if (pattern.length > 0) {
      try {
        compiled = new RegExp(pattern);
      } catch (e) {
        compileErr = e instanceof Error ? e.message : String(e);
      }
    }

    const matchChecks = samples.shouldMatch.map((s) => ({
      text: s,
      ok: Boolean(compiled && compiled.test(s)),
    }));
    const rejectChecks = samples.shouldNotMatch.map((s) => ({
      text: s,
      ok: Boolean(compiled && !compiled.test(s)),
    }));
    const allOk =
      Boolean(compiled) &&
      !compileErr &&
      matchChecks.every((c) => c.ok) &&
      rejectChecks.every((c) => c.ok);

    return (
      <article
        key={ex.id}
        className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            {ex.context && <div className="text-[11px] text-[var(--text-muted)]">{ex.context}</div>}
            <h2 className="text-sm font-semibold">
              <span className="font-mono-tabular text-[var(--accent-primary)] mr-1.5">
                Regex {idx + 1}.
              </span>
              {ex.title}
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">{ex.prompt}</p>
          </div>
          {(allOk || isSolved(ex.id)) && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--semantic-success-text)] bg-[var(--semantic-success-soft)] px-2.5 py-1 rounded-md">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Matched
            </span>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono-tabular font-bold text-[var(--text-muted)]">r&quot;</span>
            <input
              type="text"
              value={pattern}
              onChange={(e) => setCodeDrafts((prev) => ({ ...prev, [ex.id]: e.target.value }))}
              placeholder="Type your regex pattern here, e.g. ^0[789][01]\d{8}$"
              className="flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-mono-tabular focus:outline-none focus:border-[var(--accent-primary)]"
            />
            <span className="text-xs font-mono-tabular font-bold text-[var(--text-muted)]">&quot;</span>
          </div>

          <div className="flex flex-wrap items-center gap-1">
            {['^', '$', '\\d', '\\w', '\\b', '[0-9]', '[A-Z]', '{3}', '+', '*?'].map((tok) => (
              <button
                key={tok}
                type="button"
                onClick={() =>
                  setCodeDrafts((prev) => ({ ...prev, [ex.id]: (prev[ex.id] ?? '') + tok }))
                }
                className="px-2 py-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[11px] font-mono-tabular hover:border-[var(--accent-primary)]"
              >
                {tok}
              </button>
            ))}
          </div>
        </div>

        {compileErr && (
          <div className="rounded-lg bg-[var(--semantic-warning-soft)] text-[var(--semantic-warning-text)] px-3 py-2 text-xs font-mono-tabular">
            Pattern syntax note: {compileErr}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 space-y-1.5">
            <div className="font-bold text-[var(--text-secondary)]">Must Match</div>
            {matchChecks.map((c) => (
              <div key={c.text} className="flex items-center justify-between gap-2 font-mono-tabular">
                <span>{c.text}</span>
                <span
                  className={
                    c.ok
                      ? 'text-[var(--semantic-success-text)] font-semibold'
                      : 'text-[var(--semantic-warning-text)]'
                  }
                >
                  {c.ok ? '[PASS] Match' : '[Wait] No match'}
                </span>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 space-y-1.5">
            <div className="font-bold text-[var(--text-secondary)]">Must Reject</div>
            {rejectChecks.map((c) => (
              <div key={c.text} className="flex items-center justify-between gap-2 font-mono-tabular">
                <span>{c.text}</span>
                <span
                  className={
                    c.ok
                      ? 'text-[var(--semantic-success-text)] font-semibold'
                      : 'text-[var(--semantic-warning-text)]'
                  }
                >
                  {c.ok ? '[PASS] Rejected' : '[Fix] Matched by mistake'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (allOk) awardOnce(ex.id, 20);
              setCheckResults((prev) => ({
                ...prev,
                [ex.id]: {
                  passed: allOk,
                  actualOutput: allOk ? 'All regex samples passed!' : 'Adjust pattern and recheck samples.',
                },
              }));
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] text-xs font-semibold"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Verify Regex (+20 XP)</span>
          </button>

          {teachingMode && showTeacherKeys && (
            <button
              type="button"
              onClick={() => setCodeDrafts((prev) => ({ ...prev, [ex.id]: ex.starterCode }))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-xs font-semibold"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Insert Reference Pattern</span>
            </button>
          )}

          {renderThreeStepHints(ex.id, ex.hint, ex.hints)}
        </div>
      </article>
    );
  };

  const renderTerminalExercise = (ex: CodingExercise, idx: number) => {
    const draft = codeDrafts[ex.id] ?? '';
    const result = checkResults[ex.id];
    return (
      <article
        key={ex.id}
        className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            {ex.context && <div className="text-[11px] text-[var(--text-muted)]">{ex.context}</div>}
            <h2 className="text-sm font-semibold flex items-center gap-1.5">
              <Terminal className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
              <span>
                <span className="font-mono-tabular text-[var(--accent-primary)] mr-1.5">
                  CLI {idx + 1}.
                </span>
                {ex.title}
              </span>
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">{ex.prompt}</p>
          </div>
          {(result?.passed || isSolved(ex.id)) && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--semantic-success-text)] bg-[var(--semantic-success-soft)] px-2.5 py-1 rounded-md">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Verified
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex-1 min-w-[220px] flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2">
            <span className="text-xs font-mono-tabular text-[var(--accent-primary)] font-bold">
              (.venv) $
            </span>
            <input
              type="text"
              value={draft}
              onChange={(e) => setCodeDrafts((prev) => ({ ...prev, [ex.id]: e.target.value }))}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCheckTerminal(ex, draft);
              }}
              placeholder="Type your terminal command here..."
              className="flex-1 bg-transparent text-xs font-mono-tabular focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => handleCheckTerminal(ex, draft)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] text-xs font-semibold"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Run Command</span>
          </button>
          {teachingMode && showTeacherKeys && (
            <button
              type="button"
              onClick={() => setCodeDrafts((prev) => ({ ...prev, [ex.id]: ex.terminalSpec!.sampleCommand }))}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-xs font-semibold"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Teacher Command</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {renderThreeStepHints(ex.id, ex.hint, ex.hints)}
        </div>

        {result && (
          <pre
            className={`rounded-lg p-3 text-xs font-mono-tabular whitespace-pre-wrap ${
              result.passed
                ? 'bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)]'
                : 'bg-[var(--semantic-warning-soft)] text-[var(--semantic-warning-text)]'
            }`}
          >
            {result.actualOutput}
          </pre>
        )}
      </article>
    );
  };

  const renderApiExercise = (ex: CodingExercise, idx: number) => {
    const spec = ex.apiSpec!;
    const method = apiMethods[ex.id] ?? 'GET';
    const url = apiUrls[ex.id] ?? 'https://api.naija.mock/';
    const body = apiBodies[ex.id] ?? ex.starterCode ?? '';
    const apiRes = apiResponses[ex.id];

    return (
      <article
        key={ex.id}
        className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            {ex.context && <div className="text-[11px] text-[var(--text-muted)]">{ex.context}</div>}
            <h2 className="text-sm font-semibold flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
              <span>
                <span className="font-mono-tabular text-[var(--accent-primary)] mr-1.5">
                  API {idx + 1}.
                </span>
                {ex.title}
              </span>
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">{ex.prompt}</p>
          </div>
          {(apiRes?.passed || isSolved(ex.id)) && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--semantic-success-text)] bg-[var(--semantic-success-soft)] px-2.5 py-1 rounded-md">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Verified
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={method}
            onChange={(e) =>
              setApiMethods((prev) => ({
                ...prev,
                [ex.id]: e.target.value as 'GET' | 'POST' | 'PUT' | 'DELETE',
              }))
            }
            aria-label="HTTP method"
            className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2.5 py-2 text-xs font-mono-tabular font-bold"
          >
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="DELETE">DELETE</option>
          </select>
          <input
            type="text"
            value={url}
            onChange={(e) => setApiUrls((prev) => ({ ...prev, [ex.id]: e.target.value }))}
            className="flex-1 min-w-[210px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-mono-tabular"
            placeholder="https://api.naija.mock/..."
          />
          <button
            type="button"
            onClick={() => handleSendApiExercise(ex)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] text-xs font-semibold"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send Request</span>
          </button>
        </div>

        {(method === 'POST' || method === 'PUT' || ex.starterCode) && (
          <textarea
            rows={4}
            value={body}
            onChange={(e) => setApiBodies((prev) => ({ ...prev, [ex.id]: e.target.value }))}
            placeholder='{"name": "Zainab", "class": "SS2", "score": 91}'
            className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-2.5 text-xs font-mono-tabular focus:outline-none focus:border-[var(--accent-primary)]"
          />
        )}

        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
          <span>Quick endpoints:</span>
          {MOCK_API_DOCS.slice(0, 5).map((ep) => (
            <button
              key={`${ep.method}-${ep.url}`}
              type="button"
              onClick={() => {
                setApiMethods((prev) => ({ ...prev, [ex.id]: ep.method }));
                setApiUrls((prev) => ({ ...prev, [ex.id]: ep.url }));
                if (ep.sampleBody) setApiBodies((prev) => ({ ...prev, [ex.id]: ep.sampleBody! }));
              }}
              className="px-2 py-0.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] font-mono-tabular hover:text-[var(--text-primary)]"
            >
              {ep.method} {ep.url.replace('https://api.naija.mock', '')}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {teachingMode && showTeacherKeys && (
            <button
              type="button"
              onClick={() => {
                setApiMethods((prev) => ({ ...prev, [ex.id]: spec.expectedMethod }));
                setApiUrls((prev) => ({
                  ...prev,
                  [ex.id]: `https://api.naija.mock${spec.expectedUrlContains}`,
                }));
                if (spec.sampleBody) {
                  setApiBodies((prev) => ({ ...prev, [ex.id]: spec.sampleBody! }));
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-xs font-semibold"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Fill Teacher Answer</span>
            </button>
          )}
          {renderThreeStepHints(ex.id, ex.hint, ex.hints)}
        </div>

        {apiRes && (
          <div
            className={`rounded-lg p-3 text-xs space-y-1.5 ${
              apiRes.passed
                ? 'bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)]'
                : 'bg-[var(--semantic-warning-soft)] text-[var(--semantic-warning-text)]'
            }`}
          >
            <div className="font-semibold">
              HTTP {apiRes.status} · {apiRes.latencyMs}ms — {apiRes.feedback}
            </div>
            <pre className="rounded bg-black/10 p-2 font-mono-tabular whitespace-pre-wrap overflow-x-auto">
              {apiRes.bodyText}
            </pre>
          </div>
        )}
      </article>
    );
  };

  return (
    <div className="h-full min-h-0 flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Header & Curriculum / Module Selector */}
      <div className="px-4 sm:px-6 py-3.5 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-3 shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-base sm:text-lg font-bold font-display">
              {activeTab === 'review'
                ? 'Part 2 Final Review · End-of-Course Challenge (20 Questions)'
                : `Practice & Exam Bank — ${activeModuleMeta.code}: ${activeModuleMeta.title}`}
            </h1>
            <p className="text-xs text-[var(--text-muted)]">
              Part 1: 248 exercises (Modules A–E) · Part 2: 540+ exercises (M1–M20) + Checkpoints &amp; Final Review
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Part 1 / Part 2 Switcher */}
            <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-0.5">
              <button
                type="button"
                onClick={() => handleSwitchPart(1)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                  selectedPart === 1 && activeTab !== 'review'
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Part 1 (8 Modules)
              </button>
              <button
                type="button"
                onClick={() => handleSwitchPart(2)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                  selectedPart === 2 || activeTab === 'review'
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Part 2 (M1–M20)
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedPart(2);
                setActiveTab('review');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                activeTab === 'review'
                  ? 'bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)] border-[var(--semantic-success)]'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border-[var(--border-hairline)] hover:border-[var(--accent-primary)]'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>Part 2 Review (20)</span>
            </button>

            <button
              type="button"
              onClick={() =>
                handleReshuffle(
                  activeTab === 'checkpoint'
                    ? displayCheckpoint.map((q) => q.id)
                    : activeTab === 'review'
                      ? displayReview.map((q) => q.id)
                      : undefined
                )
              }
              title="Shuffle questions and options for a fresh attempt"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-xs font-semibold hover:bg-[var(--bg-canvas)]"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Shuffle</span>
            </button>

            {teachingMode && (
              <button
                type="button"
                onClick={() => setShowTeacherKeys((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                  showTeacherKeys
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)] border-[var(--accent-primary)]'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border-[var(--border-hairline)] hover:bg-[var(--bg-canvas)]'
                }`}
              >
                {showTeacherKeys ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showTeacherKeys ? 'Hide Teacher Keys' : 'Reveal Teacher Keys'}</span>
              </button>
            )}

            {onOpenSummary && activeTab !== 'review' && (
              <button
                type="button"
                onClick={() => onOpenSummary(selectedModuleId)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-xs font-semibold hover:bg-[var(--bg-canvas)]"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Handout &amp; Cheat Sheet</span>
              </button>
            )}
          </div>
        </div>

        {/* Module Picker */}
        {activeTab !== 'review' && (
          <div className="flex flex-wrap items-center gap-1.5">
            {(selectedPart === 1 ? MODULES : PART2_MODULE_META).map((mod) => {
              const active = mod.id === selectedModuleId;
              const bestChk = checkpointScores[mod.id];
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setSelectedModuleId(mod.id)}
                  title={`${mod.code}: ${mod.title}${bestChk !== undefined ? ` · Checkpoint best ${bestChk}%` : ''}`}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                    active
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)] border-[var(--accent-primary)] font-semibold'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {mod.code}
                </button>
              );
            })}
          </div>
        )}

        {/* Exercise Type Tabs */}
        {activeTab !== 'review' && rawBank && (
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'mcq', label: `Scenarios (${mcqCorrectCount}/${rawBank.mcq.length})`, icon: ClipboardCheck },
                { id: 'theory', label: `Theory (${theoryDoneCount}/${rawBank.theory.length})`, icon: BookOpen },
                { id: 'coding', label: `Coding (${codingPassedCount}/${rawBank.coding.length})`, icon: Code2 },
                { id: 'debugging', label: `Debugging (${debugPassedCount}/${rawBank.debugging.length})`, icon: Bug },
                ...(selectedPart === 2
                  ? [{ id: 'checkpoint' as const, label: `Checkpoint (${chkCorrectCount}/10)`, icon: Award }]
                  : []),
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    active
                      ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-text)] border-[var(--accent-primary)]/40'
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="font-mono-tabular">{tab.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 min-h-0 panel-scroll p-4 sm:p-6">
        <div className="max-w-4xl mx-auto space-y-4">
          {teachingMode && (
            <div className="rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-soft)] px-4 py-2.5 text-xs text-[var(--accent-soft-text)] flex flex-wrap items-center justify-between gap-2">
              <span>
                <strong>Teaching Mode Active:</strong> Larger projector typography is active and keys remain hidden until you toggle &ldquo;Reveal Teacher Keys&rdquo;.
              </span>
            </div>
          )}

          {loadingBank && (
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-center text-xs text-[var(--text-muted)]">
              Loading module exercise bank…
            </div>
          )}

          {/* TAB 1: MULTIPLE CHOICE / SCENARIOS */}
          {!loadingBank && activeTab === 'mcq' && rawBank && (
            <div className="space-y-4">
              {displayMcq.map((q, idx) => renderMcqCard(q, idx, 'Q'))}
            </div>
          )}

          {/* TAB 2: THEORY / CONCEPTUAL */}
          {!loadingBank && activeTab === 'theory' && rawBank && (
            <div className="space-y-4">
              {rawBank.theory.map((th, idx) => {
                const draft = theoryDrafts[th.id] ?? '';
                const open = Boolean(theoryRevealed[th.id]) || (teachingMode && showTeacherKeys);
                const checked = isSolved(th.id);
                return (
                  <article
                    key={th.id}
                    className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        {th.context && (
                          <div className="text-[11px] text-[var(--text-muted)] mb-0.5">{th.context}</div>
                        )}
                        <h2 className="text-sm font-semibold leading-snug">
                          <span className="font-mono-tabular text-[var(--accent-primary)] mr-1.5">
                            Theory {idx + 1}.
                          </span>
                          {th.prompt}
                        </h2>
                      </div>
                      {checked && (
                        <CheckCircle2 className="w-4 h-4 text-[var(--semantic-success)] shrink-0 mt-0.5" />
                      )}
                    </div>

                    <textarea
                      value={draft}
                      onChange={(e) =>
                        setTheoryDrafts((prev) => ({ ...prev, [th.id]: e.target.value }))
                      }
                      rows={3}
                      placeholder="Write your explanation in plain English before checking the marking guide..."
                      className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                    />

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setTheoryRevealed((prev) => ({ ...prev, [th.id]: !prev[th.id] }))
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-xs font-semibold hover:bg-[var(--bg-canvas)]"
                      >
                        <Lightbulb className="w-3.5 h-3.5" />
                        <span>{open ? 'Hide Model Answer' : 'Show Marking Points & Model Answer'}</span>
                      </button>

                      {open && !checked && (
                        <button
                          type="button"
                          onClick={() => awardOnce(th.id, 10)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--semantic-success)] text-white text-xs font-semibold"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Mark Self-Checked (+10 XP)</span>
                        </button>
                      )}

                      {th.hints && th.hints.length > 0 && renderThreeStepHints(th.id, th.hints[0], th.hints)}
                    </div>

                    {open && (
                      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 space-y-2 text-xs">
                        <div>
                          <div className="font-bold text-[var(--text-primary)] mb-1">Key Marking Points</div>
                          <ul className="list-disc pl-4 space-y-0.5 text-[var(--text-secondary)]">
                            {th.keyPoints.map((kp) => (
                              <li key={kp}>{kp}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <div className="font-bold text-[var(--text-primary)] mb-0.5">Model Answer</div>
                          <p className="text-[var(--text-secondary)] leading-relaxed">{th.modelAnswer}</p>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {/* TAB 3: CODING & PRACTICAL INTERACTIVE CHALLENGES */}
          {!loadingBank && activeTab === 'coding' && rawBank && (
            <div className="space-y-4">
              {rawBank.coding.map((ex, idx) => {
                if (ex.practiceKind === 'regex' && ex.regexSamples) {
                  return renderRegexExercise(ex, idx);
                }
                if (ex.practiceKind === 'terminal' && ex.terminalSpec) {
                  return renderTerminalExercise(ex, idx);
                }
                if (ex.practiceKind === 'api' && ex.apiSpec) {
                  return renderApiExercise(ex, idx);
                }

                const source = codeDrafts[ex.id] ?? ex.starterCode;
                const result = checkResults[ex.id];
                return (
                  <article
                    key={ex.id}
                    className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        {ex.context && <div className="text-[11px] text-[var(--text-muted)]">{ex.context}</div>}
                        <h2 className="text-sm font-semibold">
                          <span className="font-mono-tabular text-[var(--accent-primary)] mr-1.5">
                            Code {idx + 1}.
                          </span>
                          {ex.title}
                        </h2>
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5">{ex.prompt}</p>
                      </div>
                      {(result?.passed || isSolved(ex.id)) && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--semantic-success-text)] bg-[var(--semantic-success-soft)] px-2.5 py-1 rounded-md">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Passed
                        </span>
                      )}
                    </div>

                    <div className="h-36 rounded-lg border border-[var(--border-hairline)] overflow-hidden">
                      <Suspense
                        fallback={
                          <div className="h-full flex items-center justify-center bg-[var(--bg-surface)] text-xs text-[var(--text-muted)]">
                            Loading code editor…
                          </div>
                        }
                      >
                        <CodeEditor
                          value={source}
                          onChange={(next) =>
                            setCodeDrafts((prev) => ({ ...prev, [ex.id]: next }))
                          }
                          activeLine={null}
                          onRunShortcut={() => handleCheckPython(ex.id, source, ex.expectedOutput)}
                          showMobileBar={true}
                        />
                      </Suspense>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCheckPython(ex.id, source, ex.expectedOutput)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] text-xs font-semibold hover:bg-[var(--accent-primary-hover)]"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Run &amp; Check</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onRunInTheatre(source)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-xs font-semibold hover:bg-[var(--bg-canvas)]"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Step in Theatre</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setCodeDrafts((prev) => ({ ...prev, [ex.id]: ex.starterCode }));
                          setCheckResults((prev) => {
                            const next = { ...prev };
                            delete next[ex.id];
                            return next;
                          });
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-medium hover:bg-[var(--bg-elevated)]"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset</span>
                      </button>

                      {renderThreeStepHints(ex.id, ex.hint, ex.hints)}
                    </div>

                    {result && (
                      <div
                        className={`rounded-lg p-3 text-xs space-y-1.5 ${
                          result.passed
                            ? 'bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)]'
                            : 'bg-[var(--semantic-warning-soft)] text-[var(--semantic-warning-text)]'
                        }`}
                      >
                        <div className="font-semibold">
                          {result.passed
                            ? 'Well done! Output matches perfectly (+20 XP).'
                            : 'Not quite yet — compare your output with the expected output below.'}
                        </div>
                        {result.errorMsg && (
                          <div className="font-mono-tabular">
                            {result.errorMsg} {result.errorHint ? `— ${result.errorHint}` : ''}
                          </div>
                        )}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                          <div>
                            <div className="text-[11px] font-bold uppercase opacity-80">Expected Output</div>
                            <pre className="mt-0.5 rounded bg-black/10 p-2 font-mono-tabular whitespace-pre-wrap">
                              {ex.expectedOutput}
                            </pre>
                          </div>
                          <div>
                            <div className="text-[11px] font-bold uppercase opacity-80">Your Output</div>
                            <pre className="mt-0.5 rounded bg-black/10 p-2 font-mono-tabular whitespace-pre-wrap">
                              {result.actualOutput || '(no output)'}
                            </pre>
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {/* TAB 4: DEBUGGING CHALLENGES */}
          {!loadingBank && activeTab === 'debugging' && rawBank && (
            <div className="space-y-4">
              {rawBank.debugging.map((dbg, idx) => {
                const source = codeDrafts[dbg.id] ?? dbg.buggyCode;
                const result = checkResults[dbg.id];
                return (
                  <article
                    key={dbg.id}
                    className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        {dbg.context && <div className="text-[11px] text-[var(--text-muted)]">{dbg.context}</div>}
                        <h2 className="text-sm font-semibold">
                          <span className="font-mono-tabular text-[var(--accent-primary)] mr-1.5">
                            Debug {idx + 1}.
                          </span>
                          {dbg.title}
                        </h2>
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5">{dbg.prompt}</p>
                      </div>
                      {(result?.passed || isSolved(dbg.id)) && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--semantic-success-text)] bg-[var(--semantic-success-soft)] px-2.5 py-1 rounded-md">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Fixed
                        </span>
                      )}
                    </div>

                    {dbg.tracebackPreview && (
                      <div className="rounded-lg border border-[var(--semantic-warning)]/40 bg-[var(--semantic-warning-soft)] px-3 py-2 text-xs text-[var(--semantic-warning-text)] space-y-1">
                        <div className="font-bold flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          <span>Traceback Clues</span>
                        </div>
                        <pre className="font-mono-tabular whitespace-pre-wrap">{dbg.tracebackPreview}</pre>
                      </div>
                    )}

                    <div className="h-36 rounded-lg border border-[var(--border-hairline)] overflow-hidden">
                      <Suspense
                        fallback={
                          <div className="h-full flex items-center justify-center bg-[var(--bg-surface)] text-xs text-[var(--text-muted)]">
                            Loading code editor…
                          </div>
                        }
                      >
                        <CodeEditor
                          value={source}
                          onChange={(next) =>
                            setCodeDrafts((prev) => ({ ...prev, [dbg.id]: next }))
                          }
                          activeLine={null}
                          onRunShortcut={() => handleCheckPython(dbg.id, source, dbg.expectedOutput)}
                          showMobileBar={true}
                        />
                      </Suspense>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCheckPython(dbg.id, source, dbg.expectedOutput)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] text-xs font-semibold hover:bg-[var(--accent-primary-hover)]"
                      >
                        <Bug className="w-3.5 h-3.5" />
                        <span>Test Fix</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onRunInTheatre(source)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-xs font-semibold hover:bg-[var(--bg-canvas)]"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Step in Theatre</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setCodeDrafts((prev) => ({ ...prev, [dbg.id]: dbg.buggyCode }));
                          setCheckResults((prev) => {
                            const next = { ...prev };
                            delete next[dbg.id];
                            return next;
                          });
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-medium hover:bg-[var(--bg-elevated)]"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset Buggy Code</span>
                      </button>

                      {renderThreeStepHints(dbg.id, dbg.hint, dbg.hints)}
                    </div>

                    {result && (
                      <div
                        className={`rounded-lg p-3 text-xs space-y-1.5 ${
                          result.passed
                            ? 'bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)]'
                            : 'bg-[var(--semantic-warning-soft)] text-[var(--semantic-warning-text)]'
                        }`}
                      >
                        <div className="font-semibold">
                          {result.passed
                            ? 'Bug squashed! Output matches cleanly (+20 XP).'
                            : 'Not quite yet — inspect the output or traceback details below.'}
                        </div>
                        {result.errorMsg && (
                          <div className="font-mono-tabular">
                            {result.errorMsg} {result.errorHint ? `— ${result.errorHint}` : ''}
                          </div>
                        )}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                          <div>
                            <div className="text-[11px] font-bold uppercase opacity-80">Expected Output</div>
                            <pre className="mt-0.5 rounded bg-black/10 p-2 font-mono-tabular whitespace-pre-wrap">
                              {dbg.expectedOutput}
                            </pre>
                          </div>
                          <div>
                            <div className="text-[11px] font-bold uppercase opacity-80">Your Output</div>
                            <pre className="mt-0.5 rounded bg-black/10 p-2 font-mono-tabular whitespace-pre-wrap">
                              {result.actualOutput || '(no output)'}
                            </pre>
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {/* TAB 5: 10-QUESTION MODULE CHECKPOINT */}
          {!loadingBank && activeTab === 'checkpoint' && selectedPart === 2 && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold font-display">
                    {activeModuleMeta.code} 10-Question Module Checkpoint
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    Mixed scenarios, output predictions, and traceback checks — shuffled per attempt with unlimited retries.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono-tabular text-xs font-bold text-[var(--accent-primary)]">
                    Score: {chkCorrectCount}/{displayCheckpoint.length} ({Math.round((chkCorrectCount / Math.max(1, displayCheckpoint.length)) * 100)}%)
                    {checkpointScores[selectedModuleId] !== undefined ? ` · Best: ${checkpointScores[selectedModuleId]}%` : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleReshuffle(displayCheckpoint.map((q) => q.id))}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] text-xs font-semibold"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Retry Shuffled Set</span>
                  </button>
                </div>
              </div>
              {displayCheckpoint.map((q, idx) =>
                renderMcqCard(q, idx, 'Check ', selectedModuleId, displayCheckpoint)
              )}
            </div>
          )}

          {/* TAB 6: END-OF-PART-2 20-QUESTION FINAL REVIEW */}
          {!loadingBank && activeTab === 'review' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold font-display">
                    Part 2 Integrated Review (M1–M20 · 20 Questions)
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    Test end-to-end fluency across flow control, regex, files, OOP, pip/venv, NumPy, pandas, scraping, and APIs.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono-tabular text-xs font-bold text-[var(--accent-primary)]">
                    Score: {reviewCorrectCount}/{displayReview.length} ({Math.round((reviewCorrectCount / Math.max(1, displayReview.length)) * 100)}%)
                    {checkpointScores['part2-final-review'] !== undefined
                      ? ` · Best: ${checkpointScores['part2-final-review']}%`
                      : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleReshuffle(displayReview.map((q) => q.id))}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] text-xs font-semibold"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>New Shuffled Attempt</span>
                  </button>
                </div>
              </div>
              {displayReview.map((q, idx) =>
                renderMcqCard(q, idx, 'Review ', 'part2-final-review', displayReview)
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
