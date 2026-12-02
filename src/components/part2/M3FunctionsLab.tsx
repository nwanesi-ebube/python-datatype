import React, { useState } from 'react';
import { Layers, Play, RotateCcw, ShieldAlert, SkipForward, Wrench } from 'lucide-react';

interface M3FunctionsLabProps {
  onRunSnippet: (snippet: string) => void;
}

const REC_FRAMES = [
  { depth: 1, call: 'factorial(4)', status: 'Waiting for factorial(3)', result: '4 * 6 = 24', unwinding: false },
  { depth: 2, call: 'factorial(3)', status: 'Waiting for factorial(2)', result: '3 * 2 = 6', unwinding: false },
  { depth: 3, call: 'factorial(2)', status: 'Waiting for factorial(1)', result: '2 * 1 = 2', unwinding: false },
  { depth: 4, call: 'factorial(1)', status: 'Base case n <= 1 reached!', result: 'returns 1', unwinding: true },
  { depth: 3, call: 'factorial(2)', status: 'Resumed with sub=1', result: 'returns 2 * 1 = 2', unwinding: true },
  { depth: 2, call: 'factorial(3)', status: 'Resumed with sub=2', result: 'returns 3 * 2 = 6', unwinding: true },
  { depth: 1, call: 'factorial(4)', status: 'Top call finished!', result: 'returns 4 * 6 = 24', unwinding: true },
];

