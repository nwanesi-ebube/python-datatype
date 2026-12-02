import React from 'react';
import { motion } from 'motion/react';
import { LessonDefinition, TraceStep } from '../../types/lab';

interface Part2ScenesProps {
  sceneType: LessonDefinition['sceneType'];
  currentStep: TraceStep | null;
  reduceMotion: boolean;
}

function getVarRepr(step: TraceStep | null, name: string): string | null {
  if (!step) return null;
  const v = step.variables.find((item) => item.name === name);
  return v ? v.repr : null;
}

function stripQuotes(s: string | null): string {
  if (!s) return '—';
  return s.replace(/^['"]|['"]$/g, '');
}

export const Part2Scenes: React.FC<Part2ScenesProps> = ({
  sceneType,
  currentStep,
  reduceMotion,
}) => {
  const dur = reduceMotion ? 0 : 0.3;

  if (sceneType === 'p2-waec-grader') {
    const score = Number(getVarRepr(currentStep, 'score') ?? 78);
    const grade = stripQuotes(getVarRepr(currentStep, 'grade'));
    const remark = stripQuotes(getVarRepr(currentStep, 'remark'));
    const activeBand = score >= 75 ? 0 : score >= 65 ? 1 : score >= 50 ? 2 : 3;

    return (
      <g>
        <rect x="20" y="18" width="260" height="184" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="38" textAnchor="middle" fill="var(--accent-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-display)">
          WAEC DECISION TREE (score = {isNaN(score) ? '—' : score})
        </text>
        {[
          { y: 48, label: 'if score >= 75', result: 'A1' },
          { y: 80, label: 'elif score >= 65', result: 'B2' },
          { y: 112, label: 'elif score >= 50', result: 'C4' },
          { y: 144, label: 'else', result: 'F9' },
        ].map((band, idx) => {
          const active = currentStep !== null && activeBand === idx;
          return (
            <motion.g
              key={band.label}
              animate={{ x: active ? 4 : 0 }}
              transition={{ duration: dur }}
            >
              <rect
                x="32"
                y={band.y}
                width="236"
                height="26"
                rx="6"
                fill={active ? 'var(--semantic-success-soft)' : 'var(--bg-canvas)'}
                stroke={active ? 'var(--semantic-success)' : 'var(--border-subtle)'}
                strokeWidth={active ? 1.8 : 1}
              />
              <text x="42" y={band.y + 17} fill="var(--text-primary)" fontSize="10" fontWeight="600" fontFamily="var(--font-mono)">
                {band.label}
              </text>
              <text
                x="258"
                y={band.y + 17}
                textAnchor="end"
                fill={active ? 'var(--semantic-success-text)' : 'var(--text-muted)'}
                fontSize="10"
                fontWeight="700"
                fontFamily="var(--font-mono)"
              >
                {active ? `TAKEN → ${grade !== '—' ? grade : band.result}` : band.result}
              </text>
            </motion.g>
          );
        })}
        <text x="150" y="190" textAnchor="middle" fill="var(--text-secondary)" fontSize="9.5" fontWeight="600">
          Remark: {remark.length > 34 ? remark.slice(0, 33) + '…' : remark}
        </text>
      </g>
    );
  }

  if (sceneType === 'p2-logic-gates') {
    const validAge = getVarRepr(currentStep, 'valid_age') === 'True';
    const balance = Number((getVarRepr(currentStep, 'balance') ?? '15000').replace(/_/g, ''));
    const balOk = !isNaN(balance) && balance >= 10000;
    const gOk = getVarRepr(currentStep, 'has_guarantor') === 'True';
    const passed = validAge && balOk && gOk;

    return (
      <g>
        <rect x="20" y="18" width="260" height="184" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="38" textAnchor="middle" fill="var(--accent-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-display)">
          LOAN GATE · SHORT-CIRCUIT FLOW
        </text>
        {[
          { y: 50, text: '18 <= age <= 65', pass: validAge, skipped: false },
          { y: 88, text: 'balance >= 10_000', pass: balOk, skipped: currentStep !== null && !validAge },
          { y: 126, text: 'has_guarantor or >= 50k', pass: gOk, skipped: currentStep !== null && (!validAge || !balOk) },
        ].map((gate) => (
          <g key={gate.text} opacity={gate.skipped ? 0.42 : 1}>
            <rect
              x="34"
              y={gate.y}
              width="232"
              height="28"
              rx="6"
              fill={gate.skipped ? 'var(--bg-inset)' : gate.pass ? 'var(--semantic-success-soft)' : 'var(--bg-canvas)'}
              stroke={gate.pass && !gate.skipped ? 'var(--semantic-success)' : 'var(--border-subtle)'}
            />
            <text x="44" y={gate.y + 18} fill="var(--text-primary)" fontSize="10" fontFamily="var(--font-mono)">
              {gate.text}
            </text>
            <text x="256" y={gate.y + 18} textAnchor="end" fill="var(--text-secondary)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">
              {gate.skipped ? 'SKIPPED' : currentStep ? (gate.pass ? 'True' : 'False') : '—'}
            </text>
          </g>
        ))}
        <rect
          x="52"
          y="164"
          width="196"
          height="26"
          rx="6"
          fill={currentStep ? (passed ? 'var(--semantic-success-soft)' : 'var(--semantic-warning-soft)') : 'var(--bg-elevated)'}
          stroke="var(--border-hairline)"
        />
        <text x="150" y="181" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="700">
          {currentStep ? (passed ? 'APPROVED (All gates passed)' : 'HELD (Short-circuited)') : 'Step to test each gate'}
        </text>
      </g>
    );
  }

  if (sceneType === 'p2-truthy-check') {
    const score = getVarRepr(currentStep, 'score') ?? '0';
    const note = getVarRepr(currentStep, 'scholarship_note') ?? 'None';
    const plan = stripQuotes(getVarRepr(currentStep, 'fee_label'));
    return (
      <g>
        <rect x="20" y="18" width="260" height="184" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="38" textAnchor="middle" fill="var(--accent-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-display)">
          NONE vs ZERO &amp; TERNARY CHECK
        </text>
        <rect x="34" y="52" width="110" height="62" rx="8" fill="var(--bg-canvas)" stroke="var(--border-subtle)" />
        <text x="89" y="72" textAnchor="middle" fill="var(--text-muted)" fontSize="9.5">score</text>
        <text x="89" y="92" textAnchor="middle" fill="var(--text-primary)" fontSize="14" fontWeight="700" fontFamily="var(--font-mono)">{score}</text>
        <text x="89" y="106" textAnchor="middle" fill="var(--semantic-success-text)" fontSize="8.5" fontWeight="600">is None → False</text>

        <rect x="156" y="52" width="110" height="62" rx="8" fill="var(--bg-canvas)" stroke="var(--border-subtle)" />
        <text x="211" y="72" textAnchor="middle" fill="var(--text-muted)" fontSize="9.5">note</text>
        <text x="211" y="92" textAnchor="middle" fill="var(--text-primary)" fontSize="13" fontWeight="700" fontFamily="var(--font-mono)">{note}</text>
        <text x="211" y="106" textAnchor="middle" fill="var(--semantic-warning-text)" fontSize="8.5" fontWeight="600">is None → True</text>

        <rect x="34" y="128" width="232" height="58" rx="8" fill="var(--accent-soft)" stroke="var(--accent-primary)" />
        <text x="150" y="149" textAnchor="middle" fill="var(--text-secondary)" fontSize="9.5" fontWeight="600">
          Ternary Result (fee_label)
        </text>
        <text x="150" y="170" textAnchor="middle" fill="var(--text-primary)" fontSize="11.5" fontWeight="700" fontFamily="var(--font-mono)">
          {plan}
        </text>
      </g>
    );
  }

  if (sceneType === 'p2-match-case') {
    const signal = stripQuotes(getVarRepr(currentStep, 'signal')).toLowerCase();
    const action = stripQuotes(getVarRepr(currentStep, 'action'));
    const isRed = signal === 'red';
    const isAmber = signal === 'amber' || signal === 'flashing_yellow';
    const isGreen = signal === 'green';

    return (
      <g>
        <rect x="20" y="18" width="260" height="184" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="38" textAnchor="middle" fill="var(--accent-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-display)">
          MATCH / CASE TRAFFIC CONTROLLER
        </text>
        {/* Traffic light housing */}
        <rect x="38" y="52" width="54" height="132" rx="12" fill="var(--console-bg)" stroke="var(--border-hairline)" strokeWidth="2" />
        <circle cx="65" cy="78" r="14" fill={isRed ? '#EF4444' : '#334155'} />
        <circle cx="65" cy="118" r="14" fill={isAmber ? '#F59E0B' : '#334155'} />
        <circle cx="65" cy="158" r="14" fill={isGreen ? '#10B981' : '#334155'} />

        {/* Matched branch */}
        <rect x="106" y="54" width="160" height="128" rx="8" fill="var(--bg-canvas)" stroke="var(--border-subtle)" />
        <text x="118" y="76" fill="var(--text-muted)" fontSize="9.5" fontFamily="var(--font-mono)">
          signal = &quot;{signal}&quot;
        </text>
        <line x1="118" y1="84" x2="254" y2="84" stroke="var(--border-subtle)" />
        <text x="118" y="106" fill="var(--accent-primary)" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">
          Matched case:
        </text>
        <text x="118" y="128" fill="var(--text-primary)" fontSize="10" fontWeight="600">
          {action.length > 24 ? action.slice(0, 23) + '…' : action}
        </text>
        <text x="118" y="164" fill="var(--text-muted)" fontSize="9">
          Stops at first matching pattern
        </text>
      </g>
    );
  }

  if (sceneType === 'p2-water-tank') {
    const rawLitres = Number(getVarRepr(currentStep, 'tank_litres') ?? 0);
    const litres = isNaN(rawLitres) ? 0 : Math.min(1000, Math.max(0, rawLitres));
    const fillPct = litres / 1000;
    const fillH = Math.round(fillPct * 108);
    const pumps = getVarRepr(currentStep, 'pumps') ?? '0';
    const triesLeft = getVarRepr(currentStep, 'tries_left') ?? '3';

    return (
      <g>
        <rect x="20" y="18" width="260" height="184" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="38" textAnchor="middle" fill="var(--accent-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-display)">
          WHILE LOOP · BOREHOLE TANK
        </text>
        {/* Tank */}
        <rect x="38" y="54" width="84" height="114" rx="8" fill="var(--bg-canvas)" stroke="var(--border-hairline)" strokeWidth="2" />
        <motion.rect
          x="40"
          width="80"
          rx="6"
          fill="#0EA5E9"
          opacity={0.78}
          animate={{ y: 166 - fillH, height: Math.max(0, fillH) }}
          transition={{ duration: dur }}
        />
        <text x="80" y="184" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">
          {litres}L / 1000L
        </text>

        {/* Loop telemetry card */}
        <rect x="136" y="54" width="130" height="114" rx="8" fill="var(--bg-canvas)" stroke="var(--border-subtle)" />
        <text x="148" y="76" fill="var(--text-muted)" fontSize="9.5">pumps run:</text>
        <text x="254" y="76" textAnchor="end" fill="var(--accent-primary)" fontSize="12" fontWeight="700" fontFamily="var(--font-mono)">
          {pumps}
        </text>
        <text x="148" y="102" fill="var(--text-muted)" fontSize="9.5">condition:</text>
        <text x="148" y="118" fill={litres < 1000 ? 'var(--semantic-success-text)' : 'var(--semantic-warning-text)'} fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">
          {litres < 1000 ? `${litres} < 1000 (True)` : '1000 < 1000 (False)'}
        </text>
        <line x1="148" y1="130" x2="254" y2="130" stroke="var(--border-subtle)" />
        <text x="148" y="150" fill="var(--text-secondary)" fontSize="9.5" fontFamily="var(--font-mono)">
          ATM tries_left: {triesLeft}
        </text>
      </g>
    );
  }

  if (sceneType === 'p2-roll-call') {
    const activeName = stripQuotes(getVarRepr(currentStep, 'name'));
    const activeSubject = stripQuotes(getVarRepr(currentStep, 'subject'));
    const roster = ['Chidi', 'Amina', 'Tunde', 'Ngozi'];

    return (
      <g>
        <rect x="20" y="18" width="260" height="184" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="38" textAnchor="middle" fill="var(--accent-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-display)">
          FOR LOOP · JSS2 ROLL CALL
        </text>
        {roster.map((student, idx) => {
          const isCurrent = activeName === student;
          return (
            <motion.g
              key={student}
              animate={{ x: isCurrent ? 6 : 0 }}
              transition={{ duration: dur }}
            >
              <rect
                x="34"
                y={50 + idx * 28}
                width="232"
                height="23"
                rx="6"
                fill={isCurrent ? 'var(--accent-soft)' : 'var(--bg-canvas)'}
                stroke={isCurrent ? 'var(--accent-primary)' : 'var(--border-subtle)'}
              />
              <text x="46" y={65 + idx * 28} fill="var(--text-primary)" fontSize="10.5" fontWeight={isCurrent ? '700' : '500'} fontFamily="var(--font-mono)">
                {idx + 1}. {student}
              </text>
              {isCurrent && (
                <text x="254" y={65 + idx * 28} textAnchor="end" fill="var(--accent-soft-text)" fontSize="9.5" fontWeight="700">
                  CURRENT
                </text>
              )}
            </motion.g>
          );
        })}
        <text x="150" y="184" textAnchor="middle" fill="var(--text-secondary)" fontSize="9.5" fontFamily="var(--font-mono)">
          {activeSubject !== '—' ? `dict.items() → ${activeSubject}` : `countdown sec = ${getVarRepr(currentStep, 'sec') ?? '—'}`}
        </text>
      </g>
    );
  }

  if (sceneType === 'p2-loop-control') {
    const activeStall = stripQuotes(getVarRepr(currentStep, 'stall'));
    const stalls = ['empty', 'Garri', 'Tomatoes', 'Yams'];

    return (
      <g>
        <rect x="20" y="18" width="260" height="184" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="38" textAnchor="middle" fill="var(--accent-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-display)">
          CONTINUE · BREAK · LOOP ELSE
        </text>
        <g>
          {stalls.map((st, idx) => {
            const x = 32 + idx * 60;
            const current = activeStall === st;
            const skipped = st === 'empty';
            return (
              <g key={st}>
                <rect
                  x={x}
                  y="58"
                  width="54"
                  height="64"
                  rx="7"
                  fill={current ? 'var(--accent-soft)' : 'var(--bg-canvas)'}
                  stroke={current ? 'var(--accent-primary)' : 'var(--border-subtle)'}
                  opacity={skipped ? 0.5 : 1}
                />
                <text x={x + 27} y="88" textAnchor="middle" fill="var(--text-primary)" fontSize="9.5" fontWeight="700">
                  {st}
                </text>
                <text x={x + 27} y="108" textAnchor="middle" fill="var(--text-muted)" fontSize="8">
                  {skipped ? 'continue' : current ? 'check' : 'stall'}
                </text>
              </g>
            );
          })}
        </g>
        <rect x="34" y="138" width="232" height="44" rx="8" fill="var(--bg-elevated)" stroke="var(--border-subtle)" />
        <text x="150" y="157" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="700">
          {currentStep?.loopState ? `Iteration ${currentStep.loopState.iteration} · ${currentStep.loopState.status}` : 'for ... else runs if NO break'}
        </text>
        <text x="150" y="173" textAnchor="middle" fill="var(--text-muted)" fontSize="9">
          break exits early &amp; skips else
        </text>
      </g>
    );
  }

  if (sceneType === 'p2-function-machine') {
    const qty = getVarRepr(currentStep, 'qty') ?? '3';
    const sub = getVarRepr(currentStep, 'sub') ?? getVarRepr(currentStep, 'ans') ?? '—';
    const total = getVarRepr(currentStep, 'total') ?? getVarRepr(currentStep, 'plain_total') ?? '—';
    const stackDepth = currentStep?.callStack?.length ?? 1;
    return (
      <g>
        <rect x="20" y="18" width="260" height="184" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="38" textAnchor="middle" fill="var(--accent-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-display)">
          FUNCTION MACHINE · STACK DEPTH {stackDepth}
        </text>
        {/* Input hopper */}
        <rect x="30" y="54" width="68" height="72" rx="7" fill="var(--bg-canvas)" stroke="var(--border-subtle)" />
        <text x="64" y="72" textAnchor="middle" fill="var(--text-muted)" fontSize="8.5" fontWeight="700">HOPPER</text>
        <text x="64" y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontFamily="var(--font-mono)">qty={qty}</text>
        <text x="64" y="114" textAnchor="middle" fill="var(--text-secondary)" fontSize="8.5">args in</text>
        <line x1="98" y1="90" x2="112" y2="90" stroke="var(--accent-primary)" strokeWidth="2" />
        {/* Processing box */}
        <motion.rect
          x="114"
          y="52"
          width="72"
          height="76"
          rx="8"
          fill="var(--accent-soft)"
          stroke="var(--accent-primary)"
          strokeWidth="1.6"
          animate={stackDepth > 1 ? { scale: [1, 1.03, 1] } : { scale: 1 }}
          transition={{ duration: dur }}
        />
        <text x="150" y="76" textAnchor="middle" fill="var(--accent-soft-text)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">def body</text>
        <text x="150" y="98" textAnchor="middle" fill="var(--text-primary)" fontSize="9.5" fontFamily="var(--font-mono)">sub={sub}</text>
        <text x="150" y="116" textAnchor="middle" fill="var(--text-muted)" fontSize="8">local frame</text>
        <line x1="186" y1="90" x2="200" y2="90" stroke="var(--semantic-success)" strokeWidth="2" />
        {/* Output chute */}
        <rect x="202" y="54" width="68" height="72" rx="7" fill="var(--semantic-success-soft)" stroke="var(--semantic-success)" />
        <text x="236" y="72" textAnchor="middle" fill="var(--semantic-success-text)" fontSize="8.5" fontWeight="700">RETURN</text>
        <text x="236" y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">{total}</text>
        <text x="236" y="114" textAnchor="middle" fill="var(--semantic-success-text)" fontSize="8.5">out chute</text>
        {/* Call stack pills */}
        <rect x="30" y="140" width="240" height="46" rx="7" fill="var(--bg-canvas)" stroke="var(--border-subtle)" />
        <text x="150" y="159" textAnchor="middle" fill="var(--text-primary)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">
          Top Frame: {currentStep?.callStack?.[currentStep.callStack.length - 1]?.name ?? '<module>'}
        </text>
        <text x="150" y="176" textAnchor="middle" fill="var(--text-muted)" fontSize="8.5">
          Calls push a new frame; return hands values back
        </text>
      </g>
    );
  }

  if (sceneType === 'p2-legb-scope') {
    const activeFrame = currentStep?.callStack?.[currentStep.callStack.length - 1]?.name ?? '<module>';
    const tax = getVarRepr(currentStep, 'school_tax') ?? '50';
    return (
      <g>
        <rect x="20" y="18" width="260" height="184" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="38" textAnchor="middle" fill="var(--accent-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-display)">
          LEGB SCOPE LAYERS (Active: {activeFrame})
        </text>
        {[
          { x: 32, y: 48, w: 236, h: 138, label: 'B · Built-in (len, print, None)', color: 'var(--bg-canvas)' },
          { x: 46, y: 70, w: 208, h: 104, label: `G · Global (school_tax = ${tax})`, color: 'var(--bg-elevated)' },
          { x: 60, y: 94, w: 180, h: 68, label: 'E · Enclosing (outer def)', color: 'var(--accent-soft)' },
          { x: 76, y: 118, w: 148, h: 34, label: 'L · Local (inside def)', color: 'var(--semantic-success-soft)' },
        ].map((ring) => (
          <g key={ring.label}>
            <rect x={ring.x} y={ring.y} width={ring.w} height={ring.h} rx="7" fill={ring.color} stroke="var(--border-hairline)" />
            <text x={ring.x + 10} y={ring.y + 15} fill="var(--text-primary)" fontSize="9" fontWeight="700" fontFamily="var(--font-mono)">
              {ring.label}
            </text>
          </g>
        ))}
      </g>
    );
  }

  if (sceneType === 'p2-lambda-sort') {
    const priciest = getVarRepr(currentStep, 'priciest') ?? "('Jollof Pack', 1200)";
    return (
      <g>
        <rect x="20" y="18" width="260" height="184" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="38" textAnchor="middle" fill="var(--accent-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-display)">
          LAMBDA KEY SORTER · pair[1]
        </text>
        {[
          { name: 'Water', price: '₦150', w: 54 },
          { name: 'Puff-Puff', price: '₦200', w: 74 },
          { name: 'Meat Pie', price: '₦450', w: 122 },
          { name: 'Jollof Pack', price: '₦1200', w: 210 },
        ].map((item, idx) => (
          <g key={item.name}>
            <rect x="34" y={50 + idx * 27} width={item.w} height="21" rx="5" fill={idx === 3 ? 'var(--accent-soft)' : 'var(--bg-canvas)'} stroke="var(--border-hairline)" />
            <text x="42" y={64 + idx * 27} fill="var(--text-primary)" fontSize="9.5" fontWeight="600" fontFamily="var(--font-mono)">
              {item.name} · {item.price}
            </text>
          </g>
        ))}
        <rect x="34" y="164" width="232" height="24" rx="6" fill="var(--semantic-success-soft)" stroke="var(--semantic-success)" />
        <text x="150" y="180" textAnchor="middle" fill="var(--semantic-success-text)" fontSize="9" fontWeight="700" fontFamily="var(--font-mono)">
          max(key=lambda): {priciest.length > 26 ? priciest.slice(0, 25) + '…' : priciest}
        </text>
      </g>
    );
  }

  if (sceneType === 'p2-suitcase-unpack') {
    const first = getVarRepr(currentStep, 'student') ?? '"Amina"';
    const middle = getVarRepr(currentStep, 'middle_tests') ?? '[88, 91, 79]';
    const last = getVarRepr(currentStep, 'final_test') ?? '95';
    return (
      <g>
        <rect x="20" y="18" width="260" height="184" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="38" textAnchor="middle" fill="var(--accent-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-display)">
          SUITCASE UNPACKING → SHELVES
        </text>
        <rect x="34" y="48" width="232" height="32" rx="7" fill="var(--bg-elevated)" stroke="var(--border-hairline)" />
        <text x="150" y="68" textAnchor="middle" fill="var(--text-primary)" fontSize="9.5" fontFamily="var(--font-mono)">
          Packed Tuple: (&quot;Amina&quot;, 88, 91, 79, 95)
        </text>
        {[
          { label: 'student', val: first, x: 34, w: 68, hi: false },
          { label: '*middle_tests', val: middle, x: 108, w: 96, hi: true },
          { label: 'final', val: last, x: 210, w: 56, hi: false },
        ].map((shelf) => (
          <g key={shelf.label}>
            <rect x={shelf.x} y="94" width={shelf.w} height="52" rx="6" fill={shelf.hi ? 'var(--accent-soft)' : 'var(--bg-canvas)'} stroke={shelf.hi ? 'var(--accent-primary)' : 'var(--border-subtle)'} />
            <text x={shelf.x + shelf.w / 2} y="112" textAnchor="middle" fill="var(--text-muted)" fontSize="8.5" fontWeight="700" fontFamily="var(--font-mono)">
              {shelf.label}
            </text>
            <text x={shelf.x + shelf.w / 2} y="132" textAnchor="middle" fill="var(--text-primary)" fontSize="9" fontWeight="700" fontFamily="var(--font-mono)">
              {shelf.val.length > 13 ? shelf.val.slice(0, 12) + '…' : shelf.val}
            </text>
          </g>
        ))}
        <text x="150" y="176" textAnchor="middle" fill="var(--text-secondary)" fontSize="9">
          *middle catches leftover items as a list; _ skips unwanted values
        </text>
      </g>
    );
  }

  if (sceneType === 'p2-args-kwargs') {
    const items = getVarRepr(currentStep, 'items') ?? "('Yam', 'Palm Oil', 'Garri')";
    const opts = getVarRepr(currentStep, 'options') ?? "{'currency': '₦', 'discount': 5}";
    return (
      <g>
        <rect x="20" y="18" width="260" height="184" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="38" textAnchor="middle" fill="var(--accent-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-display)">
          CALL SPREAD &amp; *args / **kwargs PACK
        </text>
        <rect x="34" y="52" width="232" height="52" rx="7" fill="var(--accent-soft)" stroke="var(--accent-primary)" />
        <text x="44" y="70" fill="var(--accent-soft-text)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">
          *items (packed tuple)
        </text>
        <text x="44" y="90" fill="var(--text-primary)" fontSize="9.5" fontFamily="var(--font-mono)">
          {items.length > 32 ? items.slice(0, 31) + '…' : items}
        </text>

        <rect x="34" y="114" width="232" height="52" rx="7" fill="var(--semantic-success-soft)" stroke="var(--semantic-success)" />
        <text x="44" y="132" fill="var(--semantic-success-text)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">
          **options (packed dict)
        </text>
        <text x="44" y="152" fill="var(--text-primary)" fontSize="9.5" fontFamily="var(--font-mono)">
          {opts.length > 32 ? opts.slice(0, 31) + '…' : opts}
        </text>
        <text x="150" y="186" textAnchor="middle" fill="var(--text-muted)" fontSize="9">
          f(*basket, **settings) unpacks collections at the call site
        </text>
      </g>
    );
  }

  if (sceneType === 'p2-merge-swap') {
    const m = stripQuotes(getVarRepr(currentStep, 'morning_leader'));
    const a = stripQuotes(getVarRepr(currentStep, 'afternoon_leader'));
    return (
      <g>
        <rect x="20" y="18" width="260" height="184" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="38" textAnchor="middle" fill="var(--accent-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-display)">
          TUPLE SWAP &amp; &#123;**d1, **d2&#125; MERGE
        </text>
        <rect x="36" y="54" width="96" height="44" rx="7" fill="var(--bg-canvas)" stroke="var(--border-hairline)" />
        <text x="84" y="72" textAnchor="middle" fill="var(--text-muted)" fontSize="8.5">morning_leader</text>
        <text x="84" y="89" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">{m}</text>

        <text x="150" y="80" textAnchor="middle" fill="var(--accent-primary)" fontSize="12" fontWeight="700">⇄</text>

        <rect x="168" y="54" width="96" height="44" rx="7" fill="var(--bg-canvas)" stroke="var(--border-hairline)" />
        <text x="216" y="72" textAnchor="middle" fill="var(--text-muted)" fontSize="8.5">afternoon_leader</text>
        <text x="216" y="89" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">{a}</text>

        <rect x="36" y="114" width="228" height="66" rx="8" fill="var(--bg-elevated)" stroke="var(--border-subtle)" />
        <text x="150" y="135" textAnchor="middle" fill="var(--text-primary)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">
          [*north, &quot;Yams&quot;, *south]
        </text>
        <text x="150" y="155" textAnchor="middle" fill="var(--semantic-success-text)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">
          &#123;**defaults, **vip_override&#125;
        </text>
        <text x="150" y="172" textAnchor="middle" fill="var(--text-muted)" fontSize="8.5">
          Later keys replace earlier ones cleanly
        </text>
      </g>
    );
  }

  if (sceneType === 'p2-enumerate-register') {
    const activeRank = getVarRepr(currentStep, 'rank') ?? '1';
    const activeName = stripQuotes(getVarRepr(currentStep, 'name'));
    const runners = ['Amina', 'Chidi', 'Ngozi', 'Tunde'];
    return (
      <g>
        <rect x="20" y="18" width="260" height="184" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="38" textAnchor="middle" fill="var(--accent-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-display)">
          ENUMERATE(RUNNERS, START=1)
        </text>
        {runners.map((r, i) => {
          const isCur = activeName === r;
          return (
            <g key={r}>
              <rect x="34" y={50 + i * 30} width="232" height="24" rx="6" fill={isCur ? 'var(--accent-soft)' : 'var(--bg-canvas)'} stroke={isCur ? 'var(--accent-primary)' : 'var(--border-subtle)'} />
              <text x="48" y={66 + i * 30} fill="var(--accent-primary)" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">#{i + 1}</text>
              <text x="84" y={66 + i * 30} fill="var(--text-primary)" fontSize="10" fontWeight={isCur ? '700' : '500'} fontFamily="var(--font-mono)">{r}</text>
              {isCur && (
                <text x="254" y={66 + i * 30} textAnchor="end" fill="var(--accent-soft-text)" fontSize="9" fontWeight="700" fontFamily="var(--font-mono)">
                  rank={activeRank}
                </text>
              )}
            </g>
          );
        })}
        <text x="150" y="186" textAnchor="middle" fill="var(--text-muted)" fontSize="9">
          Yields (index, value) pairs cleanly without range(len(...))
        </text>
      </g>
    );
  }

  if (sceneType === 'p2-zipper-pairs' || sceneType === 'p2-zip-advanced') {
    const names = ['Ada', 'Bola', 'Chidi'];
    const marks = ['88', '94', '79'];
    const curName = stripQuotes(getVarRepr(currentStep, 'name'));
    return (
      <g>
        <rect x="20" y="18" width="260" height="184" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="38" textAnchor="middle" fill="var(--accent-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-display)">
          {sceneType === 'p2-zip-advanced' ? 'ZIP(*PAIRS) & ONE-SHOT ITERATOR' : 'ZIP() PARALLEL TEETH JOINER'}
        </text>
        {names.map((nm, i) => {
          const y = 54 + i * 34;
          const active = curName === nm;
          return (
            <g key={nm}>
              <rect x="34" y={y} width="92" height="25" rx="6" fill={active ? 'var(--accent-soft)' : 'var(--bg-canvas)'} stroke="var(--border-hairline)" />
              <text x="80" y={y + 16} textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontFamily="var(--font-mono)">{nm}</text>
              <text x="150" y={y + 16} textAnchor="middle" fill="var(--accent-primary)" fontSize="11" fontWeight="700">⇄</text>
              <rect x="174" y={y} width="92" height="25" rx="6" fill={active ? 'var(--semantic-success-soft)' : 'var(--bg-canvas)'} stroke="var(--border-hairline)" />
              <text x="220" y={y + 16} textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">{marks[i]}%</text>
            </g>
          );
        })}
        <rect x="34" y="160" width="232" height="28" rx="6" fill="var(--bg-elevated)" stroke="var(--border-subtle)" />
        <text x="150" y="178" textAnchor="middle" fill="var(--text-secondary)" fontSize="9" fontWeight="600">
          {sceneType === 'p2-zip-advanced' ? 'zip(*pairs) unzips; 2nd pass on iterator is []' : 'Stops at shortest list unless zip_longest or strict=True'}
        </text>
      </g>
    );
  }

  if (sceneType === 'p2-conveyor-comp' || sceneType === 'p2-dict-set-comp' || sceneType === 'p2-gen-vs-list') {
    const passMarks = getVarRepr(currentStep, 'pass_marks') ?? '[78, 55, 91, 68]';
    const isDictSet = sceneType === 'p2-dict-set-comp';
    const isGen = sceneType === 'p2-gen-vs-list';
    return (
      <g>
        <rect x="20" y="18" width="260" height="184" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="38" textAnchor="middle" fill="var(--accent-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-display)">
          {isGen ? 'LAZY GENERATOR (x for x)' : isDictSet ? 'DICT / SET COMPREHENSION' : 'CONVEYOR-BELT COMPREHENSION'}
        </text>
        {[
          { x: 32, title: '1. Source', val: isDictSet ? 'matrix / items' : isGen ? 'sales stream' : 'scores list', fill: 'var(--bg-canvas)' },
          { x: 112, title: '2. Gate if', val: isGen ? 'yields 1-by-1' : isDictSet ? 'outer -> inner' : 'if s >= 50', fill: 'var(--accent-soft)' },
          { x: 192, title: '3. Basket', val: isGen ? 'O(1) RAM' : isDictSet ? '{k: v} / {set}' : '[expr]', fill: 'var(--semantic-success-soft)' },
        ].map((stage, i) => (
          <g key={stage.title}>
            <rect x={stage.x} y="54" width="76" height="62" rx="7" fill={stage.fill} stroke="var(--border-hairline)" />
            <text x={stage.x + 38} y="74" textAnchor="middle" fill="var(--text-muted)" fontSize="8.5" fontWeight="700">{stage.title}</text>
            <text x={stage.x + 38} y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">{stage.val}</text>
            {i < 2 && <line x1={stage.x + 76} y1="85" x2={stage.x + 80} y2="85" stroke="var(--accent-primary)" strokeWidth="2" />}
          </g>
        ))}
        <rect x="32" y="130" width="236" height="54" rx="7" fill="var(--bg-elevated)" stroke="var(--border-subtle)" />
        <text x="150" y="150" textAnchor="middle" fill="var(--text-primary)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">
          {isGen
            ? `sum(gen) -> ${getVarRepr(currentStep, 'totals') ?? 'drains in 1 pass'}`
            : isDictSet
            ? `cities: ${stripQuotes(getVarRepr(currentStep, 'unique_cities'))}`
            : `pass_marks = ${passMarks.length > 20 ? passMarks.slice(0, 19) + '…' : passMarks}`}
        </text>
        <text x="150" y="170" textAnchor="middle" fill="var(--text-muted)" fontSize="8.5">
          {isGen ? 'No large intermediate list built in memory' : 'Expression runs for every item that passes the gate'}
        </text>
      </g>
    );
  }

  if (sceneType === 'p2-assembly-pipeline' || sceneType === 'p2-hof-predicates' || sceneType === 'p2-hof-partial') {
    const rev = getVarRepr(currentStep, 'revenue') ?? getVarRepr(currentStep, 'big_orders') ?? '₦16,700';
    return (
      <g>
        <rect x="20" y="18" width="260" height="184" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="38" textAnchor="middle" fill="var(--accent-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-display)">
          {sceneType === 'p2-hof-partial' ? 'FUNCTOOLS.PARTIAL & COMPOSE' : 'HIGHER-ORDER ASSEMBLY LINE'}
        </text>
        {[
          { x: 32, name: 'map(fn)', sub: 'Transform each', bg: 'var(--bg-canvas)' },
          { x: 112, name: 'filter(fn)', sub: 'Keep matching', bg: 'var(--accent-soft)' },
          { x: 192, name: 'reduce(fn)', sub: 'Fold to 1', bg: 'var(--semantic-success-soft)' },
        ].map((st) => (
          <g key={st.name}>
            <rect x={st.x} y="54" width="76" height="62" rx="7" fill={st.bg} stroke="var(--border-hairline)" />
            <text x={st.x + 38} y="78" textAnchor="middle" fill="var(--text-primary)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">{st.name}</text>
            <text x={st.x + 38} y="98" textAnchor="middle" fill="var(--text-secondary)" fontSize="8.5">{st.sub}</text>
          </g>
        ))}
        <rect x="32" y="130" width="236" height="54" rx="7" fill="var(--bg-elevated)" stroke="var(--border-subtle)" />
        <text x="150" y="150" textAnchor="middle" fill="var(--text-primary)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">
          Pipeline State: {rev.length > 24 ? rev.slice(0, 23) + '…' : rev}
        </text>
        <text x="150" y="170" textAnchor="middle" fill="var(--text-muted)" fontSize="8.5">
          Functions travel as values (without parentheses) between stations
        </text>
      </g>
    );
  }

  if (sceneType === 'p2-closure-backpack') {
    const countVal = getVarRepr(currentStep, 'sales_count') ?? '1';
    const trader = stripQuotes(getVarRepr(currentStep, 'trader_name'));
    return (
      <g>
        <rect x="20" y="18" width="260" height="184" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="38" textAnchor="middle" fill="var(--accent-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-display)">
          CLOSURE BACKPACK · FREE VARIABLE CELL
        </text>
        <rect x="34" y="52" width="136" height="84" rx="8" fill="var(--bg-canvas)" stroke="var(--border-hairline)" />
        <text x="102" y="72" textAnchor="middle" fill="var(--text-muted)" fontSize="9" fontWeight="700" fontFamily="var(--font-mono)">inner function</text>
        <text x="102" y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">record_sale()</text>
        <text x="102" y="118" textAnchor="middle" fill="var(--text-secondary)" fontSize="8.5">uses nonlocal cell</text>

        <rect x="180" y="52" width="86" height="84" rx="8" fill="var(--accent-soft)" stroke="var(--accent-primary)" />
        <text x="223" y="72" textAnchor="middle" fill="var(--accent-soft-text)" fontSize="8.5" fontWeight="700">BACKPACK</text>
        <text x="223" y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">count={countVal}</text>
        <text x="223" y="116" textAnchor="middle" fill="var(--text-secondary)" fontSize="8.5" fontFamily="var(--font-mono)">{trader === '—' ? 'Ada' : trader}</text>

        <rect x="34" y="148" width="232" height="38" rx="6" fill="var(--bg-elevated)" stroke="var(--border-subtle)" />
        <text x="150" y="170" textAnchor="middle" fill="var(--text-muted)" fontSize="9">
          Survives after outer def exits · use i=i inside loops!
        </text>
      </g>
    );
  }

  if (sceneType === 'p2-decorator-wrap' || sceneType === 'p2-decorator-checkpoint') {
    const role = stripQuotes(getVarRepr(currentStep, 'current_role'));
    const decInfo = currentStep?.decoratorChain?.decorators?.join(' -> ') ?? '@log_gate -> @require_admin';
    return (
      <g>
        <rect x="20" y="18" width="260" height="184" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="38" textAnchor="middle" fill="var(--accent-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-display)">
          {sceneType === 'p2-decorator-checkpoint' ? `SECURITY CHECKPOINT (${role === '—' ? 'Admin' : role})` : 'GIFT-WRAP DECORATOR LAYERS'}
        </text>
        <rect x="34" y="50" width="232" height="104" rx="8" fill="var(--accent-soft)" stroke="var(--accent-primary)" />
        <text x="150" y="68" textAnchor="middle" fill="var(--accent-soft-text)" fontSize="9" fontWeight="700" fontFamily="var(--font-mono)">
          Outer Wrapper (Before &amp; After hooks)
        </text>
        <rect x="54" y="78" width="192" height="64" rx="7" fill="var(--semantic-success-soft)" stroke="var(--semantic-success)" />
        <text x="150" y="96" textAnchor="middle" fill="var(--semantic-success-text)" fontSize="9" fontWeight="700" fontFamily="var(--font-mono)">
          Inner Guard / Cache
        </text>
        <rect x="78" y="106" width="144" height="28" rx="6" fill="var(--bg-canvas)" stroke="var(--border-hairline)" />
        <text x="150" y="124" textAnchor="middle" fill="var(--text-primary)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">
          Core Function (*args)
        </text>
        <text x="150" y="176" textAnchor="middle" fill="var(--text-secondary)" fontSize="9" fontFamily="var(--font-mono)">
          Chain: {decInfo.length > 34 ? decInfo.slice(0, 33) + '…' : decInfo}
        </text>
      </g>
    );
  }

  if (sceneType === 'p2-traceback-anatomy' || sceneType === 'p2-type-collision' || sceneType === 'p2-defensive-types') {
    const activeFrame = currentStep?.callStack?.[currentStep.callStack.length - 1]?.name ?? '<module>';
    const isCollision = sceneType === 'p2-type-collision';
    const isDefensive = sceneType === 'p2-defensive-types';
    const receipt = stripQuotes(getVarRepr(currentStep, 'receipt_line') ?? getVarRepr(currentStep, 'ordered'));

    return (
      <g>
        <rect x="20" y="18" width="260" height="184" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="38" textAnchor="middle" fill="var(--accent-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-display)">
          {isCollision
            ? 'TYPE COLLISION & NONETYPE LAB'
            : isDefensive
            ? 'DEFENSIVE TYPE() & ISINSTANCE()'
            : `TRACEBACK ANATOMY · ${activeFrame}`}
        </text>
        {isCollision ? (
          <g>
            <rect x="34" y="54" width="96" height="44" rx="7" fill="var(--accent-soft)" stroke="var(--accent-primary)" />
            <text x="82" y="74" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">str &quot;₦&quot;</text>
            <text x="82" y="89" textAnchor="middle" fill="var(--text-muted)" fontSize="8.5">text sequence</text>
            <text x="150" y="81" textAnchor="middle" fill="var(--semantic-error)" fontSize="13" fontWeight="700">⚡</text>
            <rect x="170" y="54" width="96" height="44" rx="7" fill="var(--semantic-warning-soft)" stroke="var(--semantic-warning)" />
            <text x="218" y="74" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">int 1200</text>
            <text x="218" y="89" textAnchor="middle" fill="var(--text-muted)" fontSize="8.5">whole number</text>
            <rect x="34" y="112" width="232" height="72" rx="7" fill="var(--bg-canvas)" stroke="var(--border-subtle)" />
            <text x="150" y="135" textAnchor="middle" fill="var(--semantic-success-text)" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">
              Fix: sorted(scores) / tuple keys / str(price)
            </text>
            <text x="150" y="156" textAnchor="middle" fill="var(--text-secondary)" fontSize="9.5" fontFamily="var(--font-mono)">
              ordered = {receipt.length > 26 ? receipt.slice(0, 25) + '…' : receipt}
            </text>
          </g>
        ) : (
          <g>
            {[
              { y: 50, tag: '3. Caller', code: 'checkout("Rice", 8500)', active: activeFrame === 'checkout', bottom: false },
              { y: 84, tag: '2. Callee', code: 'format_receipt(item, price)', active: activeFrame === 'format_receipt', bottom: false },
              { y: 118, tag: '1. Guard/Error', code: isDefensive ? 'isinstance(val, (int, float))' : 'Read bottom line FIRST!', active: true, bottom: true },
            ].map((row) => (
              <g key={row.tag}>
                <rect
                  x="34"
                  y={row.y}
                  width="232"
                  height="28"
                  rx="6"
                  fill={row.bottom ? 'var(--semantic-success-soft)' : row.active ? 'var(--accent-soft)' : 'var(--bg-canvas)'}
                  stroke={row.bottom ? 'var(--semantic-success)' : row.active ? 'var(--accent-primary)' : 'var(--border-subtle)'}
                />
                <text x="42" y={row.y + 18} fill="var(--text-muted)" fontSize="8.5" fontWeight="700">{row.tag}</text>
                <text x="114" y={row.y + 18} fill="var(--text-primary)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">{row.code}</text>
              </g>
            ))}
            <text x="150" y="174" textAnchor="middle" fill="var(--text-secondary)" fontSize="9.5" fontFamily="var(--font-mono)">
              Result: {receipt.length > 32 ? receipt.slice(0, 31) + '…' : receipt}
            </text>
          </g>
        )}
      </g>
    );
  }

  if (
    sceneType === 'p2-safety-net' ||
    sceneType === 'p2-exception-hierarchy' ||
    sceneType === 'p2-safe-patterns' ||
    sceneType === 'p2-retry-pattern'
  ) {
    const isTree = sceneType === 'p2-exception-hierarchy';
    const wallet = getVarRepr(currentStep, 'wallet') ?? '15000';
    const rawPass = getVarRepr(currentStep, 'raw_passengers') ?? '"6"';
    return (
      <g>
        <rect x="20" y="18" width="260" height="184" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="38" textAnchor="middle" fill="var(--accent-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-display)">
          {isTree
            ? `EXCEPTION TREE · WALLET ₦${wallet}`
            : sceneType === 'p2-retry-pattern'
            ? 'BOUNDED RETRY & VALIDATION LOOP'
            : sceneType === 'p2-safe-patterns'
            ? 'ASSERT · WITH CLEANUP · LOGGING'
            : `SAFETY NET · INPUT ${rawPass}`}
        </text>
        {isTree ? (
          <g>
            <rect x="85" y="48" width="130" height="24" rx="6" fill="var(--bg-elevated)" stroke="var(--border-hairline)" />
            <text x="150" y="64" textAnchor="middle" fill="var(--text-primary)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">Exception</text>
            <line x1="150" y1="72" x2="82" y2="92" stroke="var(--border-hairline)" />
            <line x1="150" y1="72" x2="150" y2="92" stroke="var(--border-hairline)" />
            <line x1="150" y1="72" x2="218" y2="92" stroke="var(--border-hairline)" />
            <rect x="34" y="92" width="96" height="36" rx="6" fill="var(--accent-soft)" stroke="var(--accent-primary)" />
            <text x="82" y="108" textAnchor="middle" fill="var(--text-primary)" fontSize="8.5" fontWeight="700" fontFamily="var(--font-mono)">ArithmeticError</text>
            <text x="82" y="121" textAnchor="middle" fill="var(--text-muted)" fontSize="8" fontFamily="var(--font-mono)">ZeroDivisionError</text>
            <rect x="136" y="92" width="76" height="36" rx="6" fill="var(--semantic-warning-soft)" stroke="var(--semantic-warning)" />
            <text x="174" y="108" textAnchor="middle" fill="var(--text-primary)" fontSize="8.5" fontWeight="700" fontFamily="var(--font-mono)">LookupError</text>
            <text x="174" y="121" textAnchor="middle" fill="var(--text-muted)" fontSize="8" fontFamily="var(--font-mono)">Index / Key</text>
            <rect x="218" y="92" width="48" height="36" rx="6" fill="var(--semantic-success-soft)" stroke="var(--semantic-success)" />
            <text x="242" y="114" textAnchor="middle" fill="var(--text-primary)" fontSize="8" fontWeight="700" fontFamily="var(--font-mono)">Custom</text>
            <rect x="34" y="142" width="232" height="42" rx="7" fill="var(--bg-canvas)" stroke="var(--border-subtle)" />
            <text x="150" y="160" textAnchor="middle" fill="var(--text-primary)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">
              class LowFundsError(Exception)
            </text>
            <text x="150" y="175" textAnchor="middle" fill="var(--text-muted)" fontSize="8.5">
              Catch specific child nets before general Exception
            </text>
          </g>
        ) : (
          <g>
            {/* High-wire walker line */}
            <line x1="36" y1="68" x2="264" y2="68" stroke="var(--accent-primary)" strokeWidth="2.5" strokeDasharray="4 3" />
            <motion.circle
              cx="150"
              cy="62"
              r="9"
              fill="var(--accent-primary)"
              animate={{ cx: currentStep ? [110, 150, 190][Math.abs(currentStep.line) % 3] : 150 }}
              transition={{ duration: dur }}
            />
            <text x="150" y="50" textAnchor="middle" fill="var(--text-secondary)" fontSize="8.5" fontWeight="700">try: block wire</text>
            {/* Safety net */}
            <path d="M 36 106 Q 150 128 264 106" fill="none" stroke="var(--semantic-warning)" strokeWidth="2.5" />
            <text x="150" y="106" textAnchor="middle" fill="var(--semantic-warning-text)" fontSize="9" fontWeight="700" fontFamily="var(--font-mono)">
              except (ValueError, ZeroDivisionError) net
            </text>
            {/* Bottom outcomes */}
            <rect x="34" y="132" width="112" height="48" rx="7" fill="var(--semantic-success-soft)" stroke="var(--semantic-success)" />
            <text x="90" y="152" textAnchor="middle" fill="var(--semantic-success-text)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">else:</text>
            <text x="90" y="168" textAnchor="middle" fill="var(--text-secondary)" fontSize="8.5">only if 0 errors</text>

            <rect x="154" y="132" width="112" height="48" rx="7" fill="var(--bg-elevated)" stroke="var(--border-hairline)" />
            <text x="210" y="152" textAnchor="middle" fill="var(--text-primary)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">finally:</text>
            <text x="210" y="168" textAnchor="middle" fill="var(--text-secondary)" fontSize="8.5">ALWAYS closes ledger</text>
          </g>
        )}
      </g>
    );
  }

  if (sceneType === 'p2-datetime-timeline' || sceneType === 'p2-calendar-clock' || sceneType === 'p2-timezone-strip') {
    const daysLeft = getVarRepr(currentStep, 'days_left') ?? '21';
    const overdue = getVarRepr(currentStep, 'overdue_days') ?? '5';
    const age = getVarRepr(currentStep, 'age') ?? '16';
    const isTz = sceneType === 'p2-timezone-strip';
    const isCal = sceneType === 'p2-calendar-clock';
    return (
      <g>
        <rect x="20" y="18" width="260" height="184" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="38" textAnchor="middle" fill="var(--accent-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-display)">
          {isTz
            ? 'WORLD TIME ZONES · ZONEINFO & UTC'
            : isCal
            ? 'STRFTIME / STRPTIME & TERM CALENDAR'
            : 'DATE ARITHMETIC & TIMEDELTA BAR'}
        </text>
        {isTz ? (
          <g>
            {[
              { x: 32, city: 'New York', t: '09:00 AM', off: 'UTC-5', bg: 'var(--bg-canvas)' },
              { x: 112, city: 'UTC', t: '14:00', off: 'UTC+0', bg: 'var(--bg-elevated)' },
              { x: 192, city: 'Lagos', t: '15:00 WAT', off: 'UTC+1', bg: 'var(--accent-soft)' },
            ].map((zone) => (
              <g key={zone.city}>
                <rect x={zone.x} y="54" width="76" height="68" rx="7" fill={zone.bg} stroke="var(--border-hairline)" />
                <text x={zone.x + 38} y="73" textAnchor="middle" fill="var(--text-muted)" fontSize="8.5" fontWeight="700">{zone.city}</text>
                <text x={zone.x + 38} y="93" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">{zone.t}</text>
                <text x={zone.x + 38} y="111" textAnchor="middle" fill="var(--accent-primary)" fontSize="8" fontFamily="var(--font-mono)">{zone.off}</text>
              </g>
            ))}
            <rect x="32" y="136" width="236" height="48" rx="7" fill="var(--semantic-warning-soft)" stroke="var(--semantic-warning)" />
            <text x="150" y="156" textAnchor="middle" fill="var(--semantic-warning-text)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">
              Aware - Naive raises TypeError!
            </text>
            <text x="150" y="173" textAnchor="middle" fill="var(--text-secondary)" fontSize="8.5">
              Use .astimezone(ZoneInfo(&quot;Africa/Lagos&quot;))
            </text>
          </g>
        ) : isCal ? (
          <g>
            <rect x="34" y="52" width="110" height="82" rx="8" fill="var(--bg-canvas)" stroke="var(--border-hairline)" />
            <rect x="34" y="52" width="110" height="22" rx="6" fill="var(--accent-primary)" />
            <text x="89" y="67" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="700">NOV 2026</text>
            <text x="89" y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="22" fontWeight="700" fontFamily="var(--font-mono)">29</text>
            <text x="89" y="118" textAnchor="middle" fill="var(--text-secondary)" fontSize="9">Sunday · Day 333</text>

            <circle cx="212" cy="92" r="38" fill="var(--bg-canvas)" stroke="var(--accent-primary)" strokeWidth="2" />
            <line x1="212" y1="92" x2="226" y2="76" stroke="var(--text-primary)" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="212" y1="92" x2="212" y2="120" stroke="var(--accent-primary)" strokeWidth="2" strokeLinecap="round" />
            <text x="212" y="144" textAnchor="middle" fill="var(--text-primary)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">14:30 (02:30 PM)</text>

            <rect x="34" y="154" width="232" height="32" rx="6" fill="var(--bg-elevated)" stroke="var(--border-subtle)" />
            <text x="150" y="174" textAnchor="middle" fill="var(--text-primary)" fontSize="9" fontWeight="700" fontFamily="var(--font-mono)">
              strftime(&quot;%A, %d %B %Y&quot;) ⇄ strptime()
            </text>
          </g>
        ) : (
          <g>
            <rect x="34" y="56" width="232" height="36" rx="7" fill="var(--bg-canvas)" stroke="var(--border-hairline)" />
            <motion.rect
              x="38"
              y="62"
              height="24"
              rx="5"
              fill="var(--accent-soft)"
              stroke="var(--accent-primary)"
              animate={{ width: currentStep ? 165 : 120 }}
              transition={{ duration: dur }}
            />
            <text x="150" y="78" textAnchor="middle" fill="var(--text-primary)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">
              waec_exam - today = {daysLeft} days
            </text>
            <rect x="34" y="106" width="112" height="58" rx="7" fill="var(--semantic-warning-soft)" stroke="var(--semantic-warning)" />
            <text x="90" y="128" textAnchor="middle" fill="var(--semantic-warning-text)" fontSize="9.5" fontWeight="700">Library Fine</text>
            <text x="90" y="149" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">{overdue} days overdue</text>

            <rect x="154" y="106" width="112" height="58" rx="7" fill="var(--semantic-success-soft)" stroke="var(--semantic-success)" />
            <text x="210" y="128" textAnchor="middle" fill="var(--semantic-success-text)" fontSize="9.5" fontWeight="700">Age Tracker</text>
            <text x="210" y="149" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">{age} yrs</text>
          </g>
        )}
      </g>
    );
  }

  if (sceneType === 'p2-regex-scanner' || sceneType === 'p2-regex-groups' || sceneType === 'p2-regex-quantifiers') {
    const phone = stripQuotes(getVarRepr(currentStep, 'phone'));
    const isGroups = sceneType === 'p2-regex-groups';
    const isQuant = sceneType === 'p2-regex-quantifiers';
    return (
      <g>
        <rect x="20" y="18" width="260" height="184" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="38" textAnchor="middle" fill="var(--accent-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-display)">
          {isGroups
            ? 'NAMED GROUPS (?P<name>) & RE.SUB'
            : isQuant
            ? 'GREEDY (.+) vs LAZY (.+?) & LOOKAROUND'
            : `REGEX SCANNER · ${phone !== '—' ? phone : '08031234567'}`}
        </text>
        {isGroups ? (
          <g>
            <rect x="34" y="52" width="232" height="34" rx="7" fill="var(--bg-canvas)" stroke="var(--border-subtle)" />
            <text x="150" y="73" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">
              Student: amina okafor
            </text>
            <rect x="34" y="98" width="110" height="46" rx="7" fill="var(--accent-soft)" stroke="var(--accent-primary)" />
            <text x="89" y="116" textAnchor="middle" fill="var(--accent-soft-text)" fontSize="8.5" fontWeight="700" fontFamily="var(--font-mono)">?P&lt;first&gt;</text>
            <text x="89" y="134" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">&quot;amina&quot;</text>

            <rect x="156" y="98" width="110" height="46" rx="7" fill="var(--semantic-success-soft)" stroke="var(--semantic-success)" />
            <text x="211" y="116" textAnchor="middle" fill="var(--semantic-success-text)" fontSize="8.5" fontWeight="700" fontFamily="var(--font-mono)">?P&lt;last&gt;</text>
            <text x="211" y="134" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">&quot;okafor&quot;</text>

            <text x="150" y="172" textAnchor="middle" fill="var(--text-secondary)" fontSize="9">
              m.groupdict() returns &#123;&apos;first&apos;: &apos;amina&apos;, &apos;last&apos;: &apos;okafor&apos;&#125;
            </text>
          </g>
        ) : isQuant ? (
          <g>
            <rect x="34" y="52" width="232" height="46" rx="7" fill="var(--semantic-warning-soft)" stroke="var(--semantic-warning)" />
            <text x="44" y="70" fill="var(--semantic-warning-text)" fontSize="9" fontWeight="700" fontFamily="var(--font-mono)">Greedy (.+) → grabs longest span:</text>
            <text x="44" y="88" fill="var(--text-primary)" fontSize="9.5" fontFamily="var(--font-mono)">[&quot;Yam&lt;/b&gt; and &lt;b&gt;Rice&quot;]</text>

            <rect x="34" y="108" width="232" height="46" rx="7" fill="var(--semantic-success-soft)" stroke="var(--semantic-success)" />
            <text x="44" y="126" fill="var(--semantic-success-text)" fontSize="9" fontWeight="700" fontFamily="var(--font-mono)">Lazy (.+?) → stops at 1st close:</text>
            <text x="44" y="144" fill="var(--text-primary)" fontSize="9.5" fontFamily="var(--font-mono)">[&quot;Yam&quot;, &quot;Rice&quot;]</text>

            <text x="150" y="178" textAnchor="middle" fill="var(--text-muted)" fontSize="8.5">
              (?&lt;=₦)\d+ extracts amounts right after Naira symbol
            </text>
          </g>
        ) : (
          <g>
            <rect x="34" y="52" width="232" height="40" rx="7" fill="var(--bg-canvas)" stroke="var(--border-hairline)" />
            <text x="150" y="76" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
              r&quot;^(?:\+234|0)[789][01]\d&#123;8&#125;$&quot;
            </text>
            {[
              { x: 34, label: 'search()', desc: 'Anywhere in text', bg: 'var(--bg-canvas)' },
              { x: 112, label: 'match()', desc: 'Start only', bg: 'var(--accent-soft)' },
              { x: 190, label: 'fullmatch()', desc: 'Whole string', bg: 'var(--semantic-success-soft)' },
            ].map((box) => (
              <g key={box.label}>
                <rect x={box.x} y="106" width="74" height="58" rx="7" fill={box.bg} stroke="var(--border-hairline)" />
                <text x={box.x + 37} y="128" textAnchor="middle" fill="var(--text-primary)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">{box.label}</text>
                <text x={box.x + 37} y="148" textAnchor="middle" fill="var(--text-secondary)" fontSize="8">{box.desc}</text>
              </g>
            ))}
            <text x="150" y="184" textAnchor="middle" fill="var(--text-muted)" fontSize="8.5">
              Always prefix regexes with raw string r&quot;...&quot;
            </text>
          </g>
        )}
      </g>
    );
  }

  if (sceneType === 'p2-file-cabinet' || sceneType === 'p2-file-pointer' || sceneType === 'p2-file-csv-json') {
    const isPtr = sceneType === 'p2-file-pointer';
    const isStruct = sceneType === 'p2-file-csv-json';
    const topStu = stripQuotes(getVarRepr(currentStep, 'first'));
    return (
      <g>
        <rect x="20" y="18" width="260" height="184" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="38" textAnchor="middle" fill="var(--accent-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-display)">
          {isPtr
            ? 'FILE POINTER · SEEK(0) & TELL()'
            : isStruct
            ? 'STRUCTURED DATA · CSV & JSON'
            : 'VIRTUAL FILE CABINET · SANDBOX'}
        </text>
        {isPtr ? (
          <g>
            <rect x="34" y="52" width="232" height="74" rx="8" fill="var(--bg-canvas)" stroke="var(--border-hairline)" />
            <text x="44" y="74" fill="var(--text-muted)" fontSize="9.5" fontFamily="var(--font-mono)">08:00 Amaka present\n</text>
            <line x1="44" y1="84" x2="256" y2="84" stroke="var(--accent-primary)" strokeWidth="2" strokeDasharray="4 2" />
            <text x="44" y="102" fill="var(--text-primary)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">08:04 Chidi present\n</text>
            <text x="44" y="118" fill="var(--text-primary)" fontSize="9.5" fontFamily="var(--font-mono)">08:12 Bola present\n</text>

            <rect x="34" y="138" width="232" height="46" rx="7" fill="var(--accent-soft)" stroke="var(--accent-primary)" />
            <text x="150" y="158" textAnchor="middle" fill="var(--text-primary)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">
              Bookmark: {topStu !== '—' ? topStu : 'readline() advances cursor'}
            </text>
            <text x="150" y="174" textAnchor="middle" fill="var(--text-secondary)" fontSize="8.5">
              &quot;w&quot; wipes old file · &quot;a&quot; appends · &quot;x&quot; protects existing
            </text>
          </g>
        ) : isStruct ? (
          <g>
            <rect x="34" y="52" width="110" height="82" rx="7" fill="var(--bg-canvas)" stroke="var(--border-hairline)" />
            <text x="89" y="70" textAnchor="middle" fill="var(--accent-primary)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">CSV Table</text>
            <text x="42" y="90" fill="var(--text-primary)" fontSize="8.5" fontFamily="var(--font-mono)">name,computer</text>
            <text x="42" y="106" fill="var(--text-secondary)" fontSize="8.5" fontFamily="var(--font-mono)">Amaka,94</text>
            <text x="42" y="122" fill="var(--text-secondary)" fontSize="8.5" fontFamily="var(--font-mono)">Bola,90</text>

            <rect x="156" y="52" width="110" height="82" rx="7" fill="var(--semantic-success-soft)" stroke="var(--semantic-success)" />
            <text x="211" y="70" textAnchor="middle" fill="var(--semantic-success-text)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">JSON State</text>
            <text x="164" y="90" fill="var(--text-primary)" fontSize="8.5" fontFamily="var(--font-mono)">&#123;&quot;player&quot;: &quot;Ada&quot;,</text>
            <text x="164" y="106" fill="var(--text-primary)" fontSize="8.5" fontFamily="var(--font-mono)"> &quot;naira&quot;: 24500&#125;</text>

            <rect x="34" y="146" width="232" height="38" rx="7" fill="var(--bg-elevated)" stroke="var(--border-subtle)" />
            <text x="150" y="169" textAnchor="middle" fill="var(--text-primary)" fontSize="9" fontWeight="600">
              DictReader → rows by column · json.dump/load preserves types
            </text>
          </g>
        ) : (
          <g>
            {[
              { y: 50, folder: '/notes.txt', desc: 'Term 2 Reminder (UTF-8 text)', bg: 'var(--bg-canvas)' },
              { y: 88, folder: '/data/students.csv', desc: 'Class markbook rows', bg: 'var(--accent-soft)' },
              { y: 126, folder: '/logs/', desc: 'Folder (IsADirectoryError if opened!)', bg: 'var(--semantic-warning-soft)' },
            ].map((item) => (
              <g key={item.folder}>
                <rect x="34" y={item.y} width="232" height="30" rx="6" fill={item.bg} stroke="var(--border-hairline)" />
                <text x="44" y={item.y + 19} fill="var(--text-primary)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">{item.folder}</text>
                <text x="256" y={item.y + 19} textAnchor="end" fill="var(--text-secondary)" fontSize="8.5">{item.desc}</text>
              </g>
            ))}
            <text x="150" y="178" textAnchor="middle" fill="var(--text-secondary)" fontSize="9">
              with open(...) as f closes files automatically on exit
            </text>
          </g>
        )}
      </g>
    );
  }

  // =========================================================================
  // M14: CLASSES & OBJECTS (Blueprint->Factory, Dunder Vault, Inheritance/MRO, Composition/Dataclass)
  // =========================================================================
  if (
    sceneType === 'p2-oop-blueprint' ||
    sceneType === 'p2-oop-dunder' ||
    sceneType === 'p2-oop-inheritance' ||
    sceneType === 'p2-oop-composition'
  ) {
    const adaRepr = getVarRepr(currentStep, 'ada') ?? getVarRepr(currentStep, 'kemi') ?? getVarRepr(currentStep, 'b1') ?? '';
    const tundeRepr = getVarRepr(currentStep, 'tunde') ?? getVarRepr(currentStep, 'emeka') ?? getVarRepr(currentStep, 'chinedu') ?? '';
    const headerTitle =
      sceneType === 'p2-oop-blueprint'
        ? 'BLUEPRINT -> STAMPED OBJECT CARDS'
        : sceneType === 'p2-oop-dunder'
          ? 'DUNDER PROTOCOLS & @PROPERTY VAULT'
          : sceneType === 'p2-oop-inheritance'
            ? 'INHERITANCE TREE & MRO LOOKUP'
            : 'COMPOSITION (HAS-A) & @DATACLASS';

    return (
      <g>
        <rect x="14" y="14" width="272" height="192" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="34" textAnchor="middle" fill="var(--accent-primary)" fontSize="10" fontWeight="700" fontFamily="var(--font-display)">
          {headerTitle}
        </text>

        {sceneType === 'p2-oop-blueprint' ? (
          <g>
            {/* Blueprint box */}
            <rect x="26" y="46" width="84" height="122" rx="7" fill="var(--accent-soft)" stroke="var(--accent-primary)" />
            <text x="68" y="64" textAnchor="middle" fill="var(--accent-primary)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">class Student</text>
            <text x="32" y="82" fill="var(--text-primary)" fontSize="8" fontFamily="var(--font-mono)">school = &quot;Unity&quot;</text>
            <text x="32" y="98" fill="var(--text-secondary)" fontSize="8" fontFamily="var(--font-mono)">__init__(self)</text>
            <text x="32" y="114" fill="var(--text-secondary)" fontSize="8" fontFamily="var(--font-mono)">add_score()</text>
            <text x="32" y="130" fill="var(--text-secondary)" fontSize="8" fontFamily="var(--font-mono)">average()</text>
            <path d="M 114 82 L 136 82" stroke="var(--accent-primary)" strokeWidth="1.8" />
            <path d="M 114 134 L 136 134" stroke="var(--accent-primary)" strokeWidth="1.8" />

            {/* Instance 1 */}
            <rect x="140" y="48" width="132" height="52" rx="6" fill={adaRepr ? 'var(--semantic-success-soft)' : 'var(--bg-canvas)'} stroke={adaRepr ? 'var(--semantic-success)' : 'var(--border-subtle)'} />
            <text x="148" y="65" fill="var(--text-primary)" fontSize="9" fontWeight="700" fontFamily="var(--font-mono)">ada (Object #1)</text>
            <text x="148" y="80" fill="var(--text-secondary)" fontSize="8" fontFamily="var(--font-mono)">self.name = &quot;Adaeze&quot;</text>
            <text x="148" y="92" fill="var(--text-secondary)" fontSize="8" fontFamily="var(--font-mono)">self.scores = [84, 91]</text>

            {/* Instance 2 */}
            <rect x="140" y="112" width="132" height="52" rx="6" fill={tundeRepr ? 'var(--semantic-success-soft)' : 'var(--bg-canvas)'} stroke={tundeRepr ? 'var(--semantic-success)' : 'var(--border-subtle)'} />
            <text x="148" y="129" fill="var(--text-primary)" fontSize="9" fontWeight="700" fontFamily="var(--font-mono)">tunde (Object #2)</text>
            <text x="148" y="144" fill="var(--text-secondary)" fontSize="8" fontFamily="var(--font-mono)">self.name = &quot;Tunde&quot;</text>
            <text x="148" y="156" fill="var(--text-secondary)" fontSize="8" fontFamily="var(--font-mono)">self.scores = [76, 88]</text>

            <text x="150" y="188" textAnchor="middle" fill="var(--text-muted)" fontSize="8.5">
              One class blueprint stamps independent objects with separate self dicts
            </text>
          </g>
        ) : sceneType === 'p2-oop-dunder' ? (
          <g>
            {/* Dunder triggers */}
            <rect x="26" y="48" width="120" height="114" rx="7" fill="var(--bg-canvas)" stroke="var(--border-hairline)" />
            <text x="86" y="66" textAnchor="middle" fill="var(--accent-primary)" fontSize="9" fontWeight="700">Dunder Protocol</text>
            <text x="34" y="84" fill="var(--text-primary)" fontSize="8.5" fontFamily="var(--font-mono)">print(x)  -&gt; __str__</text>
            <text x="34" y="101" fill="var(--text-primary)" fontSize="8.5" fontFamily="var(--font-mono)">a == b    -&gt; __eq__</text>
            <text x="34" y="118" fill="var(--text-primary)" fontSize="8.5" fontFamily="var(--font-mono)">a &lt; b     -&gt; __lt__</text>
            <text x="34" y="135" fill="var(--text-primary)" fontSize="8.5" fontFamily="var(--font-mono)">a + b     -&gt; __add__</text>
            <text x="34" y="152" fill="var(--text-primary)" fontSize="8.5" fontFamily="var(--font-mono)">len(a)    -&gt; __len__</text>

            {/* Encapsulation vault */}
            <rect x="156" y="48" width="118" height="114" rx="7" fill="var(--semantic-warning-soft)" stroke="var(--semantic-warning)" />
            <text x="215" y="66" textAnchor="middle" fill="var(--semantic-warning-text)" fontSize="9" fontWeight="700">Encapsulation Gate</text>
            <text x="164" y="86" fill="var(--text-primary)" fontSize="8.5" fontFamily="var(--font-mono)">.owner (public)</text>
            <text x="164" y="106" fill="var(--text-secondary)" fontSize="8.5" fontFamily="var(--font-mono)">._branch (_prot)</text>
            <rect x="164" y="116" width="102" height="36" rx="5" fill="var(--bg-surface)" stroke="var(--semantic-error)" />
            <text x="215" y="131" textAnchor="middle" fill="var(--semantic-error-text)" fontSize="8.5" fontWeight="700" fontFamily="var(--font-mono)">__balance (mangled)</text>
            <text x="215" y="144" textAnchor="middle" fill="var(--text-secondary)" fontSize="7.8">@property setter checks &gt;= 0</text>

            <text x="150" y="188" textAnchor="middle" fill="var(--text-muted)" fontSize="8.5">
              Dunders plug custom objects cleanly into Python built-ins
            </text>
          </g>
        ) : sceneType === 'p2-oop-inheritance' ? (
          <g>
            {/* Parent */}
            <rect x="78" y="46" width="144" height="32" rx="6" fill="var(--bg-canvas)" stroke="var(--border-subtle)" />
            <text x="150" y="61" textAnchor="middle" fill="var(--text-primary)" fontSize="9" fontWeight="700" fontFamily="var(--font-mono)">SchoolMember</text>
            <text x="150" y="72" textAnchor="middle" fill="var(--text-secondary)" fontSize="7.8" fontFamily="var(--font-mono)">__init__(name) · role_badge()</text>
            <line x1="150" y1="78" x2="150" y2="92" stroke="var(--accent-primary)" strokeWidth="1.5" />

            {/* Child */}
            <rect x="64" y="92" width="172" height="34" rx="6" fill="var(--accent-soft)" stroke="var(--accent-primary)" />
            <text x="150" y="107" textAnchor="middle" fill="var(--accent-primary)" fontSize="9" fontWeight="700" fontFamily="var(--font-mono)">Student(SchoolMember)</text>
            <text x="150" y="119" textAnchor="middle" fill="var(--text-primary)" fontSize="7.8" fontFamily="var(--font-mono)">super().__init__ · @classmethod</text>
            <line x1="150" y1="126" x2="150" y2="140" stroke="var(--accent-primary)" strokeWidth="1.5" />

            {/* Grandchild */}
            <rect x="64" y="140" width="172" height="32" rx="6" fill="var(--semantic-success-soft)" stroke="var(--semantic-success)" />
            <text x="150" y="155" textAnchor="middle" fill="var(--semantic-success-text)" fontSize="9" fontWeight="700" fontFamily="var(--font-mono)">Prefect(Student)</text>
            <text x="150" y="166" textAnchor="middle" fill="var(--text-primary)" fontSize="7.8" fontFamily="var(--font-mono)">MRO: Prefect -&gt; Student -&gt; SchoolMember</text>

            <text x="150" y="190" textAnchor="middle" fill="var(--text-muted)" fontSize="8.5">
              Lookup climbs MRO bottom-up and stops at the first matching method
            </text>
          </g>
        ) : (
          <g>
            {/* Composition container */}
            <rect x="26" y="48" width="114" height="114" rx="7" fill="var(--accent-soft)" stroke="var(--accent-primary)" />
            <text x="83" y="66" textAnchor="middle" fill="var(--accent-primary)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">LibraryShelf</text>
            <text x="83" y="81" textAnchor="middle" fill="var(--text-secondary)" fontSize="8">HAS-A list of Books</text>
            <rect x="36" y="92" width="94" height="24" rx="5" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            <text x="83" y="107" textAnchor="middle" fill="var(--text-primary)" fontSize="8" fontFamily="var(--font-mono)">self.books = [...]</text>
            <rect x="36" y="124" width="94" height="24" rx="5" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            <text x="83" y="139" textAnchor="middle" fill="var(--text-primary)" fontSize="8" fontFamily="var(--font-mono)">len(shelf) -&gt; 7</text>

            {/* Dataclass item */}
            <rect x="156" y="48" width="118" height="114" rx="7" fill="var(--semantic-success-soft)" stroke="var(--semantic-success)" />
            <text x="215" y="66" textAnchor="middle" fill="var(--semantic-success-text)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">@dataclass Book</text>
            <text x="164" y="86" fill="var(--text-primary)" fontSize="8" fontFamily="var(--font-mono)">title: str</text>
            <text x="164" y="102" fill="var(--text-primary)" fontSize="8" fontFamily="var(--font-mono)">author: str</text>
            <text x="164" y="118" fill="var(--text-primary)" fontSize="8" fontFamily="var(--font-mono)">copies: int = 1</text>
            <text x="164" y="142" fill="var(--semantic-success-text)" fontSize="7.8" fontWeight="700">Auto __init__ / repr / ==</text>

            <text x="150" y="188" textAnchor="middle" fill="var(--text-muted)" fontSize="8.5">
              Favour composition (&quot;has-a&quot;) over inheritance when objects hold parts
            </text>
          </g>
        )}
      </g>
    );
  }

  if (
    sceneType === 'p2-pip-shop' ||
    sceneType === 'p2-pip-pins' ||
    sceneType === 'p2-venv-rooms' ||
    sceneType === 'p2-venv-project'
  ) {
    const toolboxRepr = getVarRepr(currentStep, 'toolbox') ?? '';
    const pkgHit = Boolean(currentStep && (toolboxRepr.includes('pandas') || getVarRepr(currentStep, 'requirements')));
    const title =
      sceneType === 'p2-pip-shop'
        ? 'PYPI MARKET -> SITE-PACKAGES TOOLBOX'
        : sceneType === 'p2-pip-pins'
          ? 'SEMVER VERSION PINS & DEPENDENCY TREE'
          : sceneType === 'p2-venv-rooms'
            ? 'SEPARATE ROOMS · ISOLATED VENV BOXES'
            : 'REQUIREMENTS.TXT, .GITIGNORE & .ENV';

    return (
      <g>
        <rect x="14" y="14" width="272" height="192" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="34" textAnchor="middle" fill="var(--accent-primary)" fontSize="9.8" fontWeight="700" fontFamily="var(--font-display)">
          {title}
        </text>

        {sceneType === 'p2-pip-shop' ? (
          <g>
            {/* PyPI Store */}
            <rect x="24" y="46" width="104" height="118" rx="7" fill="var(--accent-soft)" stroke="var(--accent-primary)" />
            <text x="76" y="63" textAnchor="middle" fill="var(--accent-primary)" fontSize="9" fontWeight="700" fontFamily="var(--font-mono)">PyPI Store</text>
            <text x="32" y="82" fill="var(--text-primary)" fontSize="8" fontFamily="var(--font-mono)">pandas 2.2.3</text>
            <text x="32" y="98" fill="var(--text-secondary)" fontSize="8" fontFamily="var(--font-mono)">requests 2.32.3</text>
            <text x="32" y="114" fill="var(--text-secondary)" fontSize="8" fontFamily="var(--font-mono)">openpyxl 3.1.5</text>
            <text x="32" y="130" fill="var(--text-secondary)" fontSize="8" fontFamily="var(--font-mono)">+ transitive deps</text>

            {/* Arrow */}
            <motion.path
              d="M 132 104 L 154 104"
              stroke="var(--accent-primary)"
              strokeWidth="2"
              animate={{ opacity: pkgHit ? 1 : 0.6 }}
              transition={{ duration: dur }}
            />

            {/* Site-packages toolbox */}
            <rect x="158" y="46" width="118" height="118" rx="7" fill={pkgHit ? 'var(--semantic-success-soft)' : 'var(--bg-canvas)'} stroke={pkgHit ? 'var(--semantic-success)' : 'var(--border-subtle)'} />
            <text x="217" y="63" textAnchor="middle" fill={pkgHit ? 'var(--semantic-success-text)' : 'var(--text-primary)'} fontSize="8.8" fontWeight="700" fontFamily="var(--font-mono)">site-packages/</text>
            <text x="166" y="84" fill="var(--text-primary)" fontSize="8" fontFamily="var(--font-mono)">pip, setuptools</text>
            <text x="166" y="102" fill="var(--text-secondary)" fontSize="8" fontFamily="var(--font-mono)">numpy, pytz</text>
            <text x="166" y="120" fill="var(--text-secondary)" fontSize="8" fontFamily="var(--font-mono)">pandas, openpyxl</text>
            <text x="166" y="148" fill="var(--accent-primary)" fontSize="7.6" fontWeight="600">python -m pip install</text>

            <text x="150" y="188" textAnchor="middle" fill="var(--text-muted)" fontSize="8.4">
              Stdlib ships inside Python; third-party wheels install from PyPI
            </text>
          </g>
        ) : sceneType === 'p2-pip-pins' ? (
          <g>
            {/* Pin rules */}
            {[
              { y: 48, pin: 'pandas==2.2.3', desc: 'Exact version match only', ok: true },
              { y: 88, pin: 'numpy>=2.0.0', desc: 'Allows newer minor & major updates', ok: true },
              { y: 128, pin: 'requests~=2.32.0', desc: 'Patch fixes (2.32.x), blocks 2.33+', ok: true },
            ].map((row) => (
              <g key={row.pin}>
                <rect x="24" y={row.y} width="252" height="32" rx="6" fill="var(--bg-canvas)" stroke="var(--border-subtle)" />
                <text x="34" y={row.y + 14} fill="var(--accent-primary)" fontSize="8.8" fontWeight="700" fontFamily="var(--font-mono)">{row.pin}</text>
                <text x="34" y={row.y + 26} fill="var(--text-secondary)" fontSize="8">{row.desc}</text>
              </g>
            ))}
            <text x="150" y="188" textAnchor="middle" fill="var(--text-muted)" fontSize="8.4">
              Pin exact versions in requirements.txt to prevent surprise breakage
            </text>
          </g>
        ) : sceneType === 'p2-venv-rooms' ? (
          <g>
            {/* Room A */}
            <rect x="24" y="48" width="116" height="114" rx="7" fill="var(--semantic-success-soft)" stroke="var(--semantic-success)" />
            <text x="82" y="65" textAnchor="middle" fill="var(--semantic-success-text)" fontSize="8.8" fontWeight="700">Room A (.venv)</text>
            <text x="32" y="84" fill="var(--text-primary)" fontSize="8" fontFamily="var(--font-mono)">exam_analyser/</text>
            <text x="32" y="102" fill="var(--text-primary)" fontSize="8" fontWeight="700" fontFamily="var(--font-mono)">pandas==2.2.3</text>
            <text x="32" y="118" fill="var(--text-secondary)" fontSize="8" fontFamily="var(--font-mono)">openpyxl==3.1.5</text>
            <text x="32" y="148" fill="var(--semantic-success-text)" fontSize="7.6">(.venv) prompt active</text>

            {/* Wall */}
            <line x1="150" y1="48" x2="150" y2="162" stroke="var(--border-hairline)" strokeWidth="2" strokeDasharray="4 3" />

            {/* Room B */}
            <rect x="160" y="48" width="116" height="114" rx="7" fill="var(--accent-soft)" stroke="var(--accent-primary)" />
            <text x="218" y="65" textAnchor="middle" fill="var(--accent-primary)" fontSize="8.8" fontWeight="700">Room B (.venv)</text>
            <text x="168" y="84" fill="var(--text-primary)" fontSize="8" fontFamily="var(--font-mono)">fee_archive/</text>
            <text x="168" y="102" fill="var(--text-primary)" fontSize="8" fontWeight="700" fontFamily="var(--font-mono)">pandas==1.5.3</text>
            <text x="168" y="118" fill="var(--text-secondary)" fontSize="8" fontFamily="var(--font-mono)">requests==2.28.0</text>
            <text x="168" y="148" fill="var(--accent-primary)" fontSize="7.6">Isolated site-packages</text>

            <text x="150" y="188" textAnchor="middle" fill="var(--text-muted)" fontSize="8.4">
              Two rooms keep conflicting pandas versions safely separated
            </text>
          </g>
        ) : (
          <g>
            {/* Commit to Git */}
            <rect x="24" y="48" width="118" height="114" rx="7" fill="var(--semantic-success-soft)" stroke="var(--semantic-success)" />
            <text x="83" y="65" textAnchor="middle" fill="var(--semantic-success-text)" fontSize="8.8" fontWeight="700">COMMIT TO GIT</text>
            <text x="34" y="85" fill="var(--text-primary)" fontSize="8.2" fontFamily="var(--font-mono)">main.py</text>
            <text x="34" y="102" fill="var(--text-primary)" fontSize="8.2" fontFamily="var(--font-mono)">requirements.txt</text>
            <text x="34" y="119" fill="var(--text-primary)" fontSize="8.2" fontFamily="var(--font-mono)">.gitignore</text>
            <text x="34" y="136" fill="var(--text-primary)" fontSize="8.2" fontFamily="var(--font-mono)">.env.example</text>

            {/* Keep Private / Ignored */}
            <rect x="156" y="48" width="120" height="114" rx="7" fill="var(--semantic-error-soft)" stroke="var(--semantic-error)" />
            <text x="216" y="65" textAnchor="middle" fill="var(--semantic-error-text)" fontSize="8.8" fontWeight="700">NEVER COMMIT</text>
            <text x="166" y="88" fill="var(--text-primary)" fontSize="8.2" fontWeight="700" fontFamily="var(--font-mono)">.venv/ (too huge)</text>
            <text x="166" y="108" fill="var(--semantic-error-text)" fontSize="8.2" fontWeight="700" fontFamily="var(--font-mono)">.env (secret keys)</text>
            <text x="166" y="128" fill="var(--text-secondary)" fontSize="8" fontFamily="var(--font-mono)">__pycache__/</text>
            <text x="166" y="148" fill="var(--text-secondary)" fontSize="7.6">Read via os.getenv()</text>

            <text x="150" y="188" textAnchor="middle" fill="var(--text-muted)" fontSize="8.4">
              Share requirements.txt &amp; .env.example — recreate .venv locally
            </text>
          </g>
        )}
      </g>
    );
  }

  if (sceneType === 'p2-stats-summary') {
    const rVal = getVarRepr(currentStep, 'r');
    const scoresCount = getVarRepr(currentStep, 'scores') ? 8 : 0;
    return (
      <g>
        <rect x="14" y="14" width="272" height="192" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="34" textAnchor="middle" fill="var(--accent-primary)" fontSize="9.8" fontWeight="700" fontFamily="var(--font-display)">
          STATS LAB · MEAN, MEDIAN &amp; REGRESSION LINE
        </text>
        {/* Quartile distribution strip */}
        <rect x="26" y="46" width="124" height="114" rx="7" fill="var(--bg-canvas)" stroke="var(--border-subtle)" />
        <text x="88" y="63" textAnchor="middle" fill="var(--text-primary)" fontSize="8.8" fontWeight="700">Scores Spread</text>
        <line x1="38" y1="98" x2="138" y2="98" stroke="var(--border-hairline)" strokeWidth="2" />
        <rect x="56" y="82" width="60" height="32" rx="4" fill="var(--accent-soft)" stroke="var(--accent-primary)" />
        <line x1="86" y1="82" x2="86" y2="114" stroke="var(--semantic-warning)" strokeWidth="2.5" />
        <text x="60" y="128" textAnchor="middle" fill="var(--text-muted)" fontSize="7.5" fontFamily="var(--font-mono)">Q1</text>
        <text x="86" y="128" textAnchor="middle" fill="var(--semantic-warning-text)" fontSize="7.8" fontWeight="700" fontFamily="var(--font-mono)">Median</text>
        <text x="114" y="128" textAnchor="middle" fill="var(--text-muted)" fontSize="7.5" fontFamily="var(--font-mono)">Q3</text>
        <text x="88" y="148" textAnchor="middle" fill="var(--text-secondary)" fontSize="8" fontFamily="var(--font-mono)">
          n = {scoresCount || '—'} · stdev / pstdev
        </text>

        {/* Regression plot */}
        <rect x="160" y="46" width="114" height="114" rx="7" fill="var(--bg-canvas)" stroke="var(--border-subtle)" />
        <text x="217" y="63" textAnchor="middle" fill="var(--text-primary)" fontSize="8.8" fontWeight="700">Linear Fit</text>
        <line x1="176" y1="138" x2="262" y2="138" stroke="var(--border-hairline)" />
        <line x1="176" y1="74" x2="176" y2="138" stroke="var(--border-hairline)" />
        <line x1="180" y1="132" x2="258" y2="80" stroke="var(--accent-primary)" strokeWidth="2" />
        {[
          [184, 130],
          [200, 118],
          [216, 108],
          [232, 96],
          [250, 84],
        ].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r="3.2" fill="var(--semantic-success)" />
        ))}
        <text x="217" y="152" textAnchor="middle" fill="var(--semantic-success-text)" fontSize="8" fontWeight="700" fontFamily="var(--font-mono)">
          r = {rVal ? Number(rVal).toFixed(3) : '0.998'}
        </text>
        <text x="150" y="188" textAnchor="middle" fill="var(--text-muted)" fontSize="8.4">
          Median ignores outliers; regression fits y = slope * x + intercept
        </text>
      </g>
    );
  }

  if (sceneType === 'p2-numpy-grid' || sceneType === 'p2-numpy-ops') {
    const hasMask = Boolean(getVarRepr(currentStep, 'high_mask'));
    const hasUpdated = Boolean(getVarRepr(currentStep, 'updated') || getVarRepr(currentStep, 'final_grades'));
    const cells =
      sceneType === 'p2-numpy-grid'
        ? [
            [72, 88, 65, 91],
            [54, 79, 83, 61],
            [90, 74, 86, 95],
          ]
        : [
            [2300, 1950, 2150],
            [2500, 2100, 2300],
            [2250, 2000, 2050],
          ];
    return (
      <g>
        <rect x="14" y="14" width="272" height="192" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="34" textAnchor="middle" fill="var(--accent-primary)" fontSize="9.8" fontWeight="700" fontFamily="var(--font-display)">
          {sceneType === 'p2-numpy-grid'
            ? 'NUMPY 2D GRID · SLICING & BOOLEAN MASK'
            : 'BROADCASTING, AXIS=0/1 & MATMUL (@)'}
        </text>
        {cells.map((row, r) =>
          row.map((val, c) => {
            const x = 32 + c * (sceneType === 'p2-numpy-grid' ? 60 : 78);
            const y = 48 + r * 36;
            const w = sceneType === 'p2-numpy-grid' ? 54 : 72;
            const hit =
              sceneType === 'p2-numpy-grid'
                ? (r === 1 && c === 2) || (hasMask && val >= 75)
                : hasUpdated;
            return (
              <g key={`${r}-${c}`}>
                <rect
                  x={x}
                  y={y}
                  width={w}
                  height="28"
                  rx="5"
                  fill={hit ? 'var(--accent-soft)' : 'var(--bg-canvas)'}
                  stroke={hit ? 'var(--accent-primary)' : 'var(--border-subtle)'}
                />
                <text
                  x={x + w / 2}
                  y={y + 18}
                  textAnchor="middle"
                  fill={hit ? 'var(--accent-primary)' : 'var(--text-primary)'}
                  fontSize="9.5"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                >
                  {val}
                </text>
              </g>
            );
          })
        )}
        <text x="150" y="186" textAnchor="middle" fill="var(--text-muted)" fontSize="8.4">
          {sceneType === 'p2-numpy-grid'
            ? 'grid[row, col] slices 2D memory; arr[arr >= 75] keeps True cells'
            : 'axis=0 collapses rows per column · axis=1 collapses columns per row'}
        </text>
      </g>
    );
  }

  if (
    sceneType === 'p2-pandas-table' ||
    sceneType === 'p2-pandas-clean' ||
    sceneType === 'p2-pandas-group'
  ) {
    const activeRows =
      sceneType === 'p2-pandas-clean'
        ? [
            { col1: 'ADAEZE', col2: '2026-10-12', col3: '88.0', ok: true },
            { col1: 'TUNDE', col2: '2026-10-12', col3: '86.0', ok: true },
            { col1: 'CHIDI', col2: '2026-10-13', col3: '91.0', ok: true },
          ]
        : sceneType === 'p2-pandas-group'
          ? [
              { col1: 'Mile 12', col2: '2 stalls', col3: '₦55,000', ok: true },
              { col1: 'Wuse II', col2: '2 stalls', col3: '₦30,500', ok: true },
              { col1: 'Onitsha', col2: '1 stall', col3: '₦16,000', ok: true },
            ]
          : [
              { col1: 'Adaeze', col2: 'SS2A', col3: 'avg 85.0', ok: true },
              { col1: 'Chidi', col2: 'SS2B', col3: 'avg 88.0', ok: true },
              { col1: 'Zainab', col2: 'SS2B', col3: 'avg 87.0', ok: true },
            ];
    return (
      <g>
        <rect x="14" y="14" width="272" height="192" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="34" textAnchor="middle" fill="var(--accent-primary)" fontSize="9.8" fontWeight="700" fontFamily="var(--font-display)">
          {sceneType === 'p2-pandas-table'
            ? 'PANDAS DATAFRAME · INDEX, LOC & FILTERING'
            : sceneType === 'p2-pandas-clean'
              ? 'CLEANING · STRIP, DEDUPLICATE & FILLNA'
              : 'GROUPBY, PIVOT_TABLE & MERGE JOIN'}
        </text>
        <rect x="24" y="46" width="252" height="22" rx="4" fill="var(--accent-soft)" />
        <text x="34" y="61" fill="var(--accent-primary)" fontSize="8.5" fontWeight="700" fontFamily="var(--font-mono)">
          {sceneType === 'p2-pandas-group' ? 'stall' : 'student'}
        </text>
        <text x="128" y="61" fill="var(--accent-primary)" fontSize="8.5" fontWeight="700" fontFamily="var(--font-mono)">
          {sceneType === 'p2-pandas-clean' ? 'date' : sceneType === 'p2-pandas-group' ? 'rows' : 'arm'}
        </text>
        <text x="266" y="61" textAnchor="end" fill="var(--accent-primary)" fontSize="8.5" fontWeight="700" fontFamily="var(--font-mono)">
          {sceneType === 'p2-pandas-group' ? 'sum' : 'score'}
        </text>

        {activeRows.map((row, i) => {
          const y = 74 + i * 28;
          return (
            <g key={row.col1}>
              <rect x="24" y={y} width="252" height="24" rx="4" fill="var(--bg-canvas)" stroke="var(--border-subtle)" />
              <text x="34" y={y + 15} fill="var(--text-primary)" fontSize="8.5" fontWeight="700" fontFamily="var(--font-mono)">{row.col1}</text>
              <text x="128" y={y + 15} fill="var(--text-secondary)" fontSize="8.5" fontFamily="var(--font-mono)">{row.col2}</text>
              <text x="266" y={y + 15} textAnchor="end" fill="var(--semantic-success-text)" fontSize="8.5" fontWeight="700" fontFamily="var(--font-mono)">{row.col3}</text>
            </g>
          );
        })}

        <text x="150" y="188" textAnchor="middle" fill="var(--text-muted)" fontSize="8.4">
          {sceneType === 'p2-pandas-table'
            ? 'df["col"] gives Series · df[["a", "b"]] gives DataFrame'
            : sceneType === 'p2-pandas-clean'
              ? '.str / .dt clean text & dates · fillna() plugs blank cells'
              : 'groupby().agg() summarises categories · merge() joins shared keys'}
        </text>
      </g>
    );
  }

  if (sceneType === 'p2-web-robots' || sceneType === 'p2-web-dom' || sceneType === 'p2-web-clean') {
    const statusNote =
      typeof currentStep?.sceneHint?.statusNote === 'string'
        ? currentStep.sceneHint.statusNote
        : null;
    const isRobots = sceneType === 'p2-web-robots';
    const isClean = sceneType === 'p2-web-clean';
    return (
      <g>
        <rect x="14" y="14" width="272" height="192" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="34" textAnchor="middle" fill="var(--accent-primary)" fontSize="9.8" fontWeight="700" fontFamily="var(--font-display)">
          {isRobots
            ? 'ETHICAL SCRAPING · ROBOTS.TXT & RATE LIMIT'
            : isClean
              ? 'CLEANING MESSY HTML -> CSV / DATAFRAME'
              : 'DOM TREE INSPECTOR · FIND & CSS SELECTORS'}
        </text>

        {isRobots ? (
          <g>
            <rect x="24" y="48" width="118" height="114" rx="7" fill="var(--bg-canvas)" stroke="var(--border-subtle)" />
            <text x="83" y="65" textAnchor="middle" fill="var(--accent-primary)" fontSize="8.8" fontWeight="700" fontFamily="var(--font-mono)">/robots.txt</text>
            <text x="34" y="84" fill="var(--text-primary)" fontSize="8" fontFamily="var(--font-mono)">User-agent: *</text>
            <text x="34" y="100" fill="var(--semantic-success-text)" fontSize="8" fontWeight="700" fontFamily="var(--font-mono)">Allow: /</text>
            <text x="34" y="116" fill="var(--semantic-error-text)" fontSize="8" fontWeight="700" fontFamily="var(--font-mono)">Disallow: /admin/</text>
            <text x="34" y="134" fill="var(--semantic-warning-text)" fontSize="8" fontFamily="var(--font-mono)">Crawl-delay: 2s</text>

            <rect x="156" y="48" width="120" height="114" rx="7" fill="var(--semantic-success-soft)" stroke="var(--semantic-success)" />
            <text x="216" y="65" textAnchor="middle" fill="var(--semantic-success-text)" fontSize="8.8" fontWeight="700">Polite Scraper</text>
            <text x="166" y="86" fill="var(--text-primary)" fontSize="8" fontFamily="var(--font-mono)">1. Check official API</text>
            <text x="166" y="104" fill="var(--text-primary)" fontSize="8" fontFamily="var(--font-mono)">2. Read robots.txt</text>
            <text x="166" y="122" fill="var(--text-primary)" fontSize="8" fontFamily="var(--font-mono)">3. time.sleep(2)</text>
            <text x="166" y="140" fill="var(--text-primary)" fontSize="8" fontFamily="var(--font-mono)">4. Check res.ok</text>
          </g>
        ) : isClean ? (
          <g>
            <rect x="24" y="50" width="112" height="106" rx="7" fill="var(--semantic-warning-soft)" stroke="var(--semantic-warning)" />
            <text x="80" y="68" textAnchor="middle" fill="var(--semantic-warning-text)" fontSize="8.8" fontWeight="700">Messy HTML Text</text>
            <text x="32" y="90" fill="var(--text-primary)" fontSize="8" fontFamily="var(--font-mono)">&quot;  Solar \n Lamp  &quot;</text>
            <text x="32" y="110" fill="var(--text-primary)" fontSize="8" fontFamily="var(--font-mono)">&quot; ₦ 7,500.00 !! &quot;</text>
            <text x="32" y="136" fill="var(--text-secondary)" fontSize="7.6" fontFamily="var(--font-mono)">re.sub + strip()</text>

            <path d="M 140 102 L 158 102" stroke="var(--accent-primary)" strokeWidth="2" />

            <rect x="162" y="50" width="114" height="106" rx="7" fill="var(--semantic-success-soft)" stroke="var(--semantic-success)" />
            <text x="219" y="68" textAnchor="middle" fill="var(--semantic-success-text)" fontSize="8.8" fontWeight="700">Clean Records</text>
            <text x="170" y="90" fill="var(--text-primary)" fontSize="8" fontFamily="var(--font-mono)">&quot;Solar Lamp&quot;</text>
            <text x="170" y="110" fill="var(--semantic-success-text)" fontSize="8.5" fontWeight="700" fontFamily="var(--font-mono)">7500.0 (float)</text>
            <text x="170" y="136" fill="var(--text-secondary)" fontSize="7.6" fontFamily="var(--font-mono)">.to_csv / .json</text>
          </g>
        ) : (
          <g>
            {/* DOM Tree Boxes */}
            <rect x="92" y="44" width="116" height="24" rx="5" fill="var(--bg-canvas)" stroke="var(--border-hairline)" />
            <text x="150" y="60" textAnchor="middle" fill="var(--text-primary)" fontSize="8.5" fontWeight="700" fontFamily="var(--font-mono)">&lt;table id=&quot;price-table&quot;&gt;</text>
            <line x1="150" y1="68" x2="150" y2="82" stroke="var(--border-hairline)" strokeWidth="1.5" />
            <rect x="64" y="82" width="172" height="24" rx="5" fill="var(--accent-soft)" stroke="var(--accent-primary)" />
            <text x="150" y="98" textAnchor="middle" fill="var(--accent-primary)" fontSize="8.5" fontWeight="700" fontFamily="var(--font-mono)">&lt;tr class=&quot;item-row&quot;&gt;</text>
            <line x1="95" y1="106" x2="95" y2="122" stroke="var(--border-hairline)" strokeWidth="1.5" />
            <line x1="205" y1="106" x2="205" y2="122" stroke="var(--border-hairline)" strokeWidth="1.5" />
            <rect x="34" y="122" width="110" height="32" rx="5" fill="var(--bg-canvas)" stroke="var(--border-subtle)" />
            <text x="89" y="142" textAnchor="middle" fill="var(--text-primary)" fontSize="8.2" fontFamily="var(--font-mono)">&lt;td&gt;White Garri</text>
            <rect x="156" y="122" width="110" height="32" rx="5" fill="var(--semantic-success-soft)" stroke="var(--semantic-success)" />
            <text x="211" y="142" textAnchor="middle" fill="var(--semantic-success-text)" fontSize="8.2" fontWeight="700" fontFamily="var(--font-mono)">&lt;td.price&gt;2400</text>
          </g>
        )}

        <text x="150" y="188" textAnchor="middle" fill="var(--text-muted)" fontSize="8.2" fontFamily="var(--font-mono)">
          {statusNote
            ? statusNote.slice(0, 46)
            : 'Mock offline HTML sites · check None before calling .get_text()'}
        </text>
      </g>
    );
  }

  if (sceneType === 'p2-api-client' || sceneType === 'p2-api-server' || sceneType === 'p2-api-crud') {
    const statusNote =
      typeof currentStep?.sceneHint?.statusNote === 'string'
        ? currentStep.sceneHint.statusNote
        : null;
    const isClient = sceneType === 'p2-api-client';
    return (
      <g>
        <rect x="14" y="14" width="272" height="192" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
        <text x="150" y="34" textAnchor="middle" fill="var(--accent-primary)" fontSize="9.8" fontWeight="700" fontFamily="var(--font-display)">
          {isClient
            ? 'HTTP REQUEST JOURNEY · CLIENT <-> SERVER'
            : sceneType === 'p2-api-server'
              ? 'VIRTUAL SERVER · @APP.GET / @APP.ROUTE'
              : 'STUDENTS CRUD API · VALIDATION & JSON'}
        </text>

        {/* Client Hop */}
        <rect x="22" y="56" width="70" height="84" rx="7" fill="var(--bg-canvas)" stroke="var(--border-hairline)" />
        <text x="57" y="76" textAnchor="middle" fill="var(--text-primary)" fontSize="8.5" fontWeight="700">Client</text>
        <text x="57" y="96" textAnchor="middle" fill="var(--accent-primary)" fontSize="8" fontFamily="var(--font-mono)">requests</text>
        <text x="57" y="114" textAnchor="middle" fill="var(--text-muted)" fontSize="7.5" fontFamily="var(--font-mono)">GET / POST</text>

        {/* Arrows */}
        <path d="M 94 86 L 114 86" stroke="var(--accent-primary)" strokeWidth="2" />
        <path d="M 114 114 L 94 114" stroke="var(--semantic-success)" strokeWidth="2" />

        {/* Server Hop */}
        <rect x="116" y="56" width="76" height="84" rx="7" fill="var(--accent-soft)" stroke="var(--accent-primary)" />
        <text x="154" y="76" textAnchor="middle" fill="var(--accent-primary)" fontSize="8.5" fontWeight="700">
          {isClient ? 'Mock API' : 'Virtual App'}
        </text>
        <text x="154" y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="7.8" fontFamily="var(--font-mono)">
          {isClient ? '/weather' : '@app.get(...)'}
        </text>
        <text x="154" y="116" textAnchor="middle" fill="var(--semantic-success-text)" fontSize="8" fontWeight="700" fontFamily="var(--font-mono)">
          200 / 201 OK
        </text>

        <path d="M 194 98 L 208 98" stroke="var(--border-hairline)" strokeWidth="2" />

        {/* Data / Storage */}
        <rect x="210" y="56" width="68" height="84" rx="7" fill="var(--semantic-success-soft)" stroke="var(--semantic-success)" />
        <text x="244" y="76" textAnchor="middle" fill="var(--semantic-success-text)" fontSize="8.5" fontWeight="700">JSON / DB</text>
        <text x="244" y="98" textAnchor="middle" fill="var(--text-primary)" fontSize="7.8" fontFamily="var(--font-mono)">{`{"id": 12}`}</text>
        <text x="244" y="118" textAnchor="middle" fill="var(--text-secondary)" fontSize="7.4">In-memory</text>

        <rect x="26" y="152" width="248" height="22" rx="5" fill="var(--bg-canvas)" stroke="var(--border-subtle)" />
        <text x="150" y="166" textAnchor="middle" fill="var(--text-primary)" fontSize="8" fontFamily="var(--font-mono)">
          {statusNote ? statusNote.slice(0, 44) : 'Step to watch status codes & registered routes'}
        </text>
        <text x="150" y="192" textAnchor="middle" fill="var(--text-muted)" fontSize="8.2">
          Browser sandbox cannot open ports — routes run in Virtual Server
        </text>
      </g>
    );
  }

  // Default / 'p2-nested-grid'
  const rVal = Number(getVarRepr(currentStep, 'r') ?? 0);
  const cVal = Number(getVarRepr(currentStep, 'c') ?? 0);
  return (
    <g>
      <rect x="20" y="18" width="260" height="184" rx="10" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
      <text x="150" y="38" textAnchor="middle" fill="var(--accent-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-display)">
        NESTED LOOP · 3×4 GRID (r={rVal || '—'}, c={cVal || '—'})
      </text>
      {[1, 2, 3].map((row) =>
        [1, 2, 3, 4].map((col) => {
          const isCurrent = row === rVal && col === cVal;
          const isFilled = rVal > row || (rVal === row && col <= cVal);
          const x = 44 + (col - 1) * 54;
          const y = 52 + (row - 1) * 40;
          return (
            <g key={`${row}-${col}`}>
              <rect
                x={x}
                y={y}
                width="46"
                height="32"
                rx="6"
                fill={isCurrent ? 'var(--accent-primary)' : isFilled ? 'var(--accent-soft)' : 'var(--bg-canvas)'}
                stroke={isCurrent ? 'var(--accent-primary)' : 'var(--border-subtle)'}
              />
              <text
                x={x + 23}
                y={y + 20}
                textAnchor="middle"
                fill={isCurrent ? '#FFFFFF' : 'var(--text-primary)'}
                fontSize="11"
                fontWeight="700"
                fontFamily="var(--font-mono)"
              >
                {row * col}
              </text>
            </g>
          );
        })
      )}
      <text x="150" y="188" textAnchor="middle" fill="var(--text-muted)" fontSize="9">
        Outer loop steps row · inner loop sweeps all columns
      </text>
    </g>
  );
};
