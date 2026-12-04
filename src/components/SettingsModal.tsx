import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Volume2, VolumeX, X } from 'lucide-react';
import { MODULES } from '../data/curriculum';
import { PART2_MODULES } from '../data/part2Registry';
import { EngineMode } from '../engine/pyodideBridge';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { AppearanceSettings, LayoutDensity, TextSize, ThemeId } from '../types/lab';
import { isTauriDesktop } from '../utils/desktop';
import { WindowsAppDownload } from './PWAControls';

declare const __APP_NAME__: string;
declare const __APP_VERSION__: string;
declare const __BUILD_TIME__: string;
declare const __GIT_COMMIT__: string;

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppearanceSettings;
  onUpdate: (patch: Partial<AppearanceSettings>) => void;
  engineMode?: EngineMode;
}

const THEMES: Array<{ id: ThemeId; label: string; swatch: string; desc: string }> = [
  { id: 'light', label: 'Light Paper', swatch: '#F8FAFC', desc: 'Crisp studio light' },
  { id: 'dark', label: 'Dark Lab', swatch: '#0B1120', desc: 'Deep slate night mode' },
  { id: 'high-contrast', label: 'High Contrast', swatch: '#000000', desc: 'Maximum legibility' },
  { id: 'ocean', label: 'Ocean', swatch: '#EFF6FA', desc: 'Blue & orange safe' },
  { id: 'forest', label: 'Forest', swatch: '#F3F7F4', desc: 'Botanical pine' },
  { id: 'sunset', label: 'Sunset', swatch: '#FAF6F3', desc: 'Warm dusk & indigo' },
];

