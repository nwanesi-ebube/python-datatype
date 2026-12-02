import React from 'react';
import { ArrowRight, CheckCircle2, GitBranch, Layers, ShieldAlert, XCircle } from 'lucide-react';
import { TraceStep } from '../../types/lab';

interface FlowchartAnimatorProps {
  currentStep: TraceStep | null;
}

export const FlowchartAnimator: React.FC<FlowchartAnimatorProps> = ({ currentStep }) => {
  const decision = currentStep?.decisionTrace;
  const decChain = currentStep?.decoratorChain;
  const excPath = currentStep?.exceptionPath;

  if (!currentStep) {
    return (
      <div className="rounded-xl border border-dashed border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 text-center text-xs text-[var(--text-muted)]">
        Condition branches (<code>if</code>, <code>match</code>), decorators, and exception paths illuminate here as code executes.
      </div>
    );
  }

  if (!decision && !decChain && (!excPath || excPath.length === 0)) {
    return (
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs text-[var(--text-secondary)]">
        Current line (<code className="font-mono-tabular">{currentStep.codeLine || 'line ' + currentStep.line}</code>) runs straight forward without branching.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {decision && (
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
            <GitBranch className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            <span>{decision.kind === 'match' ? 'Pattern Match Path' : 'Decision Branch Path'}</span>
          </div>
          <div className="font-mono-tabular text-[11px] px-2 py-1 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
            {decision.conditionText}
          </div>
          <div className="space-y-1">
            {decision.branches.map((br, i) => (
              <div
                key={i}
                className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-xs ${
                  br.selected
                    ? 'border-[var(--semantic-success)] bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)] font-semibold'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  {br.selected ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                  {br.label}
                </span>
                <span className="font-mono-tabular text-[11px]">
                  {br.selected ? 'TAKEN' : br.result ? 'True (skipped)' : 'False'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {decChain && (
        <div className="rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-soft)] p-3 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
            <Layers className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            <span>Decorator Wrapping Order</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono-tabular">
            <span className="px-2 py-1 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)] font-semibold">
              def {decChain.targetName}()
            </span>
            {decChain.decorators.map((dec, idx) => (
              <React.Fragment key={idx}>
                <ArrowRight className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                <span className="px-2 py-1 rounded bg-[var(--bg-surface)] border border-[var(--accent-primary)] text-[var(--accent-soft-text)]">
                  {dec}
                </span>
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      {excPath && excPath.length > 0 && (
        <div className="rounded-xl border border-[var(--semantic-warning)] bg-[var(--semantic-warning-soft)] p-3 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--semantic-warning-text)]">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Try / Except / Finally Flow</span>
          </div>
          {excPath.map((ev, i) => (
            <div key={i} className="text-xs font-mono-tabular text-[var(--text-primary)]">
              • [{ev.stage.toUpperCase()}] {ev.errorType ? `${ev.errorType}: ${ev.message ?? ''}` : 'cleanup block ran'} (line {ev.line})
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
