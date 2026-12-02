import React, { useState } from 'react';
import { Info, ShieldAlert } from 'lucide-react';

interface SimulatedBadgeProps {
  why: string;
  inRealPython: string;
  compact?: boolean;
}

export const SimulatedBadge: React.FC<SimulatedBadgeProps> = ({
  why,
  inRealPython,
  compact = false,
}) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="rounded-lg border border-[var(--semantic-warning)]/40 bg-[var(--semantic-warning-soft)] px-2.5 py-1.5 text-xs text-[var(--semantic-warning-text)] space-y-1"
      role="note"
      aria-label="Simulated sandbox notice"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[var(--semantic-warning)] text-white text-[10px] font-bold tracking-wide uppercase shrink-0">
            <ShieldAlert className="w-3 h-3" />
            Simulated
          </span>
          <span className={compact ? 'truncate' : ''}>{why}</span>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          aria-expanded={expanded}
          className="inline-flex items-center gap-1 text-[11px] font-semibold underline underline-offset-2 shrink-0 hover:opacity-80"
        >
          <Info className="w-3 h-3" />
          <span>{expanded ? 'Hide real Python note' : 'In real Python...'}</span>
        </button>
      </div>
      {expanded && (
        <p className="text-[11px] leading-relaxed text-[var(--text-primary)] bg-[var(--bg-surface)]/80 rounded px-2 py-1.5 m-0 border border-[var(--border-subtle)]">
          <strong>In real Python:</strong> {inRealPython}
        </p>
      )}
    </div>
  );
};
