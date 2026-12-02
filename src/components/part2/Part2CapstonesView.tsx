import React, { Suspense, lazy, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileCode2,
  Lock,
  Play,
  RotateCcw,
  Send,
  Terminal,
  Unlock,
} from 'lucide-react';
import {
  MARKET_TRADER_2_UNLOCKS,
  PART2_CAPSTONE_PROJECTS,
  VENV_SETUP_CHECKLIST,
} from '../../data/part2Capstones';
import { executePythonGenerator } from '../../engine/interpreter';
import { EngineStepYield } from '../../types/lab';
import { saveTextFile } from '../../utils/desktop';
import { ChartRenderer } from '../shared/ChartRenderer';
import { SimulatedBadge } from '../shared/SimulatedBadge';

const CodeEditor = lazy(() => import('../CodeEditor').then((m) => ({ default: m.CodeEditor })));

interface Part2CapstonesViewProps {
  completedIds: string[];
  onCompleteCapstone: (capstoneId: string) => void;
  onRunInTheatre: (code: string) => void;
}

export const Part2CapstonesView: React.FC<Part2CapstonesViewProps> = ({
  completedIds,
  onCompleteCapstone,
  onRunInTheatre,
}) => {
  const [selectedId, setSelectedId] = useState<string>(PART2_CAPSTONE_PROJECTS[0].id);
  const project = PART2_CAPSTONE_PROJECTS.find((c) => c.id === selectedId) ?? PART2_CAPSTONE_PROJECTS[0];

  const [codes, setCodes] = useState<Record<string, string>>(() =>
    Object.fromEntries(PART2_CAPSTONE_PROJECTS.map((p) => [p.id, p.code]))
  );
  const activeCode = codes[project.id] ?? project.code;

  const [osMode, setOsMode] = useState<'win' | 'unix'>('win');
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const genRef = useRef<Generator<EngineStepYield, void, string | undefined> | null>(null);
  const [consoleText, setConsoleText] = useState('');
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [runError, setRunError] = useState<string | null>(null);
  const [isDone, setIsDone] = useState(false);

  const pumpGenerator = (inputToPass?: string) => {
    const gen = genRef.current;
    if (!gen) return;
    let firstPass = true;
    for (let i = 0; i < 1500; i++) {
      const res = gen.next(firstPass ? inputToPass : undefined);
      firstPass = false;
      if (res.done) {
        setIsDone(true);
        setPendingPrompt(null);
        break;
      }
      const val = res.value;
      if (val.kind === 'step') {
        setConsoleText(val.trace.outputSoFar);
      } else if (val.kind === 'input') {
        setConsoleText(val.partialOutput);
        setPendingPrompt(val.prompt);
        return;
      } else if (val.kind === 'error') {
        setConsoleText(val.finalOutput);
        setRunError(`${val.error.errorType} (line ${val.error.line}): ${val.error.friendlyReason}`);
        setPendingPrompt(null);
        setIsDone(true);
        return;
      } else if (val.kind === 'done') {
        setConsoleText(val.finalOutput);
        setPendingPrompt(null);
        setIsDone(true);
        return;
      }
    }
  };

  const startCapstoneRun = () => {
    setRunError(null);
    setConsoleText('');
    setPendingPrompt(null);
    setIsDone(false);
    setInputValue('');
    genRef.current = executePythonGenerator(activeCode);
    pumpGenerator();
  };

  const sendInputCommand = (cmd: string) => {
    if (pendingPrompt === null) return;
    setInputValue('');
    setPendingPrompt(null);
    pumpGenerator(cmd);
  };

  const resetRun = () => {
    genRef.current = null;
    setConsoleText('');
    setPendingPrompt(null);
    setRunError(null);
    setIsDone(false);
  };

  const exportPythonFile = async () => {
    const ok = await saveTextFile({
      filename: project.exportFilename,
      content: activeCode,
      mimeType: 'text/x-python',
      filterName: 'Python Source',
      extensions: ['py'],
    });
    if (ok) {
      setExportNotice(`Exported ${project.exportFilename}`);
    }
  };

  const exportRequirementsFile = async () => {
    const ok = await saveTextFile({
      filename: 'requirements.txt',
      content: project.requirementsTxt + '\n',
      mimeType: 'text/plain',
      filterName: 'Text File',
      extensions: ['txt'],
    });
    if (ok) {
      setExportNotice('Exported requirements.txt');
    }
  };

  const unlockedModulesCount = MARKET_TRADER_2_UNLOCKS.filter((u) =>
    completedIds.some((id) => id.startsWith(u.moduleId.slice(0, 6)))
  ).length;
  const isCompleted = completedIds.includes(project.id);

  return (
    <div className="space-y-5">
      {/* Header + Export Controls */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
            <span>Part 2 Flagship &amp; Mini-Capstones</span>
            <span aria-hidden="true">·</span>
            <span>Interactive Offline Execution</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold font-display">
            Naija Market Trader 2.0 &amp; Optional Capstones
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-2xl">
            Every Part 2 module unlocks a capability inside Market Trader 2.0 — or explore the two optional data/API capstones and export real `.py` + `requirements.txt` files.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SimulatedBadge
            why="Offline Sandbox Runtime: bundled mock prices, FX APIs, Virtual FS, and Virtual Server run 100% locally."
            inRealPython="Install packages inside a `.venv` (`pip install -r requirements.txt`) and run the exported `.py` file with live network calls."
            compact
          />
          <button
            type="button"
            onClick={exportPythonFile}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] text-xs font-semibold whitespace-nowrap"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            <span>Export .py</span>
          </button>
          <button
            type="button"
            onClick={exportRequirementsFile}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] text-xs font-semibold whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export requirements.txt</span>
          </button>
        </div>
      </div>

      {exportNotice && (
        <div className="rounded-lg bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)] px-3.5 py-2 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{exportNotice}</span>
        </div>
      )}

      {/* Capstone Selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {PART2_CAPSTONE_PROJECTS.map((p) => {
          const active = p.id === project.id;
          const done = completedIds.includes(p.id);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setSelectedId(p.id);
                resetRun();
              }}
              className={`p-3.5 rounded-xl border text-left transition-colors space-y-1.5 ${
                active
                  ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--accent-soft-text)]'
                  : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                <span className="truncate">{p.badgeLabel}</span>
                {done && <CheckCircle2 className="w-4 h-4 text-[var(--semantic-success)] shrink-0" />}
              </div>
              <div className="text-sm font-bold font-display">{p.title}</div>
              <div className="text-xs text-[var(--text-secondary)]">{p.subtitle}</div>
              <div className="text-[11px] font-mono text-[var(--text-muted)]">
                {p.modulesCombined.join(' · ')}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Code Editor + Interactive Console Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-7 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs text-[var(--text-muted)]">{project.context}</div>
              <h3 className="text-base font-bold font-display">{project.title}</h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setCodes((prev) => ({ ...prev, [project.id]: project.code }));
                  resetRun();
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] text-xs font-medium"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
              <button
                type="button"
                onClick={() => onRunInTheatre(activeCode)}
                className="px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] text-xs font-semibold hover:bg-[var(--bg-elevated)]"
              >
                Step in Theatre
              </button>
              <button
                type="button"
                onClick={startCapstoneRun}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] text-xs font-semibold"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Run Capstone</span>
              </button>
            </div>
          </div>

          <p className="text-xs text-[var(--text-secondary)]">{project.description}</p>

          <div className="h-80 rounded-lg border border-[var(--border-hairline)] overflow-hidden">
            <Suspense
              fallback={
                <div className="h-full flex items-center justify-center bg-[var(--bg-surface)] text-xs text-[var(--text-muted)]">
                  Loading Python editor…
                </div>
              }
            >
              <CodeEditor
                value={activeCode}
                onChange={(next) => setCodes((prev) => ({ ...prev, [project.id]: next }))}
                activeLine={null}
                onRunShortcut={startCapstoneRun}
              />
            </Suspense>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 flex flex-col justify-between gap-3">
          <div className="space-y-2.5 flex-1 flex flex-col min-h-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <Terminal className="w-4 h-4 text-[var(--accent-primary)]" />
                <span>Interactive Console</span>
              </div>
              <button
                type="button"
                onClick={() => onCompleteCapstone(project.id)}
                disabled={isCompleted}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold ${
                  isCompleted
                    ? 'bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)]'
                    : 'border border-[var(--border-hairline)] hover:bg-[var(--bg-elevated)]'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isCompleted ? 'Completed (+75 XP)' : 'Mark Completed'}</span>
              </button>
            </div>

            {project.sampleCommands.length > 0 && pendingPrompt !== null && (
              <div className="flex flex-wrap gap-1.5">
                {project.sampleCommands.map((cmd) => (
                  <button
                    key={cmd}
                    type="button"
                    onClick={() => sendInputCommand(cmd)}
                    className="px-2 py-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] hover:border-[var(--accent-primary)] font-mono text-[11px]"
                  >
                    {cmd}
                  </button>
                ))}
              </div>
            )}

            <div className="flex-1 min-h-[220px] max-h-[320px] overflow-y-auto rounded-lg bg-[var(--console-bg)] text-[var(--console-text)] p-3 font-mono text-xs space-y-2">
              {consoleText ? (
                <pre className="whitespace-pre-wrap break-words">{consoleText}</pre>
              ) : (
                <div className="text-slate-400">
                  Click &ldquo;Run Capstone&rdquo; to launch {project.title}.
                </div>
              )}

              {pendingPrompt !== null && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendInputCommand(inputValue);
                  }}
                  className="flex items-center gap-2 pt-1.5 border-t border-slate-700"
                >
                  <span className="text-amber-300 text-[11px] shrink-0">{pendingPrompt}</span>
                  <input
                    type="text"
                    autoFocus
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Type command & press Enter..."
                    className="flex-1 min-w-0 bg-slate-900/90 text-white px-2 py-1 rounded border border-slate-600 focus:outline-none focus:border-sky-400"
                  />
                  <button
                    type="submit"
                    aria-label="Send command"
                    className="px-2 py-1 rounded bg-sky-500 text-slate-950 font-semibold inline-flex items-center gap-1"
                  >
                    <Send className="w-3 h-3" />
                  </button>
                </form>
              )}

              {runError && <div className="text-rose-300 pt-1">{runError}</div>}

              {isDone && !runError && (
                <div className="text-emerald-400 pt-1 border-t border-slate-700/70">
                  Run complete! You can mark this capstone completed or click Run Capstone again.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Analytical Row: Chart Preview + Venv Checklist + Feature Unlocks Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {project.chartPreview && (
          <div className="lg:col-span-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-2">
            <h3 className="text-sm font-bold font-display">Visual Report Preview</h3>
            <ChartRenderer spec={project.chartPreview} />
          </div>
        )}

        <div className={`${project.chartPreview ? 'lg:col-span-7' : 'lg:col-span-12'} rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold font-display">Local Setup Checklist (venv + requirements.txt)</h3>
              <p className="text-xs text-[var(--text-muted)]">
                Run this locally after exporting `.py` and `requirements.txt`.
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
              <button
                type="button"
                onClick={() => setOsMode('win')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                  osMode === 'win' ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-muted)]'
                }`}
              >
                Windows
              </button>
              <button
                type="button"
                onClick={() => setOsMode('unix')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                  osMode === 'unix' ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-muted)]'
                }`}
              >
                macOS / Linux
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {VENV_SETUP_CHECKLIST.map((step, i) => (
              <div key={step.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[var(--bg-elevated)] px-3 py-2 text-xs">
                <span className="font-medium">
                  {i + 1}. {step.label}
                </span>
                <code className="font-mono text-[11px] text-[var(--accent-primary)]">
                  {osMode === 'win' ? step.cmdWin : step.cmdUnix}
                </code>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Market Trader 2.0 Unlocks Across Modules */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold font-display">
            How Every Part 2 Module Powers Market Trader 2.0
          </h3>
          <span className="text-xs font-mono-tabular text-[var(--text-muted)]">
            {unlockedModulesCount}/{MARKET_TRADER_2_UNLOCKS.length} module features earned from completed lessons
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {MARKET_TRADER_2_UNLOCKS.map((u) => {
            const unlocked = completedIds.some((id) => id.startsWith(u.moduleId.slice(0, 6)));
            return (
              <div
                key={u.moduleId}
                className={`rounded-lg border p-3 space-y-1 ${
                  unlocked
                    ? 'border-[var(--semantic-success)]/60 bg-[var(--semantic-success-soft)]/35'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                  <span className="font-mono-tabular">{u.moduleCode} · {u.moduleTitle}</span>
                  <span className="inline-flex items-center gap-1">
                    {unlocked ? (
                      <>
                        <Unlock className="w-3 h-3 text-[var(--semantic-success-text)]" />
                        <span className="text-[var(--semantic-success-text)]">Earned</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3 h-3 text-[var(--text-muted)]" />
                        <span className="text-[var(--text-muted)]">Preview</span>
                      </>
                    )}
                  </span>
                </div>
                <div className="text-xs font-bold">{u.featureTitle}</div>
                <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">{u.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
