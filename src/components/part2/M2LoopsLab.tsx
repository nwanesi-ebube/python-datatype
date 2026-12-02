import React, { useState } from 'react';
import { Grid3X3, Play, Repeat, RotateCcw, ShieldAlert, SkipForward } from 'lucide-react';

interface M2LoopsLabProps {
  onRunSnippet: (snippet: string) => void;
}

const TANK_FRAMES = [
  { step: 0, litres: 0, cond: '0 < 1000 → True', action: 'Tank empty — pump starting.' },
  { step: 1, litres: 250, cond: '250 < 1000 → True', action: 'Added 250L (quarter full).' },
  { step: 2, litres: 500, cond: '500 < 1000 → True', action: 'Added 250L (half full).' },
  { step: 3, litres: 750, cond: '750 < 1000 → True', action: 'Added 250L (three-quarters).' },
  { step: 4, litres: 1000, cond: '1000 < 1000 → False', action: 'Loop exits cleanly — pump OFF!' },
];

export const M2LoopsLab: React.FC<M2LoopsLabProps> = ({ onRunSnippet }) => {
  const [tankIdx, setTankIdx] = useState(0);

  // Nested Grid Explorer
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(4);
  const [cellStep, setCellStep] = useState(1);
  const totalCells = rows * cols;
  const activeR = Math.floor((Math.min(cellStep, totalCells) - 1) / cols) + 1;
  const activeC = ((Math.min(cellStep, totalCells) - 1) % cols) + 1;

  // Off-by-one range() lab
  const [rangeStart, setRangeStart] = useState(1);
  const [rangeStop, setRangeStop] = useState(6);
  const [rangeStep, setRangeStep] = useState(1);
  const rangeValues: number[] = [];
  if (rangeStep > 0) {
    for (let x = rangeStart; x < rangeStop && rangeValues.length < 16; x += rangeStep) rangeValues.push(x);
  }

  // while vs for chooser
  const [chooserPick, setChooserPick] = useState<'known' | 'sentinel' | 'sequence' | 'retries'>('sequence');

  const tank = TANK_FRAMES[tankIdx];

  return (
    <div className="space-y-4 text-xs">
      {/* Section 1: Loop Theatre + Water Tank Scenario Timeline */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-bold text-sm text-[var(--text-primary)]">
            <Repeat className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>Loop Theatre: Borehole Water Tank Event Timeline</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTankIdx((i) => (i + 1) % TANK_FRAMES.length)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] font-semibold hover:border-[var(--accent-primary)]"
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>Next Frame</span>
            </button>
            <button
              type="button"
              onClick={() => setTankIdx(0)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-1.5">
          {TANK_FRAMES.map((fr, idx) => (
            <button
              key={fr.step}
              type="button"
              onClick={() => setTankIdx(idx)}
              className={`p-2 rounded-lg border text-left font-mono-tabular transition-colors ${
                idx === tankIdx
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-bold'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
              }`}
            >
              <div>Iter {fr.step}</div>
              <div>{fr.litres}L</div>
            </button>
          ))}
        </div>

        <div className="space-y-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
          <div className="flex items-center justify-between font-mono-tabular">
            <span>Condition: <strong>{tank.cond}</strong></span>
            <span>{Math.round((tank.litres / 1000) * 100)}% full</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-[var(--bg-inset)] overflow-hidden">
            <div
              className="h-full bg-sky-500 transition-all duration-200"
              style={{ width: `${(tank.litres / 1000) * 100}%` }}
            />
          </div>
          <div className="text-[var(--text-secondary)]">{tank.action}</div>
        </div>
      </div>

      {/* Section 2: Nested Loop Grid + Off-by-One Range Lab */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Nested Grid */}
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
              <Grid3X3 className="w-4 h-4 text-[var(--accent-primary)]" />
              <span>Nested Loop Multiplication Grid</span>
            </span>
            <button
              type="button"
              onClick={() => setCellStep((s) => (s >= totalCells ? 1 : s + 1))}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-semibold"
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>Step Cell ({activeR}×{activeC})</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-3 font-mono-tabular">
            <label className="flex items-center gap-1.5">
              <span>Rows: {rows}</span>
              <input type="range" min={2} max={4} value={rows} onChange={(e) => { setRows(Number(e.target.value)); setCellStep(1); }} className="w-20 accent-[var(--accent-primary)]" />
            </label>
            <label className="flex items-center gap-1.5">
              <span>Cols: {cols}</span>
              <input type="range" min={2} max={5} value={cols} onChange={(e) => { setCols(Number(e.target.value)); setCellStep(1); }} className="w-20 accent-[var(--accent-primary)]" />
            </label>
          </div>

          <div className="overflow-x-auto">
            <div className="grid gap-1.5 font-mono-tabular" style={{ gridTemplateColumns: `repeat(${cols}, minmax(44px, 1fr))` }}>
              {Array.from({ length: rows }).map((_, rIdx) =>
                Array.from({ length: cols }).map((__, cIdx) => {
                  const r = rIdx + 1;
                  const c = cIdx + 1;
                  const ord = rIdx * cols + cIdx + 1;
                  const isCurrent = ord === Math.min(cellStep, totalCells);
                  const isDone = ord < Math.min(cellStep, totalCells);
                  return (
                    <div
                      key={`${r}-${c}`}
                      className={`p-1.5 rounded border text-center ${
                        isCurrent
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-bold'
                          : isDone
                          ? 'border-[var(--semantic-success)]/40 bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)]'
                      }`}
                    >
                      {r * c}
                    </div>
                  );
                })
              )}
            </div>
          </div>
          <div className="text-[11px] text-[var(--text-secondary)]">
            Outer <code className="font-mono-tabular">r = {activeR}</code> holds steady while inner <code className="font-mono-tabular">c = {activeC}</code> finishes row {activeR}.
          </div>
        </div>

        {/* Off-by-One Lab */}
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
          <div className="font-bold text-[var(--text-primary)]">
            Off-by-One Lab: range({rangeStart}, {rangeStop}, {rangeStep})
          </div>
          <div className="grid grid-cols-3 gap-2 font-mono-tabular">
            <label className="space-y-1">
              <span>start: {rangeStart}</span>
              <input type="range" min={0} max={5} value={rangeStart} onChange={(e) => setRangeStart(Number(e.target.value))} className="w-full accent-[var(--accent-primary)]" />
            </label>
            <label className="space-y-1">
              <span>stop: {rangeStop}</span>
              <input type="range" min={1} max={12} value={rangeStop} onChange={(e) => setRangeStop(Number(e.target.value))} className="w-full accent-[var(--accent-primary)]" />
            </label>
            <label className="space-y-1">
              <span>step: {rangeStep}</span>
              <input type="range" min={1} max={4} value={rangeStep} onChange={(e) => setRangeStep(Number(e.target.value))} className="w-full accent-[var(--accent-primary)]" />
            </label>
          </div>
          <div className="flex flex-wrap gap-1.5 font-mono-tabular">
            {rangeValues.length === 0 ? (
              <span className="text-[var(--text-muted)]">Empty range — start ({rangeStart}) is already &gt;= stop ({rangeStop}).</span>
            ) : (
              rangeValues.map((v) => (
                <span key={v} className="px-2 py-1 rounded border border-[var(--accent-primary)]/40 bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-bold">
                  {v}
                </span>
              ))
            )}
            <span className="px-2 py-1 rounded border border-dashed border-[var(--border-hairline)] text-[var(--text-muted)] line-through">
              {rangeStop} (stop excluded)
            </span>
          </div>
          <p className="text-[11px] text-[var(--text-secondary)] m-0">
            Count produced: <strong>{rangeValues.length}</strong> numbers. To include {rangeStop}, pass stop = {rangeStop + 1}.
          </p>
        </div>
      </div>

      {/* Section 3: while-vs-for Chooser + List Mutation Warning + Try-it Presets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
          <div className="font-bold text-[var(--text-primary)]">while vs for Chooser</div>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                { id: 'sequence', label: 'Visit every item in a list/dict' },
                { id: 'known', label: 'Repeat an exact count (10×)' },
                { id: 'sentinel', label: 'Wait until user types "quit"' },
                { id: 'retries', label: 'ATM PIN until right OR 3 tries' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setChooserPick(opt.id)}
                className={`p-2 rounded-lg border text-left transition-colors ${
                  chooserPick === opt.id
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-semibold'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
            {chooserPick === 'sequence' || chooserPick === 'known' ? (
              <span className="text-[var(--semantic-success-text)] font-semibold">
                Choose a <strong>for loop</strong> — Python manages every step cleanly with zero risk of forgetting += 1.
              </span>
            ) : (
              <span className="text-[var(--accent-soft-text)] font-semibold">
                Choose a <strong>while loop</strong> — you do not know ahead of time how many tries it will take before the condition changes.
              </span>
            )}
          </div>

          <div className="rounded-lg border border-[var(--semantic-warning)] bg-[var(--semantic-warning-soft)] p-2.5 text-[var(--semantic-warning-text)] space-y-1">
            <div className="flex items-center gap-1.5 font-bold">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              <span>Danger: Never mutate a list while looping over it!</span>
            </div>
            <p className="m-0 text-[11px]">
              Calling <code className="font-mono-tabular">items.remove(x)</code> inside <code className="font-mono-tabular">for x in items:</code> shifts indices left and silently skips the next element. Build a filtered list instead!
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
          <div className="font-bold text-[var(--text-primary)]">Try it yourself in Code Editor</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {[
              {
                label: 'Sentinel Simulator Loop',
                code: `commands = ["milk", "bread", "quit", "candy"]\ni = 0\nwhile commands[i] != "quit":\n    print("Scanned:", commands[i])\n    i += 1\nprint("Till closed safely.")`,
              },
              {
                label: 'for ... else Search',
                code: `pin_codes = [1111, 2048, 9999]\nfor p in pin_codes:\n    if p == 4242:\n        print("PIN found!")\n        break\nelse:\n    print("4242 not in list.")`,
              },
              {
                label: 'Safe List Filter (No Bug)',
                code: `prices = [200, 1500, 350, 2400]\nhigh_prices = []\nfor p in prices:\n    if p >= 1000:\n        high_prices.append(p)\nprint("Filtered:", high_prices)`,
              },
              {
                label: 'Star Triangle Pattern',
                code: `for row in range(1, 5):\n    stars = ""\n    for _ in range(row):\n        stars += "*"\n    print(stars)`,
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
    </div>
  );
};
