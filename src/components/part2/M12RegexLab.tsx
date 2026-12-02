import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Layers, Play, RotateCcw, Search, Sparkles } from 'lucide-react';

interface M12RegexLabProps {
  onRunSnippet: (snippet: string) => void;
}

interface TokenInfo {
  token: string;
  meaning: string;
}

const REGEX_PRESETS = [
  {
    id: 'ng-phone',
    label: 'Nigerian Phone (+234 / 080)',
    pattern: '(?P<prefix>\\+234|0)(?P<net>[789][01]\\d)(?P<rest>\\d{7})',
    text: 'Parent 1: 08031234567 | Parent 2: +2348129876543 | Bad: 0601234',
  },
  {
    id: 'naira-price',
    label: 'Naira Prices (?<=₦)',
    pattern: '(?<=₦)\\d+(?:\\.\\d{2})?',
    text: 'Yam ₦1200, Plantain ₦1850.50, Delivery ₦500 (Discount 20%)',
  },
  {
    id: 'jamb-code',
    label: 'Exam ID & Named Groups',
    pattern: '(?P<board>WAEC|JAMB)-(?P<year>\\d{4})-(?P<seat>\\d{4})',
    text: 'Assigned: JAMB-2026-4812 and WAEC-2026-9031.',
  },
  {
    id: 'lazy-tags',
    label: 'Greedy vs Lazy Tags (*?)',
    pattern: '<b>(?P<item>.+?)</b>',
    text: 'Basket: <b>Yam</b>, <b>Palm Oil</b>, <b>Garri</b>',
  },
];

const CHEAT_TOKENS: TokenInfo[] = [
  { token: '\\d', meaning: 'Any digit 0–9' },
  { token: '\\w', meaning: 'Word char (letter, digit, _)' },
  { token: '\\s', meaning: 'Whitespace (space, tab, newline)' },
  { token: '.', meaning: 'Any character (except newline)' },
  { token: '^ / $', meaning: 'Start / end of string' },
  { token: '\\b', meaning: 'Word boundary edge' },
  { token: '*', meaning: '0 or more times (greedy)' },
  { token: '+', meaning: '1 or more times (greedy)' },
  { token: '?', meaning: '0 or 1 time (or makes quantifier lazy: +?)' },
  { token: '{n,m}', meaning: 'Between n and m repetitions' },
  { token: '[abc]', meaning: 'Character set (a, b, or c)' },
  { token: '(?P<name>...)', meaning: 'Python named capture group' },
  { token: '(?<=...)', meaning: 'Positive lookbehind (must precede)' },
  { token: '(?=...)', meaning: 'Positive lookahead (must follow)' },
];

function explainRegexTokens(pat: string): TokenInfo[] {
  const tokens: TokenInfo[] = [];
  let i = 0;
  while (i < pat.length) {
    if (pat.startsWith('(?P<', i)) {
      const end = pat.indexOf('>', i + 4);
      if (end !== -1) {
        const name = pat.slice(i + 4, end);
        tokens.push({ token: `(?P<${name}>`, meaning: `Start named group '${name}'` });
        i = end + 1;
        continue;
      }
    }
    if (pat.startsWith('(?P=', i)) {
      const end = pat.indexOf(')', i + 4);
      if (end !== -1) {
        const name = pat.slice(i + 4, end);
        tokens.push({ token: `(?P=${name})`, meaning: `Backreference: repeat text matched by '${name}'` });
        i = end + 1;
        continue;
      }
    }
    if (pat.startsWith('(?<=', i)) {
      tokens.push({ token: '(?<=', meaning: 'Positive lookbehind: assert prefix without capturing it' });
      i += 4;
      continue;
    }
    if (pat.startsWith('(?:', i)) {
      tokens.push({ token: '(?:', meaning: 'Non-capturing group (groups without saving)' });
      i += 3;
      continue;
    }
    if (pat[i] === '\\' && i + 1 < pat.length) {
      const pair = pat.slice(i, i + 2);
      const map: Record<string, string> = {
        '\\d': 'Any digit (0–9)',
        '\\D': 'Any non-digit character',
        '\\w': 'Word character (A–Z, a–z, 0–9, _)',
        '\\W': 'Any non-word character',
        '\\s': 'Whitespace (space, tab, newline)',
        '\\b': 'Word boundary',
        '\\+': 'Literal plus sign "+"',
        '\\.': 'Literal dot "."',
      };
      tokens.push({ token: pair, meaning: map[pair] ?? `Escaped literal '${pat[i + 1]}'` });
      i += 2;
      continue;
    }
    if (pat[i] === '[' && pat.indexOf(']', i + 1) !== -1) {
      const end = pat.indexOf(']', i + 1);
      const cls = pat.slice(i, end + 1);
      tokens.push({ token: cls, meaning: `Character set matching one char from ${cls}` });
      i = end + 1;
      continue;
    }
    if (pat[i] === '{') {
      const end = pat.indexOf('}', i + 1);
      if (end !== -1) {
        const q = pat.slice(i, end + 1);
        tokens.push({ token: q, meaning: `Repeat previous token ${q.slice(1, -1)} time(s)` });
        i = end + 1;
        continue;
      }
    }
    const ch = pat[i];
    const singles: Record<string, string> = {
      '^': 'Anchor: start of text',
      '$': 'Anchor: end of text',
      '+': 'Quantifier: 1 or more times',
      '*': 'Quantifier: 0 or more times',
      '?': pat[i - 1] === '+' || pat[i - 1] === '*' ? 'Makes quantifier LAZY (shortest match)' : 'Optional (0 or 1 time)',
      '|': 'Alternation (OR between left and right)',
      '(': 'Start capture group',
      ')': 'End group',
      '.': 'Wildcard: any character except newline',
    };
    if (singles[ch]) {
      tokens.push({ token: ch, meaning: singles[ch] });
    } else {
      tokens.push({ token: ch, meaning: `Literal character '${ch}'` });
    }
    i += 1;
  }
  return tokens;
}

