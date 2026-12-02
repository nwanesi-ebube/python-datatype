import React, { useMemo, useState } from 'react';
import {
  Award,
  CalendarDays,
  CheckCircle2,
  Eye,
  Flame,
  Gamepad2,
  Globe,
  HelpCircle,
  Play,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Trophy,
} from 'lucide-react';
import {
  buildDailyPart2Challenge,
  PART2_MINI_GAMES,
  Part2GameGroup,
  Part2MiniGameDef,
} from '../../data/part2Games';
import { handleMockApiRequest } from '../../data/mockSandboxData';
import { LocalLeaderboardEntry } from '../../types/lab';
import { SimulatedBadge } from '../shared/SimulatedBadge';

interface Part2GamesArenaProps {
  initialSection?: 'arcade' | 'daily' | 'leaderboard';
  initialGameId?: string;
  highScores: Record<string, number>;
  dailyChallengeDates: string[];
  leaderboardEntries: LocalLeaderboardEntry[];
  playerAlias: string;
  onUpdatePlayerAlias: (alias: string) => void;
  onScoreUpdate: (gameId: string, gameTitle: string, score: number, xpEarned: number) => void;
  onCompleteDailyChallenge: (dateStr: string, score: number, xpEarned: number) => void;
  onRunInTheatre: (code: string) => void;
}

const GROUPS: Array<'All' | Part2GameGroup> = ['All', 'M1–M5', 'M6–M10', 'M11–M15', 'M16–M20'];

