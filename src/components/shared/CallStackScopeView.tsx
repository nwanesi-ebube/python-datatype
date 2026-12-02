import React from 'react';
import { Layers, Link2, Sparkles } from 'lucide-react';
import { TraceStep } from '../../types/lab';

interface CallStackScopeViewProps {
  currentStep: TraceStep | null;
}

export const CallStackScopeView: React.FC<CallStackScopeViewProps> = ({ currentStep }) => {
  const frames = currentStep?.callStack ?? [];
  const scopes = currentStep?.scopes ?? [];
  const closures = currentStep?.closureCells ?? [];

  if (!currentStep) {
    return (
      <div className="rounded-xl border border-dashed border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 text-center text-xs text-[var(--text-muted)]">
        Run or step through code to inspect active function call frames and LEGB variable scopes.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Active Call Stack */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
          <Layers className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
          <span>Call Stack ({frames.length} frame{frames.length === 1 ? '' : 's'})</span>
        </div>
        <div className="space-y-1.5">
          {[...frames].reverse().map((frame, revIdx) => {
            const isTop = revIdx === 0;
            return (
              <div
                key={frame.id}
                className={`rounded-lg border p-2.5 text-xs ${
                  isTop
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] opacity-85'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-mono-tabular">
                  <span className="font-bold text-[var(--text-primary)]">
                    {frame.isModule ? '<module> (top level)' : `${frame.name}()`}
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)]">line {frame.line}</span>
                </div>
                {frame.locals.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1.5 font-mono-tabular text-[11px]">
                    {frame.locals.slice(0, 8).map((v) => (
                      <span
                        key={v.name}
                        className="px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]"
                      >
                        {v.name}={v.repr}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* LEGB Scope Lookup Order */}
      {scopes.length > 0 && (
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
            <Sparkles className="w-3.5 h-3.5 text-[var(--semantic-success)]" />
            <span>LEGB Lookup Order (Local → Enclosing → Global → Built-in)</span>
          </div>
          <div className="space-y-1.5">
            {scopes.map((layer) => (
              <div
                key={layer.kind}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 text-xs"
              >
                <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--accent-soft-text)]">
                  <span>{layer.label}</span>
                  <span>{layer.variables.length} item{layer.variables.length === 1 ? '' : 's'}</span>
                </div>
                {layer.variables.length > 0 && (
                  <div className="mt-1 font-mono-tabular text-[11px] text-[var(--text-secondary)] truncate">
                    {layer.variables.slice(0, 6).map((v) => `${v.name}: ${v.repr}`).join(' · ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Closure Backpack Cells */}
      {closures.length > 0 && (
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
            <Link2 className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            <span>Closure Memory Cells</span>
          </div>
          <div className="space-y-1">
            {closures.map((c, idx) => (
              <div
                key={`${c.owner}-${c.name}-${idx}`}
                className="rounded-lg border border-[var(--accent-primary)]/40 bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-mono-tabular flex items-center justify-between gap-2"
              >
                <span className="text-[var(--text-primary)]">
                  <strong>{c.owner}</strong> keeps <code>{c.name}</code>
                </span>
                <span className="text-[var(--accent-soft-text)]">{c.repr}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