const TEXT_SIZES: TextSize[] = ['S', 'M', 'L', 'XL'];
const SPEEDS = [0.5, 1, 1.5, 2, 3];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function measureLocalStorageBytes(): number {
  if (typeof window === 'undefined' || !window.localStorage) return 0;
  let total = 0;
  const encoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;
  for (let i = 0; i < window.localStorage.length; i++) {
    const k = window.localStorage.key(i) ?? '';
    const v = window.localStorage.getItem(k) ?? '';
    const combined = k + v;
    total += encoder ? encoder.encode(combined).length : combined.length * 2;
  }
  return total;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdate,
  engineMode = 'builtin',
}) => {
  const isOnline = useOnlineStatus();
  const { isInstalled } = usePWAInstall();
  const [questionCount, setQuestionCount] = useState<number | null>(null);
  const [storageLabel, setStorageLabel] = useState<string>('Checking…');
  const [copied, setCopied] = useState(false);

  const registryCounts = useMemo(() => {
    const moduleCount = MODULES.length + PART2_MODULES.length;
    const lessonCount =
      MODULES.reduce((sum, m) => sum + m.lessons.length, 0) +
      PART2_MODULES.reduce((sum, m) => sum + m.lessons.length, 0);
    return { moduleCount, lessonCount };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    const loadCounts = async () => {
      try {
        const [p1Mod, g1, g2, g3, g4, reviewMod] = await Promise.all([
          import('../data/moduleSummaries'),
          import('../data/part2Exercises/group1_m1_m5'),
          import('../data/part2Exercises/group2_m6_m10'),
          import('../data/part2Exercises/group3_m11_m15'),
          import('../data/part2Exercises/group4_m16_m20'),
          import('../data/part2Exercises/part2Review'),
        ]);
        const allBanks = [
          ...p1Mod.MODULE_EXERCISE_BANKS,
          ...g1.PART2_GROUP1_BANKS,
          ...g2.PART2_GROUP2_BANKS,
          ...g3.PART2_GROUP3_BANKS,
          ...g4.PART2_GROUP4_BANKS,
        ];
        const bankTotal = allBanks.reduce(
          (sum, b) => sum + b.mcq.length + b.theory.length + b.coding.length + b.debugging.length,
          0
        );
        const total = bankTotal + reviewMod.PART2_FINAL_REVIEW_QUESTIONS.length;
        if (!cancelled) setQuestionCount(total);
      } catch {
        if (!cancelled) setQuestionCount(null);
      }
    };

    const loadStorage = async () => {
      const lsBytes = measureLocalStorageBytes();
      if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
        try {
          const est = await navigator.storage.estimate();
          if (!cancelled) {
            if (typeof est.usage === 'number' && est.usage > 0) {
              setStorageLabel(
                `${formatBytes(est.usage)} (progress: ${formatBytes(lsBytes)})`
              );
              return;
            }
          }
        } catch {
          // Fall back to localStorage size below
        }
      }
      if (!cancelled) {
        setStorageLabel(formatBytes(lsBytes));
      }
    };

    void loadCounts();
    void loadStorage();

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const appName = typeof __APP_NAME__ !== 'undefined' ? __APP_NAME__ : 'python-data-types-lab';
  const appVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.0';
  const buildTimeRaw = typeof __BUILD_TIME__ !== 'undefined' ? __BUILD_TIME__ : 'dev';
  const gitCommit = typeof __GIT_COMMIT__ !== 'undefined' ? __GIT_COMMIT__ : 'dev';

  const platformLabel = isTauriDesktop()
    ? 'Windows desktop'
    : isInstalled
      ? 'Installed web app'
      : 'Web';

  const pyodideLabel: 'bundled' | 'downloads when online' | 'not available' = isTauriDesktop()
    ? 'not available'
    : 'downloads when online';

  const builtinLabel =
    engineMode === 'pyodide-ready'
      ? 'Built-in interpreter (active alongside Full Python)'
      : 'Built-in interpreter (active)';

  const formattedBuildTime =
    buildTimeRaw === 'dev'
      ? 'dev'
      : new Date(buildTimeRaw).toISOString().replace('T', ' ').slice(0, 19) + ' UTC';

  const countsText = `${registryCounts.moduleCount} modules, ${registryCounts.lessonCount} lessons, ${
    questionCount !== null ? `${questionCount} questions` : 'counting questions…'
  }`;

  const handleCopyBuildInfo = async () => {
    const lines = [
      `App: ${appName} v${appVersion}`,
      `Build date: ${formattedBuildTime}`,
      `Commit: ${gitCommit}`,
      `Platform: ${platformLabel}`,
      `Status: ${isOnline ? 'Online' : 'Offline'}`,
      `Python engine: ${builtinLabel}; Full Python (Pyodide): ${pyodideLabel}`,
      `Content: ${countsText}`,
      `Storage used: ${storageLabel}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      setCopied(true);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = lines;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
    }
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
    >
      <div className="w-full max-w-lg max-h-[88dvh] flex flex-col rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <div>
            <h2 id="settings-title" className="text-base font-bold font-display">
              Appearance &amp; Accessibility Settings
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Changes apply immediately and save automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg hover:bg-[var(--bg-inset)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 panel-scroll p-5 space-y-5">
          {/* Colour Schemes */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[var(--text-secondary)]">
              Colour Scheme (colour-blind friendly)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {THEMES.map((t) => {
                const active = settings.theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onUpdate({ theme: t.id })}
                    className={`p-2.5 rounded-xl border text-left transition-colors ${
                      active
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)]/60'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-4 h-4 rounded-full border border-slate-400/60 shrink-0"
                        style={{ backgroundColor: t.swatch }}
                        aria-hidden="true"
                      />
                      <span className="text-xs font-semibold truncate">{t.label}</span>
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] mt-1 truncate">{t.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Text Size & Layout Density */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-[var(--text-secondary)]">Text Size</div>
              <div className="grid grid-cols-4 gap-1.5 p-1 rounded-lg bg-[var(--bg-elevated)]">
                {TEXT_SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => onUpdate({ textSize: sz })}
                    className={`py-2 rounded-md text-xs font-bold transition-colors ${
                      settings.textSize === sz
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-[var(--text-secondary)]">Layout Density</div>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[var(--bg-elevated)]">
                {(['compact', 'comfortable'] as LayoutDensity[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => onUpdate({ density: d })}
                    className={`py-2 rounded-md text-xs font-semibold capitalize transition-colors ${
                      settings.density === d
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Animation Speed */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">Playback &amp; Animation Speed</span>
              <span className="font-mono-tabular font-bold text-[var(--accent-primary)]">{settings.speed}x</span>
            </div>
            <div className="grid grid-cols-5 gap-1.5 p-1 rounded-lg bg-[var(--bg-elevated)]">
              {SPEEDS.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => onUpdate({ speed: sp })}
                  className={`py-2 rounded-md text-xs font-mono-tabular font-semibold transition-colors ${
                    settings.speed === sp
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {sp}x
                </button>
              ))}
            </div>
          </div>

          {/* Toggles: Reduce Motion & Read Aloud */}
          <div className="space-y-2.5">
            <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] cursor-pointer">
              <div>
                <div className="text-xs font-semibold">Reduce Motion</div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  Turns off sliding transitions for calm, static updates.
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.reduceMotion}
                onChange={(e) => onUpdate({ reduceMotion: e.target.checked })}
                className="w-5 h-5 accent-[var(--accent-primary)]"
              />
            </label>

            <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] cursor-pointer">
              <div className="flex items-center gap-2.5">
                {settings.readAloud ? (
                  <Volume2 className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
                ) : (
                  <VolumeX className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                )}
                <div>
                  <div className="text-xs font-semibold">Read-Aloud Narration</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Speaks each plain-English step explanation aloud.
                  </div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.readAloud}
                onChange={(e) => onUpdate({ readAloud: e.target.checked })}
                className="w-5 h-5 accent-[var(--accent-primary)]"
              />
            </label>

            <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] cursor-pointer">
              <div>
                <div className="text-xs font-semibold">Teaching Mode (Classroom &amp; Projector)</div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  Enlarges code &amp; stage text and unlocks teacher answer keys in Exercises.
                </div>
              </div>
              <input
                type="checkbox"
                checked={Boolean(settings.teachingMode)}
                onChange={(e) => onUpdate({ teachingMode: e.target.checked })}
                className="w-5 h-5 accent-[var(--accent-primary)]"
              />
            </label>
          </div>

          {/* Keyboard Shortcuts Reference */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 space-y-2">
            <div className="text-xs font-semibold">Keyboard Shortcuts</div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-[var(--text-secondary)]">
              <span><kbd className="font-mono-tabular font-semibold">Ctrl/Cmd + Enter</kbd> Run code</span>
              <span><kbd className="font-mono-tabular font-semibold">Space</kbd> Play / Pause</span>
              <span><kbd className="font-mono-tabular font-semibold">← / →</kbd> Step back / forward</span>
              <span><kbd className="font-mono-tabular font-semibold">Ctrl + B / I / J</kbd> Panels</span>
            </div>
          </div>

          {/* About, Build Info & Offline Desktop App */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-semibold">About &amp; Build info</div>
                <p className="text-[11px] text-[var(--text-muted)] mt-0.5 leading-relaxed">
                  Interactive Python simulator with built-in offline execution and local progress saving.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyBuildInfo}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[11px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-canvas)] transition-colors shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3 text-[var(--semantic-success)]" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" aria-hidden="true" />
                    <span>Copy build info</span>
                  </>
                )}
              </button>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-[11px] pt-2 border-t border-[var(--border-subtle)]">
              <div className="flex items-baseline justify-between sm:block gap-2">
                <dt className="text-[var(--text-muted)]">App &amp; version</dt>
                <dd className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                  {appName} v{appVersion}
                </dd>
              </div>
              <div className="flex items-baseline justify-between sm:block gap-2">
                <dt className="text-[var(--text-muted)]">Build date (UTC)</dt>
                <dd className="font-mono-tabular text-[var(--text-secondary)]">
                  {formattedBuildTime}
                </dd>
              </div>
              <div className="flex items-baseline justify-between sm:block gap-2">
                <dt className="text-[var(--text-muted)]">Commit</dt>
                <dd className="font-mono-tabular text-[var(--text-secondary)]">{gitCommit}</dd>
              </div>
              <div className="flex items-baseline justify-between sm:block gap-2">
                <dt className="text-[var(--text-muted)]">Platform</dt>
                <dd className="font-semibold text-[var(--text-primary)]">{platformLabel}</dd>
              </div>
              <div className="flex items-baseline justify-between sm:block gap-2">
                <dt className="text-[var(--text-muted)]">Connection</dt>
                <dd className="text-[var(--text-secondary)]">{isOnline ? 'Online' : 'Offline'}</dd>
              </div>
              <div className="flex items-baseline justify-between sm:block gap-2">
                <dt className="text-[var(--text-muted)]">Storage used</dt>
                <dd className="font-mono-tabular text-[var(--text-secondary)]">{storageLabel}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[var(--text-muted)]">Python engine</dt>
                <dd className="text-[var(--text-secondary)]">
                  {builtinLabel} · Full Python (Pyodide): <span className="font-semibold text-[var(--text-primary)]">{pyodideLabel}</span>
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[var(--text-muted)]">Content included</dt>
                <dd className="font-mono-tabular text-[var(--text-secondary)]">{countsText}</dd>
              </div>
            </dl>

            <WindowsAppDownload />
          </div>
        </div>
      </div>
    </div>
  );
};