export const Part2GamesArena: React.FC<Part2GamesArenaProps> = ({
  initialSection = 'arcade',
  initialGameId,
  highScores,
  dailyChallengeDates,
  leaderboardEntries,
  playerAlias,
  onUpdatePlayerAlias,
  onScoreUpdate,
  onCompleteDailyChallenge,
  onRunInTheatre,
}) => {
  const [section, setSection] = useState<'arcade' | 'daily' | 'leaderboard'>(initialSection);
  const [groupFilter, setGroupFilter] = useState<'All' | Part2GameGroup>('All');
  const [selectedGameId, setSelectedGameId] = useState<string>(
    initialGameId && PART2_MINI_GAMES.some((g) => g.id === initialGameId)
      ? initialGameId
      : PART2_MINI_GAMES[0].id
  );

  // Per-game play state
  const [roundIdx, setRoundIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [choicePicked, setChoicePicked] = useState<number | null>(null);
  const [finishedGameId, setFinishedGameId] = useState<string | null>(null);

  // Regex Hunter live pattern state
  const [regexInput, setRegexInput] = useState('^0[789][01]\\d{8}$');
  const [regexChecked, setRegexChecked] = useState(false);

  // Scraper Safari state (must read robots.txt & respect Crawl-delay)
  const [robotsRead, setRobotsRead] = useState(false);
  const [chosenDelay, setChosenDelay] = useState<number>(2);
  const [scraperFeedback, setScraperFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // API Postman live composer state
  const [apiMethod, setApiMethod] = useState<'GET' | 'POST' | 'PUT' | 'DELETE'>('GET');
  const [apiUrl, setApiUrl] = useState('https://api.naija.mock/weather?city=Abuja');
  const [apiBody, setApiBody] = useState('{"name": "Zainab", "class": "SS2", "score": 94}');
  const [apiResult, setApiResult] = useState<{
    ok: boolean;
    status: number;
    body: unknown;
    latencyMs: number;
    msg: string;
  } | null>(null);

  // Daily challenge state
  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const dailyItems = useMemo(() => buildDailyPart2Challenge(todayStr), [todayStr]);
  const [dailyIdx, setDailyIdx] = useState(0);
  const [dailyPicked, setDailyPicked] = useState<number | null>(null);
  const [dailyScore, setDailyScore] = useState(0);
  const [dailyCorrectCount, setDailyCorrectCount] = useState(0);
  const [dailyDoneToday, setDailyDoneToday] = useState(() => dailyChallengeDates.includes(todayStr));

  // Sync external initialGameId / initialSection changes
  React.useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  React.useEffect(() => {
    if (initialGameId && PART2_MINI_GAMES.some((g) => g.id === initialGameId)) {
      selectGame(PART2_MINI_GAMES.find((g) => g.id === initialGameId)!);
    }
  }, [initialGameId]);

  const filteredGames = useMemo(
    () => (groupFilter === 'All' ? PART2_MINI_GAMES : PART2_MINI_GAMES.filter((g) => g.group === groupFilter)),
    [groupFilter]
  );

  const activeGame = PART2_MINI_GAMES.find((g) => g.id === selectedGameId) ?? PART2_MINI_GAMES[0];
  const currentRound = activeGame.rounds[roundIdx] ?? activeGame.rounds[0];

  const resetRoundInputs = (game: Part2MiniGameDef, nextRIdx: number) => {
    const r = game.rounds[nextRIdx] ?? game.rounds[0];
    setChoicePicked(null);
    setShowHint(false);
    setRegexChecked(false);
    setRobotsRead(false);
    setChosenDelay(2);
    setScraperFeedback(null);
    setApiResult(null);
    if (r.kind === 'regex') {
      setRegexInput(r.starterPattern);
    }
    if (r.kind === 'api') {
      setApiMethod(r.expectedMethod);
      setApiUrl(r.endpointHint);
      setApiBody(r.sampleBody ?? '{}');
    }
  };

  function selectGame(game: Part2MiniGameDef) {
    setSelectedGameId(game.id);
    setRoundIdx(0);
    setScore(0);
    setStreak(0);
    setFinishedGameId(null);
    resetRoundInputs(game, 0);
  }

  const advanceRound = (earnedScore: number) => {
    const nextScore = score + earnedScore;
    setScore(nextScore);
    if (roundIdx + 1 >= activeGame.rounds.length) {
      setFinishedGameId(activeGame.id);
      const xpEarned = Math.max(15, Math.round(nextScore * 0.6));
      onScoreUpdate(activeGame.id, activeGame.title, nextScore, xpEarned);
    } else {
      const nextIdx = roundIdx + 1;
      setRoundIdx(nextIdx);
      resetRoundInputs(activeGame, nextIdx);
    }
  };

  const handleChoiceAnswer = (pickedIdx: number) => {
    if (choicePicked !== null || currentRound.kind !== 'choice') return;
    setChoicePicked(pickedIdx);
    const ok = pickedIdx === currentRound.correctIndex;
    if (ok) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setScore((prev) => prev + 25 + nextStreak * 5);
    } else {
      setStreak(0);
    }
  };

  const finishChoiceRound = () => {
    if (roundIdx + 1 >= activeGame.rounds.length) {
      setFinishedGameId(activeGame.id);
      onScoreUpdate(activeGame.id, activeGame.title, score, Math.max(15, Math.round(score * 0.6)));
    } else {
      const nextIdx = roundIdx + 1;
      setRoundIdx(nextIdx);
      resetRoundInputs(activeGame, nextIdx);
    }
  };

  // Live Regex Hunter evaluation
  const regexEval = useMemo(() => {
    if (currentRound.kind !== 'regex') return null;
    try {
      const re = new RegExp(regexInput);
      const matchResults = currentRound.shouldMatch.map((sample) => ({
        sample,
        passed: re.test(sample),
      }));
      const rejectResults = currentRound.shouldNotMatch.map((sample) => ({
        sample,
        passed: !re.test(sample),
      }));
      const allPassed =
        matchResults.every((m) => m.passed) && rejectResults.every((r) => r.passed);
      return { error: null as string | null, matchResults, rejectResults, allPassed };
    } catch (err) {
      return {
        error: err instanceof Error ? err.message : 'Invalid pattern',
        matchResults: [],
        rejectResults: [],
        allPassed: false,
      };
    }
  }, [currentRound, regexInput]);

  const submitScraperAttempt = (selectorIndex: number) => {
    if (currentRound.kind !== 'scraper' || scraperFeedback?.ok) return;
    const issues: string[] = [];
    let delta = 0;
    if (!robotsRead) {
      issues.push('You skipped reading robots.txt first (-10 pts)');
      delta -= 10;
    }
    if (chosenDelay < currentRound.minDelaySec) {
      issues.push(`Crawl-delay is ${currentRound.minDelaySec}s — ${chosenDelay}s risks hammering the server (-10 pts)`);
      delta -= 10;
    }
    if (selectorIndex !== currentRound.correctSelectorIndex) {
      issues.push('That selector missed the target HTML elements. Check the snippet closely.');
      setScraperFeedback({ ok: false, msg: issues.join(' · ') });
      setScore((s) => Math.max(0, s + delta));
      return;
    }
    if (issues.length > 0) {
      setScraperFeedback({
        ok: true,
        msg: `Correct selector extracted the data, with ethical reminder: ${issues.join('; ')}. Next time read robots.txt & use time.sleep(${currentRound.minDelaySec})!`,
      });
      setScore((s) => Math.max(15, s + 25 + delta));
    } else {
      setScraperFeedback({
        ok: true,
        msg: `Spot on! Polite scraping verified (robots.txt checked + ${chosenDelay}s delay + right CSS selector). +40 pts!`,
      });
      setScore((s) => s + 40);
    }
  };

  const sendApiPostmanRequest = () => {
    if (currentRound.kind !== 'api') return;
    const resp = handleMockApiRequest(apiMethod, apiUrl, apiMethod === 'GET' ? undefined : apiBody);
    const methodOk = apiMethod === currentRound.expectedMethod;
    const urlOk = apiUrl.toLowerCase().includes(currentRound.expectedUrlContains.toLowerCase());
    let jsonOk = true;
    if (currentRound.requireJsonField) {
      try {
        const parsed = JSON.parse(apiBody || '{}') as Record<string, unknown>;
        jsonOk =
          parsed[currentRound.requireJsonField] !== undefined &&
          String(parsed[currentRound.requireJsonField]).trim() !== '';
      } catch {
        jsonOk = false;
      }
    }
    const statusOk = resp.status >= 200 && resp.status < 300;
    const ok = methodOk && urlOk && jsonOk && statusOk;
    setApiResult({
      ok,
      status: resp.status,
      body: resp.body,
      latencyMs: resp.latencyMs,
      msg: ok
        ? `Mission complete! HTTP ${resp.status} received cleanly in ${resp.latencyMs}ms (+40 pts).`
        : !methodOk
        ? `Expected HTTP ${currentRound.expectedMethod} for this endpoint (received ${apiMethod}).`
        : !urlOk
        ? `Check the endpoint URL — aim for ${currentRound.endpointHint}.`
        : !jsonOk
        ? `Make sure your JSON body includes a non-empty "${currentRound.requireJsonField}" field.`
        : `Server returned HTTP ${resp.status}. Adjust payload or URL and try again.`,
    });
    if (ok && !apiResult?.ok) {
      setScore((s) => s + 40);
    }
  };

  const handleDailyPick = (idx: number) => {
    if (dailyPicked !== null) return;
    setDailyPicked(idx);
    const item = dailyItems[dailyIdx];
    if (idx === item.round.correctIndex) {
      setDailyScore((s) => s + 20);
      setDailyCorrectCount((c) => c + 1);
    }
  };

  const advanceDaily = () => {
    if (dailyIdx + 1 >= dailyItems.length) {
      setDailyDoneToday(true);
      onCompleteDailyChallenge(todayStr, dailyScore, 35 + Math.round(dailyScore / 2));
    } else {
      setDailyIdx((i) => i + 1);
      setDailyPicked(null);
    }
  };

  const topLeaderboard = useMemo(
    () => [...leaderboardEntries].sort((a, b) => b.score - a.score).slice(0, 15),
    [leaderboardEntries]
  );

  return (
    <div className="space-y-5">
      {/* Arena Header & Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <Gamepad2 className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>Part 2: Python in Action · 24 Module Mini-Games · Streaks &amp; Daily Challenge</span>
          </div>
          <h2 className="text-lg font-bold font-display">Part 2 Arcade &amp; Daily Challenge</h2>
        </div>

        <div
          role="tablist"
          aria-label="Part 2 game sections"
          className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-hairline)]"
        >
          {(
            [
              { id: 'arcade', label: 'All 24 Games', icon: Gamepad2 },
              { id: 'daily', label: 'Daily Challenge', icon: CalendarDays },
              { id: 'leaderboard', label: 'Local Leaderboard', icon: Trophy },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSection(tab.id)}
                className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 1: ALL 24 MINI-GAMES */}
      {section === 'arcade' && (
        <div className="space-y-4">
          {/* Group filter */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
              {GROUPS.map((grp) => (
                <button
                  key={grp}
                  type="button"
                  onClick={() => setGroupFilter(grp)}
                  className={`min-h-[34px] px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    groupFilter === grp
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {grp}
                </button>
              ))}
            </div>
            <div className="text-xs font-mono-tabular text-[var(--text-muted)]">
              Played: {Object.entries(highScores).filter(([k, v]) => k.startsWith('p2g-') && v > 0).length}/24 games
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Game Roster */}
            <div className="lg:col-span-4 space-y-2 max-h-[540px] overflow-y-auto pr-1">
              {filteredGames.map((g) => {
                const active = g.id === activeGame.id;
                const best = highScores[g.id] ?? 0;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => selectGame(g)}
                    className={`w-full p-3 rounded-xl border text-left transition-colors space-y-1 ${
                      active
                        ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--accent-soft-text)]'
                        : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] hover:bg-[var(--bg-elevated)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold font-display truncate">
                        {g.moduleCode} · {g.title}
                      </span>
                      <span className="text-[11px] font-mono-tabular text-[var(--text-muted)] shrink-0">
                        {best > 0 ? `Best ${best}` : g.mechanic}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)] line-clamp-2">{g.tagline}</p>
                  </button>
                );
              })}
            </div>

            {/* Active Game Stage */}
            <div className="lg:col-span-8 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] font-mono-tabular">
                    <span>{activeGame.moduleCode}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeGame.mechanic}</span>
                    <span aria-hidden="true">·</span>
                    <span>Best: {highScores[activeGame.id] ?? 0} pts</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold font-display">{activeGame.title}</h3>
                </div>
                <div className="flex items-center gap-3 text-xs font-mono-tabular">
                  <span>
                    Round {Math.min(roundIdx + 1, activeGame.rounds.length)}/{activeGame.rounds.length}
                  </span>
                  <span className="font-bold text-[var(--accent-primary)]">Score: {score}</span>
                  {streak > 0 && (
                    <span className="inline-flex items-center gap-1 text-[var(--semantic-warning-text)] font-semibold">
                      <Flame className="w-3.5 h-3.5" />
                      {streak}x
                    </span>
                  )}
                </div>
              </div>

              {finishedGameId === activeGame.id ? (
                <div className="py-6 space-y-4 max-w-md">
                  <div className="flex items-center gap-2 text-lg font-bold font-display">
                    <Award className="w-6 h-6 text-[var(--semantic-warning)]" />
                    <span>Mission Complete! Final Score: {score}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                    Great work practising {activeGame.moduleCode}. Your score has been added to your local personal scoreboard!
                  </p>
                  <button
                    type="button"
                    onClick={() => selectGame(activeGame)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] text-xs font-semibold"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Play Again</span>
                  </button>
                </div>
              ) : currentRound.kind === 'choice' ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-semibold text-[var(--text-muted)]">
                      Scenario: {currentRound.scenario}
                    </div>
                    <div className="flex items-center gap-2">
                      {currentRound.code && (
                        <button
                          type="button"
                          onClick={() => onRunInTheatre(currentRound.code!)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] text-xs font-semibold hover:bg-[var(--bg-elevated)] whitespace-nowrap"
                        >
                          <Play className="w-3 h-3" />
                          <span>Step in Theatre</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowHint((h) => !h)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] text-xs font-medium hover:bg-[var(--bg-elevated)] whitespace-nowrap"
                      >
                        <HelpCircle className="w-3 h-3" />
                        <span>{showHint ? 'Hide Hint' : 'Hint'}</span>
                      </button>
                    </div>
                  </div>

                  <p className="text-sm font-medium text-[var(--text-primary)]">{currentRound.prompt}</p>

                  {currentRound.code && (
                    <pre className="rounded-lg bg-[var(--console-bg)] text-[var(--console-text)] p-3.5 text-xs font-mono-tabular overflow-x-auto">
                      {currentRound.code}
                    </pre>
                  )}

                  {showHint && (
                    <div className="rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3 text-xs text-[var(--text-secondary)]">
                      <strong>Hint:</strong> {currentRound.hint}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {currentRound.options.map((opt, idx) => {
                      const isPicked = choicePicked === idx;
                      const isCorrect = idx === currentRound.correctIndex;
                      let cls =
                        'bg-[var(--bg-canvas)] border-[var(--border-hairline)] hover:border-[var(--accent-primary)]';
                      if (choicePicked !== null) {
                        if (isCorrect) {
                          cls =
                            'bg-[var(--semantic-success-soft)] border-[var(--semantic-success)] text-[var(--semantic-success-text)] font-bold';
                        } else if (isPicked) {
                          cls =
                            'bg-[var(--semantic-warning-soft)] border-[var(--semantic-warning)] text-[var(--semantic-warning-text)]';
                        }
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handleChoiceAnswer(idx)}
                          className={`min-h-[44px] px-3.5 py-2 rounded-lg border text-left font-mono text-xs transition-colors flex items-center justify-between gap-2 ${cls}`}
                        >
                          <span>{opt}</span>
                          {choicePicked !== null && isCorrect && (
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {choicePicked !== null && (
                    <div className="rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3.5 flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-1 text-xs max-w-xl">
                        <div className="font-bold">
                          {choicePicked === currentRound.correctIndex
                            ? 'Spot on!'
                            : 'Not quite yet — here is why:'}
                        </div>
                        <p className="text-[var(--text-secondary)]">{currentRound.explanation}</p>
                      </div>
                      <button
                        type="button"
                        onClick={finishChoiceRound}
                        className="px-4 py-2 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] text-xs font-semibold whitespace-nowrap shrink-0"
                      >
                        {roundIdx + 1 >= activeGame.rounds.length ? 'Finish Game' : 'Next Round'}
                      </button>
                    </div>
                  )}
                </div>
              ) : currentRound.kind === 'regex' ? (
                /* REGEX HUNTER LIVE INTERACTIVE ROUND */
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-semibold text-[var(--text-muted)]">
                      Mission: {currentRound.scenario}
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowHint((h) => !h)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] text-xs font-medium"
                    >
                      <HelpCircle className="w-3 h-3" />
                      <span>{showHint ? 'Hide Hint' : 'Hint'}</span>
                    </button>
                  </div>

                  <p className="text-sm font-medium">{currentRound.prompt}</p>

                  {showHint && (
                    <div className="rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3 text-xs text-[var(--text-secondary)]">
                      <strong>Hint:</strong> {currentRound.hint} · Try: <code>{currentRound.suggestedPattern}</code>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold" htmlFor="regex-hunter-input">
                      Python Regex Pattern (`r&quot;...&quot;`)
                    </label>
                    <input
                      id="regex-hunter-input"
                      type="text"
                      value={regexInput}
                      onChange={(e) => {
                        setRegexInput(e.target.value);
                        setRegexChecked(false);
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--console-bg)] text-[var(--console-text)] font-mono text-sm"
                    />
                    {regexEval?.error && (
                      <div className="text-xs text-[var(--semantic-error-text)] font-semibold">
                        Pattern syntax issue: {regexEval.error}
                      </div>
                    )}
                  </div>

                  {regexEval && !regexEval.error && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 space-y-1.5">
                        <div className="font-bold">Should Match ({regexEval.matchResults.filter((m) => m.passed).length}/{regexEval.matchResults.length})</div>
                        {regexEval.matchResults.map((m) => (
                          <div key={m.sample} className="flex items-center justify-between font-mono-tabular">
                            <span>{m.sample}</span>
                            <span className={m.passed ? 'text-[var(--semantic-success-text)] font-semibold' : 'text-[var(--semantic-warning-text)] font-semibold'}>
                              {m.passed ? 'Matched' : 'Missed'}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 space-y-1.5">
                        <div className="font-bold">Must Reject ({regexEval.rejectResults.filter((r) => r.passed).length}/{regexEval.rejectResults.length})</div>
                        {regexEval.rejectResults.map((r) => (
                          <div key={r.sample} className="flex items-center justify-between font-mono-tabular">
                            <span>{r.sample}</span>
                            <span className={r.passed ? 'text-[var(--semantic-success-text)] font-semibold' : 'text-[var(--semantic-error-text)] font-semibold'}>
                              {r.passed ? 'Rejected' : 'False Hit'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setRegexChecked(true)}
                      className="px-4 py-2 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] text-xs font-semibold"
                    >
                      Verify Regex Test Cases
                    </button>
                    {regexChecked && regexEval?.allPassed && (
                      <button
                        type="button"
                        onClick={() => advanceRound(35)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--semantic-success-soft)] border border-[var(--semantic-success)] text-[var(--semantic-success-text)] text-xs font-semibold"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>All Cases Green! +35 pts -&gt; Next</span>
                      </button>
                    )}
                  </div>
                  {regexChecked && !regexEval?.allPassed && (
                    <p className="text-xs text-[var(--semantic-warning-text)]">
                      Adjust your pattern until every &ldquo;Should Match&rdquo; and &ldquo;Must Reject&rdquo; sample turns green.
                    </p>
                  )}
                </div>
              ) : currentRound.kind === 'scraper' ? (
                /* SCRAPER SAFARI LIVE POLITE SCRAPING ROUND */
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold">
                      <Globe className="w-4 h-4 text-[var(--accent-primary)]" />
                      <span>{currentRound.siteTitle} ({currentRound.siteUrl})</span>
                    </div>
                    <SimulatedBadge
                      why="Bundled mock HTML & robots.txt — zero external web calls."
                      inRealPython="Use `urllib.robotparser` + `requests.get(url)` + `time.sleep(delay)` + `BeautifulSoup(html, 'html.parser')`."
                      compact
                    />
                  </div>

                  <p className="text-sm font-medium">{currentRound.goal}</p>

                  {/* Step 1: Read robots.txt */}
                  <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold">Step 1: Check `robots.txt` Policy First</span>
                      <button
                        type="button"
                        onClick={() => setRobotsRead(true)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                          robotsRead
                            ? 'bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)]'
                            : 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)]'
                        }`}
                      >
                        {robotsRead ? <ShieldCheck className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        <span>{robotsRead ? 'robots.txt Checked' : 'Read /robots.txt'}</span>
                      </button>
                    </div>
                    {robotsRead && (
                      <pre className="rounded bg-[var(--console-bg)] text-[var(--console-text)] p-2.5 text-xs font-mono">
                        {currentRound.robotsTxt}
                      </pre>
                    )}
                  </div>

                  {/* Step 2: Rate Limit Delay */}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
                    <span className="text-xs font-bold">Step 2: Choose `time.sleep(...)` Delay Between Pages</span>
                    <div className="flex items-center gap-1.5">
                      {[0, 1, 2, 3].map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setChosenDelay(d)}
                          className={`min-h-[34px] px-3 py-1 rounded-md text-xs font-mono-tabular font-semibold border ${
                            chosenDelay === d
                              ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)] border-[var(--accent-primary)]'
                              : 'bg-[var(--bg-surface)] border-[var(--border-hairline)]'
                          }`}
                        >
                          {d}s
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Step 3: Pick BeautifulSoup Selector */}
                  <div className="space-y-2">
                    <div className="text-xs font-bold">Step 3: Pick the Safe BeautifulSoup Selector</div>
                    <pre className="rounded-lg bg-[var(--console-bg)] text-[var(--console-text)] p-3 text-xs font-mono overflow-x-auto">
                      {currentRound.htmlSnippet}
                    </pre>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {currentRound.selectorOptions.map((sel, idx) => (
                        <button
                          key={sel}
                          type="button"
                          onClick={() => submitScraperAttempt(idx)}
                          className="min-h-[42px] px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] text-left font-mono text-xs"
                        >
                          {sel}
                        </button>
                      ))}
                    </div>
                  </div>

                  {scraperFeedback && (
                    <div
                      className={`rounded-lg p-3.5 text-xs flex flex-wrap items-center justify-between gap-2 ${
                        scraperFeedback.ok
                          ? 'bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)]'
                          : 'bg-[var(--semantic-warning-soft)] text-[var(--semantic-warning-text)]'
                      }`}
                    >
                      <div className="flex items-start gap-2 max-w-xl">
                        {scraperFeedback.ok ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                        ) : (
                          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                        )}
                        <span>{scraperFeedback.msg}</span>
                      </div>
                      {scraperFeedback.ok && (
                        <button
                          type="button"
                          onClick={() => advanceRound(0)}
                          className="px-3.5 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-semibold whitespace-nowrap"
                        >
                          {roundIdx + 1 >= activeGame.rounds.length ? 'Finish Safari' : 'Next Site'}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                /* API POSTMAN LIVE COMPOSER ROUND */
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-muted)]">
                      <Terminal className="w-4 h-4 text-[var(--accent-primary)]" />
                      <span>Task: {currentRound.scenario}</span>
                    </div>
                    <SimulatedBadge
                      why="Offline Virtual API handles GET/POST/PUT/DELETE against bundled mock endpoints."
                      inRealPython="Use `requests.get()`, `requests.post(..., json=payload)`, and check `resp.status_code` against live REST APIs."
                      compact
                    />
                  </div>

                  <p className="text-sm font-medium">{currentRound.goal}</p>

                  <div className="flex flex-wrap gap-2">
                    <select
                      aria-label="HTTP method"
                      value={apiMethod}
                      onChange={(e) => setApiMethod(e.target.value as 'GET' | 'POST' | 'PUT' | 'DELETE')}
                      className="px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] font-mono text-xs font-bold"
                    >
                      <option value="GET">GET</option>
                      <option value="POST">POST</option>
                      <option value="PUT">PUT</option>
                      <option value="DELETE">DELETE</option>
                    </select>
                    <input
                      type="text"
                      value={apiUrl}
                      onChange={(e) => setApiUrl(e.target.value)}
                      className="flex-1 min-w-[220px] px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={sendApiPostmanRequest}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] text-xs font-semibold whitespace-nowrap"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Send Request</span>
                    </button>
                  </div>

                  {(apiMethod === 'POST' || apiMethod === 'PUT') && (
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold">JSON Request Body</label>
                      <textarea
                        rows={3}
                        value={apiBody}
                        onChange={(e) => setApiBody(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--console-bg)] text-[var(--console-text)] font-mono text-xs"
                      />
                    </div>
                  )}

                  {apiResult && (
                    <div className="space-y-2.5">
                      <div
                        className={`rounded-lg p-3 text-xs flex flex-wrap items-center justify-between gap-2 ${
                          apiResult.ok
                            ? 'bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)]'
                            : 'bg-[var(--semantic-warning-soft)] text-[var(--semantic-warning-text)]'
                        }`}
                      >
                        <span>
                          <strong>HTTP {apiResult.status}</strong> · {apiResult.msg}
                        </span>
                        {apiResult.ok && (
                          <button
                            type="button"
                            onClick={() => advanceRound(0)}
                            className="px-3.5 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-semibold whitespace-nowrap"
                          >
                            {roundIdx + 1 >= activeGame.rounds.length ? 'Finish API Postman' : 'Next Endpoint'}
                          </button>
                        )}
                      </div>
                      <pre className="rounded-lg bg-[var(--console-bg)] text-[var(--console-text)] p-3 text-xs font-mono overflow-x-auto max-h-40">
                        {JSON.stringify(apiResult.body, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: DAILY CHALLENGE */}
      {section === 'daily' && (
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4 max-w-3xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
            <div>
              <div className="text-xs text-[var(--text-muted)] font-mono-tabular">
                {todayStr} · Daily Streaks Completed: {dailyChallengeDates.length}
              </div>
              <h3 className="text-base font-bold font-display">Daily 5-Module Challenge</h3>
            </div>
            <div className="text-xs font-mono-tabular font-bold text-[var(--accent-primary)]">
              Score: {dailyScore}/100
            </div>
          </div>

          {dailyDoneToday ? (
            <div className="space-y-3 py-2">
              <div className="flex items-center gap-2 text-base font-bold font-display text-[var(--semantic-success-text)]">
                <CheckCircle2 className="w-5 h-5" />
                <span>Daily Challenge Complete for {todayStr}!</span>
              </div>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                You answered {dailyCorrectCount}/5 rounds today and locked in your Daily Challenge Streak badge progress. You can still replay for practice anytime!
              </p>
              <button
                type="button"
                onClick={() => {
                  setDailyIdx(0);
                  setDailyPicked(null);
                  setDailyScore(0);
                  setDailyCorrectCount(0);
                  setDailyDoneToday(false);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[var(--border-hairline)] text-xs font-semibold hover:bg-[var(--bg-elevated)]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Replay Today&apos;s 5 Questions</span>
              </button>
            </div>
          ) : (
            (() => {
              const item = dailyItems[dailyIdx];
              return (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-mono-tabular text-[var(--text-muted)]">
                    <span>
                      Question {dailyIdx + 1}/5 · {item.moduleCode}: {item.gameTitle}
                    </span>
                    <span>{item.round.scenario}</span>
                  </div>
                  <p className="text-sm font-medium">{item.round.prompt}</p>
                  {item.round.code && (
                    <pre className="rounded-lg bg-[var(--console-bg)] text-[var(--console-text)] p-3.5 text-xs font-mono overflow-x-auto">
                      {item.round.code}
                    </pre>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {item.round.options.map((opt, idx) => {
                      const picked = dailyPicked === idx;
                      const correct = idx === item.round.correctIndex;
                      let cls = 'bg-[var(--bg-canvas)] border-[var(--border-hairline)] hover:border-[var(--accent-primary)]';
                      if (dailyPicked !== null) {
                        if (correct) cls = 'bg-[var(--semantic-success-soft)] border-[var(--semantic-success)] text-[var(--semantic-success-text)] font-bold';
                        else if (picked) cls = 'bg-[var(--semantic-warning-soft)] border-[var(--semantic-warning)] text-[var(--semantic-warning-text)]';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handleDailyPick(idx)}
                          className={`min-h-[44px] px-3.5 py-2 rounded-lg border text-left font-mono text-xs transition-colors ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {dailyPicked !== null && (
                    <div className="rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3.5 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs text-[var(--text-secondary)] max-w-xl">{item.round.explanation}</p>
                      <button
                        type="button"
                        onClick={advanceDaily}
                        className="px-4 py-2 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] text-xs font-semibold whitespace-nowrap"
                      >
                        {dailyIdx + 1 >= dailyItems.length ? 'Complete Daily Run' : 'Next Question'}
                      </button>
                    </div>
                  )}
                </div>
              );
            })()
          )}
        </div>
      )}

      {/* SECTION 3: LOCAL LEADERBOARD */}
      {section === 'leaderboard' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3">
            <h3 className="text-sm font-bold font-display">Player Display Name</h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Saved locally on your device / browser (never uploaded online). Share one device with classmates by switching aliases!
            </p>
            <input
              type="text"
              value={playerAlias}
              onChange={(e) => onUpdatePlayerAlias(e.target.value)}
              maxLength={28}
              placeholder="Enter coder name..."
              className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-medium"
            />
          </div>

          <div className="lg:col-span-8 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold font-display">Top Local Arcade Runs</h3>
              <span className="text-xs font-mono-tabular text-[var(--text-muted)]">
                {topLeaderboard.length} saved runs
              </span>
            </div>
            {topLeaderboard.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] py-4">
                Finish any mini-game or Daily Challenge round to post your first score on this device&apos;s leaderboard.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                      <th className="py-2 pr-3 font-semibold">#</th>
                      <th className="py-2 pr-3 font-semibold">Player</th>
                      <th className="py-2 pr-3 font-semibold">Game</th>
                      <th className="py-2 pr-3 font-semibold">Score</th>
                      <th className="py-2 font-semibold">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topLeaderboard.map((entry, idx) => (
                      <tr key={entry.id} className="border-b border-[var(--border-subtle)]/60">
                        <td className="py-2 pr-3 font-mono-tabular font-bold">{idx + 1}</td>
                        <td className="py-2 pr-3 font-medium">{entry.playerName}</td>
                        <td className="py-2 pr-3 text-[var(--text-secondary)]">{entry.gameTitle}</td>
                        <td className="py-2 pr-3 font-mono-tabular font-bold text-[var(--accent-primary)]">
                          {entry.score}
                        </td>
                        <td className="py-2 font-mono-tabular text-[var(--text-muted)]">{entry.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
