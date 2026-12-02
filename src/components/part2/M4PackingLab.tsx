import React, { useState } from 'react';
import { Briefcase, Merge, PackageCheck, Play, ShieldAlert } from 'lucide-react';

interface M4PackingLabProps {
  onRunSnippet: (snippet: string) => void;
}

type SuitcasePattern = 'star-middle' | 'nested' | 'ignore-middle' | 'mismatch-error';

export const M4PackingLab: React.FC<M4PackingLabProps> = ({ onRunSnippet }) => {
  const [pattern, setPattern] = useState<SuitcasePattern>('star-middle');
  const [expressDelivery, setExpressDelivery] = useState(true);
  const [giftWrap, setGiftWrap] = useState(false);

  const mergedOpts = {
    currency: '₦',
    delivery: expressDelivery ? 0 : 500,
    gift_wrap: giftWrap,
  };

  return (
    <div className="space-y-4 text-xs">
      {/* Section 1: Suitcase Unpacker onto Labelled Shelves */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-bold text-sm text-[var(--text-primary)]">
            <Briefcase className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>Suitcase Unpacker: Pack Tuple/List → Unpack onto Labelled Shelves</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'star-middle', label: 'first, *middle, last = items' },
              { id: 'nested', label: 'name, (m, e) = nested' },
              { id: 'ignore-middle', label: 'head, _, tail = items' },
              { id: 'mismatch-error', label: 'a, b = [1, 2, 3] (ValueError)' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setPattern(tab.id)}
              className={`px-2.5 py-1.5 rounded-lg border font-mono-tabular transition-colors ${
                pattern === tab.id
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-bold'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-1.5">
            <div className="font-bold text-[var(--text-primary)]">Packed Suitcase (Right Side)</div>
            <div className="font-mono-tabular p-2 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
              {pattern === 'nested'
                ? '("Chidi", (92, 84))'
                : pattern === 'ignore-middle'
                ? '("TX-901", "internal-hash", 4500)'
                : pattern === 'mismatch-error'
                ? '[10, 20, 30]  # 3 items!'
                : '("Yam", 1200, 1500, 1800, "Sold")'}
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-1.5">
            <div className="font-bold text-[var(--text-primary)]">Unpacked Shelves (Left Side)</div>
            {pattern === 'star-middle' && (
              <div className="grid grid-cols-3 gap-1.5 font-mono-tabular text-[11px]">
                <div className="p-2 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)]"><strong>first</strong><br />&quot;Yam&quot;</div>
                <div className="p-2 rounded bg-[var(--accent-soft)] border border-[var(--accent-primary)]/40"><strong>*middle (list)</strong><br />[1200, 1500, 1800]</div>
                <div className="p-2 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)]"><strong>last</strong><br />&quot;Sold&quot;</div>
              </div>
            )}
            {pattern === 'nested' && (
              <div className="grid grid-cols-3 gap-1.5 font-mono-tabular text-[11px]">
                <div className="p-2 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)]"><strong>name</strong><br />&quot;Chidi&quot;</div>
                <div className="p-2 rounded bg-[var(--semantic-success-soft)] border border-[var(--semantic-success)]/40"><strong>m</strong><br />92</div>
                <div className="p-2 rounded bg-[var(--semantic-success-soft)] border border-[var(--semantic-success)]/40"><strong>e</strong><br />84</div>
              </div>
            )}
            {pattern === 'ignore-middle' && (
              <div className="grid grid-cols-3 gap-1.5 font-mono-tabular text-[11px]">
                <div className="p-2 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)]"><strong>head</strong><br />&quot;TX-901&quot;</div>
                <div className="p-2 rounded bg-[var(--bg-inset)] border border-dashed border-[var(--border-hairline)] text-[var(--text-muted)]"><strong>_ (ignored)</strong><br />discarded</div>
                <div className="p-2 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)]"><strong>tail</strong><br />4500</div>
              </div>
            )}
            {pattern === 'mismatch-error' && (
              <div className="rounded bg-[var(--semantic-warning-soft)] border border-[var(--semantic-warning)] p-2 text-[var(--semantic-warning-text)] flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span><strong>ValueError: too many values to unpack (expected 2)</strong> — add a 3rd target or <code className="font-mono-tabular">*rest</code>!</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Section 2: *args / **kwargs + Dict Merge Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
          <div className="flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
            <PackageCheck className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>*args &amp; **kwargs Collector</span>
          </div>
          <p className="text-[var(--text-secondary)] m-0">
            Inside <code className="font-mono-tabular">def bill(buyer, *items, **opts):</code>, extra positional items pack into a <strong>tuple</strong>, and extra named tags pack into a <strong>dict</strong>.
          </p>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 font-mono-tabular text-[11px] space-y-1">
            <div><span className="text-[var(--text-muted)]">Call:</span> bill(&quot;Ngozi&quot;, &quot;Yam&quot;, &quot;Rice&quot;, express={expressDelivery ? 'True' : 'False'})</div>
            <div><span className="text-[var(--accent-primary)]">items (*args):</span> (&quot;Yam&quot;, &quot;Rice&quot;)</div>
            <div><span className="text-[var(--semantic-success-text)]">opts (**kwargs):</span> {`{'express': ${expressDelivery ? 'True' : 'False'}}`}</div>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
              <Merge className="w-4 h-4 text-[var(--accent-primary)]" />
              <span>Dict Merge: &#123;**defaults, **custom&#125;</span>
            </span>
            <button
              type="button"
              onClick={() =>
                onRunSnippet(
                  `defaults = {"currency": "₦", "delivery": 500, "gift_wrap": False}\ncustom = {"delivery": ${expressDelivery ? 0 : 500}, "gift_wrap": ${giftWrap ? 'True' : 'False'}}\nmerged = {**defaults, **custom}\nprint("Merged order config:", merged)`
                )
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-semibold"
            >
              <Play className="w-3 h-3" />
              <span>Run Merge</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-3">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={expressDelivery} onChange={(e) => setExpressDelivery(e.target.checked)} className="accent-[var(--accent-primary)]" />
              <span>Free VIP delivery (0)</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={giftWrap} onChange={(e) => setGiftWrap(e.target.checked)} className="accent-[var(--accent-primary)]" />
              <span>Gift wrap (True)</span>
            </label>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 font-mono-tabular text-[11px]">
            Result: {JSON.stringify(mergedOpts)}
          </div>
        </div>
      </div>

      {/* Section 3: Try it yourself presets */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
        <div className="font-bold text-[var(--text-primary)]">Try it yourself in Code Editor</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {[
            {
              label: 'first, *middle, last',
              code: `scores = [55, 68, 74, 81, 95]\nlowest, *middle, highest = scores\nprint("Low:", lowest, "| Mid:", middle, "| High:", highest)`,
            },
            {
              label: 'Call Unpack f(*a, **kw)',
              code: `def ship(city, zone, urgent=False):\n    print(f"Dispatch to {city} ({zone}) | Urgent={urgent}")\n\nroute = ["Lagos", "Ikeja"]\nextras = {"urgent": True}\nship(*route, **extras)`,
            },
            {
              label: 'Nested + _ Ignore',
              code: `rows = [("Ada", (90, 88)), ("Bola", (76, 82))]\nfor name, (maths, _) in rows:\n    print(name, "Maths:", maths)`,
            },
            {
              label: 'Swap & [*a, *b] Merge',
              code: `a, b = "First", "Second"\na, b = b, a\ncombined = [*[1, 2], 3, *[4, 5]]\nprint("Swapped:", a, b, "| List:", combined)`,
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
