import React, { useState } from 'react';
import { CheckCircle2, Play, SkipForward, Sliders, TrafficCone, XCircle } from 'lucide-react';

interface M1ConditionalsLabProps {
  onRunSnippet: (snippet: string) => void;
}

const TRAFFIC_EVENTS = [
  { time: '07:30 Morning Rush', signal: 'green', emergency: false, note: 'Buses move along Ikorodu Road.' },
  { time: '08:15 School Crossing', signal: 'amber', emergency: false, note: 'Drivers slow down safely before zebra line.' },
  { time: '08:17 Ambulance Siren', signal: 'amber', emergency: true, note: 'Guard triggers priority emergency clearance.' },
  { time: '08:20 Red Signal', signal: 'red', emergency: false, note: 'All lanes halt behind the stop line.' },
];

export const M1ConditionalsLab: React.FC<M1ConditionalsLabProps> = ({ onRunSnippet }) => {
  const [score, setScore] = useState(74);
  const [paidEarly, setPaidEarly] = useState(true);
  const [siblings, setSiblings] = useState(2);

  const [age, setAge] = useState(24);
  const [balance, setBalance] = useState(15000);
  const [hasGuarantor, setHasGuarantor] = useState(true);

  const [eventIdx, setEventIdx] = useState(0);

  // WAEC + Fee evaluation
  const grade =
    score >= 75 ? 'A1 (Distinction)' : score >= 65 ? 'B2 (Very Good)' : score >= 50 ? 'C4 (Credit)' : 'F9 (Resit Support)';
  const activeBranch = score >= 75 ? 0 : score >= 65 ? 1 : score >= 50 ? 2 : 3;
  const discountPct = siblings >= 3 ? 15 : paidEarly ? 10 : 0;
  const finalFee = Math.round(50000 * (1 - discountPct / 100));

  // Loan Short-Circuit Evaluation
  const cond1 = age >= 18 && age <= 65;
  const cond2Skipped = !cond1;
  const cond2 = !cond2Skipped && balance >= 10000;
  const cond3Skipped = !cond1 || !cond2;
  const cond3 = !cond3Skipped && (hasGuarantor || balance >= 50000);
  const loanApproved = cond1 && cond2 && cond3;

  const currentTraffic = TRAFFIC_EVENTS[eventIdx];
  const trafficAction =
    currentTraffic.signal === 'red'
      ? 'STOP behind white line'
      : currentTraffic.signal === 'amber' && currentTraffic.emergency
      ? 'CLEAR LANE for ambulance'
      : currentTraffic.signal === 'amber'
      ? 'PREPARE to stop'
      : 'PROCEED safely';

  return (
    <div className="space-y-4 text-xs">
      {/* Section 1: What-If Sliders & Live Decision Flowchart */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-bold text-sm text-[var(--text-primary)]">
            <Sliders className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>What-If Explorer: WAEC Grade &amp; School Fees</span>
          </div>
          <button
            type="button"
            onClick={() =>
              onRunSnippet(
                `score = ${score}\nsiblings = ${siblings}\npaid_early = ${paidEarly ? 'True' : 'False'}\n\nif score >= 75:\n    grade = "A1"\nelif score >= 65:\n    grade = "B2"\nelif score >= 50:\n    grade = "C4"\nelse:\n    grade = "F9"\n\ndiscount = 15 if siblings >= 3 else (10 if paid_early else 0)\nfinal_fee = int(50_000 * (1 - discount / 100))\nprint(f"Grade: {grade} | Discount: {discount}% | Fee: ₦{final_fee:,}")`
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-semibold hover:bg-[var(--accent-primary-hover)] whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Run These Values</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {/* Controls */}
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-3">
            <label className="block space-y-1">
              <div className="flex justify-between font-medium">
                <span>Exam Score (0–100)</span>
                <span className="font-mono-tabular font-bold text-[var(--accent-primary)]">{score} / 100</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={score}
                onChange={(e) => setScore(Number(e.target.value))}
                className="w-full accent-[var(--accent-primary)]"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between font-medium">
                <span>Children in School</span>
                <span className="font-mono-tabular font-bold">{siblings}</span>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                value={siblings}
                onChange={(e) => setSiblings(Number(e.target.value))}
                className="w-full accent-[var(--accent-primary)]"
              />
            </label>

            <label className="flex items-center gap-2 cursor-pointer font-medium">
              <input
                type="checkbox"
                checked={paidEarly}
                onChange={(e) => setPaidEarly(e.target.checked)}
                className="w-4 h-4 accent-[var(--accent-primary)]"
              />
              <span>Paid before resumption deadline (early_bird)</span>
            </label>

            <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 font-mono-tabular">
              <span>Grade: <strong>{grade}</strong></span>
              <span>Fee: <strong>₦{finalFee.toLocaleString()}</strong> ({discountPct}% off)</span>
            </div>
          </div>

          {/* Live Highlighted Decision Ladder */}
          <div className="space-y-1.5">
            {[
              { label: 'if score >= 75:', out: 'Grade A1 (Distinction)', tested: true, taken: activeBranch === 0 },
              { label: 'elif score >= 65:', out: 'Grade B2 (Very Good)', tested: activeBranch >= 1, taken: activeBranch === 1 },
              { label: 'elif score >= 50:', out: 'Grade C4 (Credit)', tested: activeBranch >= 2, taken: activeBranch === 2 },
              { label: 'else:', out: 'Grade F9 (Resit Support)', tested: activeBranch === 3, taken: activeBranch === 3 },
            ].map((b) => (
              <div
                key={b.label}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border transition-colors ${
                  b.taken
                    ? 'border-[var(--semantic-success)] bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)] font-semibold'
                    : b.tested
                    ? 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)] opacity-45'
                }`}
              >
                <span className="font-mono-tabular">{b.label}</span>
                <span className="flex items-center gap-1.5">
                  <span>{b.out}</span>
                  {b.taken ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  ) : b.tested ? (
                    <XCircle className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <span className="text-[10px] font-mono-tabular">SKIPPED</span>
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section 2: Short-Circuit Loan Eligibility */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-3">
        <div className="font-bold text-sm text-[var(--text-primary)]">
          Short-Circuit Evaluation: Microfinance Loan Gate
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <label className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 space-y-1">
            <div className="flex justify-between font-medium">
              <span>Applicant Age</span>
              <span className="font-mono-tabular font-bold">{age} yrs</span>
            </div>
            <input type="range" min={14} max={75} value={age} onChange={(e) => setAge(Number(e.target.value))} className="w-full accent-[var(--accent-primary)]" />
          </label>
          <label className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 space-y-1">
            <div className="flex justify-between font-medium">
              <span>Savings Balance</span>
              <span className="font-mono-tabular font-bold">₦{balance.toLocaleString()}</span>
            </div>
            <input type="range" min={0} max={60000} step={2500} value={balance} onChange={(e) => setBalance(Number(e.target.value))} className="w-full accent-[var(--accent-primary)]" />
          </label>
          <label className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 flex items-center gap-2 cursor-pointer font-medium">
            <input type="checkbox" checked={hasGuarantor} onChange={(e) => setHasGuarantor(e.target.checked)} className="w-4 h-4 accent-[var(--accent-primary)]" />
            <span>Verified Guarantor</span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          {[
            { expr: '18 <= age <= 65', pass: cond1, skipped: false },
            { expr: 'balance >= 10_000', pass: cond2, skipped: cond2Skipped },
            { expr: 'guarantor or >= 50k', pass: cond3, skipped: cond3Skipped },
          ].map((c, idx) => (
            <div
              key={c.expr}
              className={`rounded-lg border p-2.5 space-y-1 transition-opacity ${
                c.skipped
                  ? 'opacity-45 border-[var(--border-subtle)] bg-[var(--bg-inset)]'
                  : c.pass
                  ? 'border-[var(--semantic-success)] bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)]'
                  : 'border-[var(--semantic-warning)] bg-[var(--semantic-warning-soft)] text-[var(--semantic-warning-text)]'
              }`}
            >
              <div className="font-mono-tabular text-[11px] font-bold">
                Step {idx + 1}: {c.expr}
              </div>
              <div className="text-[11px]">
                {c.skipped ? 'Skipped (earlier "and" failed)' : c.pass ? 'Evaluated → True' : 'Evaluated → False'}
              </div>
            </div>
          ))}
        </div>
        <div className="text-xs font-semibold text-[var(--text-primary)]">
          Outcome: {loanApproved ? 'Eligible — all three gates evaluated True.' : 'Stopped early — Python never wasted time checking greyed-out conditions.'}
        </div>
      </div>

      {/* Section 3: Real-Life Scenario Event Timeline + Try-it Presets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
              <TrafficCone className="w-4 h-4 text-[var(--accent-primary)]" />
              <span>Scenario Timeline: Smart Traffic Signal</span>
            </span>
            <button
              type="button"
              onClick={() => setEventIdx((i) => (i + 1) % TRAFFIC_EVENTS.length)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] font-semibold hover:border-[var(--accent-primary)] whitespace-nowrap"
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>Next Event</span>
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {TRAFFIC_EVENTS.map((ev, i) => (
              <button
                key={ev.time}
                type="button"
                onClick={() => setEventIdx(i)}
                className={`p-2 rounded-lg border text-left transition-colors ${
                  i === eventIdx
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-semibold'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                }`}
              >
                <div className="text-[11px] truncate">{ev.time}</div>
                <div className="font-mono-tabular text-[10px]">{ev.signal}</div>
              </button>
            ))}
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 space-y-1">
            <div className="font-semibold text-[var(--text-primary)]">{currentTraffic.note}</div>
            <div className="font-mono-tabular text-[11px] text-[var(--accent-soft-text)]">
              match &quot;{currentTraffic.signal}&quot; (emergency={currentTraffic.emergency ? 'True' : 'False'}) → {trafficAction}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
          <div className="font-bold text-[var(--text-primary)]">Try it yourself in Code Editor</div>
          <p className="text-[var(--text-secondary)] m-0">
            Load a fresh conditional experiment into the editor and step through line by line:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {[
              {
                label: 'USSD *737# match-case',
                code: `choice = "2"\nmatch choice:\n    case "1":\n        print("Check Balance: ₦24,500")\n    case "2":\n        print("Buy Airtime ₦500")\n    case "3":\n        print("Transfer Money")\n    case _:\n        print("Invalid USSD option")`,
              },
              {
                label: 'Chained Range Validator',
                code: `temp = 37.8\nif 36.1 <= temp <= 37.2:\n    print("Normal temperature")\nelif 37.3 <= temp < 39.0:\n    print("Mild fever — see nurse")\nelse:\n    print("Urgent attention needed")`,
              },
              {
                label: 'Ternary Transport Fare',
                code: `is_student = True\nfare = 200 if is_student else 400\nprint(f"Pay ₦{fare} for the bus")`,
              },
              {
                label: 'Safe is None vs 0',
                code: `discount = 0\nif discount is None:\n    print("Discount missing")\nelse:\n    print("Explicit discount:", discount)`,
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
    </div>
  );
};
