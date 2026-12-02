import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Filter,
  GitMerge,
  MinusCircle,
  Play,
  Sparkles,
  Table2,
} from 'lucide-react';
import { ChartRenderer } from '../shared/ChartRenderer';
import { SimulatedBadge } from '../shared/SimulatedBadge';

interface M18PandasLabProps {
  onRunSnippet: (snippet: string) => void;
}

type LabTab = 'before-after' | 'merge-str' | 'cheatsheet';
type TransformOp = 'original' | 'filter' | 'select-sort' | 'clean' | 'groupby';

interface StudentRow {
  student: string;
  arm: string;
  maths: number | null;
  avg: number;
  note?: string;
}

const RAW_CLEAN_ROWS: Array<{
  student: string;
  arm: string;
  maths: number | null;
  english: number;
  duplicate?: boolean;
}> = [
  { student: 'Adaeze', arm: 'SS2A', maths: 88, english: 82 },
  { student: 'Tunde', arm: 'SS2A', maths: 72, english: 79 },
  { student: 'Chidi', arm: 'SS2B', maths: 91, english: 85 },
  { student: 'Zainab', arm: 'SS2B', maths: 84, english: 90 },
  { student: 'Emeka', arm: 'SS2A', maths: 67, english: 74 },
];

const DIRTY_INPUT_ROWS: Array<{
  student: string;
  date: string;
  score: number | null;
  isDup?: boolean;
}> = [
  { student: '  adaeze ', date: '2026-10-12', score: 88 },
  { student: 'TUNDE', date: '2026-10-12', score: null },
  { student: 'chidi', date: '2026-10-13', score: 91 },
  { student: '  adaeze ', date: '2026-10-12', score: 88, isDup: true },
  { student: 'Zainab', date: '2026-10-14', score: 79 },
];

const SALES_LEFT = [
  { stall: 'Mile 12', item: 'Garri', revenue: 24000 },
  { stall: 'Wuse II', item: 'Yam', revenue: 18500 },
  { stall: 'Jos', item: 'Tomato', revenue: 14000 },
];

const MANAGERS_RIGHT = [
  { stall: 'Mile 12', lead: 'Mrs Obi' },
  { stall: 'Wuse II', lead: 'Mallam Bello' },
];

