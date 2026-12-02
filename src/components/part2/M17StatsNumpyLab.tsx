import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Calculator,
  CheckCircle2,
  Grid3X3,
  Play,
  RotateCcw,
} from 'lucide-react';
import { ChartRenderer } from '../shared/ChartRenderer';
import { SimulatedBadge } from '../shared/SimulatedBadge';

interface M17StatsNumpyLabProps {
  onRunSnippet: (snippet: string) => void;
}

type LabTab = 'stats' | 'grid' | 'axis';
type SliceMode = 'cell' | 'col0' | 'block' | 'mask';
type BroadcastMode = 'row' | 'col' | 'mismatch';
type AxisAggOp = 'sum' | 'mean' | 'max' | 'cumsum';

const STATS_PRESETS: Array<{ id: string; label: string; raw: string; unit: string }> = [
  { id: 'scores', label: 'SS2 Maths Scores', raw: '58, 72, 84, 72, 91, 65, 84, 78', unit: 'marks' },
  { id: 'rain', label: 'Lagos Rainfall (May-Oct)', raw: '185, 315, 240, 145, 210, 195', unit: 'mm' },
  { id: 'outlier', label: 'Outlier Demo', raw: '50, 55, 60, 62, 100', unit: 'marks' },
];

const SAMPLE_GRID: number[][] = [
  [68, 74, 81, 79],
  [55, 88, 92, 71],
  [84, 62, 76, 95],
];

const BROADCAST_BASE: number[][] = [
  [2200, 1800, 2100],
  [2400, 1950, 2250],
  [2150, 1850, 2000],
];

function computeQuantile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  if (sorted.length === 1) return sorted[0];
  const pos = (sorted.length + 1) * p - 1;
  const lo = Math.max(0, Math.floor(pos));
  const hi = Math.min(sorted.length - 1, lo + 1);
  const frac = pos - Math.floor(pos);
  if (pos <= 0) return sorted[0];
  if (pos >= sorted.length - 1) return sorted[sorted.length - 1];
  return sorted[lo] + frac * (sorted[hi] - sorted[lo]);
}

