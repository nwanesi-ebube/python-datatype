import React, { useState } from 'react';
import { AlertOctagon, Bug, CheckCircle2, Play, ShieldAlert, Wrench } from 'lucide-react';

interface M9TypeErrorsLabProps {
  onRunSnippet: (snippet: string) => void;
}

interface TracebackExhibit {
  id: string;
  title: string;
  errorType: string;
  errorMessage: string;
  frames: Array<{
    level: string;
    fileLine: string;
    codeLine: string;
    culprit?: boolean;
    note: string;
  }>;
  buggyCode: string;
  fixedCode: string;
  fixNote: string;
}

const EXHIBITS: TracebackExhibit[] = [
  {
    id: 'str-int',
    title: 'Exhibit A: str + int Receipt Crash',
    errorType: 'TypeError',
    errorMessage: 'can only concatenate str (not "int") to str',
    frames: [
      {
        level: '3 (Top Caller)',
        fileLine: 'main.py, line 8, in <module>',
        codeLine: 'print(checkout("Garri", 4500))',
        note: 'Top frame shows where the call began. Amount 4500 entered here as an int.',
      },
      {
        level: '2 (Helper)',
        fileLine: 'main.py, line 5, in checkout',
        codeLine: 'return format_line(item, amount)',
        note: 'Middle frame passes amount straight through without converting it.',
      },
      {
        level: '1 (Bottom Culprit)',
        fileLine: 'main.py, line 2, in format_line',
        codeLine: 'return item + ": ₦" + price',
        culprit: true,
        note: 'Read this FIRST! Python cannot glue str + int directly.',
      },
    ],
    buggyCode: `def format_line(item, price):\n    return item + ": ₦" + price\n\ndef checkout(item, amount):\n    return format_line(item, amount)\n\nprint(checkout("Garri", 4500))`,
    fixedCode: `def format_line(item, price):\n    return f"{item}: ₦{price}"\n\ndef checkout(item, amount):\n    return format_line(item, amount)\n\nprint(checkout("Garri", 4500))`,
    fixNote: 'Wrap numbers with str(price) or use an f-string f"{item}: ₦{price}".',
  },
  {
    id: 'nonetype',
    title: 'Exhibit B: NoneType Subscript Trap',
    errorType: 'TypeError',
    errorMessage: "'NoneType' object is not subscriptable",
    frames: [
      {
        level: '2 (Top Caller)',
        fileLine: 'main.py, line 5, in <module>',
        codeLine: 'top = sorted_scores([74, 92, 68])[0]',
        culprit: true,
        note: 'Culprit line tries to index [0] on None returned by list.sort().',
      },
      {
        level: '1 (Inside Helper)',
        fileLine: 'main.py, line 2, in sorted_scores',
        codeLine: 'return nums.sort()',
        note: '.sort() mutates in place and ALWAYS returns None!',
      },
    ],
    buggyCode: `def sorted_scores(nums):\n    return nums.sort()\n\ntop = sorted_scores([74, 92, 68])[0]\nprint(top)`,
    fixedCode: `def sorted_scores(nums):\n    return sorted(nums, reverse=True)\n\ntop = sorted_scores([74, 92, 68])[0]\nprint("Top mark:", top)`,
    fixNote: 'Use sorted(nums) which returns a brand-new list instead of nums.sort() which returns None.',
  },
  {
    id: 'unhashable',
    title: 'Exhibit C: Unhashable list Dict Key',
    errorType: 'TypeError',
    errorMessage: "unhashable type: 'list'",
    frames: [
      {
        level: '1 (Bottom Culprit)',
        fileLine: 'main.py, line 2, in <module>',
        codeLine: 'seats = {["JSS2", 14]: "Chidi"}',
        culprit: true,
        note: 'Lists are mutable so Python refuses to hash them as dictionary keys.',
      },
    ],
    buggyCode: `seats = {["JSS2", 14]: "Chidi"}\nprint(seats[["JSS2", 14]])`,
    fixedCode: `seats = {("JSS2", 14): "Chidi"}\nprint("Seat occupant:", seats[("JSS2", 14)])`,
    fixNote: 'Use an immutable tuple ("JSS2", 14) instead of a mutable list ["JSS2", 14].',
  },
];

