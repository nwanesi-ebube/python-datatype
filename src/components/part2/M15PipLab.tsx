import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  GitFork,
  Package,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Trash2,
} from 'lucide-react';
import { PIP_PACKAGE_CATALOGUE, PipPackageInfo } from '../../data/mockSandboxData';
import { SimulatedBadge } from '../shared/SimulatedBadge';

interface M15PipLabProps {
  onRunSnippet: (snippet: string) => void;
}

type LabTab = 'shop' | 'pins' | 'safety';
type CategoryFilter = 'All' | PipPackageInfo['category'];
type PinOperator = '==' | '>=' | '~=';

const CATEGORIES: CategoryFilter[] = ['All', 'Data', 'Web & APIs', 'Testing & CLI', 'Formatting', 'Utilities'];

const TYPOSQUAT_TESTS: Array<{
  typed: string;
  intended: string;
  safe: boolean;
  note: string;
}> = [
  {
    typed: 'requests',
    intended: 'requests',
    safe: true,
    note: 'Exact official PyPI package (`pip show requests` lists PSF maintainer & >300M downloads/month).',
  },
  {
    typed: 'reqeusts',
    intended: 'requests',
    safe: false,
    note: 'Transposed letters (`e`/`u`) — classic typosquatting lure used to steal `.env` tokens on install!',
  },
  {
    typed: 'numppy',
    intended: 'numpy',
    safe: false,
    note: 'Double `p` typo. Verify spelling in official docs before hitting Enter.',
  },
  {
    typed: 'beautifulsoup4',
    intended: 'beautifulsoup4',
    safe: true,
    note: 'Real PyPI package name (remember in Python code you still write `from bs4 import BeautifulSoup`).',
  },
  {
    typed: 'beautifullsoup4',
    intended: 'beautifulsoup4',
    safe: false,
    note: 'Extra `l` typo. Always prefer `pip show` or docs copy-paste for long package names.',
  },
];

function parseSemVer(v: string): [number, number, number] {
  const parts = v.split('.').map((p) => parseInt(p, 10) || 0);
  return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0];
}

function cmpSemVer(a: string, b: string): number {
  const [a1, a2, a3] = parseSemVer(a);
  const [b1, b2, b3] = parseSemVer(b);
  if (a1 !== b1) return a1 - b1;
  if (a2 !== b2) return a2 - b2;
  return a3 - b3;
}

