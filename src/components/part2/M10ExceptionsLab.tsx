import React, { useState } from 'react';
import { CheckCircle2, GitBranch, Play, ShieldCheck, XCircle } from 'lucide-react';

interface M10ExceptionsLabProps {
  onRunSnippet: (snippet: string) => void;
}

type SimInputId = 'valid' | 'bad_text' | 'zero' | 'low_funds' | 'key_err';

const SCENARIOS: Record<
  SimInputId,
  {
    label: string;
    codeInput: string;
    exceptionRaised: string | null;
    matchedNet: string;
    elseRuns: boolean;
    finallyRuns: boolean;
    resultText: string;
  }
> = {
  valid: {
    label: 'Valid: "5" people',
    codeInput: '"5"',
    exceptionRaised: null,
    matchedNet: 'None needed',
    elseRuns: true,
    finallyRuns: true,
    resultText: '12000 / 5 = ₦2,400 each (clean wire walk!)',
  },
  bad_text: {
    label: 'Text: "abc"',
    codeInput: '"abc"',
    exceptionRaised: 'ValueError',
    matchedNet: 'except ValueError as e:',
    elseRuns: false,
    finallyRuns: true,
    resultText: 'Caught invalid text before division even ran!',
  },
  zero: {
    label: 'Zero: "0"',
    codeInput: '"0"',
    exceptionRaised: 'ZeroDivisionError',
    matchedNet: 'except ZeroDivisionError:',
    elseRuns: false,
    finallyRuns: true,
    resultText: 'Caught division by zero safely — no crash!',
  },
  low_funds: {
    label: 'Custom: LowFundsError',
    codeInput: 'withdraw(5000, 12000)',
    exceptionRaised: 'LowFundsError',
    matchedNet: 'except LowFundsError as e:',
    elseRuns: false,
    finallyRuns: true,
    resultText: 'Custom exception inherits from Exception and drops into its net.',
  },
  key_err: {
    label: 'Uncaught: KeyError',
    codeInput: 'fees["JSS9"]',
    exceptionRaised: 'KeyError',
    matchedNet: 'NO MATCHING NET (Propagates up call stack!)',
    elseRuns: false,
    finallyRuns: true,
    resultText: 'finally still runs, then KeyError bubbles up to the caller!',
  },
};

const HIERARCHY_NODES = [
  { name: 'BaseException', parent: 'root', note: 'Top root (includes KeyboardInterrupt & SystemExit — rarely caught directly).' },
  { name: 'Exception', parent: 'BaseException', note: 'Base class for normal program errors & ALL custom user exceptions.' },
  { name: 'ArithmeticError', parent: 'Exception', note: 'Parent of math failures such as ZeroDivisionError & OverflowError.' },
  { name: 'ZeroDivisionError', parent: 'ArithmeticError', note: 'Triggered by / 0, // 0, or % 0.' },
  { name: 'LookupError', parent: 'Exception', note: 'Parent of both IndexError and KeyError!' },
  { name: 'IndexError / KeyError', parent: 'LookupError', note: 'Out-of-range list index or missing dict key.' },
  { name: 'ValueError / TypeError', parent: 'Exception', note: 'Wrong content value (int("abc")) vs wrong data type ("a" + 1).' },
];

