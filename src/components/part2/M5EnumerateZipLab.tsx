import React, { useState } from 'react';
import { GitMerge, Play, RotateCcw, ShieldAlert, SkipForward } from 'lucide-react';

interface M5EnumerateZipLabProps {
  onRunSnippet: (snippet: string) => void;
}

const NAMES = ['Ada', 'Bola', 'Chidi', 'Damilola'];
const SCORES = [88, 94, 79];

export const M5EnumerateZipLab: React.FC<M5EnumerateZipLabProps> = ({ onRunSnippet }) => {
  const [zipMode, setZipMode] = useState<'default' | 'zip_longest' | 'strict'>('default');
  const [startIdx, setStartIdx] = useState<0 | 1>(1);
  const [toothIdx, setToothIdx] = useState(0);
  const [exhaustPass, setExhaustPass] = useState<0 | 1 | 2>(0);

  const pairCount = zipMode === 'zip_longest' ? NAMES.length : SCORES.length;
  const rows = Array.from({ length: pairCount }).map((_, i) => ({
    num: startIdx + i,
    name: NAMES[i],
    score: i < SCORES.length ? SCORES[i] : 'Absent (fillvalue)',
  }));

  return (
    <div className="space-y-4 text-xs">
      {/* Section 1: Zipper Theatre (enumerate + zip + unequal length options) */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-bold text-sm text-[var(--text-primary)]">
            <GitMerge className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>Class Register Zipper: Names (4) + Scores (3)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setToothIdx((i) => (i + 1) % Math.max(1, rows.length))}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-semibold"
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>Zip Tooth ({toothIdx + 1}/{rows.length})</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onRunSnippet(
                  zipMode === 'zip_longest'
                    ? `from itertools import zip_longest\nnames = ["Ada", "Bola", "Chidi", "Damilola"]\nscores = [88, 94, 79]\nfor rank, (name, mark) in enumerate(zip_longest(names, scores, fillvalue="Absent"), start=${startIdx}):\n    print(f"#{rank}: {name} -> {mark}")`
                    : zipMode === 'strict'
                    ? `names = ["Ada", "Bola", "Chidi", "Damilola"]\nscores = [88, 94, 79]\n# strict=True raises ValueError immediately on unequal lists!\nprint(list(zip(names, scores, strict=True)))`
                    : `names = ["Ada", "Bola", "Chidi", "Damilola"]\nscores = [88, 94, 79]\nfor rank, (name, mark) in enumerate(zip(names, scores), start=${startIdx}):\n    print(f"#{rank}: {name} -> {mark}")`
                )
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] font-semibold hover:border-[var(--accent-primary)]"
            >
              <Play className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              <span>Run Mode</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'default', label: 'zip() (stops at shortest)' },
                { id: 'zip_longest', label: 'zip_longest(fillvalue="Absent")' },
                { id: 'strict', label: 'zip(..., strict=True)' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setZipMode(opt.id);
                  setToothIdx(0);
                }}
                className={`px-2.5 py-1 rounded-lg border font-mono-tabular ${
                  zipMode === opt.id
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-bold'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 font-mono-tabular">
            <span className="text-[var(--text-muted)]">enumerate start=</span>
            {([0, 1] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStartIdx(s)}
                className={`px-2 py-0.5 rounded border ${
                  startIdx === s
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-bold'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {zipMode === 'strict' ? (
          <div className="rounded-lg border border-[var(--semantic-warning)] bg-[var(--semantic-warning-soft)] p-3 text-[var(--semantic-warning-text)] flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>
              <strong>ValueError: zip() argument 2 is shorter than argument 1</strong> — <code className="font-mono-tabular">strict=True</code> catches missing score rows instead of silently dropping Damilola.
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 font-mono-tabular">
            {rows.map((r, idx) => {
              const isActive = idx === toothIdx;
              return (
                <button
                  key={r.name}
                  type="button"
                  onClick={() => setToothIdx(idx)}
                  className={`p-2.5 rounded-lg border text-left transition-colors ${
                    isActive
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-bold'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                  }`}
                >
                  <div className="text-[10px] text-[var(--text-muted)]">Tooth #{r.num}</div>
                  <div>({r.name}, {r.score})</div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 2: One-Shot Lazy Iterator Exhaustion Lab */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-bold text-[var(--text-primary)]">
            One-Shot Lazy Iterator Lab: Why Pass 2 Returns []
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setExhaustPass((p) => (p === 2 ? 0 : ((p + 1) as 0 | 1 | 2)))}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-semibold"
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>{exhaustPass === 0 ? 'Run Pass 1' : exhaustPass === 1 ? 'Run Pass 2' : 'Reset'}</span>
            </button>
            <button
              type="button"
              onClick={() => setExhaustPass(0)}
              className="p-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
              aria-label="Reset iterator state"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono-tabular text-[11px]">
          <div className={`p-2.5 rounded-lg border ${exhaustPass === 0 ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]' : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'}`}>
            <div className="font-bold">0. z = zip(names, scores)</div>
            <div className="text-[var(--text-secondary)]">Waiting lazily at index 0/3</div>
          </div>
          <div className={`p-2.5 rounded-lg border ${exhaustPass === 1 ? 'border-[var(--semantic-success)] bg-[var(--semantic-success-soft)]' : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'}`}>
            <div className="font-bold">1. First list(z)</div>
            <div className="text-[var(--text-secondary)]">
              {exhaustPass >= 1 ? '[("Ada", 88), ("Bola", 94), ("Chidi", 79)]' : 'Not consumed yet'}
            </div>
          </div>
          <div className={`p-2.5 rounded-lg border ${exhaustPass === 2 ? 'border-[var(--semantic-warning)] bg-[var(--semantic-warning-soft)]' : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'}`}>
            <div className="font-bold">2. Second list(z)</div>
            <div className="text-[var(--text-secondary)]">
              {exhaustPass === 2 ? '[] (empty — cursor already at 3/3!)' : 'Still uncalled'}
            </div>
          </div>
        </div>
      </div>

      {/* Section 3: Try it yourself presets */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
        <div className="font-bold text-[var(--text-primary)]">Try it yourself in Code Editor</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {[
            {
              label: 'Podium enumerate(start=1)',
              code: `athletes = ["Tobi", "Blessing", "Eze"]\nfor pos, athlete in enumerate(athletes, start=1):\n    print(f"Place {pos}: {athlete}")`,
            },
            {
              label: 'dict(zip()) Price Table',
              code: `goods = ["Yam", "Rice", "Beans"]\nprices = [1200, 2800, 1900]\ncatalogue = dict(zip(goods, prices, strict=True))\nprint("Catalogue:", catalogue)`,
            },
            {
              label: 'Sort Parallel & Unzip *',
              code: `names = ["Ada", "Bola", "Chidi"]\nmarks = [72, 96, 85]\nranked = sorted(zip(marks, names), reverse=True)\ntop_marks, top_names = zip(*ranked)\nprint("Ranked names:", list(top_names))`,
            },
            {
              label: 'zip_longest & Exhaustion',
              code: `from itertools import zip_longest\nz = zip_longest(["A", "B", "C"], [10, 20], fillvalue=0)\nprint("Pass 1:", list(z))\nprint("Pass 2:", list(z))`,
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
