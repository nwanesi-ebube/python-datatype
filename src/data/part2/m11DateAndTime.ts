import { LessonDefinition } from '../../types/lab';

export const P2_M11_LESSONS: LessonDefinition[] = [
  {
    id: 'p2-m11-1',
    moduleId: 'p2-m11-date-and-time',
    number: '2.11a',
    title: 'date, time, datetime & timedelta Arithmetic',
    subtitle: 'Calculating WAEC countdowns, library return due dates, late fines, and student ages accurately',
    scenarioTitle: 'Exam Countdown & Library Due-Date Tracker',
    sceneType: 'p2-datetime-timeline',
    refresherLinks: [
      { label: 'Integers & Arithmetic Bench', moduleId: 'module-c' },
    ],
    starterCode: `from datetime import date, time, datetime, timedelta

today = date(2026, 11, 10)
waec_exam = date(2026, 12, 1)
days_left = (waec_exam - today).days
print(f"WAEC Exam Countdown: {days_left} days left!")

# Library checkout + 14-day loan period
borrowed = date(2026, 11, 1)
due_date = borrowed + timedelta(days=14)
returned = date(2026, 11, 20)
overdue_days = max(0, (returned - due_date).days)
print(f"Due: {due_date} | Returned: {returned} | Fine: ₦{overdue_days * 100}")

# Simple age calculation in years
dob = date(2010, 5, 18)
age = today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))
print("Student age on 2026-11-10:", age)`,
    predict: {
      prompt: 'When you subtract two `datetime.date` objects (`end_date - start_date`), what type does Python give you back?',
      options: [
        'A `timedelta` object whose `.days` attribute holds the number of whole days between them',
        'A plain string formatted as "21 days"',
        'A single integer representing months',
        'TypeError — dates cannot be subtracted in Python',
      ],
      correctIndex: 0,
      explanation:
        'Adding `date + timedelta` gives a new `date`, while subtracting `date - date` produces a `timedelta` duration with `.days` and `.total_seconds()`.',
    },
    realLifeUses: [
      {
        context: 'School Libraries & Rentals',
        title: 'Automatic due dates and overdue fines',
        description:
          'Adding `timedelta(days=14)` shifts cleanly across month boundaries (e.g. Jan 25 + 14 days = Feb 8) including leap years!',
      },
      {
        context: 'Exam & Project Countdowns',
        title: 'Live remaining days until deadlines',
        description:
          '`(deadline - date.today()).days` keeps timetables and student dashboards automatically up to date.',
      },
      {
        context: 'HR & Admissions Forms',
        title: 'Comparing (month, day) tuples for exact birthdays',
        description:
          'Subtracting birth year alone overcounts if a birthday hasn’t happened yet this year; comparing `(month, day)` corrects that by 1.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m11-m1',
        title: 'Subtracting a `date` from a `datetime` directly',
        badCode: `from datetime import date, datetime\nnow = datetime(2026, 11, 29, 9, 0)\ntoday = date(2026, 11, 29)\nprint(now - today)`,
        errorLabel: 'TypeError (datetime - date)',
        explanation:
          'A `datetime` carries hours/minutes/seconds whereas a `date` does not. Call `now.date() - today` to align both to `date` objects.',
        fixedCode: `from datetime import date, datetime\nnow = datetime(2026, 11, 29, 9, 0)\ntoday = date(2026, 11, 29)\nprint("Diff days:", (now.date() - today).days)`,
      },
    ],
    conceptsCounted: ['date-time-datetime', 'timedelta-arithmetic', 'exam-countdown-age'],
  },
  {
    id: 'p2-m11-2',
    moduleId: 'p2-m11-date-and-time',
    number: '2.11b',
    title: 'Formatting & Parsing: strftime, strptime, ISO & calendar',
    subtitle: 'Building readable date strings with %Y/%m/%d/%A/%B/%p/%j, parsing text safely, and generating calendars',
    scenarioTitle: 'Lesson Reminder Card & Monthly Term Calendar',
    sceneType: 'p2-calendar-clock',
    refresherLinks: [
      { label: 'String Cleaning Methods', moduleId: 'module-d2' },
    ],
    starterCode: `import calendar
from datetime import datetime

# strftime: datetime object -> human-friendly formatted text
lesson_at = datetime(2026, 11, 29, 14, 30, 0)
print("Reminder:", lesson_at.strftime("%A, %d %B %Y at %I:%M %p (Day %j)"))
print("ISO 8601:", lesson_at.isoformat())

# strptime: text + matching format -> datetime object
parsed = datetime.strptime("29/11/2026 02:30 PM", "%d/%m/%Y %I:%M %p")
print("Parsed year/hour:", parsed.year, parsed.hour)

# calendar helpers
print("Is 2028 a leap year?", calendar.isleap(2028))
print(calendar.month(2026, 11))`,
    predict: {
      prompt: 'Which function turns a `datetime` object into formatted text (`strftime`), and which parses text back into a `datetime` (`strptime`)?',
      options: [
        'strftime = "string format time" (datetime -> str); strptime = "string parse time" (str -> datetime)',
        'strptime = datetime -> str; strftime = str -> datetime',
        'Both convert only integers to floats',
        'strftime deletes the timezone automatically',
      ],
      correctIndex: 0,
      explanation:
        'Memory aid: f = FORMAT (`obj.strftime(fmt)` formats an object out as text), p = PARSE (`datetime.strptime(text, fmt)` parses text in!).',
    },
    realLifeUses: [
      {
        context: 'School SMS / App Notifications',
        title: 'Readable reminder banners like "Sunday, 29 November 2026"',
        description:
          'strftime codes (%A weekday, %B month name, %I:%M %p 12-hour clock, %j day-of-year) make computer dates effortless for parents to read.',
      },
      {
        context: 'Storing Timestamps in APIs & JSON',
        title: 'Standard ISO-8601 strings (`YYYY-MM-DD HH:MM:SS`)',
        description:
          'isoformat() and datetime.fromisoformat() sort alphabetically in chronological order and avoid DD/MM vs MM/DD confusion.',
      },
      {
        context: 'Exam Timetable Generators',
        title: 'Checking days per month & leap years cleanly',
        description:
          'calendar.monthrange(2026, 2) returns `(first_weekday, 28)` so you never hardcode month lengths!',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m11-m2',
        title: 'Mismatched separator or uppercase/lowercase token in strptime()',
        badCode: `from datetime import datetime\ndt = datetime.strptime("29-11-2026", "%d/%m/%Y")\nprint(dt)`,
        errorLabel: 'ValueError (format mismatch)',
        explanation:
          'The format string passed to strptime() must match slashes, dashes, spaces, and 2-digit (%y) vs 4-digit (%Y) years character-for-character!',
        fixedCode: `from datetime import datetime\ndt = datetime.strptime("29-11-2026", "%d-%m-%Y")\nprint(dt.date())`,
      },
      {
        id: 'p2-m11-m3',
        title: 'Confusing %m (month) with %M (minutes)',
        badCode: `from datetime import datetime\ndt = datetime(2026, 11, 29, 14, 5)\nprint("Oops:", dt.strftime("%Y-%M-%d"))`,
        errorLabel: 'Silent Bug (%M = Minutes!)',
        explanation:
          'Lowercase `%m` is Month (01–12), while uppercase `%M` is Minute (00–59)! Always double-check capitalisation.',
        fixedCode: `from datetime import datetime\ndt = datetime(2026, 11, 29, 14, 5)\nprint("Fixed:", dt.strftime("%Y-%m-%d %H:%M"))`,
      },
    ],
    conceptsCounted: ['strftime-format-codes', 'strptime-parsing', 'iso-format', 'calendar-month-leap'],
  },
  {
    id: 'p2-m11-3',
    moduleId: 'p2-m11-date-and-time',
    number: '2.11c',
    title: 'Time Zones (zoneinfo), Aware vs Naive & time.perf_counter',
    subtitle: 'Converting Africa/Lagos, UTC, Europe/London & America/New_York safely plus measuring code speed',
    scenarioTitle: 'Live Lagos / London / New York Lesson Clock',
    sceneType: 'p2-timezone-strip',
    refresherLinks: [
      { label: 'TypeError Collision Guard', lessonId: 'p2-m09-2' },
    ],
    starterCode: `import time
from datetime import datetime
from zoneinfo import ZoneInfo

# Aware datetime in West Africa Time (UTC+1)
lagos_meeting = datetime(2026, 11, 29, 15, 0, tzinfo=ZoneInfo("Africa/Lagos"))
london_time = lagos_meeting.astimezone(ZoneInfo("Europe/London"))
ny_time = lagos_meeting.astimezone(ZoneInfo("America/New_York"))

print("Lagos (WAT):   ", lagos_meeting.strftime("%I:%M %p"))
print("London (UTC+0):", london_time.strftime("%I:%M %p"))
print("New York (EST):", ny_time.strftime("%I:%M %p"))
print("Same instant?", lagos_meeting == london_time)

# Measuring performance cleanly with time.perf_counter()
t0 = time.perf_counter()
total = sum(range(1000))
elapsed = time.perf_counter() - t0
print("Computed", total, "in", round(elapsed, 6), "s (sleep simulated)")`,
    predict: {
      prompt: 'What happens if you subtract a **naive** `datetime(2026, 11, 29, 12, 0)` from an **aware** `datetime(..., tzinfo=ZoneInfo("Africa/Lagos"))`?',
      options: [
        'TypeError: can\'t subtract offset-naive and offset-aware datetimes',
        'Python assumes every naive datetime is in Africa/Lagos automatically',
        'It returns -1 hours quietly',
        'Both convert into strings automatically',
      ],
      correctIndex: 0,
      explanation:
        'A naive datetime has no time zone label (`tzinfo is None`), so Python refuses to guess what zone it belongs to when comparing or subtracting against an aware datetime.',
    },
    realLifeUses: [
      {
        context: 'Online Classes Across Borders',
        title: 'Showing live webinar times in Lagos, London & New York',
        description:
          'Store one timezone-aware UTC instant in your database, then call `.astimezone(ZoneInfo(user_zone))` to display local clock time for every learner.',
      },
      {
        context: 'Benchmarking Code Speed',
        title: 'Why time.perf_counter() beats time.time() for timing',
        description:
          'Clock syncs can jump `time.time()` backward; `time.perf_counter()` uses a high-resolution monotonic timer dedicated to benchmarking.',
      },
      {
        context: 'Browser Sandbox Note',
        title: 'Simulated time.sleep() & bundled zones offline',
        description:
          'To keep lessons instant and 100% offline, time.sleep() logs an instant simulation note and ZoneInfo bundles key zones (UTC, Africa/Lagos, Europe/London, America/New_York, Asia/Tokyo).',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m11-m4',
        title: 'Mixing offset-naive and offset-aware datetimes',
        badCode: `from datetime import datetime\nfrom zoneinfo import ZoneInfo\n\nnaive = datetime(2026, 11, 29, 15, 0)\naware = datetime(2026, 11, 29, 15, 0, tzinfo=ZoneInfo("Africa/Lagos"))\nprint(aware - naive)`,
        errorLabel: 'TypeError (naive vs aware)',
        explanation:
          'Always attach a timezone with `.replace(tzinfo=ZoneInfo("..."))` or create both with `tzinfo=` before subtracting or comparing.',
        fixedCode: `from datetime import datetime\nfrom zoneinfo import ZoneInfo\n\nlagos = ZoneInfo("Africa/Lagos")\nfirst = datetime(2026, 11, 29, 15, 0, tzinfo=lagos)\nsecond = datetime(2026, 11, 29, 12, 0, tzinfo=lagos)\nprint("Difference:", first - second)`,
      },
    ],
    conceptsCounted: ['zoneinfo-timezones', 'aware-vs-naive', 'time-perf-counter'],
  },
];
