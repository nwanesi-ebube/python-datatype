import React, { Suspense, lazy, useMemo, useState } from 'react';
import { ArrowRight, Cpu, GitBranch, Layers, Link2, Lock, RefreshCw, Unlock, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { TraceStep } from '../types/lab';
import type { PyDataFrameVal, PyNdArrayVal } from '../engine/pyValues';

const CallStackScopeView = lazy(() =>
  import('./shared/CallStackScopeView').then((m) => ({ default: m.CallStackScopeView }))
);
const FlowchartAnimator = lazy(() =>
  import('./shared/FlowchartAnimator').then((m) => ({ default: m.FlowchartAnimator }))
);
const IterationTimeline = lazy(() =>
  import('./shared/IterationTimeline').then((m) => ({ default: m.IterationTimeline }))
);
const DataTableViewer = lazy(() =>
  import('./shared/DataTableViewer').then((m) => ({ default: m.DataTableViewer }))
);

interface MemoryInspectorProps {
  currentStep: TraceStep | null;
  reduceMotion: boolean;
  onClose?: () => void;
}

type InspectorTab = 'memory' | 'stack' | 'flow';

export const MemoryInspector: React.FC<MemoryInspectorProps> = ({
  currentStep,
  reduceMotion,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<InspectorTab>('memory');

  const vars = currentStep?.variables ?? [];
  const deleted = currentStep?.deletedNames ?? [];
  const callDepth = currentStep?.callStack?.length ?? 0;

  // Group variables by objectId to visually highlight shared objects (aliasing)
  const objectGroups = new Map<number, typeof vars>();
  for (const v of vars) {
    const arr = objectGroups.get(v.objectId) ?? [];
    arr.push(v);
    objectGroups.set(v.objectId, arr);
  }

  // Extract any live DataFrame or ndarray previews from the heap for Flow & Data inspection
  const dataTables = useMemo(() => {
    if (!currentStep) return [] as Array<{ name: string; type: 'DataFrame' | 'ndarray'; value: unknown }>;
    const found: Array<{ name: string; type: 'DataFrame' | 'ndarray'; value: unknown }> = [];
    for (const v of currentStep.variables) {
      if (v.type === 'DataFrame' || v.type === 'ndarray') {
        const snap = currentStep.heap[v.objectId];
        if (snap?.previewValue && typeof snap.previewValue === 'object') {
          found.push({ name: v.name, type: v.type, value: snap.previewValue });
        }
      }
    }
    return found;
  }, [currentStep]);

  const tabLoading = (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-center text-xs text-[var(--text-muted)]">
      Loading inspector view…
    </div>
  );

  return (
    <div className="flex flex-col h-full min-h-0 bg-[var(--bg-surface)] text-[var(--text-primary)]">
      {/* Header */}
      <div className="px-3.5 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] shrink-0 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold font-display text-[var(--text-primary)]">
              Memory View
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Name tags · Stack &amp; Scope · Flow
            </p>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Memory Inspector"
              className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-[var(--bg-inset)] text-[var(--text-secondary)]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sub-tabs */}
        <div className="grid grid-cols-3 gap-1" role="tablist" aria-label="Memory inspector views">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'memory'}
            onClick={() => setActiveTab('memory')}
            className={`inline-flex items-center justify-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold transition-colors ${
              activeTab === 'memory'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)]'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-hairline)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Cpu className="w-3 h-3 shrink-0" />
            <span>Memory</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'stack'}
            onClick={() => setActiveTab('stack')}
            className={`inline-flex items-center justify-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold transition-colors ${
              activeTab === 'stack'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)]'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-hairline)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Layers className="w-3 h-3 shrink-0" />
            <span>Stack{callDepth > 1 ? ` (${callDepth})` : ''}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'flow'}
            onClick={() => setActiveTab('flow')}
            className={`inline-flex items-center justify-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold transition-colors ${
              activeTab === 'flow'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)]'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-hairline)] hover:text-[var(--text-primary)]'
            }`}
          >
            <GitBranch className="w-3 h-3 shrink-0" />
            <span>Flow</span>
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 min-h-0 panel-scroll p-3 space-y-3">
        {activeTab === 'memory' && (
          <>
            {deleted.length > 0 && (
              <div className="rounded-lg border border-[var(--semantic-warning)] bg-[var(--semantic-warning-soft)] px-3 py-2 text-xs text-[var(--semantic-warning-text)]">
                Removed with <code className="font-mono-tabular font-semibold">del</code>:{' '}
                <span className="font-mono-tabular font-semibold">{deleted.join(', ')}</span>
              </div>
            )}

            {vars.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-5 text-center space-y-1.5">
                <p className="text-sm font-medium text-[var(--text-secondary)]">
                  Memory is empty right now
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  Click <strong>Run</strong> or <strong>Step</strong> to watch Python create objects and attach variable name tags.
                </p>
              </div>
            ) : (
              <AnimatePresence initial={false}>
                <div className="space-y-2.5">
                  {Array.from(objectGroups.entries()).map(([objId, group]) => {
                    const sample = group[0];
                    const isAliased = group.length > 1;
                    const anyChanged = group.some((v) => v.changed);

                    return (
                      <motion.div
                        key={objId}
                        layout={!reduceMotion}
                        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: reduceMotion ? 0 : 0.2 }}
                        className={`rounded-xl border p-3 transition-colors ${
                          anyChanged
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)]'
                        }`}
                      >
                        {/* Variable Name Tags pointing to this Object */}
                        <div className="flex flex-wrap items-center gap-1.5 mb-2">
                          {group.map((v) => (
                            <span
                              key={v.name}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--bg-surface)] border border-[var(--border-hairline)] font-mono-tabular text-xs font-semibold text-[var(--text-primary)]"
                            >
                              {v.name}
                              {v.isNew && (
                                <span className="text-[10px] font-sans font-bold text-[var(--semantic-success-text)]">
                                  new
                                </span>
                              )}
                              {!v.isNew && v.changed && (
                                <RefreshCw className="w-3 h-3 text-[var(--accent-primary)]" aria-label="Updated" />
                              )}
                            </span>
                          ))}
                          <ArrowRight className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                          {isAliased && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-soft-text)]">
                              <Link2 className="w-3 h-3" />
                              Shared object (aliased)
                            </span>
                          )}
                        </div>

                        {/* Memory Object Value */}
                        <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-2.5 py-2 font-mono-tabular text-sm font-semibold text-[var(--text-primary)] break-all">
                          {sample.repr}
                        </div>

                        {/* Metadata line (clean unboxed text with · separators) */}
                        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[var(--text-muted)] font-mono-tabular">
                          <span className="font-semibold text-[var(--accent-soft-text)]">
                            type: {sample.type}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>id: {sample.objectId}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 font-sans">
                            {sample.mutable ? (
                              <>
                                <Unlock className="w-3 h-3 text-[var(--semantic-warning)]" />
                                mutable
                              </>
                            ) : (
                              <>
                                <Lock className="w-3 h-3 text-[var(--semantic-success)]" />
                                immutable
                              </>
                            )}
                          </span>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </AnimatePresence>
            )}

            {/* Step Insight Hint Box */}
            {currentStep && (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 space-y-1">
                <div className="text-xs font-semibold text-[var(--text-primary)]">
                  Why this matters
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {currentStep.explainMore}
                </p>
              </div>
            )}
          </>
        )}

        {activeTab === 'stack' && (
          <Suspense fallback={tabLoading}>
            <CallStackScopeView currentStep={currentStep} />
          </Suspense>
        )}

        {activeTab === 'flow' && (
          <Suspense fallback={tabLoading}>
            <div className="space-y-3">
              {currentStep?.loopState && <IterationTimeline loopState={currentStep.loopState} />}
              <FlowchartAnimator currentStep={currentStep} />
              {dataTables.map((item) => (
                <DataTableViewer
                  key={item.name}
                  title={item.name}
                  dataframe={item.type === 'DataFrame' ? (item.value as PyDataFrameVal) : undefined}
                  ndarray={item.type === 'ndarray' ? (item.value as PyNdArrayVal) : undefined}
                />
              ))}
            </div>
          </Suspense>
        )}
      </div>
    </div>
  );
};

