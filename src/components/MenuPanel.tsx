import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Bug,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Compass,
  Copy,
  Download,
  Eye,
  FileText,
  FlaskConical,
  FolderGit2,
  Gamepad2,
  Layers,
  Lock,
  Printer,
  Search,
  SearchCheck,
  ShieldCheck,
  Trophy,
  Upload,
  Wrench,
  X,
} from 'lucide-react';
import { MODULES } from '../data/curriculum';
import { PART2_MODULES } from '../data/part2Registry';
import { LAB_BADGES } from '../data/stage8';
import { UserProgress } from '../types/lab';
import { exportProgressJSON, parseImportedProgress } from '../utils/storage';
import { MiniGameId } from './GamesHubView';
import { WindowsAppDownload } from './PWAControls';
import { TypeLabTab } from './TypeLabsView';

export type ActiveRoute =
  | { view: 'lesson'; lessonId: string }
  | { view: 'name-checker' }
  | { view: 'do-dont' }
  | { view: 'name-police' }
  | { view: 'print-studio' }
  | { view: 'method-explorer' }
  | { view: 'print-perfect' }
  | { view: 'input-detective' }
  | { view: 'type-labs'; tab?: TypeLabTab }
  | { view: 'games-hub'; game?: MiniGameId; part2GameId?: string }
  | { view: 'capstones'; part?: 1 | 2 }
  | { view: 'trophies' }
  | { view: 'exercises'; moduleId?: string }
  | { view: 'teach'; moduleId?: string };

interface MenuPanelProps {
  route: ActiveRoute;
  onNavigate: (next: ActiveRoute) => void;
  progress: UserProgress;
  onImportProgress: (next: UserProgress) => void;
  onClose?: () => void;
}