export const M10ExceptionsLab: React.FC<M10ExceptionsLabProps> = ({ onRunSnippet }) => {
  const [scenarioId, setScenarioId] = useState<SimInputId>('valid');
  const [selectedNode, setSelectedNode] = useState<string>('LookupError');

  const sim = SCENARIOS[scenarioId];
  const activeNode = HIERARCHY_NODES.find((n) => n.name === selectedNode) ?? HIERARCHY_NODES[0];

  const runLiveSim = () => {
    if (scenarioId === 'low_funds') {
      onRunSnippet(
        `class LowFundsError(Exception):\n    pass\n\ntry:\n    balance = 5000\n    amount = 12000\n    if amount > balance:\n        raise LowFundsError(f"Short by ₦{amount - balance}")\nexcept LowFundsError as e:\n    print("Caught in net:", e)\nelse:\n    print("Success!")\nfinally:\n    print("Ledger closed safely.")`
      );
      return;
    }
    if (scenarioId === 'key_err') {
      onRunSnippet(
        `fees = {"JSS1": 25000, "JSS2": 28000}\ntry:\n    print(fees["JSS9"])\nexcept ValueError:\n    print("Only ValueError net here!")\nfinally:\n    print("finally STILL runs before KeyError bubbles up!")`
      );
      return;
    }
    onRunSnippet(
      `raw = ${sim.codeInput}\ntry:\n    people = int(raw)\n    share = 12000 / people\nexcept ValueError as e:\n    print("Net 1 (ValueError):", e)\nexcept ZeroDivisionError:\n    print("Net 2 (ZeroDivisionError): cannot divide by 0")\nelse:\n    print(f"else block ran -> ₦{round(share, 2)} per person")\nfinally:\n    print("finally block ALWAYS runs")`
    );
  };

  return (
    <div className="space-y-4 text-xs">
      {/* Section 1: Safety Net Wire-Walker Simulator */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-bold text-sm text-[var(--text-primary)]">
            <ShieldCheck className="w-4 h-4 text-[var(--semantic-success)]" />
            <span>Safety Net Simulator: try / except / else / finally</span>
          </div>
          <button
            type="button"
            onClick={runLiveSim}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-semibold hover:bg-[var(--accent-primary-hover)] whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Run This Scenario</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(SCENARIOS) as SimInputId[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setScenarioId(id)}
              className={`px-2.5 py-1.5 rounded-lg border font-semibold whitespace-nowrap ${
                scenarioId === id
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-soft-text)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
              }`}
            >
              {SCENARIOS[id].label}
            </button>
          ))}
        </div>

        {/* 4 Execution Blocks with explicit status text & icons */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 font-mono-tabular text-[11px]">
          <div className="p-2.5 rounded-lg border border-[var(--accent-primary)] bg-[var(--accent-soft)] space-y-1">
            <div className="font-bold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>1. try:</span>
            </div>
            <div>{sim.exceptionRaised ? `Raised ${sim.exceptionRaised}!` : 'Finished cleanly'}</div>
          </div>

          <div
            className={`p-2.5 rounded-lg border space-y-1 ${
              sim.exceptionRaised
                ? scenarioId === 'key_err'
                  ? 'border-[var(--semantic-error)] bg-[var(--semantic-error-soft)] text-[var(--semantic-error-text)]'
                  : 'border-[var(--semantic-warning)] bg-[var(--semantic-warning-soft)] text-[var(--semantic-warning-text)]'
                : 'border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] opacity-55'
            }`}
          >
            <div className="font-bold flex items-center gap-1">
              {sim.exceptionRaised ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
              <span>2. except:</span>
            </div>
            <div>{sim.exceptionRaised ? sim.matchedNet : 'Skipped (no error)'}</div>
          </div>

          <div
            className={`p-2.5 rounded-lg border space-y-1 ${
              sim.elseRuns
                ? 'border-[var(--semantic-success)] bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)]'
                : 'border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] opacity-55'
            }`}
          >
            <div className="font-bold flex items-center gap-1">
              {sim.elseRuns ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
              <span>3. else:</span>
            </div>
            <div>{sim.elseRuns ? 'RAN (success only!)' : 'Skipped (error occurred)'}</div>
          </div>

          <div className="p-2.5 rounded-lg border border-[var(--semantic-success)] bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)] space-y-1">
            <div className="font-bold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>4. finally:</span>
            </div>
            <div>ALWAYS RAN</div>
          </div>
        </div>

        <div className="text-[11px] font-medium text-[var(--text-secondary)]">
          Outcome: <span className="font-bold text-[var(--text-primary)]">{sim.resultText}</span>
        </div>
      </div>

      {/* Section 2: Interactive Exception Hierarchy Tree */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
        <div className="flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
          <GitBranch className="w-4 h-4 text-[var(--accent-primary)]" />
          <span>Interactive Exception Hierarchy Tree (Click any class)</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {HIERARCHY_NODES.map((node) => (
            <button
              key={node.name}
              type="button"
              onClick={() => setSelectedNode(node.name)}
              className={`px-2.5 py-1 rounded-lg border font-mono-tabular text-[11px] font-semibold ${
                selectedNode === node.name
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-soft-text)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
              }`}
            >
              {node.name}
            </button>
          ))}
        </div>
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-[11px] space-y-1">
          <div className="font-mono-tabular font-bold text-[var(--accent-primary)]">
            {activeNode.name} {activeNode.parent !== 'root' ? `→ inherits from ${activeNode.parent}` : '(Top Root)'}
          </div>
          <div className="text-[var(--text-secondary)]">{activeNode.note}</div>
        </div>
      </div>

      {/* Section 3: Try it yourself presets */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
        <div className="font-bold text-[var(--text-primary)]">Try it yourself in Code Editor</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {[
            {
              label: 'Custom LowFundsError',
              code: `class LowFundsError(Exception):\n    pass\n\ntry:\n    raise LowFundsError("Need ₦3,000 more")\nexcept LowFundsError as e:\n    print("ATM:", e)`,
            },
            {
              label: 'Parent Catch (LookupError)',
              code: `for action in ["index", "key"]:\n    try:\n        if action == "index":\n            _ = [1, 2][9]\n        else:\n            _ = {"a": 1}["missing"]\n    except LookupError as e:\n        print("LookupError caught:", type(e).__name__)`,
            },
            {
              label: 'Validation & Retry Limit',
              code: `attempts = ["zero", "0", "4"]\nfor i, raw in enumerate(attempts, 1):\n    try:\n        share = 1000 / int(raw)\n        print(f"Try #{i}: ₦{share}")\n        break\n    except (ValueError, ZeroDivisionError) as e:\n        print(f"Try #{i} failed ({type(e).__name__})")`,
            },
            {
              label: 'logging.warning + assert',
              code: `import logging\nlogging.basicConfig(level=logging.INFO)\n\nprice = 500\nassert price > 0, "Price must be positive"\nlogging.info("Verified price: ₦500")`,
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
