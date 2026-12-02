import React, { useState } from 'react';
import { Award, CalendarDays, CheckCircle2, Lock, Trophy } from 'lucide-react';
import { GAME_LEADERBOARD_META, LAB_BADGES } from '../data/stage8';
import { UserProgress } from '../types/lab';

interface TrophyRoomViewProps {
  progress: UserProgress;
}

export const TrophyRoomView: React.FC<TrophyRoomViewProps> = ({ progress }) => {
  const [boardTab, setBoardTab] = useState<'part1' | 'part2'>('part1');
  const earnedSet = new Set(progress.badges);
  const level = Math.floor(progress.xp / 100) + 1;
  const levelPct = progress.xp % 100;
  const visibleGames = GAME_LEADERBOARD_META.filter((g) => (boardTab === 'part1' ? (g.part ?? 1) === 1 : g.part === 2));
  const dailyCount = progress.dailyChallengeDates?.length ?? 0;

  return (
    <div className="h-full min-h-0 panel-scroll bg-[var(--bg-canvas)] text-[var(--text-primary)] p-4 sm:p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header & Level */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <Trophy className="w-4 h-4 text-[var(--accent-primary)]" />
              <span>Achievements · Personal Best Scoreboard</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold font-display">
              Badges &amp; Scoreboard
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              Curiosity and effort count alongside scores. Every lesson, lab, Daily Challenge, and mini-game adds to your local Python record.
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 min-w-[220px] space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>Level {level}</span>
              <span className="font-mono-tabular text-[var(--accent-primary)]">{progress.xp} XP</span>
            </div>
            <div className="h-1.5 rounded-full bg-[var(--bg-inset)] overflow-hidden">
              <div className="h-full bg-[var(--accent-primary)]" style={{ width: `${levelPct}%` }} />
            </div>
            <div className="text-[11px] text-[var(--text-muted)] font-mono-tabular flex flex-wrap items-center gap-x-2">
              <span>{progress.streakDays} day streak</span>
              <span aria-hidden="true">·</span>
              <span>{earnedSet.size}/{LAB_BADGES.length} badges</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="w-3 h-3" />
                {dailyCount} daily
              </span>
            </div>
          </div>
        </div>

        {/* Personal Best Scoreboard across Part 1 (7) and Part 2 (24) games */}
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold font-display">Personal Best Game Scores</h2>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
              <button
                type="button"
                onClick={() => setBoardTab('part1')}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                  boardTab === 'part1'
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Part 1 (7 Games)
              </button>
              <button
                type="button"
                onClick={() => setBoardTab('part2')}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                  boardTab === 'part2'
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Part 2 (24 Games)
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {visibleGames.map((g) => {
              const best = progress.gameHighScores[g.id] ?? 0;
              const pct = Math.min(100, Math.round((best / g.maxTypical) * 100));
              return (
                <div
                  key={g.id}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-semibold truncate">
                      {g.moduleCode ? `${g.moduleCode} · ${g.title}` : g.title}
                    </span>
                    <span className="font-mono-tabular font-bold text-[var(--accent-primary)] shrink-0">{best} pts</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--bg-inset)] overflow-hidden">
                    <div className="h-full bg-[var(--semantic-success)]" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Achievement Badges Grid */}
        <div className="space-y-3">
          <h2 className="text-sm font-bold font-display">Achievement Badges ({earnedSet.size}/{LAB_BADGES.length})</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {LAB_BADGES.map((badge) => {
              const unlocked = earnedSet.has(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`rounded-xl border p-4 space-y-2 transition-colors ${
                    unlocked
                      ? 'border-[var(--semantic-success)]/60 bg-[var(--semantic-success-soft)]/50'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] opacity-75'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                      {badge.category}
                    </span>
                    {unlocked ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--semantic-success-text)]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Earned</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                        <Lock className="w-3.5 h-3.5" />
                        <span>Locked</span>
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Award
                      className={`w-5 h-5 shrink-0 ${
                        unlocked ? 'text-[var(--semantic-warning)]' : 'text-[var(--text-muted)]'
                      }`}
                    />
                    <h3 className="text-sm font-bold font-display">{badge.title}</h3>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">{badge.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
