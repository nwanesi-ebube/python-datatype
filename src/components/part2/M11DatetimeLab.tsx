import React, { useState } from 'react';
import { CalendarDays, Clock, Globe, Moon, Play, Sun } from 'lucide-react';

interface M11DatetimeLabProps {
  onRunSnippet: (snippet: string) => void;
}

const FORMAT_TOKENS = [
  { token: '%Y', desc: '4-digit year', example: '2026' },
  { token: '%m', desc: 'Month 01–12', example: '11' },
  { token: '%d', desc: 'Day 01–31', example: '29' },
  { token: '%H', desc: 'Hour 00–23', example: '14' },
  { token: '%I', desc: 'Hour 01–12', example: '02' },
  { token: '%M', desc: 'Minute 00–59', example: '30' },
  { token: '%S', desc: 'Second 00–59', example: '00' },
  { token: '%A', desc: 'Weekday name', example: 'Sunday' },
  { token: '%B', desc: 'Month name', example: 'November' },
  { token: '%p', desc: 'AM / PM', example: 'PM' },
  { token: '%j', desc: 'Day of year', example: '333' },
];

const SAMPLE_OUTPUT: Record<string, string> = {
  '%Y': '2026',
  '%m': '11',
  '%d': '29',
  '%H': '14',
  '%I': '02',
  '%M': '30',
  '%S': '00',
  '%A': 'Sunday',
  '%B': 'November',
  '%p': 'PM',
  '%j': '333',
};

function previewFormat(fmt: string): string {
  return fmt.replace(/%[YmdHIMSABpj]/g, (m) => SAMPLE_OUTPUT[m] ?? m);
}

const TIMEZONES = [
  { label: 'New York', tz: 'America/New_York', offset: -5 },
  { label: 'London', tz: 'Europe/London', offset: 0 },
  { label: 'UTC', tz: 'UTC', offset: 0 },
  { label: 'Lagos (WAT)', tz: 'Africa/Lagos', offset: 1 },
  { label: 'Tokyo', tz: 'Asia/Tokyo', offset: 9 },
];