export const MenuPanel: React.FC<MenuPanelProps> = ({
  route,
  onNavigate,
  progress,
  onImportProgress,
  onClose,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const [part2Open, setPart2Open] = useState(true);
  const [expandedUpcomingId, setExpandedUpcomingId] = useState<string | null>(null);

  const readyModules = MODULES.filter((m) => m.stageReady);
  const upcomingModules = MODULES.filter((m) => !m.stageReady);
  const part2ReadyCount = PART2_MODULES.filter((m) => m.stageReady).length;
  const totalReadyLessons = readyModules.reduce((acc, m) => acc + m.lessons.length, 0);
  const exploredCount = progress.completedLessons.filter((id) =>
    readyModules.some((m) => m.lessons.some((l) => l.id === id))
  ).length;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const parsed = await parseImportedProgress(file);
    if (parsed) {
      onImportProgress(parsed);
      setImportNotice('Progress imported successfully.');
    } else {
      setImportNotice('Not quite yet — please choose a valid Python Lab JSON export.');
    }
    e.target.value = '';
  };

  return (
    <div className="flex flex-col h-full min-h-0 bg-[var(--bg-surface)] text-[var(--text-primary)]">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] shrink-0">
        <div>
          <h2 className="text-sm font-semibold font-display">Curriculum &amp; Tools</h2>
          <p className="text-xs text-[var(--text-muted)]">
            {progress.xp} XP · {progress.streakDays} day streak
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-[var(--bg-inset)] text-[var(--text-secondary)]"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Scrollable Navigation */}
      <div className="flex-1 min-h-0 panel-scroll p-3 space-y-4">
        {/* Growth Summary */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span>Overall Progress</span>
            <span className="font-mono-tabular text-[var(--accent-primary)]">
              {exploredCount}/{totalReadyLessons}
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[var(--bg-inset)] overflow-hidden">
            <div
              className="h-full bg-[var(--accent-primary)] transition-all"
              style={{ width: `${(exploredCount / Math.max(1, totalReadyLessons)) * 100}%` }}
            />
          </div>
          <p className="text-[11px] text-[var(--text-muted)]">
            You&apos;ve explored {exploredCount} of {totalReadyLessons} unlocked lessons.
          </p>
        </div>

        {/* Stage-ready Modules */}
        {readyModules.map((mod) => (
          <div key={mod.id} className="space-y-1.5">
            <div className="px-1 text-xs font-bold text-[var(--text-secondary)]">
              {mod.code} · {mod.title}
            </div>
            {mod.lessons.map((lesson) => {
              const active = route.view === 'lesson' && route.lessonId === lesson.id;
              const done = progress.completedLessons.includes(lesson.id);
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => onNavigate({ view: 'lesson', lessonId: lesson.id })}
                  className={`w-full min-h-[42px] flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left text-xs transition-colors ${
                    active
                      ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-semibold border border-[var(--accent-primary)]/40'
                      : 'hover:bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <BookOpen className="w-3.5 h-3.5 shrink-0 opacity-80" />
                    <span className="truncate">
                      {lesson.number}. {lesson.title}
                    </span>
                  </div>
                  {done && (
                    <CheckCircle2 className="w-4 h-4 text-[var(--semantic-success)] shrink-0" aria-label="Completed" />
                  )}
                </button>
              );
            })}
          </div>
        ))}

        {/* Interactive Labs & Mini-Games */}
        <div className="space-y-1.5">
          <div className="px-1 text-xs font-bold text-[var(--text-secondary)]">
            Interactive Labs &amp; Games
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'name-checker' })}
            className={`w-full min-h-[42px] flex items-center gap-2 px-3 py-2 rounded-lg text-left text-xs transition-colors ${
              route.view === 'name-checker'
                ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-semibold border border-[var(--accent-primary)]/40'
                : 'hover:bg-[var(--bg-elevated)] text-[var(--text-primary)]'
            }`}
          >
            <SearchCheck className="w-4 h-4 shrink-0" />
            <span>Variable Name Checker</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ view: 'do-dont' })}
            className={`w-full min-h-[42px] flex items-center gap-2 px-3 py-2 rounded-lg text-left text-xs transition-colors ${
              route.view === 'do-dont'
                ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-semibold border border-[var(--accent-primary)]/40'
                : 'hover:bg-[var(--bg-elevated)] text-[var(--text-primary)]'
            }`}
          >
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Do &amp; Don&apos;t Board</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ view: 'print-studio' })}
            className={`w-full min-h-[42px] flex items-center gap-2 px-3 py-2 rounded-lg text-left text-xs transition-colors ${
              route.view === 'print-studio'
                ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-semibold border border-[var(--accent-primary)]/40'
                : 'hover:bg-[var(--bg-elevated)] text-[var(--text-primary)]'
            }`}
          >
            <Printer className="w-4 h-4 shrink-0" />
            <span>print() Studio</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ view: 'method-explorer' })}
            className={`w-full min-h-[42px] flex items-center gap-2 px-3 py-2 rounded-lg text-left text-xs transition-colors ${
              route.view === 'method-explorer'
                ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-semibold border border-[var(--accent-primary)]/40'
                : 'hover:bg-[var(--bg-elevated)] text-[var(--text-primary)]'
            }`}
          >
            <FlaskConical className="w-4 h-4 shrink-0" />
            <span>Method &amp; Type Explorer</span>
          </button>

          {(
            [
              { tab: 'conversion-matrix', label: 'Conversion Matrix', icon: ArrowRight },
              { tab: 'operation-lab', label: 'Operation Lab', icon: Calculator },
              { tab: 'mutability-lab', label: 'Mutability Lab', icon: Copy },
              { tab: 'type-chooser', label: 'Type Chooser', icon: Compass },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = route.view === 'type-labs' && (route.tab ?? 'conversion-matrix') === item.tab;
            return (
              <button
                key={item.tab}
                type="button"
                onClick={() => onNavigate({ view: 'type-labs', tab: item.tab })}
                className={`w-full min-h-[42px] flex items-center gap-2 px-3 py-2 rounded-lg text-left text-xs transition-colors ${
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-semibold border border-[var(--accent-primary)]/40'
                    : 'hover:bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => onNavigate({ view: 'name-police' })}
            className={`w-full min-h-[42px] flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left text-xs transition-colors ${
              route.view === 'name-police'
                ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-semibold border border-[var(--accent-primary)]/40'
                : 'hover:bg-[var(--bg-elevated)] text-[var(--text-primary)]'
            }`}
          >
            <span className="flex items-center gap-2">
              <Gamepad2 className="w-4 h-4 shrink-0" />
              <span>Game: Name Police</span>
            </span>
            {progress.gameHighScores['name-police'] ? (
              <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                {progress.gameHighScores['name-police']}
              </span>
            ) : null}
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ view: 'print-perfect' })}
            className={`w-full min-h-[42px] flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left text-xs transition-colors ${
              route.view === 'print-perfect'
                ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-semibold border border-[var(--accent-primary)]/40'
                : 'hover:bg-[var(--bg-elevated)] text-[var(--text-primary)]'
            }`}
          >
            <span className="flex items-center gap-2">
              <Gamepad2 className="w-4 h-4 shrink-0" />
              <span>Game: Print Perfect</span>
            </span>
            {progress.gameHighScores['print-perfect'] ? (
              <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                {progress.gameHighScores['print-perfect']}
              </span>
            ) : null}
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ view: 'input-detective' })}
            className={`w-full min-h-[42px] flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left text-xs transition-colors ${
              route.view === 'input-detective'
                ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-semibold border border-[var(--accent-primary)]/40'
                : 'hover:bg-[var(--bg-elevated)] text-[var(--text-primary)]'
            }`}
          >
            <span className="flex items-center gap-2">
              <Search className="w-4 h-4 shrink-0" />
              <span>Game: Input Detective</span>
            </span>
            {progress.gameHighScores['input-detective'] ? (
              <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                {progress.gameHighScores['input-detective']}
              </span>
            ) : null}
          </button>

          {(
            [
              { game: 'type-sorter', label: 'Game: Type Sorter', icon: Layers },
              { game: 'method-match', label: 'Game: Method Match', icon: Wrench },
              { game: 'predict-duel', label: 'Game: Predict Duel', icon: Eye },
              { game: 'bug-hunter', label: 'Game: Bug Hunter', icon: Bug },
            ] as const
          ).map((g) => {
            const Icon = g.icon;
            const active = route.view === 'games-hub' && (route.game ?? 'type-sorter') === g.game;
            const best = progress.gameHighScores[g.game] ?? 0;
            return (
              <button
                key={g.game}
                type="button"
                onClick={() => onNavigate({ view: 'games-hub', game: g.game })}
                className={`w-full min-h-[42px] flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left text-xs transition-colors ${
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-semibold border border-[var(--accent-primary)]/40'
                    : 'hover:bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{g.label}</span>
                </span>
                {best > 0 && (
                  <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">{best}</span>
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => onNavigate({ view: 'games-hub', game: 'part2-arcade' })}
            className={`w-full min-h-[42px] flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left text-xs transition-colors ${
              route.view === 'games-hub' && route.game === 'part2-arcade'
                ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-semibold border border-[var(--accent-primary)]/40'
                : 'hover:bg-[var(--bg-elevated)] text-[var(--text-primary)]'
            }`}
          >
            <span className="flex items-center gap-2">
              <Gamepad2 className="w-4 h-4 shrink-0" />
              <span>Part 2 Arcade (24 Games)</span>
            </span>
            <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
              {Object.entries(progress.gameHighScores).filter(([k, v]) => k.startsWith('p2g-') && v > 0).length}/24
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ view: 'games-hub', game: 'daily-challenge' })}
            className={`w-full min-h-[42px] flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left text-xs transition-colors ${
              route.view === 'games-hub' && route.game === 'daily-challenge'
                ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-semibold border border-[var(--accent-primary)]/40'
                : 'hover:bg-[var(--bg-elevated)] text-[var(--text-primary)]'
            }`}
          >
            <span className="flex items-center gap-2">
              <Gamepad2 className="w-4 h-4 shrink-0" />
              <span>Daily Challenge</span>
            </span>
            <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
              {progress.dailyChallengeDates?.length ?? 0}d
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ view: 'capstones', part: 1 })}
            className={`w-full min-h-[42px] flex items-center gap-2 px-3 py-2 rounded-lg text-left text-xs transition-colors ${
              route.view === 'capstones' && (route.part ?? 1) === 1
                ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-semibold border border-[var(--accent-primary)]/40'
                : 'hover:bg-[var(--bg-elevated)] text-[var(--text-primary)]'
            }`}
          >
            <FolderGit2 className="w-4 h-4 shrink-0" />
            <span>Capstone Projects (Part 1)</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ view: 'capstones', part: 2 })}
            className={`w-full min-h-[42px] flex items-center gap-2 px-3 py-2 rounded-lg text-left text-xs transition-colors ${
              route.view === 'capstones' && route.part === 2
                ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-semibold border border-[var(--accent-primary)]/40'
                : 'hover:bg-[var(--bg-elevated)] text-[var(--text-primary)]'
            }`}
          >
            <FolderGit2 className="w-4 h-4 shrink-0" />
            <span>Market Trader 2.0 (Part 2)</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ view: 'trophies' })}
            className={`w-full min-h-[42px] flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left text-xs transition-colors ${
              route.view === 'trophies'
                ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-semibold border border-[var(--accent-primary)]/40'
                : 'hover:bg-[var(--bg-elevated)] text-[var(--text-primary)]'
            }`}
          >
            <span className="flex items-center gap-2">
              <Trophy className="w-4 h-4 shrink-0" />
              <span>Badges &amp; Scores</span>
            </span>
            <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
              {progress.badges.length}/{LAB_BADGES.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ view: 'exercises' })}
            className={`w-full min-h-[42px] flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left text-xs transition-colors ${
              route.view === 'exercises'
                ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-semibold border border-[var(--accent-primary)]/40'
                : 'hover:bg-[var(--bg-elevated)] text-[var(--text-primary)]'
            }`}
          >
            <span className="flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4 shrink-0" />
              <span>Practice &amp; Exam Bank</span>
            </span>
            <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">788+</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ view: 'teach' })}
            className={`w-full min-h-[42px] flex items-center gap-2 px-3 py-2 rounded-lg text-left text-xs transition-colors ${
              route.view === 'teach'
                ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-semibold border border-[var(--accent-primary)]/40'
                : 'hover:bg-[var(--bg-elevated)] text-[var(--text-primary)]'
            }`}
          >
            <FileText className="w-4 h-4 shrink-0" />
            <span>Teaching &amp; Summaries</span>
          </button>
        </div>

        {/* Part 2: Python in Action (20 Registered Modules) */}
        <div className="pt-2 border-t border-[var(--border-subtle)] space-y-1.5">
          <button
            type="button"
            onClick={() => setPart2Open((v) => !v)}
            aria-expanded={part2Open}
            className="w-full min-h-[36px] flex items-center justify-between gap-2 px-1.5 py-1 rounded-md text-left hover:bg-[var(--bg-elevated)] transition-colors"
          >
            <span className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
              {part2Open ? <ChevronDown className="w-3.5 h-3.5 shrink-0" /> : <ChevronRight className="w-3.5 h-3.5 shrink-0" />}
              <span>Part 2: Python in Action</span>
            </span>
            <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
              {part2ReadyCount}/{PART2_MODULES.length}
            </span>
          </button>

          {part2Open && (
            <div className="space-y-1">
              {PART2_MODULES.map((mod) => {
                if (mod.stageReady) {
                  return (
                    <div key={mod.id} className="space-y-1">
                      <div className="px-1 pt-1 flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[var(--text-secondary)] truncate">
                          {mod.moduleNumber}. {mod.title}
                        </span>
                        {mod.refresherModuleIds && mod.refresherModuleIds.length > 0 && (
                          <button
                            type="button"
                            onClick={() => onNavigate({ view: 'teach', moduleId: mod.refresherModuleIds![0] })}
                            className="text-[10px] underline underline-offset-2 text-[var(--accent-primary)] hover:text-[var(--accent-primary-hover)] whitespace-nowrap shrink-0"
                            title="Open Part 1 Refresher summary"
                          >
                            Refresher
                          </button>
                        )}
                      </div>
                      {mod.lessons.map((lesson) => {
                        const active = route.view === 'lesson' && route.lessonId === lesson.id;
                        const done = progress.completedLessons.includes(lesson.id);
                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            onClick={() => onNavigate({ view: 'lesson', lessonId: lesson.id })}
                            className={`w-full min-h-[42px] flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left text-xs transition-colors ${
                              active
                                ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-semibold border border-[var(--accent-primary)]/40'
                                : 'hover:bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <BookOpen className="w-3.5 h-3.5 shrink-0 opacity-80" />
                              <span className="truncate">
                                {lesson.number}. {lesson.title}
                              </span>
                            </span>
                            {done && (
                              <CheckCircle2 className="w-4 h-4 text-[var(--semantic-success)] shrink-0" aria-label="Completed" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  );
                }

                const isExpanded = expandedUpcomingId === mod.id;
                return (
                  <div
                    key={mod.id}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedUpcomingId(isExpanded ? null : mod.id)}
                      aria-expanded={isExpanded}
                      className="w-full min-h-[40px] flex items-center justify-between gap-2 px-3 py-2 text-left text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] transition-colors"
                    >
                      <span className="truncate font-medium">
                        {mod.moduleNumber}. {mod.title}
                      </span>
                      <span className="flex items-center gap-1.5 shrink-0 text-[11px] font-mono-tabular text-[var(--text-muted)]">
                        <span>S{mod.stageNumber}</span>
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </button>
                    {isExpanded && (
                      <div className="px-3 pb-2.5 pt-1 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-1.5 text-[11px] text-[var(--text-muted)]">
                        <p className="text-[var(--text-secondary)] leading-relaxed">{mod.description}</p>
                        {mod.conceptsPreview && mod.conceptsPreview.length > 0 && (
                          <p>
                            <span className="font-semibold text-[var(--text-primary)]">Topics: </span>
                            {mod.conceptsPreview.join(' · ')}
                          </p>
                        )}
                        {mod.simulatedFeatures && mod.simulatedFeatures.length > 0 && (
                          <p>
                            <span className="font-semibold text-[var(--text-primary)]">Simulated tool: </span>
                            {mod.simulatedFeatures.join(' · ')}
                          </p>
                        )}
                        {mod.refresherModuleIds && mod.refresherModuleIds.length > 0 && (
                          <div className="flex flex-wrap items-center gap-2 pt-0.5">
                            <span className="font-semibold text-[var(--text-primary)]">Part 1 Refresher:</span>
                            {mod.refresherModuleIds.map((refId) => (
                              <button
                                key={refId}
                                type="button"
                                onClick={() => onNavigate({ view: 'teach', moduleId: refId })}
                                className="underline underline-offset-2 text-[var(--accent-primary)] hover:text-[var(--accent-primary-hover)]"
                              >
                                {refId.replace('module-', 'Module ').toUpperCase()}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Upcoming Curriculum Roadmap (Part 1) */}
        {upcomingModules.length > 0 && (
          <div className="space-y-1.5">
            <div className="px-1 text-xs font-bold text-[var(--text-muted)]">
              Upcoming Stages
            </div>
            {upcomingModules.map((mod) => (
              <div
                key={mod.id}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-muted)] opacity-80"
              >
                <span className="truncate">{mod.code}: {mod.title}</span>
                <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer: Export / Import Progress */}
      <div className="p-3 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] space-y-2 shrink-0">
        {importNotice && (
          <p className="text-[11px] text-[var(--text-secondary)]">{importNotice}</p>
        )}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => exportProgressJSON(progress)}
            className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-medium hover:bg-[var(--bg-canvas)]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-medium hover:bg-[var(--bg-canvas)]"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
        <WindowsAppDownload compact />
      </div>
    </div>
  );
};