const COLLISIONS = [
  {
    id: 'str-int',
    leftLabel: 'str ("₦")',
    op: '+',
    rightLabel: 'int (1200)',
    outcome: 'CRASH · TypeError',
    reason: 'Ambiguous: concatenate text or add numbers?',
    fix: '"₦" + str(1200) or f"₦{1200}"',
    runCode: `price = 1200\nprint(f"₦{price}")`,
  },
  {
    id: 'none-index',
    leftLabel: 'NoneType (None)',
    op: '[0]',
    rightLabel: 'index 0',
    outcome: 'CRASH · TypeError',
    reason: 'None has no elements — usually caused by missing return or .sort().',
    fix: 'return value explicitly or use sorted()',
    runCode: `scores = [55, 88, 72]\nbest = sorted(scores)[-1]\nprint("Best:", best)`,
  },
  {
    id: 'str-mul-int',
    leftLabel: 'str ("Na")',
    op: '*',
    rightLabel: 'int (3)',
    outcome: 'VALID · "NaNaNa"',
    reason: 'String repetition by an integer IS defined cleanly in Python.',
    fix: 'Safe when right-hand side is int',
    runCode: `cheer = "Hip! " * 2 + "Hurray!"\nprint(cheer)`,
  },
  {
    id: 'mixed-sort',
    leftLabel: '[10, "20"]',
    op: '<',
    rightLabel: 'int vs str',
    outcome: 'CRASH · TypeError',
    reason: 'sorted() cannot decide whether 10 < "20" without a shared key.',
    fix: 'sorted(items, key=int)',
    runCode: `mixed = [10, "20", 5, "15"]\nprint(sorted(mixed, key=int))`,
  },
];

const TYPE_TESTS = [
  { label: '42', pyVal: '42', typeName: 'int', isNum: true, isStr: false },
  { label: '"8500"', pyVal: '"8500"', typeName: 'str', isNum: false, isStr: true },
  { label: 'True', pyVal: 'True', typeName: 'bool (subclass of int!)', isNum: true, isStr: false },
  { label: 'None', pyVal: 'None', typeName: 'NoneType', isNum: false, isStr: false },
];

