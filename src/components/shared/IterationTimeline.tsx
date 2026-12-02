import React from 'react';
import { Repeat } from 'lucide-react';
import { LoopStateSnapshot } from '../../types/lab';

interface IterationTimelineProps {
  loopState?: LoopStateSnapshot;
}

export const IterationTimeline: React.FC<IterationTimelineProps> = ({ loopState }) => {
  if (!loopState) return null;

  const pct =
    loopState.totalItems && loopState.totalItems > 0
      ? Math.min(100, Math.round((loopState.iteration / loopState.totalItems) * 100))
      : undefined;

  return (
    <div className="rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--bg-elevated)] p-2.5 space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
          <Repeat className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
          <span>
            {loopState.kind === 'for' ? 'For Loop' : 'While Loop'} · Step {loopState.iteration}
            {loopState.totalItems ? ` of ${loopState.totalItems}` : ''}
          </span>
        </span>
        <span className="font-mono-tabular text-[11px] font-semibold text-[var(--accent-soft-text)] uppercase">
          {loopState.status}
        </span>
      </div>

      {loopState.currentItem !== undefined && (
        <div className="text-xs font-mono-tabular text-[var(--text-secondary)]">
          Current item: <span className="font-semibold text-[var(--text-primary)]">{loopState.currentItem}</span>
        </div>
      )}

      {pct !== undefined && (
        <div className="w-full h-1.5 rounded-full bg-[var(--bg-inset)] overflow-hidden">
          <div
            className="h-full bg-[var(--accent-primary)] transition-all duration-200"
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
    </div>
  );
};
