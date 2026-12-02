import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  DoorOpen,
  FolderTree,
  KeyRound,
  Lock,
  Monitor,
  Play,
  ShieldAlert,
  Terminal,
} from 'lucide-react';
import { SimulatedBadge } from '../shared/SimulatedBadge';

interface M16VenvLabProps {
  onRunSnippet: (snippet: string) => void;
}

type VenvTab = 'rooms' | 'os' | 'share';
type RoomId = 'global' | 'results' | 'archive';
type ShellKind = 'ps' | 'cmd' | 'unix';

interface RoomState {
  id: RoomId;
  title: string;
  folder: string;
  promptPrefix: string;
  pandasVer: string;
  packages: string[];
  purpose: string;
}

const INITIAL_ROOMS: Record<RoomId, RoomState> = {
  global: {
    id: 'global',
    title: 'Global System Python',
    folder: 'C:\\Python312\\',
    promptPrefix: '',
    pandasVer: 'Not installed',
    packages: ['pip==24.3.1', 'setuptools==75.3.0'],
    purpose: 'Keep minimal — avoid installing project libraries globally.',
  },
  results: {
    id: 'results',
    title: 'Room A: School Exam Analyser',
    folder: 'exam_analyser/.venv',
    promptPrefix: '(.venv) ',
    pandasVer: 'pandas==2.2.3',
    packages: ['pandas==2.2.3', 'numpy==2.1.3', 'openpyxl==3.1.5'],
    purpose: 'Uses modern pandas 2.2+ APIs to total SS1-SS3 broadsheets.',
  },
  archive: {
    id: 'archive',
    title: 'Room B: Legacy Fee Archive',
    folder: 'fee_archive/.venv',
    promptPrefix: '(.venv) ',
    pandasVer: 'pandas==1.5.3',
    packages: ['pandas==1.5.3', 'requests==2.28.0', 'certifi==2024.8.30'],
    purpose: 'Older report app pinned to pandas 1.5.3 so legacy exports never break.',
  },
};