export const M9TypeErrorsLab: React.FC<M9TypeErrorsLabProps> = ({ onRunSnippet }) => {
  const [exhibitId, setExhibitId] = useState<string>(EXHIBITS[0].id);
  const [selectedFrame, setSelectedFrame] = useState<number>(2);
  const [showFix, setShowFix] = useState<boolean>(false);
  const [collisionId, setCollisionId] = useState<string>(COLLISIONS[0].id);
  const [probeIdx, setProbeIdx] = useState<number>(2);

  const exhibit = EXHIBITS.find((e) => e.id === exhibitId) ?? EXHIBITS[0];
  const frame = exhibit.frames[Math.min(selectedFrame, exhibit.frames.length - 1)];
  const collision = COLLISIONS.find((c) => c.id === collisionId) ?? COLLISIONS[0];
  const probe = TYPE_TESTS[probeIdx];

  return (
    <div className="space-y-4 text-xs">
      {/* Section 1: Interactive Error Museum & Bottom-Up Traceback */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-bold text-sm text-[var(--text-primary)]">
            <Bug className="w-4 h-4 text-[var(--semantic-error)]" />
            <span>Error Museum: Read Tracebacks Bottom-Up</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowFix((s) => !s)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border font-semibold whitespace-nowrap ${
                showFix
                  ? 'border-[var(--semantic-success)] bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)]'
              }`}
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>{showFix ? 'Viewing Fixed Code' : 'Reveal Fix'}</span>
            </button>
            <button
              type="button"
              onClick={() => onRunSnippet(showFix ? exhibit.fixedCode : exhibit.buggyCode)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-semibold hover:bg-[var(--accent-primary-hover)] whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{showFix ? 'Run Fixed in Editor' : 'See Crash in Editor'}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {EXHIBITS.map((ex) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => {
                setExhibitId(ex.id);
                setSelectedFrame(ex.frames.length - 1);
                setShowFix(false);
              }}
              className={`px-2.5 py-1.5 rounded-lg border font-semibold whitespace-nowrap ${
                ex.id === exhibit.id
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-soft-text)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
              }`}
            >
              {ex.title}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 space-y-1.5 font-mono-tabular">
            <div className="text-[11px] font-bold text-[var(--text-muted)]">
              Click any traceback frame (start at bottom!):
            </div>
            {exhibit.frames.map((f, idx) => {
              const active = idx === Math.min(selectedFrame, exhibit.frames.length - 1);
              return (
                <button
                  key={f.level}
                  type="button"
                  onClick={() => setSelectedFrame(idx)}
                  className={`w-full text-left p-2 rounded border transition-colors ${
                    active
                      ? f.culprit
                        ? 'border-[var(--semantic-error)] bg-[var(--semantic-error-soft)]'
                        : 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <span className="font-bold">{f.level}</span>
                    <span className="text-[var(--text-muted)]">{f.fileLine}</span>
                  </div>
                  <div className="text-[11px] font-semibold mt-0.5">{f.codeLine}</div>
                </button>
              );
            })}
            <div className="p-2 rounded border border-[var(--semantic-error)] bg-[var(--semantic-error-soft)] text-[var(--semantic-error-text)] font-bold text-[11px]">
              {exhibit.errorType}: {exhibit.errorMessage}
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-2 flex flex-col justify-between">
            <div className="space-y-1.5">
              <div className="font-bold text-[var(--text-primary)]">
                Inspector: {frame.level}
              </div>
              <p className="text-[var(--text-secondary)] leading-relaxed m-0">{frame.note}</p>
            </div>
            <div className="space-y-1">
              <div className="text-[11px] font-bold text-[var(--text-muted)]">
                {showFix ? 'Fixed Python Code:' : 'Buggy Python Code:'}
              </div>
              <pre className="p-2 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] font-mono-tabular text-[11px] overflow-x-auto m-0">
                {showFix ? exhibit.fixedCode : exhibit.buggyCode}
              </pre>
              {showFix && (
                <div className="text-[11px] font-semibold text-[var(--semantic-success-text)]">
                  Fix Rule: {exhibit.fixNote}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Type Collision Tester & Defensive isinstance() */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
              <AlertOctagon className="w-4 h-4 text-[var(--semantic-warning)]" />
              <span>Type Collision Bench</span>
            </div>
            <button
              type="button"
              onClick={() => onRunSnippet(collision.runCode)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] font-semibold whitespace-nowrap"
            >
              <Play className="w-3 h-3 text-[var(--accent-primary)]" />
              <span>Run Fix</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {COLLISIONS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCollisionId(c.id)}
                className={`px-2 py-1 rounded border font-mono-tabular text-[11px] font-semibold ${
                  c.id === collision.id
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                }`}
              >
                {c.leftLabel} {c.op} {c.rightLabel}
              </button>
            ))}
          </div>
          <div
            className={`p-2.5 rounded-lg border space-y-1 ${
              collision.outcome.startsWith('CRASH')
                ? 'border-[var(--semantic-error)] bg-[var(--semantic-error-soft)] text-[var(--semantic-error-text)]'
                : 'border-[var(--semantic-success)] bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)]'
            }`}
          >
            <div className="font-bold font-mono-tabular">{collision.outcome}</div>
            <div className="text-[11px]">{collision.reason}</div>
            <div className="text-[11px] font-mono-tabular font-semibold">Safe way: {collision.fix}</div>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
          <div className="flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
            <ShieldAlert className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>Defensive Probe: type() vs isinstance()</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {TYPE_TESTS.map((t, i) => (
              <button
                key={t.label}
                type="button"
                onClick={() => setProbeIdx(i)}
                className={`px-2.5 py-1 rounded border font-mono-tabular font-semibold ${
                  probeIdx === i
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-soft-text)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                }`}
              >
                x = {t.label}
              </button>
            ))}
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 font-mono-tabular text-[11px] space-y-1">
            <div>type(x).__name__ → <span className="font-bold">{probe.typeName}</span></div>
            <div className="flex items-center gap-1.5">
              {probe.isNum ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-[var(--semantic-success)]" />
              ) : (
                <AlertOctagon className="w-3.5 h-3.5 text-[var(--semantic-warning)]" />
              )}
              <span>isinstance(x, (int, float)) → {probe.isNum ? 'True' : 'False'}</span>
            </div>
            <div>isinstance(x, str) → {probe.isStr ? 'True' : 'False'}</div>
          </div>
        </div>
      </div>

      {/* Section 3: Try it yourself presets */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
        <div className="font-bold text-[var(--text-primary)]">Try it yourself in Code Editor</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {[
            {
              label: 'Fix str + int Receipt',
              code: `item = "Plantain"\nprice = 1200\nprint(f"{item}: ₦{price}")`,
            },
            {
              label: 'NoneType After .sort()',
              code: `marks = [62, 91, 78]\nordered = sorted(marks)\nprint("Lowest/Highest:", ordered[0], ordered[-1])`,
            },
            {
              label: 'isinstance() Guarded Adder',
              code: `def safe_double(val):\n    if isinstance(val, (int, float)) and not isinstance(val, bool):\n        return val * 2\n    return "Expected a number"\n\nprint(safe_double(250), "|", safe_double("250"))`,
            },
            {
              label: 'Mixed Sort with key=int',
              code: `raw_codes = ["105", 42, "9", 88]\nprint(sorted(raw_codes, key=int))`,
            },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => onRunSnippet(preset.code)}
              className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] font-medium text-left"
            >
              <span className="truncate">{preset.label}</span>
              <Play className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
