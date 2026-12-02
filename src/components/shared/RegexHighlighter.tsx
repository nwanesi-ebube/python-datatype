import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';

interface RegexHighlighterProps {
  initialPattern?: string;
  initialText?: string;
}

const TOKEN_GUIDE: Array<{ token: string; meaning: string }> = [
  { token: '\\d', meaning: 'Any digit 0–9' },
  { token: '\\w', meaning: 'Letter, digit, or _' },
  { token: '\\s', meaning: 'Space, tab, or newline' },
  { token: '+', meaning: '1 or more times' },
  { token: '*', meaning: '0 or more times' },
  { token: '?', meaning: '0 or 1 time (optional)' },
  { token: '(...)', meaning: 'Capture group' },
  { token: '^ / $', meaning: 'Start / end of string' },
];

export const RegexHighlighter: React.FC<RegexHighlighterProps> = ({
  initialPattern = '(0[789][01]\\d)-(\\d{4}-\\d{4})',
  initialText = 'Call Chidi on 0803-1234-5678 or Ada on 0812-9876-5432.',
}) => {
  const [pattern, setPattern] = useState(initialPattern);
  const [text, setText] = useState(initialText);
  const [ignoreCase, setIgnoreCase] = useState(false);

  const analysis = useMemo(() => {
    if (!pattern) return { segments: [{ text, matched: false, groups: [] as string[] }], count: 0, error: null };
    try {
      const jsPat = pattern
        .replace(/\(\?P<([A-Za-z_]\w*)>/g, '(?<$1>')
        .replace(/\(\?P=([A-Za-z_]\w*)\)/g, '\\k<$1>');
      const re = new RegExp(jsPat, ignoreCase ? 'gi' : 'g');
      const segments: Array<{ text: string; matched: boolean; groups: string[] }> = [];
      let lastIdx = 0;
      let count = 0;
      let m: RegExpExecArray | null;
      let guard = 0;
      while ((m = re.exec(text)) !== null && guard++ < 200) {
        if (m.index > lastIdx) {
          segments.push({ text: text.slice(lastIdx, m.index), matched: false, groups: [] });
        }
        segments.push({ text: m[0], matched: true, groups: m.slice(1).map((g) => g ?? '') });
        lastIdx = m.index + m[0].length;
        count++;
        if (m[0] === '') re.lastIndex++;
      }
      if (lastIdx < text.length) {
        segments.push({ text: text.slice(lastIdx), matched: false, groups: [] });
      }
      return { segments, count, error: null };
    } catch (err) {
      return {
        segments: [{ text, matched: false, groups: [] }],
        count: 0,
        error: err instanceof Error ? err.message : 'Invalid regex pattern',
      };
    }
  }, [pattern, text, ignoreCase]);

  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 space-y-2.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
          <Search className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
          <span>Regex Pattern Tester</span>
        </div>
        <label className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)] cursor-pointer">
          <input
            type="checkbox"
            checked={ignoreCase}
            onChange={(e) => setIgnoreCase(e.target.checked)}
          />
          <span>re.IGNORECASE</span>
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <label className="space-y-1">
          <span className="text-[11px] font-medium text-[var(--text-muted)]">Pattern (raw string r"...")</span>
          <input
            type="text"
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] font-mono-tabular text-xs"
          />
        </label>
        <label className="space-y-1">
          <span className="text-[11px] font-medium text-[var(--text-muted)]">Test Text</span>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] font-mono-tabular text-xs"
          />
        </label>
      </div>

      {analysis.error ? (
        <div className="rounded-lg bg-[var(--semantic-error-soft)] text-[var(--semantic-error-text)] px-2.5 py-1.5">
          Pattern error: {analysis.error}
        </div>
      ) : (
        <div className="space-y-1.5">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 font-mono-tabular leading-relaxed">
            {analysis.segments.map((seg, i) =>
              seg.matched ? (
                <mark
                  key={i}
                  title={seg.groups.length > 0 ? `Groups: ${seg.groups.join(', ')}` : 'Match'}
                  className="rounded px-0.5 bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)] border border-[var(--semantic-success)]/50 font-semibold"
                >
                  {seg.text}
                </mark>
              ) : (
                <span key={i}>{seg.text}</span>
              )
            )}
          </div>
          <div className="text-[11px] text-[var(--text-muted)]">
            Found <strong>{analysis.count}</strong> match{analysis.count === 1 ? '' : 'es'}. Hover a green match to preview capture groups.
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-1.5 pt-1 border-t border-[var(--border-subtle)]">
        {TOKEN_GUIDE.map((t) => (
          <span
            key={t.token}
            className="px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[11px]"
          >
            <code className="font-mono-tabular font-bold text-[var(--accent-soft-text)]">{t.token}</code>{' '}
            <span className="text-[var(--text-muted)]">{t.meaning}</span>
          </span>
        ))}
      </div>
    </div>
  );
};