export const M3FunctionsLab: React.FC<M3FunctionsLabProps> = ({ onRunSnippet }) => {
  // Tuck-shop Function Machine
  const [itemName, setItemName] = useState('Meat Pie');
  const [qty, setQty] = useState(3);
  const [unitPrice, setUnitPrice] = useState(450);
  const [discountPct, setDiscountPct] = useState(10);

  const subtotal = qty * unitPrice;
  const discountAmt = Math.floor((subtotal * discountPct) / 100);
  const totalPayable = subtotal - discountAmt;

  // Recursion stacked boxes stepper
  const [recStepIdx, setRecStepIdx] = useState(0);
  const activeRec = REC_FRAMES[recStepIdx];

  // Return vs print toggle
  const [modePick, setModePick] = useState<'return' | 'print'>('return');

  return (
    <div className="space-y-4 text-xs">
      {/* Section 1: Tuck-Shop Function Machine */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-bold text-sm text-[var(--text-primary)]">
            <Wrench className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>Tuck-Shop Function Machine: Input Hopper → Engine → Output Chute</span>
          </div>
          <button
            type="button"
            onClick={() =>
              onRunSnippet(
                `def calculate_bill(item: str, qty: int, unit_price: int, discount_pct: int = 0):\n    """Compute subtotal, discount, and final payable bill."""\n    subtotal = qty * unit_price\n    discount = subtotal * discount_pct // 100\n    return subtotal, discount, subtotal - discount\n\nsub, disc, total = calculate_bill("${itemName}", ${qty}, ${unitPrice}, discount_pct=${discountPct})\nprint(f"{qty}x {itemName} -> Subtotal: ₦{sub} | Saved: ₦{disc} | Pay: ₦{total}")`
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-semibold hover:bg-[var(--accent-primary-hover)] whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Run These Inputs</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5">
          {/* Hopper */}
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-2">
            <div className="font-bold text-[var(--accent-primary)]">1. Input Hopper (Arguments)</div>
            <label className="block space-y-1">
              <span className="text-[var(--text-secondary)]">Snack item:</span>
              <select
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1 font-medium"
              >
                <option value="Meat Pie">Meat Pie</option>
                <option value="Puff-Puff">Puff-Puff</option>
                <option value="Zobo Bottle">Zobo Bottle</option>
                <option value="Jollof Pack">Jollof Pack</option>
              </select>
            </label>
            <label className="block space-y-1 font-mono-tabular">
              <div className="flex justify-between">
                <span>qty</span>
                <strong>{qty}</strong>
              </div>
              <input type="range" min={1} max={10} value={qty} onChange={(e) => setQty(Number(e.target.value))} className="w-full accent-[var(--accent-primary)]" />
            </label>
            <label className="block space-y-1 font-mono-tabular">
              <div className="flex justify-between">
                <span>unit_price (₦)</span>
                <strong>₦{unitPrice}</strong>
              </div>
              <input type="range" min={100} max={1500} step={50} value={unitPrice} onChange={(e) => setUnitPrice(Number(e.target.value))} className="w-full accent-[var(--accent-primary)]" />
            </label>
            <label className="block space-y-1 font-mono-tabular">
              <div className="flex justify-between">
                <span>discount_pct</span>
                <strong>{discountPct}%</strong>
              </div>
              <input type="range" min={0} max={30} step={5} value={discountPct} onChange={(e) => setDiscountPct(Number(e.target.value))} className="w-full accent-[var(--accent-primary)]" />
            </label>
          </div>

          {/* Processing Local Frame */}
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-2">
            <div className="font-bold text-[var(--text-primary)]">2. Local Frame (Inside def)</div>
            <div className="rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2 font-mono-tabular text-[11px] space-y-1">
              <div><span className="text-[var(--text-muted)]">subtotal =</span> {qty} * {unitPrice} = <strong>₦{subtotal}</strong></div>
              <div><span className="text-[var(--text-muted)]">discount =</span> {subtotal} * {discountPct} // 100 = <strong>₦{discountAmt}</strong></div>
              <div><span className="text-[var(--text-muted)]">total =</span> {subtotal} - {discountAmt} = <strong>₦{totalPayable}</strong></div>
            </div>
            <p className="text-[11px] text-[var(--text-secondary)] m-0">
              Variables created inside <code className="font-mono-tabular">calculate_bill</code> live only in its Local (L) scope box and vanish once it returns.
            </p>
          </div>

          {/* Output Chute */}
          <div className="rounded-lg border border-[var(--semantic-success)]/40 bg-[var(--semantic-success-soft)]/50 p-3 space-y-2 flex flex-col justify-between">
            <div>
              <div className="font-bold text-[var(--semantic-success-text)]">3. Output Chute (return tuple)</div>
              <div className="mt-2 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2.5 font-mono-tabular font-bold text-center text-sm">
                ({subtotal}, {discountAmt}, {totalPayable})
              </div>
            </div>
            <div className="text-[11px] text-[var(--text-secondary)]">
              Unpacked cleanly by the caller into <code className="font-mono-tabular">sub, disc, total</code> so other calculations can keep using the numbers.
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Recursion Call-Stack Timeline + Return vs Print & Mutable Default */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Recursion Stacked Boxes */}
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
              <Layers className="w-4 h-4 text-[var(--accent-primary)]" />
              <span>Recursion Stacked Boxes: factorial(4)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setRecStepIdx((i) => (i + 1) % REC_FRAMES.length)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-semibold"
              >
                <SkipForward className="w-3.5 h-3.5" />
                <span>Next Frame ({recStepIdx + 1}/{REC_FRAMES.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setRecStepIdx(0)}
                className="p-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
                aria-label="Reset recursion stepper"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="space-y-1.5 font-mono-tabular">
            {[1, 2, 3, 4].map((d) => {
              const visible = d <= activeRec.depth;
              const isFocused = d === activeRec.depth;
              const argVal = 5 - d;
              return (
                <div
                  key={d}
                  className={`px-2.5 py-1.5 rounded-lg border flex items-center justify-between transition-opacity ${
                    !visible
                      ? 'opacity-25 border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                      : isFocused
                      ? activeRec.unwinding
                        ? 'border-[var(--semantic-success)] bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)] font-bold'
                        : 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-bold'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                  }`}
                  style={{ marginLeft: `${(d - 1) * 10}px` }}
                >
                  <span>Box #{d}: factorial({argVal})</span>
                  <span className="text-[11px]">
                    {!visible ? 'popped' : isFocused ? activeRec.result : 'paused on stack'}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="text-[11px] text-[var(--text-secondary)]">
            {activeRec.call} — {activeRec.status}
          </div>
        </div>

        {/* Return vs Print + Mutable Default Warning */}
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
          <div className="font-bold text-[var(--text-primary)]">return vs print &amp; Mutable Default Guard</div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setModePick('return')}
              className={`flex-1 py-1.5 px-2.5 rounded-lg border font-semibold ${
                modePick === 'return'
                  ? 'border-[var(--semantic-success)] bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
              }`}
            >
              With return (Hands value back)
            </button>
            <button
              type="button"
              onClick={() => setModePick('print')}
              className={`flex-1 py-1.5 px-2.5 rounded-lg border font-semibold ${
                modePick === 'print'
                  ? 'border-[var(--semantic-warning)] bg-[var(--semantic-warning-soft)] text-[var(--semantic-warning-text)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
              }`}
            >
              Only print() (Returns None)
            </button>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 font-mono-tabular text-[11px]">
            {modePick === 'return' ? (
              <span className="text-[var(--semantic-success-text)]">
                bill = add_tax(500) → <strong>550</strong> → bill + 100 works cleanly (<strong>650</strong>)!
              </span>
            ) : (
              <span className="text-[var(--semantic-warning-text)]">
                bill = add_tax(500) prints 550, stores <strong>None</strong> → bill + 100 raises <strong>TypeError</strong>!
              </span>
            )}
          </div>

          <div className="rounded-lg border border-[var(--semantic-warning)] bg-[var(--semantic-warning-soft)] p-2.5 text-[var(--semantic-warning-text)] space-y-1">
            <div className="flex items-center gap-1.5 font-bold">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              <span>Always use cart=None instead of cart=[]!</span>
            </div>
            <p className="m-0 text-[11px]">
              Python builds default lists once when <code className="font-mono-tabular">def</code> runs. Writing <code className="font-mono-tabular">if cart is None: cart = []</code> gives every caller a fresh basket.
            </p>
          </div>
        </div>
      </div>

      {/* Section 3: Try it yourself presets */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
        <div className="font-bold text-[var(--text-primary)]">Try it yourself in Code Editor</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {[
            {
              label: 'Recursion: factorial(5)',
              code: `def factorial(n):\n    if n <= 1:\n        return 1\n    return n * factorial(n - 1)\n\nprint("5! =", factorial(5))`,
            },
            {
              label: 'lambda + sorted(key=)',
              code: `riders = [("Kemi", 18), ("Sadiq", 9), ("Bola", 14)]\nfastest = sorted(riders, key=lambda r: r[1])\nprint("Fastest order:", fastest)\nprint("First rider:", min(riders, key=lambda r: r[1]))`,
            },
            {
              label: 'Safe cart=None Default',
              code: `def add_item(item, cart=None):\n    if cart is None:\n        cart = []\n    cart.append(item)\n    return cart\n\nprint("Order 1:", add_item("Gala"))\nprint("Order 2:", add_item("Malt"))`,
            },
            {
              label: 'global vs Pure Function',
              code: `shop_calls = 0\n\ndef pure_double(n):\n    return n * 2\n\ndef count_call():\n    global shop_calls\n    shop_calls += 1\n\ncount_call()\ncount_call()\nprint("Calls:", shop_calls, "| Doubled:", pure_double(15))`,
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