export const M18PandasLab: React.FC<M18PandasLabProps> = ({ onRunSnippet }) => {
  const [tab, setTab] = useState<LabTab>('before-after');
  const [op, setOp] = useState<TransformOp>('filter');
  const [scoreCutoff, setScoreCutoff] = useState<number>(80);
  const [mergeHow, setMergeHow] = useState<'left' | 'inner'>('left');
  const [sampleText, setSampleText] = useState<string>('  adaeze_okafor  ');
  const [sampleDate, setSampleDate] = useState<string>('2026-10-12');

  const computedStudents: StudentRow[] = useMemo(
    () =>
      RAW_CLEAN_ROWS.map((r) => ({
        student: r.student,
        arm: r.arm,
        maths: r.maths,
        avg: Number((((r.maths ?? 0) + r.english) / 2).toFixed(1)),
      })),
    []
  );

  const mergedRows = useMemo(() => {
    const out: Array<{ stall: string; item: string; revenue: number; lead: string | null }> = [];
    for (const s of SALES_LEFT) {
      const m = MANAGERS_RIGHT.find((r) => r.stall === s.stall);
      if (m) {
        out.push({ ...s, lead: m.lead });
      } else if (mergeHow === 'left') {
        out.push({ ...s, lead: null });
      }
    }
    return out;
  }, [mergeHow]);

  const parsedDateParts = useMemo(() => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(sampleDate.trim());
    if (!m) return { valid: false, year: '—', month: '—', day: '—' };
    return { valid: true, year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) };
  }, [sampleDate]);

  const runActiveOpSnippet = () => {
    if (op === 'filter') {
      onRunSnippet(
        `import pandas as pd\ndf = pd.DataFrame({\n    "student": ["Adaeze", "Tunde", "Chidi", "Zainab", "Emeka"],\n    "arm": ["SS2A", "SS2A", "SS2B", "SS2B", "SS2A"],\n    "maths": [88, 72, 91, 84, 67],\n    "english": [82, 79, 85, 90, 74],\n})\ndf["avg"] = (df["maths"] + df["english"]) / 2\nfiltered = df[df["avg"] >= ${scoreCutoff}]\nprint(filtered)`
      );
      return;
    }
    if (op === 'select-sort') {
      onRunSnippet(
        `import pandas as pd\ndf = pd.DataFrame({\n    "student": ["Adaeze", "Tunde", "Chidi", "Zainab", "Emeka"],\n    "maths": [88, 72, 91, 84, 67],\n    "english": [82, 79, 85, 90, 74],\n})\ndf["avg"] = (df["maths"] + df["english"]) / 2\nprint(df[["student", "avg"]].sort_values(by="avg", ascending=False))`
      );
      return;
    }
    if (op === 'clean') {
      onRunSnippet(
        `import pandas as pd\ndirty = pd.DataFrame({\n    "student": ["  adaeze ", "TUNDE", "chidi", "  adaeze ", "Zainab"],\n    "date": ["2026-10-12", "2026-10-12", "2026-10-13", "2026-10-12", "2026-10-14"],\n    "score": [88, None, 91, 88, 79],\n})\ndirty["student"] = dirty["student"].str.strip().str.upper()\ncleaned = dirty.drop_duplicates(subset=["student", "date"]).fillna(86.0)\nprint(cleaned)`
      );
      return;
    }
    onRunSnippet(
      `import pandas as pd\ndf = pd.DataFrame({\n    "student": ["Adaeze", "Tunde", "Chidi", "Zainab", "Emeka"],\n    "arm": ["SS2A", "SS2A", "SS2B", "SS2B", "SS2A"],\n    "maths": [88, 72, 91, 84, 67],\n})\nsummary = df.groupby("arm").agg({"maths": "mean"})\nprint(summary)\nsummary.plot(kind="bar", x="arm", y="maths", title="Mean Maths Score by Class Arm")`
    );
  };

  return (
    <div className="space-y-3 text-xs">
      <SimulatedBadge
        compact
        why="Offline pandas Subset supports Series, DataFrame, read_csv/to_csv via Virtual FS, head/info/describe, loc/iloc/query, isna/fillna/dropna/drop_duplicates, .str/.dt, groupby/pivot_table, merge/concat, and .plot()."
        inRealPython="Install real pandas (`pip install pandas`) to process gigabyte-scale CSV, Excel, Parquet, and SQL datasets backed by NumPy/PyArrow."
      />

      {/* Tab Switcher */}
      <div className="flex flex-wrap items-center gap-1.5">
        {[
          { id: 'before-after' as const, label: '1. Spreadsheet Before / After', icon: Table2 },
          { id: 'merge-str' as const, label: '2. merge(), .str & .dt Lab', icon: GitMerge },
          { id: 'cheatsheet' as const, label: '3. Supported Subset Reference', icon: BookOpen },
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

      {/* TAB 1: SPREADSHEET BEFORE / AFTER ANIMATOR */}
      {tab === 'before-after' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'filter' as const, label: 'Filter (>= cutoff)', icon: Filter },
                { id: 'select-sort' as const, label: 'Select & Sort', icon: Table2 },
                { id: 'clean' as const, label: 'Clean Dirty Data', icon: Sparkles },
                { id: 'groupby' as const, label: 'groupby("arm") + Chart', icon: CheckCircle2 },
                { id: 'original' as const, label: 'Original Sheet', icon: Table2 },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setOp(id)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                    op === id
                      ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)] border-[var(--accent-primary)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={runActiveOpSnippet}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] text-xs font-semibold hover:bg-[var(--accent-primary-hover)] whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Run Operation in Code Lab</span>
            </button>
          </div>

          {op === 'filter' && (
            <label className="block rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 space-y-1">
              <div className="flex justify-between font-mono-tabular text-[11px]">
                <span>Mask rule: df[df[&quot;avg&quot;] &gt;= {scoreCutoff}]</span>
                <span>{computedStudents.filter((r) => r.avg >= scoreCutoff).length} of 5 kept</span>
              </div>
              <input
                type="range"
                min={65}
                max={90}
                step={5}
                value={scoreCutoff}
                onChange={(e) => setScoreCutoff(Number(e.target.value))}
                aria-label="Adjust score filter cutoff"
                className="w-full accent-[var(--accent-primary)]"
              />
            </label>
          )}

          {op === 'clean' ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {/* Before (Dirty) */}
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 space-y-2">
                <div className="font-bold text-[var(--text-primary)]">
                  Before: Raw Dirty Attendance Sheet (5 rows)
                </div>
                <table className="w-full font-mono-tabular text-[11px] border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] text-left">
                      <th className="py-1 pr-2">student</th>
                      <th className="py-1 pr-2">date</th>
                      <th className="py-1 text-right">score</th>
                      <th className="py-1 text-right">issue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DIRTY_INPUT_ROWS.map((r, idx) => (
                      <tr key={idx} className="border-b border-[var(--border-subtle)] last:border-b-0">
                        <td className="py-1.5 pr-2 text-[var(--text-primary)]">&quot;{r.student}&quot;</td>
                        <td className="py-1.5 pr-2 text-[var(--text-secondary)]">{r.date}</td>
                        <td className="py-1.5 text-right text-[var(--semantic-warning-text)] font-semibold">
                          {r.score === null ? 'NaN' : r.score}
                        </td>
                        <td className="py-1.5 text-right text-[10px] text-[var(--semantic-error-text)]">
                          {r.isDup ? 'Duplicate' : r.score === null ? 'Missing' : r.student.trim() !== r.student ? 'Spaces' : 'Case'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* After (Cleaned) */}
              <div className="rounded-xl border border-[var(--semantic-success)]/50 bg-[var(--bg-canvas)] p-3 space-y-2">
                <div className="font-bold text-[var(--semantic-success-text)]">
                  After: strip().upper() + drop_duplicates() + fillna(86.0)
                </div>
                <table className="w-full font-mono-tabular text-[11px] border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] text-left">
                      <th className="py-1 pr-2">student</th>
                      <th className="py-1 pr-2">month</th>
                      <th className="py-1 text-right">score</th>
                      <th className="py-1 text-right">state</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DIRTY_INPUT_ROWS.filter((r) => !r.isDup).map((r, idx) => (
                      <tr key={idx} className="border-b border-[var(--border-subtle)] last:border-b-0">
                        <td className="py-1.5 pr-2 font-semibold text-[var(--text-primary)]">
                          {r.student.trim().toUpperCase()}
                        </td>
                        <td className="py-1.5 pr-2 text-[var(--text-secondary)]">10</td>
                        <td className="py-1.5 text-right font-bold text-[var(--semantic-success-text)]">
                          {r.score === null ? '86.0' : r.score}
                        </td>
                        <td className="py-1.5 text-right text-[10px] text-[var(--semantic-success-text)]">
                          {r.score === null ? 'Filled' : 'Clean'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {/* Before */}
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 space-y-2">
                <div className="font-bold text-[var(--text-primary)]">
                  Before: School Term DataFrame (`5 rows × 4 cols`)
                </div>
                <table className="w-full font-mono-tabular text-[11px] border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] text-left">
                      <th className="py-1 pr-2">student</th>
                      <th className="py-1 pr-2">arm</th>
                      <th className="py-1 pr-2 text-right">maths</th>
                      <th className="py-1 text-right">avg</th>
                      <th className="py-1 text-right">mask</th>
                    </tr>
                  </thead>
                  <tbody>
                    {computedStudents.map((r) => {
                      const kept = op !== 'filter' || r.avg >= scoreCutoff;
                      return (
                        <tr
                          key={r.student}
                          className={`border-b border-[var(--border-subtle)] last:border-b-0 ${
                            kept ? '' : 'opacity-45 line-through'
                          }`}
                        >
                          <td className="py-1.5 pr-2 font-semibold text-[var(--text-primary)]">{r.student}</td>
                          <td className="py-1.5 pr-2 text-[var(--text-secondary)]">{r.arm}</td>
                          <td className="py-1.5 pr-2 text-right">{r.maths}</td>
                          <td className="py-1.5 text-right font-semibold">{r.avg}</td>
                          <td className="py-1.5 text-right">
                            {kept ? (
                              <span className="inline-flex items-center gap-0.5 text-[10px] text-[var(--semantic-success-text)]">
                                <CheckCircle2 className="w-3 h-3" />
                                True
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-0.5 text-[10px] text-[var(--semantic-error-text)]">
                                <MinusCircle className="w-3 h-3" />
                                False
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* After */}
              <div className="rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--bg-canvas)] p-3 space-y-2">
                <div className="font-bold text-[var(--accent-primary)]">
                  {op === 'original'
                    ? 'After: Unchanged (df.copy())'
                    : op === 'filter'
                      ? `After: df[df["avg"] >= ${scoreCutoff}]`
                      : op === 'select-sort'
                        ? 'After: df[["student", "avg"]].sort_values("avg", ascending=False)'
                        : 'After: df.groupby("arm").agg({"maths": "mean"})'}
                </div>

                {op === 'groupby' ? (
                  <div className="space-y-2">
                    <table className="w-full font-mono-tabular text-[11px] border-collapse">
                      <thead>
                        <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] text-left">
                          <th className="py-1 pr-2">arm (group key)</th>
                          <th className="py-1 pr-2 text-right">count</th>
                          <th className="py-1 text-right">maths mean</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-[var(--border-subtle)]">
                          <td className="py-1.5 pr-2 font-bold text-[var(--text-primary)]">SS2A</td>
                          <td className="py-1.5 pr-2 text-right">3</td>
                          <td className="py-1.5 text-right font-bold text-[var(--semantic-success-text)]">75.7</td>
                        </tr>
                        <tr>
                          <td className="py-1.5 pr-2 font-bold text-[var(--text-primary)]">SS2B</td>
                          <td className="py-1.5 pr-2 text-right">2</td>
                          <td className="py-1.5 text-right font-bold text-[var(--semantic-success-text)]">87.5</td>
                        </tr>
                      </tbody>
                    </table>
                    <ChartRenderer
                      spec={{
                        type: 'bar',
                        x: ['SS2A', 'SS2B'],
                        y: [75.7, 87.5],
                        title: 'Mean Maths by Class Arm',
                        ylabel: 'Marks',
                      }}
                    />
                  </div>
                ) : (
                  <table className="w-full font-mono-tabular text-[11px] border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] text-left">
                        <th className="py-1 pr-2">student</th>
                        {op !== 'select-sort' && <th className="py-1 pr-2">arm</th>}
                        {op !== 'select-sort' && <th className="py-1 pr-2 text-right">maths</th>}
                        <th className="py-1 text-right">avg</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(op === 'select-sort'
                        ? [...computedStudents].sort((a, b) => b.avg - a.avg)
                        : op === 'filter'
                          ? computedStudents.filter((r) => r.avg >= scoreCutoff)
                          : computedStudents
                      ).map((r) => (
                        <tr key={r.student} className="border-b border-[var(--border-subtle)] last:border-b-0">
                          <td className="py-1.5 pr-2 font-semibold text-[var(--text-primary)]">{r.student}</td>
                          {op !== 'select-sort' && <td className="py-1.5 pr-2 text-[var(--text-secondary)]">{r.arm}</td>}
                          {op !== 'select-sort' && <td className="py-1.5 pr-2 text-right">{r.maths}</td>}
                          <td className="py-1.5 text-right font-bold text-[var(--accent-primary)]">{r.avg}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MERGE, .STR & .DT ACCESSOR LAB */}
      {tab === 'merge-str' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          {/* Left: pd.merge join visualizer */}
          <div className="lg:col-span-7 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-[var(--text-primary)]">
                `pd.merge(sales, managers, on=&quot;stall&quot;, how=&quot;{mergeHow}&quot;)`
              </span>
              <div className="flex gap-1">
                {(['left', 'inner'] as const).map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setMergeHow(h)}
                    className={`px-2.5 py-1 rounded border font-mono-tabular text-[11px] font-semibold whitespace-nowrap ${
                      mergeHow === h
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)] border-[var(--accent-primary)]'
                        : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                    }`}
                  >
                    how=&quot;{h}&quot;
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono-tabular text-[11px]">
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2">
                <div className="text-[10px] font-bold text-[var(--text-muted)] mb-1">sales (Left · 3 rows)</div>
                {SALES_LEFT.map((s) => (
                  <div key={s.stall} className="flex justify-between py-0.5">
                    <span>{s.stall} · {s.item}</span>
                    <span>₦{s.revenue}</span>
                  </div>
                ))}
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2">
                <div className="text-[10px] font-bold text-[var(--text-muted)] mb-1">managers (Right · 2 rows)</div>
                {MANAGERS_RIGHT.map((m) => (
                  <div key={m.stall} className="flex justify-between py-0.5">
                    <span>{m.stall}</span>
                    <span>{m.lead}</span>
                  </div>
                ))}
                <div className="text-[10px] text-[var(--semantic-warning-text)] pt-1">
                  Note: &quot;Jos&quot; has no match in managers
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-[var(--accent-primary)]/40 bg-[var(--bg-surface)] p-2.5 font-mono-tabular text-[11px]">
              <div className="font-bold text-[var(--accent-primary)] mb-1">
                Joined Output ({mergedRows.length} rows)
              </div>
              {mergedRows.map((row) => (
                <div key={row.stall} className="flex justify-between py-0.5 border-b border-[var(--border-subtle)] last:border-b-0">
                  <span>{row.stall} ({row.item})</span>
                  <span className={row.lead ? 'text-[var(--semantic-success-text)] font-bold' : 'text-[var(--semantic-warning-text)]'}>
                    {row.lead ?? 'None / NaN (unmatched)'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: .str and .dt accessor sandbox */}
          <div className="lg:col-span-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 flex flex-col justify-between gap-2.5">
            <div className="space-y-2.5">
              <div className="font-bold text-[var(--text-primary)]">
                Series `.str` &amp; `.dt` Accessors
              </div>

              <label className="block space-y-1">
                <span className="text-[11px] font-mono-tabular text-[var(--text-secondary)]">s.str sample text:</span>
                <input
                  type="text"
                  value={sampleText}
                  onChange={(e) => setSampleText(e.target.value)}
                  className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono-tabular text-xs"
                />
              </label>

              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 font-mono-tabular text-[11px] space-y-0.5">
                <div>.str.strip() -&gt; &quot;{sampleText.trim()}&quot;</div>
                <div>.str.upper() -&gt; &quot;{sampleText.trim().toUpperCase()}&quot;</div>
                <div>.str.len() -&gt; {sampleText.trim().length}</div>
                <div>.str.contains(&quot;ada&quot;) -&gt; {String(sampleText.toLowerCase().includes('ada'))}</div>
              </div>

              <label className="block space-y-1">
                <span className="text-[11px] font-mono-tabular text-[var(--text-secondary)]">pd.to_datetime(...).dt sample:</span>
                <input
                  type="text"
                  value={sampleDate}
                  onChange={(e) => setSampleDate(e.target.value)}
                  placeholder="YYYY-MM-DD"
                  className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono-tabular text-xs"
                />
              </label>

              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 font-mono-tabular text-[11px]">
                .dt.year = {parsedDateParts.year} · .dt.month = {parsedDateParts.month} · .dt.day = {parsedDateParts.day}
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onRunSnippet(
                  `import pandas as pd\ns = pd.Series(["${sampleText.replace(/"/g, '\\"')}"])\nprint("Cleaned:", s.str.strip().str.upper())\nd = pd.to_datetime(pd.Series(["${sampleDate.replace(/"/g, '\\"')}"]))\nprint("Year/Month/Day:", d.dt.year.tolist(), d.dt.month.tolist(), d.dt.day.tolist())`
                )
              }
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-semibold hover:bg-[var(--accent-primary-hover)] whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Run .str &amp; .dt in Code Lab</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: SUPPORTED SUBSET CHEAT CARD */}
      {tab === 'cheatsheet' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 space-y-1.5">
            <div className="font-bold text-[var(--text-primary)]">Inspection, Indexing &amp; Cleaning Subset</div>
            <ul className="list-disc pl-4 space-y-1 text-[11px] font-mono-tabular text-[var(--text-secondary)] m-0">
              <li>pd.DataFrame(...), pd.Series(...), pd.read_csv(path), df.to_csv(path)</li>
              <li>df.head(), df.tail(), df.shape, df.columns, df.index, df.dtypes, df.info(), df.describe()</li>
              <li>df[col], df[[cols]], df[mask], df.query(expr), df.loc[rows, cols], df.iloc[r, c]</li>
              <li>df.isna(), df.fillna(val), df.dropna(), df.drop_duplicates(subset=...)</li>
              <li>df.rename(columns=...), df.drop(columns=...), df.sort_values(by=..., ascending=...)</li>
            </ul>
          </div>
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 space-y-1.5">
            <div className="font-bold text-[var(--text-primary)]">Grouping, Joins, Accessors &amp; Plotting</div>
            <ul className="list-disc pl-4 space-y-1 text-[11px] font-mono-tabular text-[var(--text-secondary)] m-0">
              <li>Series arithmetic (+, -, *, /, ==, &gt;=, &lt;=) &amp; s.apply(fn)</li>
              <li>s.value_counts(), s.str.strip/upper/lower/len/contains/replace</li>
              <li>pd.to_datetime(s) + .dt.year / .dt.month / .dt.day</li>
              <li>df.groupby(col).mean() / .sum() / .min() / .max() / .count() / .agg(&#123;...&#125;)</li>
              <li>df.pivot_table(index=..., values=..., aggfunc=...), pd.merge(a, b, on=..., how=...), pd.concat([...])</li>
              <li>df.plot(kind=&quot;bar&quot;|&quot;line&quot;|&quot;scatter&quot;, x=..., y=..., title=...)</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