export const M11DatetimeLab: React.FC<M11DatetimeLabProps> = ({ onRunSnippet }) => {
  const [fmt, setFmt] = useState<string>('%A, %d %B %Y · %I:%M %p (Day %j)');
  const [deltaDays, setDeltaDays] = useState<number>(14);
  const [utcHour, setUtcHour] = useState<number>(14);

  // Base date: 2026-11-01 + deltaDays
  const shiftedDate = new Date(Date.UTC(2026, 10, 1 + deltaDays));
  const shiftedIso = shiftedDate.toISOString().slice(0, 10);

  return (
    <div className="space-y-4 text-xs">
      {/* Section 1: Interactive strftime / strptime Format Builder */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-bold text-sm text-[var(--text-primary)]">
            <CalendarDays className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>strftime &amp; strptime Format Builder (2026-11-29 14:30:00)</span>
          </div>
          <button
            type="button"
            onClick={() =>
              onRunSnippet(
                `from datetime import datetime\n\ndt = datetime(2026, 11, 29, 14, 30, 0)\nfmt = ${JSON.stringify(fmt)}\ntext = dt.strftime(fmt)\nprint("Formatted:", text)\nparsed = datetime.strptime("29/11/2026 02:30 PM", "%d/%m/%Y %I:%M %p")\nprint("Parsed back:", parsed.isoformat())`
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-semibold hover:bg-[var(--accent-primary-hover)] whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Run Format in Editor</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {FORMAT_TOKENS.map((t) => (
            <button
              key={t.token}
              type="button"
              onClick={() => setFmt((prev) => (prev ? `${prev} ${t.token}` : t.token))}
              title={`${t.token} = ${t.desc} (e.g. ${t.example})`}
              className="px-2 py-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] font-mono-tabular text-[11px]"
            >
              <span className="font-bold text-[var(--accent-primary)]">{t.token}</span>{' '}
              <span className="text-[var(--text-muted)]">{t.example}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => setFmt('%Y-%m-%d %H:%M')}
            className="px-2 py-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-elevated)] font-semibold"
          >
            Reset Format
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <label className="space-y-1">
            <span className="font-semibold text-[var(--text-secondary)]">Format Pattern:</span>
            <input
              type="text"
              value={fmt}
              onChange={(e) => setFmt(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] font-mono-tabular text-[11px]"
            />
          </label>
          <div className="space-y-1">
            <span className="font-semibold text-[var(--text-secondary)]">Live Preview:</span>
            <div className="px-2.5 py-1.5 rounded-lg border border-[var(--semantic-success)] bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)] font-mono-tabular font-bold text-[11px] truncate">
              {previewFormat(fmt)}
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: timedelta Timeline & World Time-Zone Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
              <Clock className="w-4 h-4 text-[var(--accent-primary)]" />
              <span>Library Loan timedelta Slider</span>
            </div>
            <span className="font-mono-tabular font-bold text-[var(--accent-primary)]">
              +{deltaDays} days
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={45}
            value={deltaDays}
            onChange={(e) => setDeltaDays(Number(e.target.value))}
            aria-label="Library loan days"
            className="w-full accent-[var(--accent-primary)]"
          />
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 font-mono-tabular text-[11px] space-y-1">
            <div>date(2026, 11, 1) + timedelta(days={deltaDays})</div>
            <div className="font-bold text-[var(--semantic-success-text)]">Due Date → {shiftedIso}</div>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
              <Globe className="w-4 h-4 text-[var(--accent-primary)]" />
              <span>World Time-Zone Strip (UTC {String(utcHour).padStart(2, '0')}:00)</span>
            </div>
            <input
              type="range"
              min={0}
              max={23}
              value={utcHour}
              onChange={(e) => setUtcHour(Number(e.target.value))}
              aria-label="UTC hour slider"
              className="w-28 accent-[var(--accent-primary)]"
            />
          </div>
          <div className="grid grid-cols-5 gap-1.5 font-mono-tabular text-[10px]">
            {TIMEZONES.map((z) => {
              const localHour = ((utcHour + z.offset) % 24 + 24) % 24;
              const isDay = localHour >= 6 && localHour < 18;
              return (
                <div
                  key={z.tz}
                  className={`p-2 rounded-lg border text-center space-y-1 ${
                    z.tz === 'Africa/Lagos'
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                  }`}
                >
                  <div className="font-bold truncate">{z.label}</div>
                  <div className="flex items-center justify-center gap-1 font-bold">
                    {isDay ? (
                      <Sun className="w-3 h-3 text-[var(--semantic-warning)]" />
                    ) : (
                      <Moon className="w-3 h-3 text-[var(--accent-primary)]" />
                    )}
                    <span>{String(localHour).padStart(2, '0')}:00</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Section 3: Try it yourself presets */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
        <div className="font-bold text-[var(--text-primary)]">Try it yourself in Code Editor</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {[
            {
              label: 'WAEC Countdown & Fines',
              code: `from datetime import date, timedelta\n\nborrowed = date(2026, 11, 1)\ndue = borrowed + timedelta(days=14)\nreturned = date(2026, 11, 20)\nfine = max(0, (returned - due).days) * 100\nprint(f"Due {due} -> Fine ₦{fine}")`,
            },
            {
              label: 'ZoneInfo Lagos -> NY',
              code: `from datetime import datetime\nfrom zoneinfo import ZoneInfo\n\nlagos = datetime(2026, 11, 29, 15, 0, tzinfo=ZoneInfo("Africa/Lagos"))\nny = lagos.astimezone(ZoneInfo("America/New_York"))\nprint("Lagos:", lagos.strftime("%I:%M %p"))\nprint("New York:", ny.strftime("%I:%M %p"))`,
            },
            {
              label: 'Monthly Term Calendar',
              code: `import calendar\nprint("Leap 2028?", calendar.isleap(2028))\nprint("Leap days 2020-2030:", calendar.leapdays(2020, 2030))\nprint(calendar.month(2026, 11))`,
            },
            {
              label: 'time.perf_counter Benchmark',
              code: `import time\nt0 = time.perf_counter()\ntotal = sum(range(200))\nt1 = time.perf_counter()\nprint("Sum:", total, "| ms:", round((t1 - t0) * 1000, 3))`,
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