const GROUP_STYLES = [
  'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-soft-text)]',
  'border-[var(--semantic-success)] bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)]',
  'border-[var(--semantic-warning)] bg-[var(--semantic-warning-soft)] text-[var(--semantic-warning-text)]',
];

export const M12RegexLab: React.FC<M12RegexLabProps> = ({ onRunSnippet }) => {
  const [pattern, setPattern] = useState(REGEX_PRESETS[0].pattern);
  const [text, setText] = useState(REGEX_PRESETS[0].text);
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [multiline, setMultiline] = useState(false);
  const [hoveredTokenIdx, setHoveredTokenIdx] = useState<number | null>(null);
  const [scanCursor, setScanCursor] = useState<number>(0);

  const tokens = useMemo(() => explainRegexTokens(pattern), [pattern]);

  const evaluation = useMemo(() => {
    if (!pattern) {
      return {
        segments: [{ text, matched: false, idx: -1 }],
        matches: [] as Array<{ text: string; start: number; end: number; groups: string[]; named: Record<string, string> }>,
        error: null as string | null,
      };
    }
    try {
      const jsPat = pattern
        .replace(/\(\?P<([A-Za-z_]\w*)>/g, '(?<$1>')
        .replace(/\(\?P=([A-Za-z_]\w*)\)/g, '\\k<$1>');
      let flags = 'g';
      if (ignoreCase) flags += 'i';
      if (multiline) flags += 'm';
      const re = new RegExp(jsPat, flags);

      const segments: Array<{ text: string; matched: boolean; idx: number }> = [];
      const matches: Array<{ text: string; start: number; end: number; groups: string[]; named: Record<string, string> }> = [];
      let lastIdx = 0;
      let m: RegExpExecArray | null;
      let guard = 0;
      while ((m = re.exec(text)) !== null && guard++ < 200) {
        if (m.index > lastIdx) {
          segments.push({ text: text.slice(lastIdx, m.index), matched: false, idx: -1 });
        }
        const named: Record<string, string> = {};
        if (m.groups) {
          for (const [k, v] of Object.entries(m.groups)) {
            named[k] = v ?? '';
          }
        }
        matches.push({
          text: m[0],
          start: m.index,
          end: m.index + m[0].length,
          groups: m.slice(1).map((g) => g ?? ''),
          named,
        });
        segments.push({ text: m[0], matched: true, idx: matches.length - 1 });
        lastIdx = m.index + m[0].length;
        if (m[0] === '') re.lastIndex++;
      }
      if (lastIdx < text.length) {
        segments.push({ text: text.slice(lastIdx), matched: false, idx: -1 });
      }
      return { segments, matches, error: null };
    } catch (err) {
      return {
        segments: [{ text, matched: false, idx: -1 }],
        matches: [],
        error: err instanceof Error ? err.message : 'Invalid regular expression',
      };
    }
  }, [pattern, text, ignoreCase, multiline]);

  const clampedCursor = Math.min(scanCursor, Math.max(0, text.length - 1));
  const cursorMatch = evaluation.matches.find((m) => clampedCursor >= m.start && clampedCursor < Math.max(m.end, m.start + 1));

  return (
    <div className="space-y-4 text-xs">
      {/* Section 1: Live Regex Lab & Python Named-Group Highlighter */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-bold text-sm text-[var(--text-primary)]">
            <Search className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>Regex Lab (Python-Compatible Syntax)</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-1.5 cursor-pointer font-medium">
              <input
                type="checkbox"
                checked={ignoreCase}
                onChange={(e) => setIgnoreCase(e.target.checked)}
                className="accent-[var(--accent-primary)]"
              />
              <span className="font-mono-tabular">re.I</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer font-medium">
              <input
                type="checkbox"
                checked={multiline}
                onChange={(e) => setMultiline(e.target.checked)}
                className="accent-[var(--accent-primary)]"
              />
              <span className="font-mono-tabular">re.M</span>
            </label>
            <button
              type="button"
              onClick={() =>
                onRunSnippet(
                  `import re\n\npat = r${JSON.stringify(pattern)}\ntext = ${JSON.stringify(text)}\nfor i, m in enumerate(re.finditer(pat, text${ignoreCase ? ', flags=re.IGNORECASE' : ''}), 1):\n    print(f"Match {i}:", repr(m.group(0)), "| span:", m.span(), "| groups:", m.groupdict() or m.groups())`
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-semibold hover:bg-[var(--accent-primary-hover)] whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Run in Editor</span>
            </button>
          </div>
        </div>

        {/* Preset Switcher */}
        <div className="flex flex-wrap gap-1.5">
          {REGEX_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setPattern(p.pattern);
                setText(p.text);
                setScanCursor(0);
              }}
              className={`px-2.5 py-1 rounded-lg border font-semibold whitespace-nowrap ${
                pattern === p.pattern
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-soft-text)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
          <label className="space-y-1">
            <span className="font-semibold text-[var(--text-secondary)]">Raw Pattern r&quot;...&quot;</span>
            <input
              type="text"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] font-mono-tabular text-xs"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-[var(--text-secondary)]">Sample Input String</span>
            <input
              type="text"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setScanCursor(0);
              }}
              className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] font-mono-tabular text-xs"
            />
          </label>
        </div>

        {/* Highlighted Live Output */}
        {evaluation.error ? (
          <div className="rounded-lg border border-[var(--semantic-error)] bg-[var(--semantic-error-soft)] text-[var(--semantic-error-text)] p-2.5 font-mono-tabular">
            Pattern Syntax Error: {evaluation.error}
          </div>
        ) : (
          <div className="space-y-2">
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 font-mono-tabular leading-relaxed break-words">
              {evaluation.segments.map((seg, i) =>
                seg.matched ? (
                  <mark
                    key={i}
                    className="rounded px-1 py-0.5 bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)] border border-[var(--semantic-success)]/60 font-bold"
                  >
                    {seg.text || '""'}
                  </mark>
                ) : (
                  <span key={i}>{seg.text}</span>
                )
              )}
            </div>

            {evaluation.matches.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {evaluation.matches.map((m, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 font-mono-tabular text-[11px] space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2 font-bold">
                      <span>Match #{idx + 1}: &quot;{m.text}&quot;</span>
                      <span className="text-[var(--text-muted)]">span=({m.start}, {m.end})</span>
                    </div>
                    {Object.keys(m.named).length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {Object.entries(m.named).map(([k, v], gIdx) => (
                          <span
                            key={k}
                            className={`px-1.5 py-0.5 rounded border text-[10.5px] font-semibold ${GROUP_STYLES[gIdx % GROUP_STYLES.length]}`}
                          >
                            {k}=&quot;{v}&quot;
                          </span>
                        ))}
                      </div>
                    ) : m.groups.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {m.groups.map((gv, gIdx) => (
                          <span
                            key={gIdx}
                            className={`px-1.5 py-0.5 rounded border text-[10.5px] font-semibold ${GROUP_STYLES[gIdx % GROUP_STYLES.length]}`}
                          >
                            group({gIdx + 1})=&quot;{gv}&quot;
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Section 2: Token Breakdown + Engine Scanner + Cheat Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Token Plain-English Explainer */}
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
          <div className="flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
            <Sparkles className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>Plain-English Token Inspector (Hover or click a token)</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {tokens.slice(0, 28).map((tok, idx) => (
              <button
                key={`${tok.token}-${idx}`}
                type="button"
                onMouseEnter={() => setHoveredTokenIdx(idx)}
                onClick={() => setHoveredTokenIdx(idx)}
                className={`px-1.5 py-0.5 rounded border font-mono-tabular text-[11px] font-bold transition-colors ${
                  hoveredTokenIdx === idx
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-soft-text)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                }`}
              >
                {tok.token}
              </button>
            ))}
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 text-[11px] text-[var(--text-secondary)]">
            {hoveredTokenIdx !== null && tokens[hoveredTokenIdx]
              ? `${tokens[hoveredTokenIdx].token}  →  ${tokens[hoveredTokenIdx].meaning}`
              : 'Hover or click any token block above to read what Python checks at that step.'}
          </div>
        </div>

        {/* Left-to-Right Engine Scanner Stepper */}
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
              <Layers className="w-4 h-4 text-[var(--accent-primary)]" />
              <span>Engine Cursor Step-Through (Index {clampedCursor})</span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setScanCursor((c) => Math.max(0, c - 1))}
                aria-label="Previous character"
                className="p-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setScanCursor((c) => Math.min(Math.max(0, text.length - 1), c + 1))}
                aria-label="Next character"
                className="p-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setScanCursor(0)}
                aria-label="Reset cursor"
                className="p-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-0.5 font-mono-tabular text-[11px]">
            {text.slice(0, 42).split('').map((ch, idx) => {
              const isCur = idx === clampedCursor;
              const insideMatch = evaluation.matches.some((m) => idx >= m.start && idx < m.end);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setScanCursor(idx)}
                  className={`w-5 h-6 rounded border text-center leading-6 ${
                    isCur
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white font-bold'
                      : insideMatch
                      ? 'border-[var(--semantic-success)] bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)] font-semibold'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                  }`}
                >
                  {ch === ' ' ? '·' : ch}
                </button>
              );
            })}
          </div>
          <div className="text-[11px] font-mono-tabular text-[var(--text-secondary)]">
            {cursorMatch
              ? `HIT inside "${cursorMatch.text}" (${cursorMatch.start}..${cursorMatch.end})`
              : `Scanning index ${clampedCursor} ('${text[clampedCursor] ?? ''}') — advancing left to right`}
          </div>
        </div>
      </div>

      {/* Section 3: Compact Cheat Sheet + Presets */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
        <div className="font-bold text-[var(--text-primary)]">Regex Cheat Sheet &amp; Quick Code Challenges</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5 text-[10.5px]">
          {CHEAT_TOKENS.map((item) => (
            <div key={item.token} className="p-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
              <div className="font-mono-tabular font-bold text-[var(--accent-primary)]">{item.token}</div>
              <div className="text-[var(--text-muted)] leading-tight">{item.meaning}</div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-1">
          {[
            {
              label: 'Nigerian Phone Checker',
              code: `import re\npat = r"^(?:\\+234|0)[789][01]\\d{8}$"\nfor num in ["08031234567", "+2349011122334", "0501234"]:\n    print(num, "->", bool(re.fullmatch(pat, num)))`,
            },
            {
              label: 'Extract ₦ Prices & Sum',
              code: `import re\ntext = "Yam ₦1200, Rice ₦950, Beans ₦1400"\nnums = [int(p) for p in re.findall(r"(?<=₦)\\d+", text)]\nprint("Prices:", nums, "| Total: ₦" + str(sum(nums)))`,
            },
            {
              label: 're.sub Mask Phone Digits',
              code: `import re\nnote = "Contact 08031234567 or 08129876543"\nmasked = re.sub(r"(\\d{4})\\d{4}(\\d{3})", lambda m: m.group(1) + "****" + m.group(2), note)\nprint(masked)`,
            },
            {
              label: 'Find Dates & Reformat',
              code: `import re\nmsg = "WAEC starts 01/12/2026 and ends 18/12/2026"\niso = re.sub(r"(?P<d>\\d{2})/(?P<m>\\d{2})/(?P<y>\\d{4})", lambda x: f"{x.group('y')}-{x.group('m')}-{x.group('d')}", msg)\nprint(iso)`,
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
