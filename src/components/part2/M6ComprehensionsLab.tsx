import React, { useState } from 'react';
import { Factory, Filter, Play, RotateCcw, SkipForward, Sparkles } from 'lucide-react';

interface M6ComprehensionsLabProps {
  onRunSnippet: (snippet: string) => void;
}

const SCORES = [42, 78, 55, 91, 36, 68];

export const M6ComprehensionsLab: React.FC<M6ComprehensionsLabProps> = ({ onRunSnippet }) => {
  const [passMark, setPassMark] = useState(50);
  const [rateNgn, setRateNgn] = useState(1500);
  const [beltIdx, setBeltIdx] = useState(0);
  const [styleView, setStyleView] = useState<'comp' | 'loop'>('comp');
  const [kindTab, setKindTab] = useState<'list' | 'dict' | 'set' | 'gen'>('list');

  const currentScore = SCORES[beltIdx];
  const passesGate = currentScore >= passMark;
  const passedAll = SCORES.filter((s) => s >= passMark);

  return (
    <div className="space-y-4 text-xs">
      {/* Section 1: Conveyor-Belt Factory */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-bold text-sm text-[var(--text-primary)]">
            <Factory className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>Conveyor-Belt Factory: Filter Gate → Transformer → Output Basket</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setBeltIdx((i) => (i + 1) % SCORES.length)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-semibold"
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>Feed Next Score ({beltIdx + 1}/{SCORES.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setBeltIdx(0)}
              className="p-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
              aria-label="Reset conveyor"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <label className="block space-y-1">
          <div className="flex justify-between font-mono-tabular">
            <span>Filter Gate Threshold (<code className="font-mono-tabular">if s &gt;= {passMark}</code>)</span>
            <strong>{passMark} marks</strong>
          </div>
          <input
            type="range"
            min={30}
            max={90}
            step={5}
            value={passMark}
            onChange={(e) => setPassMark(Number(e.target.value))}
            className="w-full accent-[var(--accent-primary)]"
          />
        </label>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 space-y-1.5">
            <div className="font-bold text-[var(--text-secondary)]">1. Input Belt</div>
            <div className="flex flex-wrap gap-1.5 font-mono-tabular">
              {SCORES.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setBeltIdx(idx)}
                  className={`px-2 py-1 rounded border ${
                    idx === beltIdx
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-bold'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div
            className={`rounded-lg border p-2.5 space-y-1 ${
              passesGate
                ? 'border-[var(--semantic-success)] bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)]'
                : 'border-[var(--semantic-warning)] bg-[var(--semantic-warning-soft)] text-[var(--semantic-warning-text)]'
            }`}
          >
            <div className="flex items-center gap-1 font-bold">
              <Filter className="w-3.5 h-3.5" />
              <span>2. Filter Gate (s = {currentScore})</span>
            </div>
            <div className="font-mono-tabular text-[11px]">
              {currentScore} &gt;= {passMark} is <strong>{passesGate ? 'True → Accepted!' : 'False → Dropped'}</strong>
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 space-y-1">
            <div className="font-bold text-[var(--text-primary)]">3. Output Basket</div>
            <div className="font-mono-tabular text-[11px] font-bold text-[var(--accent-primary)]">
              [{passedAll.map((x) => `"Pass:${x}"`).join(', ')}]
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Loop <-> Comprehension Side-by-Side + Dict/Set/Gen Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-[var(--text-primary)]">Loop ↔ Comprehension Converter (₦ → $)</span>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setStyleView('comp')}
                className={`px-2 py-1 rounded border font-semibold ${
                  styleView === 'comp' ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-soft-text)]' : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                }`}
              >
                Comprehension
              </button>
              <button
                type="button"
                onClick={() => setStyleView('loop')}
                className={`px-2 py-1 rounded border font-semibold ${
                  styleView === 'loop' ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-soft-text)]' : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                }`}
              >
                for Loop
              </button>
            </div>
          </div>

          <label className="block space-y-1 font-mono-tabular">
            <div className="flex justify-between">
              <span>Exchange rate (₦ per $1)</span>
              <strong>₦{rateNgn}</strong>
            </div>
            <input type="range" min={1200} max={1800} step={50} value={rateNgn} onChange={(e) => setRateNgn(Number(e.target.value))} className="w-full accent-[var(--accent-primary)]" />
          </label>

          <pre className="p-2.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] font-mono-tabular text-[11px] overflow-x-auto m-0">
            {styleView === 'comp'
              ? `prices = [1500, 3000, 7500]\nusd = [round(p / ${rateNgn}, 2) for p in prices if p >= 2000]`
              : `prices = [1500, 3000, 7500]\nusd = []\nfor p in prices:\n    if p >= 2000:\n        usd.append(round(p / ${rateNgn}, 2))`}
          </pre>
          <button
            type="button"
            onClick={() =>
              onRunSnippet(
                `prices = [1500, 3000, 7500]\nusd = [round(p / ${rateNgn}, 2) for p in prices if p >= 2000]\nprint("Converted USD:", usd)`
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-semibold"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Run Naira Converter</span>
          </button>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
          <div className="flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
            <Sparkles className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>Compare Brackets: [...] vs &#123;k:v&#125; vs &#123;...&#125; vs (...)</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'list', label: '[list]' },
                { id: 'dict', label: '{k: v dict}' },
                { id: 'set', label: '{unique set}' },
                { id: 'gen', label: '(lazy generator)' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setKindTab(t.id)}
                className={`px-2.5 py-1 rounded-lg border font-mono-tabular ${
                  kindTab === t.id ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-bold' : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 space-y-1 font-mono-tabular text-[11px]">
            {kindTab === 'list' && <><div className="font-bold">[s * 2 for s in [10, 20, 30]]</div><div className="text-[var(--text-secondary)]">Builds ordered list [20, 40, 60] immediately in RAM.</div></>}
            {kindTab === 'dict' && <><div className="font-bold">{`{k: v * 2 for k, v in prices.items()}`}</div><div className="text-[var(--text-secondary)]">Requires colon `:` to map keys to transformed values.</div></>}
            {kindTab === 'set' && <><div className="font-bold">{`{city.title() for city in cities}`}</div><div className="text-[var(--text-secondary)]">Braces without `:` automatically drop duplicates.</div></>}
            {kindTab === 'gen' && <><div className="font-bold">sum(x * x for x in range(1000))</div><div className="text-[var(--text-secondary)]">Streams one value at a time and exhausts after 1 pass!</div></>}
          </div>
        </div>
      </div>

      {/* Section 3: Try it yourself presets */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
        <div className="font-bold text-[var(--text-primary)]">Try it yourself in Code Editor</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {[
            {
              label: 'Pass / Resit Ternary',
              code: `scores = [45, 72, 58, 39, 84]\nstatus = ["Pass" if s >= 50 else "Resit" for s in scores]\nprint(status)`,
            },
            {
              label: 'Flatten 2D Matrix',
              code: `matrix = [[1, 2, 3], [4, 5, 6]]\nflat = [n for row in matrix for n in row]\nprint("Flattened:", flat)`,
            },
            {
              label: 'Invert Dict Lookup',
              code: `codes = {"Ada": "JSS1", "Bola": "JSS2"}\nswapped = {cls: name for name, cls in codes.items()}\nprint("By class:", swapped)`,
            },
            {
              label: 'Lazy Generator Sum',
              code: `g = (x * 10 for x in range(1, 5))\nprint("Total:", sum(g))\nprint("After 1st use:", list(g))`,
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