export const M17StatsNumpyLab: React.FC<M17StatsNumpyLabProps> = ({ onRunSnippet }) => {
  const [tab, setTab] = useState<LabTab>('stats');

  // Tab 1: Stats Lab state
  const [presetId, setPresetId] = useState<string>('scores');
  const [customNums, setCustomNums] = useState<string>(STATS_PRESETS[0].raw);
  const [studySlopeShift, setStudySlopeShift] = useState<number>(0);

  // Tab 2: NumPy Grid & Broadcasting state
  const [sliceMode, setSliceMode] = useState<SliceMode>('block');
  const [maskThreshold, setMaskThreshold] = useState<number>(75);
  const [broadcastMode, setBroadcastMode] = useState<BroadcastMode>('row');

  // Tab 3: Axis 0/1 & linalg state
  const [axisChoice, setAxisChoice] = useState<0 | 1>(0);
  const [aggOp, setAggOp] = useState<AxisAggOp>('mean');
  const [matA, setMatA] = useState<number>(4);
  const [matB, setMatB] = useState<number>(7);
  const [matC, setMatC] = useState<number>(2);
  const [matD, setMatD] = useState<number>(6);

  const parsedStats = useMemo(() => {
    const nums = customNums
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n));
    const safeNums = nums.length > 0 ? nums : [70, 80];
    const sorted = [...safeNums].sort((a, b) => a - b);
    const n = safeNums.length;
    const mean = safeNums.reduce((a, b) => a + b, 0) / n;
    const mid = Math.floor(n / 2);
    const median = n % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;

    const counts = new Map<number, number>();
    safeNums.forEach((v) => counts.set(v, (counts.get(v) ?? 0) + 1));
    const maxFreq = Math.max(...counts.values());
    const multimode = Array.from(counts.entries())
      .filter(([, c]) => c === maxFreq)
      .map(([v]) => v);

    const sqDiffSum = safeNums.reduce((acc, v) => acc + (v - mean) ** 2, 0);
    const pvariance = sqDiffSum / n;
    const pstdev = Math.sqrt(pvariance);
    const variance = n > 1 ? sqDiffSum / (n - 1) : null;
    const stdev = variance !== null ? Math.sqrt(variance) : null;
    const q1 = computeQuantile(sorted, 0.25);
    const q2 = median;
    const q3 = computeQuantile(sorted, 0.75);

    return { safeNums, sorted, n, mean, median, multimode, maxFreq, pvariance, pstdev, variance, stdev, q1, q2, q3 };
  }, [customNums]);

  const regressionData = useMemo(() => {
    const x = [2, 3, 4, 5, 6, 7];
    const y = x.map((h) => Math.round(37 + (7.5 + studySlopeShift) * h));
    const n = x.length;
    const meanX = x.reduce((a, b) => a + b, 0) / n;
    const meanY = y.reduce((a, b) => a + b, 0) / n;
    const sxy = x.reduce((a, xi, i) => a + (xi - meanX) * (y[i] - meanY), 0);
    const sxx = x.reduce((a, xi) => a + (xi - meanX) ** 2, 0);
    const syy = y.reduce((a, yi) => a + (yi - meanY) ** 2, 0);
    const slope = sxx ? sxy / sxx : 0;
    const intercept = meanY - slope * meanX;
    const r = sxx && syy ? sxy / Math.sqrt(sxx * syy) : 1;
    return { x, y, slope, intercept, r };
  }, [studySlopeShift]);

  const sliceDescription = useMemo(() => {
    const selected: number[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        const val = SAMPLE_GRID[r][c];
        const hit =
          (sliceMode === 'cell' && r === 1 && c === 2) ||
          (sliceMode === 'col0' && c === 0) ||
          (sliceMode === 'block' && r < 2 && c >= 1 && c < 3) ||
          (sliceMode === 'mask' && val >= maskThreshold);
        if (hit) selected.push(val);
      }
    }
    const expr =
      sliceMode === 'cell'
        ? 'grid[1, 2]'
        : sliceMode === 'col0'
          ? 'grid[:, 0]'
          : sliceMode === 'block'
            ? 'grid[0:2, 1:3]'
            : `grid[grid >= ${maskThreshold}]`;
    return { expr, selected };
  }, [sliceMode, maskThreshold]);

  const broadcastResult = useMemo(() => {
    if (broadcastMode === 'row') {
      const vec = [100, 150, 50];
      return {
        ok: true,
        vecLabel: 'np.array([100, 150, 50]) · shape (3,)',
        summary: 'Trailing dim 3 == 3 matches! Row vector stretches downwards across all 3 stall rows.',
        grid: BROADCAST_BASE.map((row) => row.map((v, c) => v + vec[c])),
      };
    }
    if (broadcastMode === 'col') {
      const col = [100, 200, -50];
      return {
        ok: true,
        vecLabel: 'np.array([[100], [200], [-50]]) · shape (3, 1)',
        summary: 'Size-1 column width stretches rightwards across all 3 produce columns.',
        grid: BROADCAST_BASE.map((row, r) => row.map((v) => v + col[r])),
      };
    }
    return {
      ok: false,
      vecLabel: 'np.array([10, 20]) · shape (2,)',
      summary: 'ValueError: operands could not be broadcast together with shapes (3, 3) and (2,) — 3 != 2 and neither is 1.',
      grid: null,
    };
  }, [broadcastMode]);

  const axisResults = useMemo(() => {
    if (aggOp === 'cumsum') {
      return {
        label: `np.cumsum(grid, axis=${axisChoice})`,
        shape: '(3, 4)',
        values:
          axisChoice === 0
            ? SAMPLE_GRID.map((row, r) =>
                row.map((_, c) =>
                  SAMPLE_GRID.slice(0, r + 1).reduce((s, rr) => s + rr[c], 0)
                )
              )
            : SAMPLE_GRID.map((row) => {
                let run = 0;
                return row.map((v) => {
                  run += v;
                  return run;
                });
              }),
      };
    }

    if (axisChoice === 0) {
      const cols = [0, 1, 2, 3].map((c) => SAMPLE_GRID.map((r) => r[c]));
      const out = cols.map((col) => {
        if (aggOp === 'sum') return col.reduce((a, b) => a + b, 0);
        if (aggOp === 'max') return Math.max(...col);
        return Number((col.reduce((a, b) => a + b, 0) / col.length).toFixed(1));
      });
      return { label: `np.${aggOp}(grid, axis=0)`, shape: '(4,)', values: [out] };
    }

    const out = SAMPLE_GRID.map((row) => {
      if (aggOp === 'sum') return row.reduce((a, b) => a + b, 0);
      if (aggOp === 'max') return Math.max(...row);
      return Number((row.reduce((a, b) => a + b, 0) / row.length).toFixed(1));
    });
    return { label: `np.${aggOp}(grid, axis=1)`, shape: '(3,)', values: [out] };
  }, [axisChoice, aggOp]);

  const det = matA * matD - matB * matC;
  const invMatrix =
    det !== 0
      ? [
          [Number((matD / det).toFixed(3)), Number((-matB / det).toFixed(3))],
          [Number((-matC / det).toFixed(3)), Number((matA / det).toFixed(3))],
        ]
      : null;

  return (
    <div className="space-y-3 text-xs">
      <SimulatedBadge
        compact
        why="Offline Statistics & NumPy Subset supports stdlib statistics + 1D/2D ndarray creation, slicing, boolean masks, broadcasting, axis=0/1, np.random, and 2x2/3x3 np.linalg."
        inRealPython="Install NumPy with `pip install numpy` for N-dimensional arrays, C-speed vectorisation across millions of elements, and full LAPACK linear algebra."
      />

      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center gap-1.5">
        {[
          { id: 'stats' as const, label: '1. Stats Lab & Regression', icon: Calculator },
          { id: 'grid' as const, label: '2. NumPy Grid & Broadcasting', icon: Grid3X3 },
          { id: 'axis' as const, label: '3. Axis 0/1, linalg & Charts', icon: BarChart3 },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-semibold transition-colors whitespace-nowrap shrink-0 ${
              tab === id
                ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)] border-[var(--accent-primary)]'
                : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[var(--accent-primary)]'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: STATS LAB */}
      {tab === 'stats' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-7 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-[var(--text-primary)]">
                Sorted Array &amp; Middle-Value Breakdown
              </span>
              <div className="flex flex-wrap gap-1">
                {STATS_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setPresetId(p.id);
                      setCustomNums(p.raw);
                    }}
                    className={`px-2 py-1 rounded border text-[11px] font-medium whitespace-nowrap shrink-0 ${
                      presetId === p.id
                        ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)] border-[var(--accent-primary)]'
                        : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                Numbers (comma-separated, try adding an outlier like 100 or 999):
              </span>
              <input
                type="text"
                value={customNums}
                onChange={(e) => {
                  setPresetId('custom');
                  setCustomNums(e.target.value);
                }}
                aria-label="Custom dataset numbers"
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono-tabular text-xs text-[var(--text-primary)]"
              />
            </label>

            {/* Sorted Array Tiles with Median highlighting */}
            <div className="space-y-1">
              <div className="text-[11px] text-[var(--text-muted)]">
                sorted(data) · {parsedStats.n} items · highlighted tile(s) form median:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {parsedStats.sorted.map((val, idx) => {
                  const mid = Math.floor(parsedStats.n / 2);
                  const isMedianCell =
                    parsedStats.n % 2 === 1 ? idx === mid : idx === mid - 1 || idx === mid;
                  return (
                    <div
                      key={`${idx}-${val}`}
                      className={`px-2.5 py-1.5 rounded-lg border font-mono-tabular text-center min-w-[42px] ${
                        isMedianCell
                          ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--accent-primary)] font-bold'
                          : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)]'
                      }`}
                    >
                      <div className="text-[9px] text-[var(--text-muted)]">#{idx}</div>
                      <div>{val}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Key Stats Summary Table */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
              {[
                { label: 'mean()', val: parsedStats.mean.toFixed(2) },
                { label: 'median()', val: parsedStats.median.toFixed(2) },
                { label: 'multimode()', val: parsedStats.multimode.join(', ') },
                {
                  label: 'stdev() [n-1]',
                  val: parsedStats.stdev !== null ? parsedStats.stdev.toFixed(2) : 'Need >=2',
                },
                { label: 'pstdev() [n]', val: parsedStats.pstdev.toFixed(2) },
                {
                  label: 'Q1 / Q2 / Q3',
                  val: `${parsedStats.q1.toFixed(1)} · ${parsedStats.q2.toFixed(1)} · ${parsedStats.q3.toFixed(1)}`,
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2"
                >
                  <div className="text-[10px] font-mono-tabular text-[var(--text-muted)]">{stat.label}</div>
                  <div className="font-mono-tabular font-bold text-[var(--text-primary)] mt-0.5">{stat.val}</div>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() =>
                  onRunSnippet(
                    `import statistics\ndata = [${parsedStats.safeNums.join(', ')}]\nprint("Mean:", round(statistics.mean(data), 2), "| Median:", statistics.median(data))\nprint("Multimode:", statistics.multimode(data))\nprint("Quartiles:", statistics.quantiles(data, n=4))\nprint("pstdev:", round(statistics.pstdev(data), 2))`
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-semibold hover:bg-[var(--accent-primary-hover)] whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Run Stats in Code Lab</span>
              </button>
            </div>
          </div>

          {/* Right: Linear Regression & Correlation Visual */}
          <div className="lg:col-span-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 flex flex-col justify-between gap-2.5">
            <div className="space-y-2">
              <div className="font-bold text-[var(--text-primary)]">
                Linear Regression (`y = slope * x + intercept`)
              </div>
              <label className="block space-y-1">
                <div className="flex justify-between text-[11px] font-mono-tabular text-[var(--text-secondary)]">
                  <span>Study Gain Factor</span>
                  <span>{(7.5 + studySlopeShift).toFixed(1)} marks / hr</span>
                </div>
                <input
                  type="range"
                  min={-4}
                  max={4}
                  step={0.5}
                  value={studySlopeShift}
                  onChange={(e) => setStudySlopeShift(Number(e.target.value))}
                  aria-label="Adjust regression slope"
                  className="w-full accent-[var(--accent-primary)]"
                />
              </label>

              <ChartRenderer
                spec={{
                  type: 'scatter',
                  x: regressionData.x,
                  y: regressionData.y,
                  title: `r = ${regressionData.r.toFixed(3)} · slope = ${regressionData.slope.toFixed(1)}`,
                  ylabel: 'Marks',
                }}
              />

              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 font-mono-tabular text-[11px] space-y-0.5">
                <div>correlation(hours, marks) = {regressionData.r.toFixed(3)}</div>
                <div>
                  fit.slope = {regressionData.slope.toFixed(2)} · fit.intercept = {regressionData.intercept.toFixed(2)}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onRunSnippet(
                  `import statistics\nhours = [${regressionData.x.join(', ')}]\nmarks = [${regressionData.y.join(', ')}]\nfit = statistics.linear_regression(hours, marks)\nprint("r =", round(statistics.correlation(hours, marks), 3))\nprint("slope =", round(fit.slope, 2), "intercept =", round(fit.intercept, 2))`
                )
              }
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] font-semibold hover:border-[var(--accent-primary)] whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Run Regression in Code Lab</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: NUMPY GRID, 2D SLICING & BROADCASTING */}
      {tab === 'grid' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          {/* Interactive 2D Slicing & Mask Grid */}
          <div className="lg:col-span-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-[var(--text-primary)]">
                2D Array Slicer · shape (3, 4)
              </span>
              <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                ndim = 2 · size = 12
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'cell' as const, label: 'grid[1, 2]' },
                { id: 'col0' as const, label: 'grid[:, 0]' },
                { id: 'block' as const, label: 'grid[0:2, 1:3]' },
                { id: 'mask' as const, label: `grid[grid >= ${maskThreshold}]` },
              ].map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setSliceMode(btn.id)}
                  className={`px-2.5 py-1 rounded-lg border font-mono-tabular text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                    sliceMode === btn.id
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)] border-[var(--accent-primary)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>

            {sliceMode === 'mask' && (
              <label className="block space-y-1">
                <div className="flex justify-between text-[11px] font-mono-tabular text-[var(--text-secondary)]">
                  <span>Boolean Mask Threshold</span>
                  <span>&gt;= {maskThreshold} marks</span>
                </div>
                <input
                  type="range"
                  min={55}
                  max={92}
                  step={5}
                  value={maskThreshold}
                  onChange={(e) => setMaskThreshold(Number(e.target.value))}
                  aria-label="Adjust boolean mask threshold"
                  className="w-full accent-[var(--accent-primary)]"
                />
              </label>
            )}

            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 space-y-1.5">
              <div className="grid grid-cols-5 gap-1.5 text-center font-mono-tabular text-[10px] text-[var(--text-muted)]">
                <span />
                <span>c0</span>
                <span>c1</span>
                <span>c2</span>
                <span>c3</span>
              </div>
              {SAMPLE_GRID.map((row, r) => (
                <div key={r} className="grid grid-cols-5 gap-1.5 items-center font-mono-tabular">
                  <span className="text-[10px] text-[var(--text-muted)] text-center">r{r}</span>
                  {row.map((val, c) => {
                    const hit =
                      (sliceMode === 'cell' && r === 1 && c === 2) ||
                      (sliceMode === 'col0' && c === 0) ||
                      (sliceMode === 'block' && r < 2 && c >= 1 && c < 3) ||
                      (sliceMode === 'mask' && val >= maskThreshold);
                    return (
                      <div
                        key={c}
                        className={`py-2 rounded border text-center font-bold transition-colors ${
                          hit
                            ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--accent-primary)]'
                            : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-muted)]'
                        }`}
                      >
                        {val}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 font-mono-tabular text-[11px]">
              <span className="text-[var(--text-muted)]">{sliceDescription.expr} -&gt; </span>
              <span className="font-bold text-[var(--text-primary)]">
                [{sliceDescription.selected.join(', ')}]
              </span>
            </div>
          </div>

          {/* Interactive Broadcasting Visualizer */}
          <div className="lg:col-span-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 flex flex-col justify-between gap-2.5">
            <div className="space-y-2.5">
              <div className="font-bold text-[var(--text-primary)]">
                Shape Broadcasting Explorer (prices shape `(3, 3)`)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'row' as const, label: '+ (3,) Row Stretch' },
                  { id: 'col' as const, label: '+ (3, 1) Col Stretch' },
                  { id: 'mismatch' as const, label: '+ (2,) Mismatch Error' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setBroadcastMode(opt.id)}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                      broadcastMode === opt.id
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)] border-[var(--accent-primary)]'
                        : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div
                className={`rounded-lg border p-2.5 flex items-start gap-2 ${
                  broadcastResult.ok
                    ? 'border-[var(--semantic-success)] bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)]'
                    : 'border-[var(--semantic-error)] bg-[var(--semantic-error-soft)] text-[var(--semantic-error-text)]'
                }`}
              >
                {broadcastResult.ok ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <div className="space-y-0.5">
                  <div className="font-mono-tabular font-bold">
                    {broadcastResult.ok ? 'VALID' : 'VALUEERROR'}: {broadcastResult.vecLabel}
                  </div>
                  <p className="text-[11px] m-0">{broadcastResult.summary}</p>
                </div>
              </div>

              {broadcastResult.grid && (
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 space-y-1 font-mono-tabular">
                  {broadcastResult.grid.map((row, r) => (
                    <div key={r} className="grid grid-cols-3 gap-1.5 text-center">
                      {row.map((val, c) => (
                        <div
                          key={c}
                          className="py-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] font-bold text-[var(--text-primary)]"
                        >
                          ₦{val}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() =>
                  onRunSnippet(
                    `import numpy as np\ngrid = np.array([[68, 74, 81, 79], [55, 88, 92, 71], [84, 62, 76, 95]])\nprint("Selected ${sliceDescription.expr}:", ${sliceDescription.expr})`
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-semibold hover:bg-[var(--accent-primary-hover)] whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Run Slice in Code Lab</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: AXIS 0/1, LINALG & SUPPORTED SUBSET */}
      {tab === 'axis' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          {/* Axis 0/1 Collapser */}
          <div className="lg:col-span-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 space-y-2.5">
            <div className="font-bold text-[var(--text-primary)]">
              Axis 0 (Down Rows) vs Axis 1 (Across Columns)
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {[0, 1].map((ax) => (
                <button
                  key={ax}
                  type="button"
                  onClick={() => setAxisChoice(ax as 0 | 1)}
                  className={`px-2.5 py-1 rounded-lg border font-mono-tabular text-[11px] font-semibold whitespace-nowrap ${
                    axisChoice === ax
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)] border-[var(--accent-primary)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                  }`}
                >
                  axis={ax} ({ax === 0 ? 'per column' : 'per row'})
                </button>
              ))}
              {(['sum', 'mean', 'max', 'cumsum'] as AxisAggOp[]).map((op) => (
                <button
                  key={op}
                  type="button"
                  onClick={() => setAggOp(op)}
                  className={`px-2 py-1 rounded border font-mono-tabular text-[11px] font-medium whitespace-nowrap ${
                    aggOp === op
                      ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)] border-[var(--accent-primary)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                  }`}
                >
                  {op}
                </button>
              ))}
            </div>

            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 space-y-1.5 font-mono-tabular">
              <div className="flex justify-between text-[11px] text-[var(--text-muted)]">
                <span>{axisResults.label}</span>
                <span>shape: {axisResults.shape}</span>
              </div>
              {axisResults.values.map((row, ri) => (
                <div
                  key={ri}
                  className="grid gap-1.5 text-center"
                  style={{ gridTemplateColumns: `repeat(${row.length}, minmax(0, 1fr))` }}
                >
                  {row.map((v, ci) => (
                    <div
                      key={ci}
                      className="py-1.5 rounded border border-[var(--semantic-success)]/50 bg-[var(--semantic-success-soft)] font-bold text-[var(--semantic-success-text)]"
                    >
                      {v}
                    </div>
                  ))}
                </div>
              ))}
            </div>

            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-[11px] text-[var(--text-secondary)] leading-relaxed">
              <strong className="text-[var(--text-primary)]">Offline NumPy Subset:</strong>{' '}
              <span className="font-mono-tabular">
                array · zeros · ones · full · eye · arange · linspace · reshape · flatten · sort · where · concatenate · vstack · hstack · cumsum · mean/std/min/max/sum(axis) · .T · @ · np.random · np.linalg.det/inv
              </span>
            </div>
          </div>

          {/* 2x2 Matrix Determinant / Inverse Calculator */}
          <div className="lg:col-span-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 flex flex-col justify-between gap-2.5">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[var(--text-primary)]">
                  2×2 `np.linalg.det` &amp; `np.linalg.inv` Lab
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMatA(4);
                    setMatB(7);
                    setMatC(2);
                    setMatD(6);
                  }}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px]"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 max-w-[220px]">
                {[
                  { label: 'a[0,0]', val: matA, set: setMatA },
                  { label: 'a[0,1]', val: matB, set: setMatB },
                  { label: 'a[1,0]', val: matC, set: setMatC },
                  { label: 'a[1,1]', val: matD, set: setMatD },
                ].map((cell) => (
                  <label key={cell.label} className="space-y-0.5">
                    <span className="text-[10px] font-mono-tabular text-[var(--text-muted)]">{cell.label}</span>
                    <input
                      type="number"
                      value={cell.val}
                      onChange={(e) => cell.set(Number(e.target.value) || 0)}
                      className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1 font-mono-tabular text-xs"
                    />
                  </label>
                ))}
              </div>

              <div
                className={`rounded-lg border p-2.5 font-mono-tabular text-[11px] ${
                  invMatrix
                    ? 'border-[var(--semantic-success)] bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)]'
                    : 'border-[var(--semantic-error)] bg-[var(--semantic-error-soft)] text-[var(--semantic-error-text)]'
                }`}
              >
                <div className="font-bold">np.linalg.det(M) = {det}</div>
                {invMatrix ? (
                  <div className="mt-1">
                    np.linalg.inv(M) = [[{invMatrix[0][0]}, {invMatrix[0][1]}], [{invMatrix[1][0]}, {invMatrix[1][1]}]]
                  </div>
                ) : (
                  <div className="mt-1">LinAlgError: Singular matrix (det == 0) has no inverse!</div>
                )}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() =>
                  onRunSnippet(
                    `import numpy as np\nmat = np.array([[${matA}, ${matB}], [${matC}, ${matD}]])\nprint("det =", np.linalg.det(mat))\nprint("inv =", np.linalg.inv(mat))`
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-semibold hover:bg-[var(--accent-primary-hover)] whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Run linalg in Code Lab</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