export const M15PipLab: React.FC<M15PipLabProps> = ({ onRunSnippet }) => {
  const [tab, setTab] = useState<LabTab>('shop');
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [search, setSearch] = useState('');
  const [toolbox, setToolbox] = useState<string[]>(['pandas', 'numpy', 'python-dateutil', 'pytz', 'tzdata']);
  const [lastInstallLog, setLastInstallLog] = useState<string>(
    'Toolbox pre-stocked for School Results Analyser (5 packages in site-packages).'
  );

  // Version pin & conflict simulator
  const [selectedPinPkg, setSelectedPinPkg] = useState<string>('pandas');
  const [pinOp, setPinOp] = useState<PinOperator>('~=');
  const [pinVer, setPinVer] = useState<string>('2.2.0');

  // Typosquatting & error checker
  const [selectedCandidate, setSelectedCandidate] = useState<string>('reqeusts');
  const [customInput, setCustomInput] = useState<string>('');

  const filteredCatalogue = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PIP_PACKAGE_CATALOGUE.filter((pkg) => {
      if (category !== 'All' && pkg.category !== category) return false;
      if (!q) return true;
      return pkg.name.includes(q) || pkg.summary.toLowerCase().includes(q);
    });
  }, [category, search]);

  const toolboxInfos = useMemo(
    () =>
      toolbox
        .map((name) => PIP_PACKAGE_CATALOGUE.find((p) => p.name === name))
        .filter((p): p is PipPackageInfo => Boolean(p)),
    [toolbox]
  );

  const totalSizeKB = useMemo(
    () => toolboxInfos.reduce((sum, pkg) => sum + pkg.sizeKB, 0),
    [toolboxInfos]
  );

  const resolveTransitive = (rootName: string): string[] => {
    const visited = new Set<string>();
    const order: string[] = [];
    const walk = (name: string) => {
      if (visited.has(name)) return;
      visited.add(name);
      const info = PIP_PACKAGE_CATALOGUE.find((p) => p.name === name);
      if (!info) return;
      for (const dep of info.dependencies) walk(dep);
      order.push(info.name);
    };
    walk(rootName);
    return order;
  };

  const handleInstall = (pkgName: string) => {
    const chain = resolveTransitive(pkgName);
    const newlyAdded = chain.filter((n) => !toolbox.includes(n));
    setToolbox((prev) => Array.from(new Set([...prev, ...chain])));
    if (newlyAdded.length === 0) {
      setLastInstallLog(`Requirement already satisfied: ${pkgName} (and all dependencies) are in site-packages.`);
    } else {
      setLastInstallLog(
        `pip install ${pkgName} -> resolved ${newlyAdded.length} package(s): ${newlyAdded.join(' + ')}`
      );
    }
  };

  const handleUninstall = (pkgName: string) => {
    setToolbox((prev) => prev.filter((n) => n !== pkgName));
    setLastInstallLog(`pip uninstall ${pkgName} -> removed ${pkgName} from site-packages.`);
  };

  const pinTargetInfo =
    PIP_PACKAGE_CATALOGUE.find((p) => p.name === selectedPinPkg) ?? PIP_PACKAGE_CATALOGUE[0];
  const pinSatisfied = useMemo(() => {
    const c = cmpSemVer(pinTargetInfo.version, pinVer);
    if (pinOp === '==') return c === 0;
    if (pinOp === '>=') return c >= 0;
    const [a1, a2] = parseSemVer(pinTargetInfo.version);
    const [b1, b2] = parseSemVer(pinVer);
    return c >= 0 && a1 === b1 && a2 === b2;
  }, [pinTargetInfo.version, pinOp, pinVer]);

  const activeSafetyItem = useMemo(() => {
    const probe = (customInput.trim() || selectedCandidate).toLowerCase();
    const preset = TYPOSQUAT_TESTS.find((t) => t.typed === probe);
    if (preset) return preset;
    const official = PIP_PACKAGE_CATALOGUE.find((p) => p.name === probe);
    if (official) {
      return {
        typed: probe,
        intended: probe,
        safe: true,
        note: `Found exact match ${official.name}==${official.version} in bundled PyPI catalogue (${official.summary})`,
      };
    }
    return {
      typed: probe,
      intended: 'unknown',
      safe: false,
      note: 'Not in bundled official catalogue — verify on pypi.org before running pip install.',
    };
  }, [customInput, selectedCandidate]);

  return (
    <div className="space-y-3 text-xs">
      <SimulatedBadge
        compact
        why="Pip Shop simulates PyPI wheel resolution, dependency trees, and typosquatting alerts offline across 30 bundled packages."
        inRealPython="Run pip commands in Windows PowerShell/CMD or macOS/Linux Terminal; practice them live in the Terminal tab at the bottom."
      />

      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'shop' as const, label: '1. Pip Shop & Dependency Tree', icon: Package },
            { id: 'pins' as const, label: '2. Version Pins & Conflicts', icon: GitFork },
            { id: 'safety' as const, label: '3. Safety, Errors & uv/conda', icon: ShieldAlert },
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

        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-muted)]">
          <Terminal className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
          <span>Try live shell commands in the Terminal tab below</span>
        </span>
      </div>

      {/* TAB 1: PIP SHOP & SITE-PACKAGES TOOLBOX */}
      {tab === 'shop' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          {/* Left: PyPI Store */}
          <div className="lg:col-span-7 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold text-[var(--text-primary)]">
                PyPI Package Market ({PIP_PACKAGE_CATALOGUE.length} bundled wheels)
              </div>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter packages (e.g. requests, flask, ruff)..."
                aria-label="Filter bundled PyPI packages"
                className="w-full sm:w-56 px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
              />
            </div>

            <div className="flex flex-wrap gap-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-2 py-0.5 rounded border text-[11px] font-medium whitespace-nowrap ${
                    category === cat
                      ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)] border-[var(--accent-primary)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="max-h-[250px] panel-scroll grid grid-cols-1 sm:grid-cols-2 gap-2 pr-1">
              {filteredCatalogue.map((pkg) => {
                const isInstalled = toolbox.includes(pkg.name);
                return (
                  <div
                    key={pkg.name}
                    className={`rounded-lg border p-2.5 flex flex-col justify-between gap-2 ${
                      isInstalled
                        ? 'border-[var(--semantic-success)] bg-[var(--semantic-success-soft)]/50'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="font-mono-tabular font-bold text-[var(--text-primary)]">
                          {pkg.name}
                        </span>
                        <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                          v{pkg.version} · {pkg.sizeKB >= 1000 ? `${(pkg.sizeKB / 1000).toFixed(1)} MB` : `${pkg.sizeKB} kB`}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--text-secondary)] leading-snug m-0">
                        {pkg.summary}
                      </p>
                      {pkg.dependencies.length > 0 && (
                        <div className="text-[10px] font-mono-tabular text-[var(--text-muted)]">
                          Deps: {pkg.dependencies.join(', ')}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-[var(--border-subtle)]">
                      {isInstalled ? (
                        <button
                          type="button"
                          onClick={() => handleUninstall(pkg.name)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--semantic-error)]/40 bg-[var(--semantic-error-soft)] text-[var(--semantic-error-text)] text-[11px] font-semibold whitespace-nowrap"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Uninstall</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleInstall(pkg.name)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--accent-primary)] text-[var(--accent-primary-text)] text-[11px] font-semibold hover:bg-[var(--accent-primary-hover)] whitespace-nowrap"
                        >
                          <Download className="w-3 h-3" />
                          <span>pip install</span>
                        </button>
                      )}
                      <span className="text-[10px] font-mono-tabular text-[var(--text-muted)]">
                        {isInstalled ? 'In toolbox' : pkg.category}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Site-Packages Toolbox & requirements.txt Preview */}
          <div className="lg:col-span-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 flex flex-col justify-between gap-2.5">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[var(--text-primary)]">
                  Your `site-packages/` ({toolboxInfos.length})
                </span>
                <span className="font-mono-tabular text-[11px] font-semibold text-[var(--accent-primary)]">
                  {(totalSizeKB / 1000).toFixed(2)} MB total
                </span>
              </div>

              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[11px] font-mono-tabular text-[var(--text-primary)]">
                {lastInstallLog}
              </div>

              <div className="max-h-[155px] panel-scroll rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 space-y-1">
                {toolboxInfos.length === 0 ? (
                  <p className="text-[11px] text-[var(--text-muted)] m-0">
                    Toolbox empty — install a package on the left to watch its dependencies arrive.
                  </p>
                ) : (
                  toolboxInfos.map((pkg) => (
                    <div
                      key={pkg.name}
                      className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular py-0.5 border-b border-[var(--border-subtle)] last:border-b-0"
                    >
                      <span className="font-semibold text-[var(--text-primary)]">
                        {pkg.name}=={pkg.version}
                      </span>
                      <span className="text-[var(--text-muted)]">
                        {pkg.dependencies.length > 0 ? `+${pkg.dependencies.length} deps` : 'leaf pkg'}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => {
                  setToolbox(['pandas', 'numpy', 'python-dateutil', 'pytz', 'tzdata']);
                  setLastInstallLog('Reset to School Results starter toolbox.');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const pinnedLines = toolboxInfos.map((p) => `"${p.name}==${p.version}"`).join(', ');
                  onRunSnippet(
                    `# Simulated pip freeze output for your current site-packages\nrequirements = [${pinnedLines}]\nfor line in requirements:\n    print(line)`
                  );
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] text-xs font-semibold hover:bg-[var(--accent-primary-hover)] whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Inspect freeze in Code Lab</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: VERSION PINS & SEMVER CONFLICT SIMULATOR */}
      {tab === 'pins' && (
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            <label className="space-y-1">
              <span className="font-semibold text-[var(--text-secondary)]">Package</span>
              <select
                value={selectedPinPkg}
                onChange={(e) => {
                  const next = PIP_PACKAGE_CATALOGUE.find((p) => p.name === e.target.value);
                  setSelectedPinPkg(e.target.value);
                  if (next) setPinVer(next.version);
                }}
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono-tabular text-xs"
              >
                {PIP_PACKAGE_CATALOGUE.slice(0, 12).map((p) => (
                  <option key={p.name} value={p.name}>
                    {p.name} (PyPI: {p.version})
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-semibold text-[var(--text-secondary)]">Pin Operator</span>
              <select
                value={pinOp}
                onChange={(e) => setPinOp(e.target.value as PinOperator)}
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono-tabular text-xs"
              >
                <option value="==">== (Exact pin)</option>
                <option value=">=">&gt;= (Minimum version)</option>
                <option value="~=">~= (Compatible minor release)</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-semibold text-[var(--text-secondary)]">Requested Version</span>
              <input
                type="text"
                value={pinVer}
                onChange={(e) => setPinVer(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono-tabular text-xs"
              />
            </label>
          </div>

          <div
            className={`rounded-lg border p-3 flex flex-wrap items-center justify-between gap-3 ${
              pinSatisfied
                ? 'border-[var(--semantic-success)] bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)]'
                : 'border-[var(--semantic-error)] bg-[var(--semantic-error-soft)] text-[var(--semantic-error-text)]'
            }`}
          >
            <div className="flex items-start gap-2">
              {pinSatisfied ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <div className="space-y-0.5">
                <div className="font-mono-tabular font-bold">
                  pip install &quot;{pinTargetInfo.name}
                  {pinOp}
                  {pinVer}&quot; · Catalogue version: {pinTargetInfo.version}
                </div>
                <p className="text-[11px] m-0 opacity-90">
                  {pinSatisfied
                    ? `Match! ${pinTargetInfo.version} satisfies ${pinOp}${pinVer}. Safe to freeze cleanly.`
                    : `ResolutionImpossible: bundled ${pinTargetInfo.name}==${pinTargetInfo.version} does not satisfy ${pinOp}${pinVer}. Try pinning ${pinTargetInfo.version} or creating a separate venv.`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onRunSnippet(
                  `installed_ver = "${pinTargetInfo.version}"\nrequested = ("${pinTargetInfo.name}", "${pinOp}", "${pinVer}")\nprint("Checking pin:", requested, "against installed:", installed_ver)`
                )
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-hairline)] text-xs font-semibold hover:border-[var(--accent-primary)] whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Test in Code Lab</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-[11px]">
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
              <div className="font-mono-tabular font-bold text-[var(--text-primary)]">pandas==2.2.3</div>
              <p className="text-[var(--text-secondary)] m-0 mt-1">
                Locks one exact version. Best in `requirements.txt` for production/school deploys.
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
              <div className="font-mono-tabular font-bold text-[var(--text-primary)]">pandas&gt;=2.0.0</div>
              <p className="text-[var(--text-secondary)] m-0 mt-1">
                Allows future updates automatically (`--upgrade` `-U` pulls newer releases).
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
              <div className="font-mono-tabular font-bold text-[var(--text-primary)]">requests~=2.32.0</div>
              <p className="text-[var(--text-secondary)] m-0 mt-1">
                Compatible release: allows `2.32.x` security patches, blocks `2.33.0+`.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SAFETY, ERRORS & CONDA / UV / POETRY CARD */}
      {tab === 'safety' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-[var(--text-primary)]">
                Typosquatting Safety Scanner
              </span>
              <input
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="Type any package name to test..."
                aria-label="Test package name spelling"
                className="w-full sm:w-56 px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] font-mono-tabular text-xs"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {TYPOSQUAT_TESTS.map((item) => (
                <button
                  key={item.typed}
                  type="button"
                  onClick={() => {
                    setCustomInput('');
                    setSelectedCandidate(item.typed);
                  }}
                  className={`px-2.5 py-1 rounded-lg border font-mono-tabular text-[11px] font-semibold ${
                    !customInput && selectedCandidate === item.typed
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                  }`}
                >
                  {item.typed}
                </button>
              ))}
            </div>

            <div
              className={`rounded-lg border p-2.5 flex items-start gap-2 ${
                activeSafetyItem.safe
                  ? 'border-[var(--semantic-success)] bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)]'
                  : 'border-[var(--semantic-error)] bg-[var(--semantic-error-soft)] text-[var(--semantic-error-text)]'
              }`}
            >
              {activeSafetyItem.safe ? (
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <div>
                <div className="font-mono-tabular font-bold">
                  {activeSafetyItem.safe ? 'SAFE' : 'WARNING'}: pip install {activeSafetyItem.typed}
                </div>
                <p className="text-[11px] m-0 mt-0.5">{activeSafetyItem.note}</p>
              </div>
            </div>
          </div>

          {/* Common Errors + conda / uv / poetry comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 space-y-1.5">
              <div className="font-bold text-[var(--text-primary)]">
                Quick Error Fixes
              </div>
              <p className="text-[11px] text-[var(--text-secondary)] m-0">
                <strong className="font-mono-tabular text-[var(--text-primary)]">
                  &apos;pip&apos; is not recognised:
                </strong>{' '}
                run <code className="font-mono-tabular">python -m pip install pandas</code> instead.
              </p>
              <p className="text-[11px] text-[var(--text-secondary)] m-0">
                <strong className="font-mono-tabular text-[var(--text-primary)]">
                  Permission / externally-managed error:
                </strong>{' '}
                never force sudo; activate a <code className="font-mono-tabular">.venv</code> (or pass{' '}
                <code className="font-mono-tabular">--user</code>).
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 space-y-1.5">
              <div className="font-bold text-[var(--text-primary)]">
                Beyond pip: uv, conda &amp; poetry
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5">
                  <div className="font-mono-tabular font-bold text-[var(--accent-primary)]">uv</div>
                  <div className="text-[var(--text-secondary)]">Ultra-fast Rust replacement for pip + venv.</div>
                </div>
                <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5">
                  <div className="font-mono-tabular font-bold text-[var(--accent-primary)]">conda</div>
                  <div className="text-[var(--text-secondary)]">Manages Python + C/data binaries together.</div>
                </div>
                <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5">
                  <div className="font-mono-tabular font-bold text-[var(--accent-primary)]">poetry</div>
                  <div className="text-[var(--text-secondary)]">Handles pyproject.toml lockfiles &amp; publishing.</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