export const M16VenvLab: React.FC<M16VenvLabProps> = ({ onRunSnippet }) => {
  const [tab, setTab] = useState<VenvTab>('rooms');
  const [activeRoom, setActiveRoom] = useState<RoomId>('results');
  const [rooms, setRooms] = useState<Record<RoomId, RoomState>>(INITIAL_ROOMS);

  // OS Activation & PowerShell policy state
  const [shell, setShell] = useState<ShellKind>('ps');
  const [psPolicyFixed, setPsPolicyFixed] = useState(false);
  const [testedActivate, setTestedActivate] = useState(false);

  // Share & secrets checklist
  const [ignoreVenv, setIgnoreVenv] = useState(true);
  const [ignoreEnv, setIgnoreEnv] = useState(true);

  const installInActiveRoom = (pkgSpec: string) => {
    setRooms((prev) => {
      const target = prev[activeRoom];
      if (target.packages.includes(pkgSpec)) return prev;
      return {
        ...prev,
        [activeRoom]: {
          ...target,
          packages: [...target.packages, pkgSpec],
        },
      };
    });
  };

  const cur = rooms[activeRoom];

  const activateCmd =
    shell === 'ps'
      ? '.\\.venv\\Scripts\\Activate.ps1'
      : shell === 'cmd'
      ? '.venv\\Scripts\\activate.bat'
      : 'source .venv/bin/activate';

  const psBlocked = shell === 'ps' && testedActivate && !psPolicyFixed;

  return (
    <div className="space-y-3 text-xs">
      <SimulatedBadge
        compact
        why="Shows isolated environment rooms, Windows PowerShell execution-policy behaviour, and macOS/Linux folder layout without altering your device."
        inRealPython="Each `.venv` is an isolated folder created with `python -m venv .venv`; you can also test all activation commands in the Terminal tab below."
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'rooms' as const, label: '1. Separate Rooms & Conflict Demo', icon: DoorOpen },
            { id: 'os' as const, label: '2. Windows / PowerShell / Mac Activate', icon: Monitor },
            { id: 'share' as const, label: '3. requirements, .gitignore & .env', icon: KeyRound },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-semibold transition-colors whitespace-nowrap shrink-0 ${
                tab === id
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)] border-[var(--accent-primary)]'
                  : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[var(--accent-primary)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <span className="inline-flex items-center gap-1.5 font-mono-tabular text-[11px] font-semibold text-[var(--accent-primary)]">
          <Terminal className="w-3.5 h-3.5" />
          <span>Active prompt: {cur.promptPrefix || '(global) '}project&gt;</span>
        </span>
      </div>

      {/* TAB 1: SEPARATE ROOMS & CONFLICT VISUALIZER */}
      {tab === 'rooms' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {(['global', 'results', 'archive'] as RoomId[]).map((rid) => {
              const room = rooms[rid];
              const isHere = activeRoom === rid;
              return (
                <div
                  key={rid}
                  className={`rounded-xl border p-3 flex flex-col justify-between gap-2 transition-colors ${
                    isHere
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]/50'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] opacity-85'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[var(--text-primary)]">{room.title}</span>
                      <span className="font-mono-tabular text-[10px] font-bold text-[var(--accent-primary)]">
                        {isHere ? 'ACTIVE ROOM' : 'ISOLATED'}
                      </span>
                    </div>
                    <div className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                      {room.folder}
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)] m-0 leading-snug">
                      {room.purpose}
                    </p>
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 space-y-1">
                      <div className="text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-wide">
                        Visible `pip list` in this room
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {room.packages.map((p) => (
                          <code
                            key={p}
                            className="px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] font-mono-tabular text-[10.5px] text-[var(--text-primary)]"
                          >
                            {p}
                          </code>
                        ))}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveRoom(rid)}
                    className={`w-full py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      isHere
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)] border-[var(--accent-primary)]'
                        : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-hairline)] hover:border-[var(--accent-primary)]'
                    }`}
                  >
                    {isHere ? 'Standing Inside Here' : rid === 'global' ? 'Run deactivate' : 'Step Into Room'}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 flex flex-wrap items-center justify-between gap-2">
            <div className="text-[11px] text-[var(--text-secondary)]">
              Install a package into <strong className="text-[var(--text-primary)]">{cur.title}</strong> and watch the other rooms remain untouched:
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {['matplotlib==3.9.2', 'pytest==8.3.3', 'rich==13.9.4'].map((spec) => (
                <button
                  key={spec}
                  type="button"
                  onClick={() => installInActiveRoom(spec)}
                  className="px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] font-mono-tabular text-[11px] font-semibold hover:border-[var(--accent-primary)]"
                >
                  + pip install {spec.split('==')[0]}
                </button>
              ))}
              <button
                type="button"
                onClick={() =>
                  onRunSnippet(
                    `active_room = "${cur.title}"\npandas_version = "${cur.pandasVer}"\npackages = ${JSON.stringify(
                      cur.packages
                    )}\nprint("Inside:", active_room)\nprint("Packages:", packages)`
                  )
                }
                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] text-xs font-semibold"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Inspect in Code Lab</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: WINDOWS / POWERSHELL / UNIX ACTIVATION & FOLDER TREE */}
      {tab === 'os' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-7 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-[var(--text-primary)]">
                Choose Your Shell &amp; Test Activation
              </span>
              <div className="flex flex-wrap gap-1">
                {[
                  { id: 'ps' as const, label: 'Windows PowerShell' },
                  { id: 'cmd' as const, label: 'Windows CMD' },
                  { id: 'unix' as const, label: 'macOS / Linux bash' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setShell(opt.id);
                      setTestedActivate(false);
                    }}
                    className={`px-2 py-1 rounded border text-[11px] font-semibold whitespace-nowrap ${
                      shell === opt.id
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)] border-[var(--accent-primary)]'
                        : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-lg bg-[var(--console-bg)] text-slate-100 p-2.5 font-mono-tabular text-[11px] space-y-1.5">
              <div className="text-sky-300">1. python -m venv .venv</div>
              <div className="text-emerald-300">2. {activateCmd}</div>
              {psBlocked && (
                <div className="text-rose-300 pt-1">
                  PSSecurityException: running scripts is disabled on this system!
                </div>
              )}
              {testedActivate && !psBlocked && (
                <div className="text-emerald-300 pt-1">
                  (.venv) Activated! `python` and `pip` now point inside .venv. Run `deactivate` to exit.
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setTestedActivate(true)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-semibold hover:bg-[var(--accent-primary-hover)]"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Simulate Activate Command</span>
              </button>

              {shell === 'ps' && (
                <button
                  type="button"
                  onClick={() => {
                    setPsPolicyFixed((v) => !v);
                    setTestedActivate(true);
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border font-semibold ${
                    psPolicyFixed
                      ? 'border-[var(--semantic-success)] bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)]'
                      : 'border-[var(--semantic-warning)] bg-[var(--semantic-warning-soft)] text-[var(--semantic-warning-text)]'
                  }`}
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>
                    {psPolicyFixed
                      ? 'ExecutionPolicy = RemoteSigned'
                      : 'Fix: Set-ExecutionPolicy -Scope CurrentUser RemoteSigned'}
                  </span>
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
              <FolderTree className="w-4 h-4 text-[var(--accent-primary)]" />
              <span>Inside `.venv/` ({shell === 'unix' ? 'macOS / Linux' : 'Windows'})</span>
            </div>
            <pre className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 font-mono-tabular text-[11px] m-0 overflow-x-auto leading-relaxed text-[var(--text-primary)]">
              {shell === 'unix'
                ? `.venv/
├── bin/
│   ├── python
│   ├── pip
│   └── activate
├── lib/python3.12/site-packages/
└── pyvenv.cfg`
                : `.venv/
├── Lib/site-packages/
├── Scripts/
│   ├── python.exe
│   ├── pip.exe
│   ├── activate.bat (CMD)
│   └── Activate.ps1 (PowerShell)
└── pyvenv.cfg`}
            </pre>
          </div>
        </div>
      )}

      {/* TAB 3: SHARING CLEANLY, .GITIGNORE, .ENV & CONDA */}
      {tab === 'share' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 space-y-2.5">
            <div className="font-bold text-[var(--text-primary)]">
              Git Hygiene &amp; Secret Safety Check
            </div>

            <div className="space-y-1.5">
              <label className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 cursor-pointer">
                <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                  Ignore `.venv/` in `.gitignore`
                </span>
                <input
                  type="checkbox"
                  checked={ignoreVenv}
                  onChange={(e) => setIgnoreVenv(e.target.checked)}
                />
              </label>

              <label className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 cursor-pointer">
                <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                  Ignore `.env` (API keys &amp; passwords) in `.gitignore`
                </span>
                <input
                  type="checkbox"
                  checked={ignoreEnv}
                  onChange={(e) => setIgnoreEnv(e.target.checked)}
                />
              </label>
            </div>

            <div
              className={`rounded-lg border p-2.5 flex items-start gap-2 ${
                ignoreVenv && ignoreEnv
                  ? 'border-[var(--semantic-success)] bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)]'
                  : 'border-[var(--semantic-error)] bg-[var(--semantic-error-soft)] text-[var(--semantic-error-text)]'
              }`}
            >
              {ignoreVenv && ignoreEnv ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <div className="text-[11px]">
                {ignoreVenv && ignoreEnv
                  ? 'Ready to push! Git stores main.py, requirements.txt, .gitignore, and .env.example cleanly without bloat or leaked secrets.'
                  : !ignoreEnv
                  ? 'Danger! Unchecking `.env` exposes Paystack/API secret keys on GitHub!'
                  : 'Warning! Pushing `.venv/` uploads thousands of OS-specific library files instead of a tiny `requirements.txt`.'}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 flex flex-col justify-between gap-2.5">
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
                <Lock className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                <span>4-Step Handover + Conda Note</span>
              </div>
              <pre className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 font-mono-tabular text-[11px] m-0 text-[var(--text-primary)] overflow-x-auto">
{`# Export once inside active room:
pip freeze > requirements.txt

# Recreate on any teammate's laptop:
python -m venv .venv
# activate .venv (Scripts\\activate or source .venv/bin/activate)
pip install -r requirements.txt`}
              </pre>
              <p className="text-[11px] text-[var(--text-secondary)] m-0 leading-relaxed">
                <strong className="text-[var(--text-primary)]">Brief note on conda:</strong> Data-science teams sometimes use{' '}
                <code className="font-mono-tabular">conda create -n school python=3.12 numpy</code> when they also need non-Python compiled libraries or different Python versions per room.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                onRunSnippet(
                  `import os\nprint("Active env variable SCHOOL_ENV =", os.getenv("SCHOOL_ENV", "unset"))\nprint("Never hardcode secrets; read from .env via os.getenv!")`
                )
              }
              className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] text-xs font-semibold"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Run os.getenv Example</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
