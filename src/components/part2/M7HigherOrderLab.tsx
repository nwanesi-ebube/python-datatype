import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, GitCommitHorizontal, Play, SlidersHorizontal } from 'lucide-react';

interface M7HigherOrderLabProps {
  onRunSnippet: (snippet: string) => void;
}

const RAW_PRICES = [3500, 6200, 8000, 4900, 12000];

export const M7HigherOrderLab: React.FC<M7HigherOrderLabProps> = ({ onRunSnippet }) => {
  const [discountPct, setDiscountPct] = useState(10);
  const [minThreshold, setMinThreshold] = useState(5000);

  const mapped = RAW_PRICES.map((p) => Math.round(p * (1 - discountPct / 100)));
  const filtered = mapped.filter((p) => p >= minThreshold);
  const reducedTotal = filtered.reduce((acc, v) => acc + v, 0);

  return (
    <div className="space-y-4 text-xs">
      {/* Section 1: Assembly Line map -> filter -> reduce */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-bold text-sm text-[var(--text-primary)]">
            <GitCommitHorizontal className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>Market Sales Assembly Line: map() → filter() → reduce()</span>
          </div>
          <button
            type="button"
            onClick={() =>
              onRunSnippet(
                `from functools import reduce\n\nsales = [3500, 6200, 8000, 4900, 12000]\ndiscounted = list(map(lambda p: round(p * (1 - ${discountPct} / 100)), sales))\nbig_orders = list(filter(lambda p: p >= ${minThreshold}, discounted))\ntotal = reduce(lambda acc, v: acc + v, big_orders, 0)\n\nprint("1. map():", discounted)\nprint("2. filter():", big_orders)\nprint("3. reduce() total: ₦" + str(total))`
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-semibold hover:bg-[var(--accent-primary-hover)] whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Run Pipeline</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono-tabular">
          <label className="space-y-1">
            <div className="flex justify-between">
              <span>Station 1 Discount (map)</span>
              <strong>{discountPct}% off</strong>
            </div>
            <input type="range" min={0} max={30} step={5} value={discountPct} onChange={(e) => setDiscountPct(Number(e.target.value))} className="w-full accent-[var(--accent-primary)]" />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between">
              <span>Station 2 Keep Threshold (filter)</span>
              <strong>&gt;= ₦{minThreshold.toLocaleString()}</strong>
            </div>
            <input type="range" min={3000} max={9000} step={500} value={minThreshold} onChange={(e) => setMinThreshold(Number(e.target.value))} className="w-full accent-[var(--accent-primary)]" />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 font-mono-tabular">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 space-y-1">
            <div className="flex items-center justify-between font-bold text-[var(--accent-primary)]">
              <span>1. map(discount)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
            <div className="text-[11px] break-all">[{mapped.join(', ')}]</div>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 space-y-1">
            <div className="flex items-center justify-between font-bold text-[var(--semantic-warning-text)]">
              <span>2. filter(&gt;= ₦{minThreshold})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
            <div className="text-[11px] break-all">[{filtered.join(', ')}]</div>
          </div>

          <div className="rounded-lg border border-[var(--semantic-success)]/40 bg-[var(--semantic-success-soft)]/60 p-2.5 space-y-1">
            <div className="font-bold text-[var(--semantic-success-text)]">3. reduce(sum, 0)</div>
            <div className="text-sm font-bold text-[var(--text-primary)]">₦{reducedTotal.toLocaleString()}</div>
            <div className="text-[10px] text-[var(--text-secondary)]">{filtered.length} qualifying order(s)</div>
          </div>
        </div>
      </div>

      {/* Section 2: Predicate Audit + Tool Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
            <CheckCircle2 className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>any() &amp; all() Live Audit on Pipeline Output</span>
          </div>
          <div className="grid grid-cols-2 gap-2 font-mono-tabular text-[11px]">
            <div className="p-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
              <div className="text-[var(--text-muted)]">any(p &gt;= 8000)</div>
              <div className="font-bold mt-0.5">{mapped.some((p) => p >= 8000) ? 'True' : 'False'}</div>
            </div>
            <div className="p-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
              <div className="text-[var(--text-muted)]">all(p &gt;= 2000)</div>
              <div className="font-bold mt-0.5">{mapped.every((p) => p >= 2000) ? 'True' : 'False'}</div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
            <SlidersHorizontal className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>Function Tool-Card Rule</span>
          </div>
          <p className="text-[var(--text-secondary)] m-0 leading-relaxed">
            Pass functions <strong>without parentheses</strong> (<code className="font-mono-tabular">map(apply_vat, items)</code>) when handing the tool card to another function; add <code className="font-mono-tabular">()</code> only when you want it to run right now.
          </p>
        </div>
      </div>

      {/* Section 3: Try it yourself presets */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
        <div className="font-bold text-[var(--text-primary)]">Try it yourself in Code Editor</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {[
            {
              label: 'Dispatch Strategy Dict',
              code: `strategies = {\n    "normal": lambda x: x,\n    "bulk": lambda x: int(x * 0.85),\n}\ndef quote(amount, fn):\n    return fn(amount)\n\nprint("Bulk quote:", quote(10000, strategies["bulk"]))`,
            },
            {
              label: 'functools.reduce Total',
              code: `from functools import reduce\nfares = [300, 450, 250, 600]\ntotal = reduce(lambda acc, x: acc + x, fares, 0)\nprint("Transport sum: ₦" + str(total))`,
            },
            {
              label: 'functools.partial Tax',
              code: `from functools import partial\ndef price_with_tax(cost, vat=0.075):\n    return round(cost * (1 + vat), 2)\n\nlagos_price = partial(price_with_tax, vat=0.075)\nprint("Final:", lagos_price(4000))`,
            },
            {
              label: 'any / all & key=max',
              code: `marks = [("Ada", 82), ("Bola", 95), ("Chidi", 61)]\nprint("All passed?", all(s >= 50 for _, s in marks))\nprint("Top:", max(marks, key=lambda pair: pair[1]))`,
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
