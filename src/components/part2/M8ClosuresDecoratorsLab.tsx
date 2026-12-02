import React, { useState } from 'react';
import { Backpack, Gift, Lock, Play, ShieldCheck, Unlock } from 'lucide-react';

interface M8ClosuresDecoratorsLabProps {
  onRunSnippet: (snippet: string) => void;
}

export const M8ClosuresDecoratorsLab: React.FC<M8ClosuresDecoratorsLabProps> = ({ onRunSnippet }) => {
  const [role, setRole] = useState<'Admin' | 'Guest'>('Admin');
  const [enableLogging, setEnableLogging] = useState(true);
  const [adaCount, setAdaCount] = useState(0);
  const [tundeCount, setTundeCount] = useState(0);
  const [loopMode, setLoopMode] = useState<'buggy' | 'fixed'>('fixed');

  return (
    <div className="space-y-4 text-xs">
      {/* Section 1: Decorator Gift-Wrap & Security Checkpoint */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-bold text-sm text-[var(--text-primary)]">
            <Gift className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>Gift-Wrap Layers &amp; School Admin Security Checkpoint</span>
          </div>
          <button
            type="button"
            onClick={() =>
              onRunSnippet(
                `from functools import wraps\n\ncurrent_role = "${role}"\n\ndef log_gate(fn):\n    @wraps(fn)\n    def wrapper(*args, **kwargs):\n        print("[Log] Entering", fn.__name__)\n        res = fn(*args, **kwargs)\n        print("[Log] Exited", fn.__name__)\n        return res\n    return wrapper\n\ndef require_admin(fn):\n    @wraps(fn)\n    def guard(*args, **kwargs):\n        if current_role != "Admin":\n            return "Denied: Admin required"\n        return fn(*args, **kwargs)\n    return guard\n\n${enableLogging ? '@log_gate\n' : ''}@require_admin\ndef edit_grade(student, mark):\n    return f"{student} -> {mark}%"\n\nprint(edit_grade("Chidi", 91))`
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-semibold hover:bg-[var(--accent-primary-hover)] whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Run Wrapped Call</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex gap-1.5">
            {(['Admin', 'Guest'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border font-semibold ${
                  role === r
                    ? r === 'Admin'
                      ? 'border-[var(--semantic-success)] bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)]'
                      : 'border-[var(--semantic-warning)] bg-[var(--semantic-warning-soft)] text-[var(--semantic-warning-text)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                }`}
              >
                {r === 'Admin' ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                <span>Role: {r}</span>
              </button>
            ))}
          </div>

          <label className="flex items-center gap-1.5 cursor-pointer font-medium">
            <input type="checkbox" checked={enableLogging} onChange={(e) => setEnableLogging(e.target.checked)} className="accent-[var(--accent-primary)]" />
            <span>Stack @log_gate wrapper on top</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono-tabular text-[11px]">
          <div className={`p-2.5 rounded-lg border ${enableLogging ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]' : 'border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] opacity-50'}`}>
            <div className="font-bold">1. Outer: @log_gate</div>
            <div>{enableLogging ? 'Logs entry before guard, logs exit after' : 'Bypassed (disabled)'}</div>
          </div>
          <div className={`p-2.5 rounded-lg border ${role === 'Admin' ? 'border-[var(--semantic-success)] bg-[var(--semantic-success-soft)]' : 'border-[var(--semantic-warning)] bg-[var(--semantic-warning-soft)]'}`}>
            <div className="flex items-center gap-1 font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>2. Inner: @require_admin</span>
            </div>
            <div>{role === 'Admin' ? 'Admin verified → allows core fn!' : 'Blocked Guest → returns Denied'}</div>
          </div>
          <div className={`p-2.5 rounded-lg border ${role === 'Admin' ? 'border-[var(--border-hairline)] bg-[var(--bg-canvas)]' : 'border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] opacity-45'}`}>
            <div className="font-bold">3. Core: edit_grade()</div>
            <div>{role === 'Admin' ? '"Chidi -> 91%"' : 'Skipped — never reached!'}</div>
          </div>
        </div>
      </div>

      {/* Section 2: Closure Backpack Counters + Late-Binding Loop Gotcha */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
          <div className="flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
            <Backpack className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>Closure Backpacks: Private Per-Trader Counters</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setAdaCount((c) => c + 1)}
              className="p-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] text-left font-mono-tabular"
            >
              <div className="font-bold">ada_counter()</div>
              <div className="text-[var(--accent-primary)] font-bold">cell sales = {adaCount}</div>
            </button>
            <button
              type="button"
              onClick={() => setTundeCount((c) => c + 1)}
              className="p-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] text-left font-mono-tabular"
            >
              <div className="font-bold">tunde_counter()</div>
              <div className="text-[var(--semantic-success-text)] font-bold">cell sales = {tundeCount}</div>
            </button>
          </div>
          <p className="text-[11px] text-[var(--text-secondary)] m-0">
            Notice updating Ada’s backpack cell with <code className="font-mono-tabular">nonlocal</code> leaves Tunde’s independent cell untouched.
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-[var(--text-primary)]">Late-Binding Loop Gotcha</span>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setLoopMode('buggy')}
                className={`px-2 py-1 rounded border font-semibold ${
                  loopMode === 'buggy' ? 'border-[var(--semantic-warning)] bg-[var(--semantic-warning-soft)] text-[var(--semantic-warning-text)]' : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                }`}
              >
                lambda: i (Trap)
              </button>
              <button
                type="button"
                onClick={() => setLoopMode('fixed')}
                className={`px-2 py-1 rounded border font-semibold ${
                  loopMode === 'fixed' ? 'border-[var(--semantic-success)] bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)]' : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                }`}
              >
                lambda i=i: i (Fixed)
              </button>
            </div>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 font-mono-tabular text-[11px] space-y-1">
            <div>[f() for f in [lambda{loopMode === 'fixed' ? ' i=i' : ''}: i for i in range(3)]]</div>
            <div className="font-bold text-[var(--accent-primary)]">
              Output: {loopMode === 'buggy' ? '[2, 2, 2]  ← all share final i=2!' : '[0, 1, 2]  ← each snapshot frozen at creation!'}
            </div>
          </div>
        </div>
      </div>

      {/* Section 3: Try it yourself presets */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
        <div className="font-bold text-[var(--text-primary)]">Try it yourself in Code Editor</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {[
            {
              label: 'nonlocal Counter Factory',
              code: `def make_counter(label):\n    n = 0\n    def step():\n        nonlocal n\n        n += 1\n        return f"{label}: #{n}"\n    return step\n\nc = make_counter("Visitor")\nprint(c(), "|", c())`,
            },
            {
              label: 'Late-Binding Fix (i=i)',
              code: `buggy = [lambda: i for i in range(3)]\nfixed = [lambda i=i: i for i in range(3)]\nprint("Buggy:", [f() for f in buggy])\nprint("Fixed:", [f() for f in fixed])`,
            },
            {
              label: 'Stacking @outer @inner',
              code: `def star(fn):\n    def w(*a, **kw):\n        return "* " + fn(*a, **kw) + " *"\n    return w\n\ndef bracket(fn):\n    def w(*a, **kw):\n        return "[" + fn(*a, **kw) + "]"\n    return w\n\n@star\n@bracket\ndef msg(text):\n    return text\n\nprint(msg("WAEC PASS"))`,
            },
            {
              label: '@lru_cache(maxsize=32)',
              code: `from functools import lru_cache\n\n@lru_cache(maxsize=32)\ndef tri(n):\n    if n <= 1:\n        return n\n    return n + tri(n - 1)\n\nprint("tri(15) =", tri(15))`,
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
