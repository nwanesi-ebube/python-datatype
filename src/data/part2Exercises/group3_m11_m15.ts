import { ModuleExerciseBank } from '../../types/lab';

export const PART2_GROUP3_BANKS: ModuleExerciseBank[] = [
  // =========================================================================
  // M11: DATE & TIME (12 MCQ, 5 Theory, 6 Coding, 4 Debugging)
  // =========================================================================
  {
    moduleId: 'p2-m11-date-and-time',
    mcq: [
      {
        id: 'p2e-m11-mcq1',
        context: 'Lagos Flight Boarding Countdown',
        prompt: 'What Python type does subtracting two `datetime` objects (`flight_dt - now_dt`) return?',
        options: ['timedelta', 'datetime', 'int (total minutes)', 'str'],
        correctIndex: 0,
        explanation: 'Subtracting two `datetime` or two `date` objects always produces a `timedelta` representing the duration between them.',
        hints: ['Duration between two instants.', 'Check `.days` and `.seconds` attribute owner.', 'Returns `datetime.timedelta`.'],
      },
      {
        id: 'p2e-m11-mcq2',
        context: 'NEPA Tariff Invoice Format Codes',
        prompt: 'Which `strftime()` format string produces `"14 Oct 2026"` from `date(2026, 10, 14)`?',
        options: [`"%d %b %Y"`, `"%D %M %y"`, `"%d-%B-%Y"`, `"%Y %b %d"`],
        correctIndex: 0,
        explanation: '`%d` gives two-digit day (`14`), `%b` gives abbreviated month name (`Oct`), and `%Y` gives four-digit year (`2026`).',
        hints: ['Abbreviated month vs full month name (`%B`).', 'Four-digit year uses uppercase `%Y`.', '`"%d %b %Y"`!'],
      },
      {
        id: 'p2e-m11-mcq3',
        context: 'WAEC Exam Timetable String Parsing',
        prompt: 'Which method converts the text `"25/05/2026"` into a real `datetime` object?',
        options: [
          '`datetime.strptime("25/05/2026", "%d/%m/%Y")`',
          '`datetime.strftime("25/05/2026", "%d/%m/%Y")`',
          '`datetime.fromisoformat("25/05/2026")`',
          '`date.parse("25/05/2026")`',
        ],
        correctIndex: 0,
        explanation: '`strptime()` = String Parse Time (string -> datetime), whereas `strftime()` = String Format Time (datetime -> string).',
        hints: ['`p` stands for parse, `f` stands for format.', '`fromisoformat` requires `YYYY-MM-DD`.', 'Match `25/05/2026` with `"%d/%m/%Y"`.'],
      },
      {
        id: 'p2e-m11-mcq4',
        context: 'Africa/Lagos Offset Zone Check',
        prompt: 'Why is a timezone-aware `datetime(2026, 6, 1, 9, 0, tzinfo=ZoneInfo("Africa/Lagos"))` safer than a naive `datetime`?',
        options: [
          'It explicitly records the exact UTC+1 offset so international timestamps do not drift when compared',
          'Timezone-aware dates run 10x faster in `for` loops',
          'Naive datetimes automatically raise `SyntaxError` in Python 3',
          'It translates month names into Yoruba',
        ],
        correctIndex: 0,
        explanation: 'Naive datetimes carry no timezone context (`tzinfo=None`), which causes subtle off-by-one-hour bugs when comparing Abuja events with London or UTC servers.',
        hints: ['Compare WAT (UTC+1) with UTC.', 'Naive means `tzinfo is None`.', 'Explicit `ZoneInfo` prevents ambiguous timestamps!'],
      },
      {
        id: 'p2e-m11-mcq5',
        context: 'Library Book Due-Date Shift',
        prompt: 'How do you calculate a return deadline 14 days after `borrowed = date(2026, 3, 25)`?',
        options: [
          '`borrowed + timedelta(days=14)`',
          '`borrowed.day + 14`',
          '`date(borrowed.year, borrowed.month, borrowed.day + 14)`',
          '`borrowed + 14`',
        ],
        correctIndex: 0,
        explanation: '`timedelta(days=14)` automatically handles rolling across March 31st into April (`2026-04-08`), whereas adding 14 to `.day` overflows invalid days like day 39.',
        hints: ['March only has 31 days!', 'Use `datetime.timedelta` arithmetic.', 'Gives `2026-04-08` cleanly!'],
      },
      {
        id: 'p2e-m11-mcq6',
        context: 'ISO-8601 Sorting Guarantee',
        prompt: 'Why can strings formatted as `"YYYY-MM-DD"` (ISO-8601) be sorted alphabetically with `sorted()` accurately?',
        options: [
          'Largest-to-smallest units (year -> month -> day with leading zeros) align lexicographical order with chronological order',
          'Strings containing hyphens automatically convert to integers inside `sorted()`',
          'DD-MM-YYYY sorts identically anyway',
          'Python special-cases strings starting with `"20"`',
        ],
        correctIndex: 0,
        explanation: 'In `"2026-02-09"` vs `"2026-10-01"`, comparing left-to-right compares years, then zero-padded months, then zero-padded days in exact time order.',
        hints: ['Compare `"09/10/2026"` vs `"01/11/2026"` alphabetically — DD/MM fails!', 'Place largest unit first.', 'ISO-8601 sorts identically as strings or dates!'],
      },
      {
        id: 'p2e-m11-mcq7',
        context: 'Monthly Payroll Leap Year Audit',
        prompt: 'What does `calendar.isleap(2028)` return?',
        options: ['True', 'False', '29', 'None'],
        correctIndex: 0,
        explanation: '2028 is divisible by 4 and not a non-400 century year, so `calendar.isleap(2028)` returns `True` (February has 29 days).',
        hints: ['Leap years divisible by 4 (unless century not divisible by 400).', 'Check `2028 % 4`.', 'Returns boolean `True`.'],
      },
      {
        id: 'p2e-m11-mcq8',
        context: 'Performance Benchmark Monotonic Clock',
        prompt: 'Why does `time.perf_counter()` measure function speed better than `time.time()`?',
        options: [
          '`perf_counter()` uses high-resolution monotonic timing unaffected by system clock adjustments',
          '`time.time()` only counts whole hours',
          '`perf_counter()` returns a formatted `"HH:MM:SS"` string',
          '`time.time()` freezes while functions execute',
        ],
        correctIndex: 0,
        explanation: 'System wall clocks (`time.time()`) can jump backwards or forwards via NTP sync, while `perf_counter()` measures sub-millisecond elapsed intervals reliably.',
        hints: ['Wall clock vs elapsed duration stopwatch.', 'NTP updates can shift wall clock time.', '`perf_counter()` measures high-res elapsed time.'],
      },
      {
        id: 'p2e-m11-mcq9',
        context: 'Receipt Minute Format Code Trap',
        prompt: 'Which directive inserts zero-padded MINUTES (`00..59`) in `strftime()`, as opposed to month?',
        options: [`%M`, `%m`, `%min`, `%i`],
        correctIndex: 0,
        explanation: 'Uppercase `%M` formats minutes (`00..59`), while lowercase `%m` formats months (`01..12`). Mixing them is a very common bug!',
        hints: ['Notice case sensitivity in `%m` vs `%M`.', 'Lowercase `%m` is month.', 'Uppercase `%M` is minute!'],
      },
      {
        id: 'p2e-m11-mcq10',
        context: 'School Assembly Combine Date & Time',
        prompt: 'What does `datetime.combine(date(2026, 9, 1), time(8, 30))` return?',
        options: [
          'A `datetime` for `2026-09-01 08:30:00`',
          'A tuple `(date, time)`',
          'A `timedelta` of 8.5 hours',
          'TypeError',
        ],
        correctIndex: 0,
        explanation: '`datetime.combine(d, t)` merges a separate `date` object and `time` object into one unified `datetime`.',
        hints: ['Look at method name `combine`.', 'Joins calendar day + wall time.', 'Returns `datetime(2026, 9, 1, 8, 30)`.'],
      },
      {
        id: 'p2e-m11-mcq11',
        context: 'timedelta Seconds Component Warning',
        prompt: 'If `td = timedelta(days=1, hours=2)`, what is `td.seconds` (as opposed to `td.total_seconds()`)?',
        options: [
          '`7200` (only the leftover 2 hours, NOT including the 1 day)',
          '`93600` (all seconds including the day)',
          '`2` (the hours attribute)',
          '`86400`',
        ],
        correctIndex: 0,
        explanation: '`td.seconds` returns ONLY the remainder seconds within the day (`0..86399`), whereas `td.total_seconds()` returns the full duration (`93600.0`).',
        hints: ['Check `.seconds` vs `.total_seconds()`.', '`timedelta` stores `days`, `seconds`, and `microseconds` separately.', '2 hours = 7,200 seconds.'],
      },
      {
        id: 'p2e-m11-mcq12',
        context: 'Weekday Integer Index Lookup',
        prompt: 'For Monday, what integer does `date(2026, 10, 12).weekday()` (and `calendar.weekday(...)`) return?',
        options: ['0', '1', '7', '-1'],
        correctIndex: 0,
        explanation: 'Python’s `.weekday()` numbers days 0 (Monday) through 6 (Sunday). Use `.isoweekday()` if you want 1 (Monday) through 7 (Sunday).',
        hints: ['Zero-indexed from Monday in Python!', 'Monday is first index.', 'Returns `0`.'],
      },
    ],
    theory: [
      {
        id: 'p2e-m11-th1',
        context: 'Hospital Shift `strftime` vs `strptime` Contrast',
        prompt: 'Explain the exact difference between `strftime()` and `strptime()` using mnemonic clues.',
        keyPoints: ['`strftime(fmt)` = string FORMAT time: turns a `datetime`/`date` object into a formatted text `str`.', '`strptime(s, fmt)` = string PARSE time: parses text `str` matching `fmt` back into a `datetime` object.', 'Mismatching `fmt` in `strptime` raises `ValueError`.'],
        modelAnswer: '`strftime` ("format") converts an existing `date` or `datetime` into human-readable text using codes like `%Y-%m-%d`. `strptime` ("parse") reads an incoming string like `"14/10/2026"` using the matching pattern `"%d/%m/%Y"` and constructs a real `datetime` object.',
        hints: ['`f` = format, `p` = parse.', 'State input and return types of each.', 'Mention `ValueError` on mismatch.'],
      },
      {
        id: 'p2e-m11-th2',
        context: 'Abuja Cloud API Timezone Best Practice',
        prompt: 'Contrast naive vs timezone-aware `datetime` objects and state the standard storage rule for backend services.',
        keyPoints: ['Naive `datetime` has `tzinfo is None` and relies on local assumptions.', 'Aware `datetime` carries `ZoneInfo("Africa/Lagos")` or `timezone.utc` offset rules.', 'Best practice: store/compare timestamps in UTC internally, and convert to local `ZoneInfo` only at display time.'],
        modelAnswer: 'A naive `datetime` lacks timezone metadata (`tzinfo=None`), so comparing times from servers in London and Lagos causes errors. Best practice is keeping aware timestamps (stored in UTC) and formatting into local zones like `ZoneInfo("Africa/Lagos")` purely for user display.',
        hints: ['Define `tzinfo is None`.', 'Why store UTC in databases?', 'Convert to local zone only for display.'],
      },
      {
        id: 'p2e-m11-th3',
        context: 'Library Subscription `timedelta` Rationale',
        prompt: 'Why should developers add `timedelta(days=30)` instead of doing manual day/month integer math?',
        keyPoints: ['Months vary in length (28, 29, 30, 31) and leap years change February.', 'Manual `day + 30` triggers `ValueError: day is out of range for month`.', '`timedelta` automatically rolls months and years cleanly across boundaries.'],
        modelAnswer: 'Because months have 28–31 days and leap years occur every 4 years, manual arithmetic like `date(y, m, d + 30)` breaks with `ValueError`. `timedelta` handles month ends, December-to-January year transitions, and February 29th accurately.',
        hints: ['Think of `2026-01-31 + 30 days`.', 'Leap years & variable month lengths.', '`timedelta` rolls boundaries safely.'],
      },
      {
        id: 'p2e-m11-th4',
        context: 'Bank Ledger Timestamp Precision Choices',
        prompt: 'When should a program use `datetime.date`, `datetime.time`, `datetime.datetime`, or `time.perf_counter()`?',
        keyPoints: ['`date`: birthdays, holidays, due dates without clock hours.', '`time`: daily recurring schedules (e.g. "08:00 Assembly") detached from any specific day.', '`datetime`: exact log timestamps combining date and time.', '`perf_counter()`: measuring elapsed execution duration accurately.'],
        modelAnswer: 'Pick `date` for calendar-only values like birthdays, `time` for recurring daily clock times, `datetime` for exact historical events or transaction logs, and `perf_counter()` for accurate microsecond latency timing.',
        hints: ['Match each type to a concrete school/work example.', 'Separate wall-clock logs from stopwatch timing.', 'Cover all four tools.'],
      },
      {
        id: 'p2e-m11-th5',
        context: 'School Archive Lexicographical Filing',
        prompt: 'Explain two major advantages of formatting exported report filenames with ISO-8601 dates (`"2026-10-14_report.csv"`).',
        keyPoints: ['Folder listings sort filenames strictly in chronological order automatically.', 'Avoids US (`MM/DD`) vs UK/Nigeria (`DD/MM`) day-month confusion.', 'Uses hyphens instead of `/` slashes which are invalid in filenames.'],
        modelAnswer: 'ISO-8601 (`YYYY-MM-DD`) ensures every file explorer and `sorted()` call orders files strictly chronologically by name, eliminates `04/05` UK-vs-US month/day ambiguity, and avoids forbidden slash characters in OS filenames.',
        hints: ['Alphabetical order = chronological order.', 'Consider `03/04/2026` ambiguity across regions.', 'Mention filename slash safety.'],
      },
    ],
    coding: [
      {
        id: 'p2e-m11-code1',
        context: 'Exam Countdown Duration Calculator',
        title: 'Days Remaining with `date` Subtraction',
        prompt: 'Compute days between `today = datetime.date(2026, 5, 1)` and `exam = datetime.date(2026, 5, 19)` and print `diff.days`.',
        starterCode: `import datetime

today = datetime.date(2026, 5, 1)
exam = datetime.date(2026, 5, 19)
# Subtract dates and print .days
`,
        expectedOutput: '18',
        hint: '`diff = exam - today; print(diff.days)`.',
        hints: ['Subtract earlier date from later date.', 'Access `.days` attribute on the `timedelta`.', 'Print `18`.'],
      },
      {
        id: 'p2e-m11-code2',
        context: 'Lagos Utility Bill Human Formatter',
        title: 'Format Custom `datetime` with `strftime`',
        prompt: 'Format `dt = datetime.datetime(2026, 10, 14, 15, 5)` using `dt.strftime("%Y-%m-%d %H:%M")` and print it.',
        starterCode: `import datetime

dt = datetime.datetime(2026, 10, 14, 15, 5)
# Format and print YYYY-MM-DD HH:MM
`,
        expectedOutput: '2026-10-14 15:05',
        hint: 'Call `print(dt.strftime("%Y-%m-%d %H:%M"))`.',
        hints: ['Use uppercase `%Y`, lowercase `%m`/`%d`, uppercase `%H`/`%M`.', 'Single digits auto-pad with zero.', 'Expect `2026-10-14 15:05`.'],
      },
      {
        id: 'p2e-m11-code3',
        context: 'Receipt Parser String-to-Date',
        title: 'Parse Date with `strptime` & Format',
        prompt: 'Parse `raw = "09-11-2026"` with `strptime(raw, "%d-%m-%Y")` and print its `.strftime("%Y-%m-%d")`.',
        starterCode: `from datetime import datetime

raw = "09-11-2026"
# Parse DD-MM-YYYY then print YYYY-MM-DD
`,
        expectedOutput: '2026-11-09',
        hint: '`dt = datetime.strptime(raw, "%d-%m-%Y"); print(dt.strftime("%Y-%m-%d"))`.',
        hints: ['Day comes before month in `"09-11-2026"`.', 'Use format `"%d-%m-%Y"`.', 'Output `2026-11-09`.'],
      },
      {
        id: 'p2e-m11-code4',
        context: 'Micro-Loan 21-Day Maturity Rollover',
        title: 'Add `timedelta(days=21)`',
        prompt: 'Add `timedelta(days=21)` to `issued = date(2026, 4, 15)` and print `due.strftime("%Y-%m-%d")`.',
        starterCode: `from datetime import date, timedelta

issued = date(2026, 4, 15)
# Add 21 days and print YYYY-MM-DD
`,
        expectedOutput: '2026-05-06',
        hint: '`due = issued + timedelta(days=21); print(due.strftime("%Y-%m-%d"))`.',
        hints: ['April has 30 days.', 'Adding 21 crosses cleanly into May.', 'Print `2026-05-06`.'],
      },
      {
        id: 'p2e-m11-code5',
        context: 'Nigeria WAT ZoneInfo Tagging',
        title: 'Attach `ZoneInfo("Africa/Lagos")`',
        prompt: 'Import `ZoneInfo` from `zoneinfo` and build `dt = datetime(2026, 8, 1, 9, 0, tzinfo=ZoneInfo("Africa/Lagos"))`, then print `dt.tzinfo.key`.',
        starterCode: `from datetime import datetime
from zoneinfo import ZoneInfo

# Create dt with Africa/Lagos and print dt.tzinfo.key
`,
        expectedOutput: 'Africa/Lagos',
        hint: '`dt = datetime(2026, 8, 1, 9, 0, tzinfo=ZoneInfo("Africa/Lagos")); print(dt.tzinfo.key)`.',
        hints: ['Pass `tzinfo=ZoneInfo("Africa/Lagos")`.', 'Read `.tzinfo.key`.', 'Prints `Africa/Lagos`.'],
      },
      {
        id: 'p2e-m11-code6',
        context: 'School Term Leap-Year Range Check',
        title: 'Count Leap Days & Check Year',
        prompt: 'Using `calendar`, print `calendar.isleap(2026)` and `calendar.leapdays(2020, 2030)` separated by a space.',
        starterCode: `import calendar

# Print isleap(2026) and leapdays(2020, 2030)
`,
        expectedOutput: 'False 3',
        hint: '`print(calendar.isleap(2026), calendar.leapdays(2020, 2030))`.',
        hints: ['2020, 2024, 2028 are leap years in `[2020, 2030)`.', '2026 is not leap.', 'Output is `False 3`.'],
      },
    ],
    debugging: [
      {
        id: 'p2e-m11-dbg1',
        context: 'Receipt Code `%m` vs `%M` Swapped',
        title: 'Fix Swapped Month and Minute Directives',
        prompt: 'Fix the format string so `datetime(2026, 10, 4, 8, 35)` prints `"2026-10-04 08:35"` instead of putting month/minute in the wrong slots.',
        buggyCode: `from datetime import datetime
dt = datetime(2026, 10, 4, 8, 35)
print(dt.strftime("%Y-%M-%d %H:%m"))`,
        expectedOutput: '2026-10-04 08:35',
        hint: 'Swap `%M` (minutes) and `%m` (months) into `"%Y-%m-%d %H:%M"`.',
        hints: ['`%m` = month (`10`).', '`%M` = minute (`35`).', 'Expect `2026-10-04 08:35`.'],
      },
      {
        id: 'p2e-m11-dbg2',
        context: 'Payroll Script `strptime` Order Mismatch',
        title: 'Fix `strptime` ValueError Format Pattern',
        prompt: 'Match `"18/06/2026"` cleanly by fixing the format string in `strptime` so `dt.month` prints `6`.',
        tracebackPreview: `ValueError: time data '18/06/2026' does not match format '%Y-%m-%d'`,
        buggyCode: `from datetime import datetime
raw = "18/06/2026"
dt = datetime.strptime(raw, "%Y-%m-%d")
print(dt.month)`,
        expectedOutput: '6',
        hint: 'Change `"%Y-%m-%d"` to `"%d/%m/%Y"`.',
        hints: ['Look at slashes `/` and DD/MM/YYYY order.', 'Match `"18/06/2026"` exactly.', 'Expect `6`.'],
      },
      {
        id: 'p2e-m11-dbg3',
        context: 'Negative Date Overflow Manual Add Bug',
        title: 'Fix Manual Day Overflow with `timedelta`',
        prompt: 'Replace manual `day + 5` addition on Jan 29 with `+ timedelta(days=5)` so it prints `"2026-02-03"` instead of raising `ValueError`.',
        tracebackPreview: `ValueError: day is out of range for month (2026-1-34)`,
        buggyCode: `from datetime import date, timedelta
d = date(2026, 1, 29)
due = date(d.year, d.month, d.day + 5)
print(due.strftime("%Y-%m-%d"))`,
        expectedOutput: '2026-02-03',
        hint: 'Use `due = d + timedelta(days=5)`.',
        hints: ['Never add directly to `d.day`.', 'Use `timedelta(days=5)`.', 'Expect `2026-02-03`.'],
      },
      {
        id: 'p2e-m11-dbg4',
        context: 'Clinic Queue Total Seconds Truncation Bug',
        title: 'Fix `td.seconds` Missing Day Seconds',
        prompt: 'Print `int(td.total_seconds())` instead of `td.seconds` so `1 day + 1 hour` counts all `90000` seconds.',
        buggyCode: `from datetime import timedelta
td = timedelta(days=1, hours=1)
print(td.seconds)`,
        expectedOutput: '90000',
        hint: 'Call `print(int(td.total_seconds()))`.',
        hints: ['`td.seconds` ignores the `days` field!', 'Use `.total_seconds()`.', '1 day (86400) + 1 hour (3600) = 90000.'],
      },
    ],
  },

  // =========================================================================
  // M12: REGULAR EXPRESSIONS (12 MCQ, 5 Theory, 6 Live Regex/Python, 4 Debugging)
  // =========================================================================
  {
    moduleId: 'p2-m12-regex',
    mcq: [
      {
        id: 'p2e-m12-mcq1',
        context: 'Python Raw String Backslash Guard',
        prompt: 'Why should Python regex patterns almost always be written with raw strings like `r"\\d+"`?',
        options: [
          'Raw strings pass `\\d` or `\\b` straight to `re` without Python treating `\\b` as a backspace escape first',
          'Normal strings raise `SyntaxError` inside `re.search()`',
          'Raw strings execute regex matching 10x faster',
          '`r"..."` automatically matches both upper and lower case',
        ],
        correctIndex: 0,
        explanation: 'In normal quotes, `"\\b"` becomes ASCII backspace `\x08` instead of a word boundary, and `"\\n"` turns into a newline. `r"\\b"` keeps backslashes intact for `re`.',
        hints: ['Think about `\\b`, `\\n`, and `\\t` inside normal `"..."`.', 'Python parses escapes before `re` sees them.', 'Raw strings preserve `\\` literally!'],
      },
      {
        id: 'p2e-m12-mcq2',
        context: 'NIN Document Scanner Search vs Match',
        prompt: 'How do `re.match(r"\\d+", "ID: 42")` and `re.search(r"\\d+", "ID: 42")` behave differently?',
        options: [
          '`re.match` returns `None` (only checks index 0), while `re.search` finds `"42"`',
          'Both return `"42"`',
          '`re.search` only checks the start of the string',
          '`re.match` raises `ValueError` on spaces',
        ],
        correctIndex: 0,
        explanation: '`re.match()` is strictly anchored to index 0 of the string. `re.search()` scans across the whole string for the first match.',
        hints: ['Where does `"ID: 42"` start?', '`match` checks only the beginning.', '`search` scans anywhere!'],
      },
      {
        id: 'p2e-m12-mcq3',
        context: 'WAEC Seat Token Regex Anchor Check',
        prompt: 'Why is `re.fullmatch(r"\\d{4}", "12345")` safer for PIN validation than `re.search(r"\\d{4}", "12345")`?',
        options: [
          '`fullmatch` requires the ENTIRE string to match `^\\d{4}$`, rejecting `"12345"` and `"abc1234"`',
          '`search` only accepts odd-length strings',
          '`fullmatch` converts `"1234"` into an `int` automatically',
          'Both behave identically on `"12345"`',
        ],
        correctIndex: 0,
        explanation: '`re.search(r"\\d{4}", "12345")` happily finds `"1234"` inside `"12345"`. `fullmatch` (or `^...$`) enforces that zero extra characters exist.',
        hints: ['Does `"12345"` contain 4 digits inside it?', '`fullmatch` checks start-to-end.', 'Rejects extra trailing/leading junk!'],
      },
      {
        id: 'p2e-m12-mcq4',
        context: 'HTML Tag Greedy vs Lazy Trap',
        prompt: 'What does `re.findall(r"<.*>", "<b>Hi</b><b>Bye</b>")` match because `.*` is greedy?',
        options: [
          '`["<b>Hi</b><b>Bye</b>"]` (one giant match)',
          '`["<b>", "</b>", "<b>", "</b>"]`',
          '`["Hi", "Bye"]`',
          '`[]`',
        ],
        correctIndex: 0,
        explanation: '`*` and `+` are GREEDY by default—stretching all the way to the very last `>`. Adding `?` (`r"<.*?>"`) makes it lazy so it stops at the first `>`.',
        hints: ['Greedy quantifiers consume as far right as possible.', 'Compare `<.*>` vs `<.*?>`.', 'Captures everything from first `<` to last `>`!'],
      },
      {
        id: 'p2e-m12-mcq5',
        context: 'Lagos MTN Prefix Regex Character Class',
        prompt: 'What does `r"\\b0[789][01]\\d{8}\\b"` match?',
        options: [
          'Standard 11-digit Nigerian mobile numbers starting with `070`, `080`, `081`, `090`, or `091`',
          'Any 8-digit landline',
          'All strings containing `080` regardless of length',
          'Emails ending in `.ng`',
        ],
        correctIndex: 0,
        explanation: '`0` + `[789]` + `[01]` + `\\d{8}` = exact 11 digits with Nigerian GSM prefixes, bounded by word boundaries `\\b`.',
        hints: ['Count digits: `1 + 1 + 1 + 8`.', 'Check allowed second & third digits.', 'Matches `0803...`, `0912...`, `0701...`!'],
      },
      {
        id: 'p2e-m12-mcq6',
        context: 'Invoice Code Capture Group Unpack',
        prompt: 'After `m = re.search(r"(\\w+)-(\\d+)", "INV-409")`, what does `m.group(2)` return?',
        options: [`"409"`, `"INV-409"`, `"INV"`, `409 (int)`],
        correctIndex: 0,
        explanation: '`m.group(0)` is the entire matched substring (`"INV-409"`), `m.group(1)` is the first parenthesised group (`"INV"`), and `m.group(2)` is the second (`"409"` as `str`).',
        hints: ['Group 0 is the full match.', 'Regex groups always return `str`, never auto-cast `int`.', 'Group 2 is `"409"`.'],
      },
      {
        id: 'p2e-m12-mcq7',
        context: 're.findall Capture Group Side-Effect',
        prompt: 'What does `re.findall(r"(₦)(\\d+)", "Egg ₦150 Yam ₦900")` return?',
        options: [
          `[('₦', '150'), ('₦', '900')]`,
          `['₦150', '₦900']`,
          `['150', '900']`,
          `'₦150'`,
        ],
        correctIndex: 0,
        explanation: 'When a pattern contains 2+ capturing groups `(...)`, `re.findall` returns a list of TUPLES containing the captured groups rather than full match strings. Use non-capturing `(?:...)` if you want full strings!',
        hints: ['Notice two sets of parentheses `(...)`.', 'Multi-group `findall` returns tuples.', "Gives `[('₦', '150'), ('₦', '900')]`."],
      },
      {
        id: 'p2e-m12-mcq8',
        context: 'Non-Capturing Prefix Grouping',
        prompt: 'How do you write an alternation `Mr|Ms` inside `r"(?:Mr|Ms)\\. \\w+"` WITHOUT creating a capture group slot?',
        options: [`(?:Mr|Ms)`, `(?!Mr|Ms)`, `(?#Mr|Ms)`, `[Mr|Ms]`],
        correctIndex: 0,
        explanation: '`( ? : ... )` groups tokens for alternation or quantifiers without storing them in `group(1)` or changing `re.findall()` output into tuples.',
        hints: ['Square brackets `[...]` match single characters, not words.', 'Non-capturing syntax uses `?:`.', '`(?:Mr|Ms)`!'],
      },
      {
        id: 'p2e-m12-mcq9',
        context: 'Word Boundary Token Check',
        prompt: 'Which regex matches the standalone word `"cat"` inside `"the cat sat"` WITHOUT matching `"scatter"`?',
        options: [`r"\\bcat\\b"`, `r".cat."`, `r"^cat$"`, `r"\\wcat\\w"`],
        correctIndex: 0,
        explanation: '`\\b` asserts a boundary between a word character (`\\w`) and a non-word character/string edge, cleanly isolating whole words.',
        hints: ['`^cat$` fails unless `"cat"` is the entire text.', 'Look for word-boundary metacharacter.', '`r"\\bcat\\b"`!'],
      },
      {
        id: 'p2e-m12-mcq10',
        context: 'Redaction with `re.sub` Masking',
        prompt: 'What does `re.sub(r"\\d", "*", "PIN 1234")` return?',
        options: [`"PIN ****"`, `"PIN *"`, `"PIN 1234"`, `["1", "2", "3", "4"]`],
        correctIndex: 0,
        explanation: '`re.sub(pattern, repl, text)` replaces EVERY non-overlapping match of `\\d` with `"*"`.',
        hints: ['No `+` after `\\d`, so each digit matches once.', '4 digits -> 4 asterisks.', 'Returns `"PIN ****"`.'],
      },
      {
        id: 'p2e-m12-mcq11',
        context: 'Loop Optimization With `re.compile`',
        prompt: 'When scanning 50,000 log lines in a `for` loop with the same pattern, why call `pat = re.compile(r"ERROR \\d+")` once beforehand?',
        options: [
          'Compiling the regex state machine once avoids recompiling and re-looking-up the pattern on every line',
          '`re.search()` stops working after 100 calls without `compile()`',
          '`re.compile()` validates SQL syntax',
          '`pat.search(line)` strips whitespace automatically',
        ],
        correctIndex: 0,
        explanation: '`re.compile()` creates a reusable `Pattern` object ready for repeated `.search()` / `.findall()` calls with cleaner naming and zero per-iteration overhead.',
        hints: ['Do work once outside loops.', 'Creates a reusable `Pattern` object.', 'Cleaner code + faster tight loops.'],
      },
      {
        id: 'p2e-m12-mcq12',
        context: 'Literal Dot vs Wildcard Trap',
        prompt: 'Why does `r"file.txt"` accidentally match `"fileXtxt"`?',
        options: [
          'Unescaped `.` matches ANY character (except newline); write `r"file\\.txt"` for a literal dot',
          'Because `.` repeats the letter `e`',
          'Only `[.]` fails to match dots',
          '`re` ignores punctuation unless `re.DOTALL` is off',
        ],
        correctIndex: 0,
        explanation: 'A dot `.` is the regex wildcard metacharacter. Escaping it as `\\.` matches only a real period.',
        hints: ['`.` means wildcard in regex.', 'How do you match a real period character?', 'Write `\\.`!'],
      },
    ],
    theory: [
      {
        id: 'p2e-m12-th1',
        context: 'Input Validation `search` vs `match` vs `fullmatch`',
        prompt: 'Contrast `re.match()`, `re.search()`, and `re.fullmatch()` for validating user input forms.',
        keyPoints: ['`match`: anchored at index 0 only (still allows extra trailing characters!).', '`search`: finds the pattern anywhere inside the string.', '`fullmatch`: requires the ENTIRE string from start to finish to satisfy the pattern—safest for validating formats like PINs, dates, and phone numbers.'],
        modelAnswer: '`match()` checks only index 0, `search()` scans anywhere inside the string, and `fullmatch()` forces the entire string to conform with no extra prefix or suffix junk. Always use `fullmatch()` (or `^...$`) when validating user fields like emails or phone numbers.',
        hints: ['Test all three against `"08031234567xyz"`.', 'Which passes only `"08031234567"`?', 'Recommend `fullmatch` for forms.'],
      },
      {
        id: 'p2e-m12-th2',
        context: 'Greedy Quantifier Backtracking Mechanics',
        prompt: 'Explain the difference between greedy (`.*`, `.+`) and lazy (`.*?`, `.+?`) quantifiers with an example.',
        keyPoints: ['Greedy quantifiers consume as many characters as possible, then backtrack only to satisfy what follows.', 'Lazy (`?` after quantifier) consumes the fewest characters needed.', 'Example: on `"a1b2c"`, `a.*b` grabs `"a1b2"` while `a.*?b` stops early if needed. Better yet: use negated classes like `"[^"]*"`.'],
        modelAnswer: 'Greedy quantifiers like `.*` match the longest possible span from first opener to final closer (e.g., `"a" and "b"` with `r"\".*\""` matches ONE string across both). Lazy `.*?` stops at the very first closing delimiter, matching `"a"` and `"b"` separately.',
        hints: ['Longest span vs shortest span.', 'Use quotes or `<tags>` example.', 'Mention negated class `[^"]*` alternative.'],
      },
      {
        id: 'p2e-m12-th3',
        context: 'Raw String Python Escape Pipeline',
        prompt: 'Describe the two-stage interpretation bug when forgetting `r""` in patterns containing `\\b` or `\\d`.',
        keyPoints: ['Stage 1: Python string literal parser evaluates escapes like `\\b` -> backspace or `\\t` -> tab.', 'Stage 2: Regex compiler reads whatever string remains.', 'Without `r""`, `"\\bcat\\b"` turns into backspace bytes instead of word boundaries.'],
        modelAnswer: 'Python reads normal strings first, turning `\\b` into ASCII backspace or `\\n` into newline BEFORE `re` ever compiles the regex. Prefixing `r"..."` disables Python string-escape processing so every backslash reaches the regex engine verbatim.',
        hints: ['Explain Stage 1 (Python) vs Stage 2 (`re`).', 'Specifically mention `\\b` word boundary breaking.', 'Explain why `r"..."` fixes it cleanly.'],
      },
      {
        id: 'p2e-m12-th4',
        context: 'HTML Regex Limits vs Dedicated Parsers',
        prompt: 'Explain why regex is great for structured tokens (phones, dates, logs) yet unreliable for nested HTML scraping.',
        keyPoints: ['Regex struggles with arbitrarily nested tags (`<div><div>...</div></div>`), broken closing tags, and attributes in varying order.', 'Dedicated parsers like BeautifulSoup build a full DOM tree reliably.', 'Rule of thumb: use BeautifulSoup/JSON parsers for documents, regex for flat field extraction inside text.'],
        modelAnswer: 'Regular expressions cannot reliably track arbitrarily nested tags, multi-line attribute quirks, or malformed markup in real web pages. Use a tree parser like BeautifulSoup for HTML structure, then apply small regexes only to clean extracted text tokens like prices or postcodes.',
        hints: ['Mention nested structures (`<div>...</div>`).', 'Contrast BeautifulSoup DOM vs regex.', 'Show where each tool shines.'],
      },
      {
        id: 'p2e-m12-th5',
        context: 'Capturing vs Non-Capturing Group Tradeoff',
        prompt: 'Explain when to use capturing parentheses `(...)` vs non-capturing `(?:...)`.',
        keyPoints: ['Capturing `(...)` saves matched substrings in `.group(1)`/`.groups()` and alters `re.findall()` to return only captured chunks.', 'Non-capturing `(?:...)` groups tokens for alternation `|` or repetition `+` without polluting capture slots.', 'Named groups `(?P<year>\\d{4})` boost readability for multi-field patterns.'],
        modelAnswer: 'Use capturing `(...)` when you want to extract sub-fields via `.group(1)` or `findall()`. Use `(?:...)` when parentheses are only needed to bind alternation like `r"(?:Mr|Mrs)\\. \\w+"` so `re.findall()` still returns complete matched strings.',
        hints: ['Effect on `.group(n)` and `re.findall()`.', 'Alternation scoping example.', 'Mention named groups if helpful.'],
      },
    ],
    coding: [
      {
        id: 'p2e-m12-code1',
        context: 'Live Nigerian GSM Validator Pattern',
        title: 'Live Regex Builder: Nigerian 11-Digit Mobile',
        prompt: 'Write a Python regular expression matching an 11-digit Nigerian mobile number starting with `070`, `080`, `081`, `090`, or `091`. Test live against the sample list below!',
        practiceKind: 'regex',
        starterCode: `^0[789][01]\\d{8}$`,
        expectedOutput: 'ALL_SAMPLES_PASSED',
        hint: 'Match literal `0`, then `[789]`, `[01]`, and `\\d{8}` anchored with `^...$`.',
        hints: ['Anchor full string with `^` and `$`.', 'First 3 digits: `0[789][01]`.', 'Follow with exactly 8 more digits `\\d{8}`.'],
        regexSamples: {
          shouldMatch: ['08031234567', '07019876543', '09160001122', '08123456789'],
          shouldNotMatch: ['0803123', '06012345678', '080312345679', '+2348031234567'],
        },
      },
      {
        id: 'p2e-m12-code2',
        context: 'Live Nigerian Vehicle Plate Matcher',
        title: 'Live Regex Builder: State Code + Plates',
        prompt: 'Write a regex matching Nigerian number plates shaped like 3 uppercase letters, hyphen, 3 digits, hyphen, 2 uppercase letters (e.g. `ABC-123-DE`).',
        practiceKind: 'regex',
        starterCode: `^[A-Z]{3}-\\d{3}-[A-Z]{2}$`,
        expectedOutput: 'ALL_SAMPLES_PASSED',
        hint: '`^[A-Z]{3}-\\d{3}-[A-Z]{2}$`.',
        hints: ['Three capital letters: `[A-Z]{3}`.', 'Hyphens match literally `-`.', 'Finish with `\\d{3}-[A-Z]{2}$`.'],
        regexSamples: {
          shouldMatch: ['LND-482-AA', 'ABJ-901-KJ', 'KJA-104-XZ', 'ENU-777-BC'],
          shouldNotMatch: ['lnd-482-aa', '123-ABC-DE', 'LND-48-AA', 'LND-482-AAA'],
        },
      },
      {
        id: 'p2e-m12-code3',
        context: 'Live School Matric ID Pattern',
        title: 'Live Regex Builder: SS2 Student Code',
        prompt: 'Write a regex matching class IDs starting with `SS` followed by digit `1`–`3`, a slash `/`, and 4 digits (e.g. `SS2/0145`).',
        practiceKind: 'regex',
        starterCode: `^SS[1-3]/\\d{4}$`,
        expectedOutput: 'ALL_SAMPLES_PASSED',
        hint: '`^SS[1-3]/\\d{4}$`.',
        hints: ['Start with `^SS[1-3]`.', 'Include literal `/` separator.', 'End with 4 digits `\\d{4}$`.'],
        regexSamples: {
          shouldMatch: ['SS1/0012', 'SS2/0145', 'SS3/9908'],
          shouldNotMatch: ['SS4/0012', 'JS2/0145', 'SS2-0145', 'SS2/145'],
        },
      },
      {
        id: 'p2e-m12-code4',
        context: 'Hashtag Extractor Script',
        title: 'Extract Social Tags with `re.findall`',
        prompt: 'Use `re.findall(r"#\\w+", post)` on `"Study #Python at #LagosHub daily!"` and print the list.',
        starterCode: `import re

post = "Study #Python at #LagosHub daily!"
# Extract hashtags and print list
`,
        expectedOutput: "['#Python', '#LagosHub']",
        hint: '`print(re.findall(r"#\\w+", post))`.',
        hints: ['Prefix pattern with `r"..."`.', 'Match `#` followed by `\\w+`.', 'Print returned list.'],
      },
      {
        id: 'p2e-m12-code5',
        context: 'Account Number Redaction Script',
        title: 'Mask Digits Except Last Two via `re.sub`',
        prompt: 'Mask all digits inside `"Acct: 0149"` except keep formatting by replacing every digit in `"0149-88"` matching `r"\\d{4}"` with `"****"`, printing `"****-88"`.',
        starterCode: `import re

acct = "0149-88"
# Replace 4 consecutive digits with **** and print result
`,
        expectedOutput: '****-88',
        hint: '`print(re.sub(r"\\d{4}", "****", acct))`.',
        hints: ['Use `re.sub(pattern, replacement, text)`.', 'Pattern `r"\\d{4}"` matches the 4-digit prefix.', 'Prints `****-88`.'],
      },
      {
        id: 'p2e-m12-code6',
        context: 'Date Capture Groups Split',
        title: 'Unpack `.groups()` From `re.search`',
        prompt: 'Use `re.search(r"(\\d{4})-(\\d{2})-(\\d{2})", "Paid 2026-10-14 OK")` and print `"2026 | 10 | 14"` using `.groups()`.',
        starterCode: `import re

log = "Paid 2026-10-14 OK"
# Extract year, month, day groups and print joined with " | "
`,
        expectedOutput: '2026 | 10 | 14',
        hint: '`y, mo, d = re.search(r"(\\d{4})-(\\d{2})-(\\d{2})", log).groups(); print(f"{y} | {mo} | {d}")`.',
        hints: ['Wrap each date field in `(...)`.', 'Call `.groups()` on the match.', 'Join with `" | "`.'],
      },
    ],
    debugging: [
      {
        id: 'p2e-m12-dbg1',
        context: 'Word Boundary Backspace Trap Fix',
        title: 'Fix Missing `r""` Raw String Prefix',
        prompt: 'Add the `r` prefix before the regex string so `\\b` acts as a word boundary instead of an ASCII backspace, printing `"go"`.',
        buggyCode: `import re
m = re.search("\bgo\b", "ready go now")
print(m.group(0) if m else "None")`,
        expectedOutput: 'go',
        hint: 'Prefix the pattern string with `r` -> `r"\\bgo\\b"`.',
        hints: ['Look at line 2: `"\bgo\b"` lacks `r`.', 'Normal strings turn `\\b` into backspace.', 'Expect `go`.'],
      },
      {
        id: 'p2e-m12-dbg2',
        context: 'Greedy Quotes Capture Bug',
        title: 'Make Regex Quantifier Lazy (`.*?`)',
        prompt: 'Change `r"\\".*\\""` to lazy `r"\\".*?\\""` so `findall` extracts both quoted names cleanly as a 2-item list.',
        buggyCode: `import re
line = 'Names: "Ada" and "Bola"'
print(re.findall(r'".*"', line))`,
        expectedOutput: `['"Ada"', '"Bola"']`,
        hint: 'Add `?` after `*` -> `r\'".*?"\'`.',
        hints: ['Greedy `.*` stretches from the first `"` to the final `"`.', 'Make `*` lazy with `*?`.', 'Produces `[\'"Ada"\', \'"Bola"\']`.'],
      },
      {
        id: 'p2e-m12-dbg3',
        context: 'Unescaped Wildcard Domain Leak',
        title: 'Escape Literal Dot in Domain Check',
        prompt: 'Escape the dot (`\\.`) and use `re.fullmatch` so `"appXcom"` returns `False` instead of `True`.',
        buggyCode: `import re
bad = "appXcom"
print(bool(re.search(r"app.com", bad)))`,
        expectedOutput: 'False',
        hint: 'Change `r"app.com"` to `r"app\\.com"`.',
        hints: ['Unescaped `.` matches `X`!', 'Escape period with `\\.`.', 'Prints `False`.'],
      },
      {
        id: 'p2e-m12-dbg4',
        context: 'Over-Lenient `search` PIN Validation Bug',
        title: 'Replace `search` With `fullmatch`',
        prompt: 'Replace `re.search` with `re.fullmatch` so 6-digit `"123456"` correctly prints `False` for a 4-digit PIN validator.',
        buggyCode: `import re
pin = "123456"
is_valid = bool(re.search(r"\\d{4}", pin))
print(is_valid)`,
        expectedOutput: 'False',
        hint: 'Use `re.fullmatch(r"\\d{4}", pin)`.',
        hints: ['`search` matches `"1234"` inside `"123456"`.', '`fullmatch` requires the entire string to be 4 digits.', 'Prints `False`.'],
      },
    ],
  },

  // =========================================================================
  // M13: FILE HANDLING (12 MCQ, 5 Theory, 6 Coding, 4 Debugging)
  // =========================================================================
  {
    moduleId: 'p2-m13-file-handling',
    mcq: [
      {
        id: 'p2e-m13-mcq1',
        context: 'Log Rotation File Truncation Surprise',
        prompt: 'What happens to existing content in `/notes.txt` the instant `open("/notes.txt", "w")` runs?',
        options: [
          'The existing content is immediately erased (truncated to zero bytes)',
          'New text is added at the end safely',
          'Python asks for confirmation before overwriting',
          'Existing lines automatically back up to `notes.bak`',
        ],
        correctIndex: 0,
        explanation: 'Write mode `"w"` wipes the existing file contents immediately upon opening! Use append mode `"a"` whenever you want to keep old data and add to the end.',
        hints: ['Contrast `"w"` vs `"a"`.', 'What does truncate mean?', 'Erases existing content right away!'],
      },
      {
        id: 'p2e-m13-mcq2',
        context: 'Resource Leak Context Manager Guard',
        prompt: 'Why is `with open(path, "r") as f:` strongly preferred over manually calling `f = open(...); f.close()`?',
        options: [
          '`with` guarantees the file closes automatically even if an exception happens inside the block',
          '`with` encrypts files on disk automatically',
          'Files opened without `with` cannot be read line by line',
          '`with` speeds up SSD disk spinning',
        ],
        correctIndex: 0,
        explanation: 'If an error occurs before a manual `f.close()`, buffered writes may be lost or handles leaked. Context managers run cleanup (`__exit__`) reliably on any exit path.',
        hints: ['What happens if `ValueError` triggers before `f.close()`?', 'Context manager `__exit__` acts like `finally:`.', 'Always closes safely!'],
      },
      {
        id: 'p2e-m13-mcq3',
        context: 'Comma Split Failure on Quoted CSV Field',
        prompt: 'Why does `line.split(",")` break on `"\\"Ade, Tunde\\",SS2,90"` where Python’s `csv.reader()` succeeds?',
        options: [
          '`line.split(",")` splits blindly inside quotes, producing 4 columns instead of 3',
          '`line.split(",")` deletes quotes automatically',
          '`csv.reader()` strips all commas from numbers',
          '`split(",")` only reads the first 2 columns',
        ],
        correctIndex: 0,
        explanation: '`csv.reader()` understands CSV quoting and escaping rules, keeping `"Ade, Tunde"` intact as column 0.',
        hints: ['Count commas inside `"Ade, Tunde"`.', 'Naive `.split(",")` ignores quotation marks.', 'Standard `csv` module parses RFC CSV rules!'],
      },
      {
        id: 'p2e-m13-mcq4',
        context: 'UTF-8 Naira Sign Persistence Safety',
        prompt: 'Why pass `encoding="utf-8"` when reading or writing text files containing `₦` or Nigerian names?',
        options: [
          'Some operating systems default to legacy single-byte encodings that crash with `UnicodeEncodeError` on `₦`',
          'Without `encoding="utf-8"`, files save as JSON instead of plain text',
          '`utf-8` removes newline characters automatically',
          '`encoding="utf-8"` compresses file sizes by 50%',
        ],
        correctIndex: 0,
        explanation: 'On Windows especially, Python’s legacy locale default (`cp1252`) cannot represent `₦` (U+20A6). Explicit `encoding="utf-8"` works identically across Linux, macOS, and Windows.',
        hints: ['Symbol `₦` is non-ASCII.', 'Different OS defaults vary (`cp1252` vs `utf-8`).', 'Prevents `UnicodeEncodeError`!'],
      },
      {
        id: 'p2e-m13-mcq5',
        context: 'Streaming Memory Audit for Large Logs',
        prompt: 'Which pattern reads a 500 MB log file WITHOUT loading the entire file into RAM at once?',
        options: [
          '`for line in f:` inside `with open(...) as f:`',
          '`lines = f.readlines()`',
          '`text = f.read()`',
          '`list(f.read().splitlines())`',
        ],
        correctIndex: 0,
        explanation: 'Iterating directly over a file object (`for line in f:`) streams one line at a time lazily instead of loading hundreds of megabytes into RAM.',
        hints: ['`f.read()` and `f.readlines()` load the entire file at once.', 'File objects are lazy line iterators.', 'Use `for line in f:`!'],
      },
      {
        id: 'p2e-m13-mcq6',
        context: 'Second `f.read()` Empty File Pointer Trap',
        prompt: 'If you run `a = f.read()` and immediately run `b = f.read()` on the same open file without `f.seek(0)`, what is `b`?',
        options: [
          '"" (empty string because the cursor is at EOF)',
          'a copy of a',
          'None',
          'EOFError',
        ],
        correctIndex: 0,
        explanation: 'File handles track an internal byte cursor (`tell()`). Once `read()` moves the cursor to the end of file, subsequent reads return `""` unless `f.seek(0)` rewinds it.',
        hints: ['Think of a cassette tape cursor at the end.', 'Does `read()` reset back to start?', 'Returns `""` unless you call `f.seek(0)`.'],
      },
      {
        id: 'p2e-m13-mcq7',
        context: 'JSON `load` vs `loads` Signature Check',
        prompt: 'Which `json` function parses directly from an OPEN FILE OBJECT `f`, rather than from a Python string `s`?',
        options: [`json.load(f)`, `json.loads(f)`, `json.dumps(f)`, `json.decode(f)`],
        correctIndex: 0,
        explanation: 'Notice the `s` suffix means "string": `loads(str)` / `dumps(obj)` work on strings, while `load(file)` / `dump(obj, file)` read/write open file handles.',
        hints: ['Final `s` = string (`loads` / `dumps`).', 'No `s` = file handle (`load` / `dump`).', 'Use `json.load(f)`!'],
      },
      {
        id: 'p2e-m13-mcq8',
        context: 'Cross-Platform Path `/` Join Builder',
        prompt: 'Using `pathlib.Path`, how do you join folder `"data"` and `"students.csv"` cleanly across Windows and Linux?',
        options: [
          '`Path("/data") / "students.csv"`',
          '`Path("/data") + "/students.csv"`',
          '`Path("/data").join("students.csv")`',
          '`"/data\\\\" + "students.csv"`',
        ],
        correctIndex: 0,
        explanation: 'Python’s `pathlib.Path` overloads the `/` operator (`base / "sub" / "file"`) to assemble clean cross-platform paths without trailing-slash bugs.',
        hints: ['`pathlib.Path` overloads division `/` for paths.', 'Normal `+` raises `TypeError` on `Path`.', '`Path("/data") / "students.csv"`!'],
      },
      {
        id: 'p2e-m13-mcq9',
        context: 'Exclusive File Creation Mode `"x"`',
        prompt: 'Which `open()` mode creates a brand-new file ONLY IF it does NOT already exist, raising `FileExistsError` otherwise?',
        options: [`"x"`, `"w"`, `"a"`, `"r+"`],
        correctIndex: 0,
        explanation: 'Exclusive creation mode `"x"` safely refuses to overwrite an existing file, making it ideal for lock files or one-time exports.',
        hints: ['`"w"` overwrites silently.', 'Think e**x**clusive creation.', 'Mode `"x"`!'],
      },
      {
        id: 'p2e-m13-mcq10',
        context: 'Raw Binary Image Packet Reading',
        prompt: 'Which mode must be passed to `open()` when reading an image (`.png`) or zip archive byte-for-byte?',
        options: [`"rb"`, `"rt"`, `"r"`, `"utf-8"`],
        correctIndex: 0,
        explanation: 'Binary mode `"rb"` returns raw `bytes` without trying to decode UTF-8 text or rewrite line endings.',
        hints: ['`b` stands for binary.', 'Text mode crashes with `UnicodeDecodeError` on binary files.', 'Use `"rb"`!'],
      },
      {
        id: 'p2e-m13-mcq11',
        context: 'CSV Blank-Line Windows Safeguard',
        prompt: 'Why do Python docs recommend `open("out.csv", "w", newline="")` when using `csv.writer`?',
        options: [
          'So the `csv` module controls `\\r\\n` newlines directly without OS translation inserting extra blank rows',
          'So the entire CSV writes onto one single line',
          'So numeric strings auto-convert to `float`',
          '`csv.writer` raises `SyntaxError` without `newline=""`',
        ],
        correctIndex: 0,
        explanation: 'Without `newline=""` on Windows, Python translates `csv.writer`’s `\\r\\n` into `\\r\\r\\n`, creating unwanted blank rows between every record.',
        hints: ['Prevents double-spaced blank lines in Excel on Windows.', 'Lets `csv.writer` handle newlines itself.', 'Pass `newline=""`!'],
      },
      {
        id: 'p2e-m13-mcq12',
        context: 'Trailing Newline Strip When Reading Lines',
        prompt: 'Each string yielded by `for line in f:` normally ends with `\\n`. Which method strips just trailing line breaks without eating internal spaces?',
        options: [`line.rstrip("\\r\\n")`, `line.replace(" ", "")`, `line.split()`, `line.upper()`],
        correctIndex: 0,
        explanation: '`line.rstrip("\\r\\n")` removes only trailing newline characters while keeping meaningful leading indentation untouched.',
        hints: ['Right-side strip only.', 'Avoid deleting intentional leading tabs/spaces.', '`line.rstrip("\\r\\n")`!'],
      },
    ],
    theory: [
      {
        id: 'p2e-m13-th1',
        context: 'Audit Journal Mode Selection Guide',
        prompt: 'Compare file modes `"r"`, `"w"`, `"a"`, and `"x"` and name an unsafe scenario for `"w"`.',
        keyPoints: ['`"r"`: read existing file (raises `FileNotFoundError` if missing).', '`"w"`: create or TRUNCATE to empty and write.', '`"a"`: create or append to end cleanly.', '`"x"`: create exclusively (raises `FileExistsError` if present).', 'Unsafe `"w"` scenario: opening a customer ledger with `"w"` wipes all prior transactions before saving the new row!'],
        modelAnswer: '`"r"` reads only, `"w"` erases existing contents immediately, `"a"` preserves history and adds at the end, and `"x"` refuses to overwrite existing files. Opening a daily transaction log with `"w"` destroys every previous record in the file.',
        hints: ['Summarise all four modes.', 'Pick an everyday ledger/log example.', 'Explain why `"a"` protects history.'],
      },
      {
        id: 'p2e-m13-th2',
        context: 'Pathlib Modern Advantage Essay',
        prompt: 'Give three reasons Python developers prefer `pathlib.Path` over joining raw path strings with `+` or `os.path`.',
        keyPoints: ['Uses `/` operator cleanly across Windows backslashes and POSIX forward slashes.', 'Rich object methods right on the path: `.exists()`, `.read_text()`, `.write_text()`, `.suffix`, `.parent`.', 'Clearer, less nested code than `os.path.dirname(os.path.abspath(...))`.'],
        modelAnswer: '`pathlib.Path` turns paths from fragile strings into cross-platform objects: the `/` operator builds valid paths on any OS, built-in methods like `.exists()`, `.read_text()`, `.parent`, and `.suffix` replace scattered `os.path` functions, and code stays readable.',
        hints: ['Cross-platform `/` operator.', 'Object-oriented methods like `.exists()` and `.suffix`.', 'Compare to messy string concatenation.'],
      },
      {
        id: 'p2e-m13-th3',
        context: 'JSON vs CSV vs Plain Text Data Design',
        prompt: 'Contrast when to save app data as `.txt`, `.csv`, or `.json`.',
        keyPoints: ['`.txt`: unstructured human notes or chronological logs.', '`.csv`: flat rectangular tables of identical columns (ideal for Excel/spreadsheets).', '`.json`: hierarchical nested dicts/lists with numbers, booleans, and nulls preserved cleanly.'],
        modelAnswer: 'Use `.txt` for free-form logs or prose, `.csv` for uniform row-and-column tables shared with Excel or pandas, and `.json` for structured nested configs or API records where types (`int`, `bool`, `list`, `dict`) matter.',
        hints: ['Unstructured text vs flat table vs nested objects.', 'Mention type preservation in JSON.', 'Link CSV to spreadsheets.'],
      },
      {
        id: 'p2e-m13-th4',
        context: 'Buffer Flush & `with` File Safety',
        prompt: 'Explain why writing to a file WITHOUT `with` (and forgetting `.close()`) can leave an empty 0-byte file after a crash.',
        keyPoints: ['Python buffers small `.write()` calls in RAM instead of hitting disk on every character.', 'Data is flushed from buffer to storage when `.close()` runs.', 'An unhandled exception skips manual `.close()`, losing buffered writes unless `with` guarantees `__exit__`.'],
        modelAnswer: 'Operating systems buffer `.write()` text in memory for speed and flush it when `.close()` runs. If an error occurs before a manual `.close()`, the handle leaks and buffered edits may never reach disk; `with` guarantees flushing and closing even on exceptions.',
        hints: ['Write buffering in memory.', 'When does flush happen?', 'Exception safety of `with`.'],
      },
      {
        id: 'p2e-m13-th5',
        context: 'Text vs Binary Encoding Layer',
        prompt: 'Explain what Python does differently behind the scenes in text mode `"r"` vs binary mode `"rb"`.',
        keyPoints: ['Text mode (`"r"`) reads bytes and decodes them with UTF-8 into `str` characters, normalising `\\r\\n` newlines.', 'Binary mode (`"rb"`) skips decoding/newline translation completely and returns exact `bytes` (`0..255`).', 'Images, PDFs, and compressed archives must use `"rb"`/`"wb"`.'],
        modelAnswer: 'Text mode decodes raw disk bytes using an encoding like UTF-8 into `str` objects and translates platform line endings. Binary mode reads exact untouched `bytes` (`0..255`), preventing corruption on non-text files like images or ZIP archives.',
        hints: ['`str` (decoded) vs `bytes` (raw).', 'Newline conversion.', 'Consequence of opening PNG in text mode.'],
      },
    ],
    coding: [
      {
        id: 'p2e-m13-code1',
        context: 'Virtual FS CSV Roster Reader',
        title: 'Count SS2 Students via `csv.DictReader`',
        prompt: 'Open `"/data/students.csv"` with `csv.DictReader` and print the average `"maths"` score rounded to 1 decimal.',
        starterCode: `import csv

# Open /data/students.csv with DictReader and print rounded average maths
`,
        expectedOutput: '81.0',
        hint: 'Read `[int(r["maths"]) for r in csv.DictReader(f)]` -> `sum(scores) / len(scores)`.',
        hints: ['Remember `open("/data/students.csv", "r")`.', 'DictReader values are strings -> cast `int(r["maths"])`.', 'Average of 88, 74, 91, 68, 84 is `81.0`.'],
      },
      {
        id: 'p2e-m13-code2',
        context: 'JSON Market Price Config Loader',
        title: 'Load `/data/market_prices.json` Key',
        prompt: 'Open `"/data/market_prices.json"` with `json.load(f)` and print `f"{data[\'market\']}: {data[\'items\'][\'yam\']}"`.',
        starterCode: `import json

# Load /data/market_prices.json and print market and yam price
`,
        expectedOutput: 'Mile 12: 1200',
        hint: '`with open("/data/market_prices.json", "r") as f: data = json.load(f)`.',
        hints: ['Use `json.load(f)`, not `json.loads(f)`.', 'Read nested `data["items"]["yam"]`.', 'Prints `Mile 12: 1200`.'],
      },
      {
        id: 'p2e-m13-code3',
        context: 'Virtual Sandbox Log Append Check',
        title: 'Write & Re-Read via `pathlib.Path`',
        prompt: 'Use `p = Path("/logs/gate.txt")`, call `p.write_text("ENTRY:08:00")`, then print `p.read_text()`.',
        starterCode: `from pathlib import Path

p = Path("/logs/gate.txt")
# Write "ENTRY:08:00" and print read_text()
`,
        expectedOutput: 'ENTRY:08:00',
        hint: '`p.write_text("ENTRY:08:00"); print(p.read_text())`.',
        hints: ['`Path.write_text()` saves text immediately.', '`Path.read_text()` returns the file contents.', 'Expect `ENTRY:08:00`.'],
      },
      {
        id: 'p2e-m13-code4',
        context: 'Notes File Line Counter',
        title: 'Count Lines with Context Manager `with`',
        prompt: 'Open `"/notes.txt"` in `"r"` mode and print the number of non-empty stripped lines.',
        starterCode: `with open("/notes.txt", "r") as f:
    # Count non-empty lines and print count
    pass`,
        expectedOutput: '2',
        hint: '`lines = [ln for ln in f if ln.strip()]; print(len(lines))`.',
        hints: ['Loop `for line in f:`.', 'Filter with `if line.strip():`.', 'Prints `2`.'],
      },
      {
        id: 'p2e-m13-code5',
        context: 'Safe Append History Preservation',
        title: 'Write Line 1 Then Append Line 2',
        prompt: 'Write `"A\\n"` to `"/logs/audit.txt"` using `"w"`, append `"B\\n"` using `"a"`, then read and print `",".join(f.read().splitlines())`.',
        starterCode: `with open("/logs/audit.txt", "w") as f:
    f.write("A\\n")

# Open again with "a" to write "B\\n", then read and print "A,B"
`,
        expectedOutput: 'A,B',
        hint: 'Reopen in `"a"` to write `"B\\n"`, then `"r"` -> `",".join(f.read().splitlines())`.',
        hints: ['Notice mode `"a"` keeps `"A"`.', 'Split lines with `.splitlines()`.', 'Prints `A,B`.'],
      },
      {
        id: 'p2e-m13-code6',
        context: 'JSON Indent Export Verification',
        title: 'Write & Reload Structured Dict',
        prompt: 'Dump `{"city": "Enugu", "ok": True}` to `"/logs/env.json"` via `json.dump(cfg, f)`, read it back with `json.load`, and print `loaded["city"]`.',
        starterCode: `import json

cfg = {"city": "Enugu", "ok": True}
# json.dump to /logs/env.json, then json.load and print loaded["city"]
`,
        expectedOutput: 'Enugu',
        hint: 'Write with `json.dump(cfg, f)`, read back with `json.load(f)`.',
        hints: ['Use `"w"` for `json.dump`, `"r"` for `json.load`.', 'Extract `loaded["city"]`.', 'Prints `Enugu`.'],
      },
    ],
    debugging: [
      {
        id: 'p2e-m13-dbg1',
        context: 'EOF Cursor Exhausted Re-Read Bug',
        title: 'Rewind File Pointer With `f.seek(0)`',
        prompt: 'Fix the second empty read on `"/README.md"` by calling `f.seek(0)` before the second read so both reads find text and print `True`.',
        buggyCode: `with open("/README.md", "r") as f:
    first = f.read()
    second = f.read()
print(len(first) > 0 and first == second)`,
        expectedOutput: 'True',
        hint: 'Insert `f.seek(0)` between line 2 and line 3.',
        hints: ['First `f.read()` advances pointer to EOF.', 'Rewind with `f.seek(0)`.', 'Prints `True`.'],
      },
      {
        id: 'p2e-m13-dbg2',
        context: 'Overwrite History Destructive Mode `"w"`',
        title: 'Fix `"w"` Wiping First Log Entry',
        prompt: 'Change the second `open()` mode from `"w"` to `"a"` so `"Entry 1"` is NOT erased before `"Entry 2"` is written.',
        buggyCode: `with open("/logs/hist.txt", "w") as f:
    f.write("Entry 1\\n")
with open("/logs/hist.txt", "w") as f:
    f.write("Entry 2\\n")
with open("/logs/hist.txt", "r") as f:
    print(len(f.read().splitlines()))`,
        expectedOutput: '2',
        hint: 'Change mode `"w"` on line 3 to `"a"`.',
        hints: ['Line 3 re-opened the file in truncate `"w"` mode.', 'Use append mode `"a"`.', 'Prints `2`.'],
      },
      {
        id: 'p2e-m13-dbg3',
        context: 'JSON `load` vs `loads` TypeError Bug',
        title: 'Switch `json.loads(f)` to `json.load(f)`',
        prompt: 'Replace `json.loads(f)` with `json.load(f)` to parse from the open file handle cleanly.',
        tracebackPreview: `TypeError: the JSON object must be str, bytes or bytearray, not TextIOWrapper`,
        buggyCode: `import json
with open("/data/market_prices.json", "r") as f:
    data = json.loads(f)
print(data["currency"])`,
        expectedOutput: 'NGN',
        hint: 'Call `json.load(f)` (without the `s`) when reading an open file handle.',
        hints: ['`loads` expects a string, `load` expects a file handle.', 'Remove `s` from `loads`.', 'Prints `NGN`.'],
      },
      {
        id: 'p2e-m13-dbg4',
        context: 'Nonexistent File Missing Exception Catch',
        title: 'Guard Missing File Read cleanly',
        prompt: 'Add `try ... except FileNotFoundError:` around opening `"/missing_file.txt"` and print `"MissingSafe"`.',
        tracebackPreview: `FileNotFoundError: [Errno 2] No such file or directory: '/missing_file.txt'`,
        buggyCode: `with open("/missing_file.txt", "r") as f:
    print(f.read())`,
        expectedOutput: 'MissingSafe',
        hint: 'Wrap in `try:` and `except FileNotFoundError: print("MissingSafe")`.',
        hints: ['Opening a missing file in `"r"` mode raises `FileNotFoundError`.', 'Catch it with `try/except FileNotFoundError:`.', 'Prints `MissingSafe`.'],
      },
    ],
  },

  // =========================================================================
  // M14: CLASSES & OBJECTS (12 MCQ, 5 Theory, 6 Coding, 4 Debugging)
  // =========================================================================
  {
    moduleId: 'p2-m14-classes-objects',
    mcq: [
      {
        id: 'p2e-m14-mcq1',
        context: 'Self Parameter Instance Binding Mechanics',
        prompt: 'Why must instance methods like `def deposit(self, amount):` take `self` as their first parameter?',
        options: [
          'Python automatically passes the specific object instance (`acct`) into `self` so attributes live per object',
          '`self` makes the method accessible without parentheses',
          '`self` turns all attributes into read-only constants',
          'Python shares one `balance` across all instances if `self` is used',
        ],
        correctIndex: 0,
        explanation: 'Calling `acct.deposit(500)` translates behind the scenes to `Account.deposit(acct, 500)`. `self` lets the method read and mutate that specific instance’s `self.balance`.',
        hints: ['`acct.deposit(500)` passes `acct` implicitly.', 'Distinguishes Chidi’s wallet from Ada’s wallet.', 'Binds instance reference!'],
      },
      {
        id: 'p2e-m14-mcq2',
        context: 'Shared Mutable Class Attribute Leak',
        prompt: 'If `class Club: members = []` defines `members` at CLASS level (not inside `__init__` as `self.members = []`), what goes wrong?',
        options: [
          'Every `Club` instance shares the SAME single `list`, so appending to Club A adds to Club B too!',
          'Python raises `TypeError` when appending to `members`',
          'Each instance gets an empty tuple automatically',
          'Only the first instance can read `members`',
        ],
        correctIndex: 0,
        explanation: 'Mutable objects assigned on the class body are shared across all instances! Per-object lists/dicts must ALWAYS be created inside `__init__` via `self.members = []`.',
        hints: ['Class attribute vs instance attribute.', 'Shared mutable list identity across instances.', 'Put `self.members = []` inside `__init__`!'],
      },
      {
        id: 'p2e-m14-mcq3',
        context: '__str__ vs __repr__ Display Choice',
        prompt: 'How do `__str__` and `__repr__` serve different audiences in a custom Python class?',
        options: [
          '`__str__` formats friendly text for `print(obj)`, while `__repr__` gives an unambiguous developer string for debugging/lists',
          '`__str__` runs on integers only, while `__repr__` runs on floats',
          '`__repr__` deletes object attributes after printing',
          'Both must return an `int` status code',
        ],
        correctIndex: 0,
        explanation: '`__str__` targets end-users (`print(student)`), while `__repr__` targets developers inspecting objects in containers (`[student]`) or tracebacks.',
        hints: ['Compare `print(obj)` vs `print([obj])`.', 'Human-friendly vs developer-unambiguous.', 'Define `__repr__` first as fallback if needed!'],
      },
      {
        id: 'p2e-m14-mcq4',
        context: 'Super Init Parent Attribute Setup',
        prompt: 'Inside subclass `class SavingsWallet(Wallet):`, why call `super().__init__(owner, balance)` inside its `__init__`?',
        options: [
          'Because overriding `__init__` skips the parent constructor unless `super().__init__` initializes parent attributes',
          '`super()` locks parent methods so they cannot run',
          'To delete parent methods cleanly',
          '`super()` converts the subclass into a `dict`',
        ],
        correctIndex: 0,
        explanation: 'Defining `__init__` on a subclass shadows the parent `__init__`. Calling `super().__init__(...)` ensures `Wallet` still sets up `self.owner` and `self.balance`.',
        hints: ['Parent attributes still need setting up.', 'Child `__init__` overrides parent `__init__`.', 'Delegate parent setup via `super()`!'],
      },
      {
        id: 'p2e-m14-mcq5',
        context: 'Inheritance vs Composition Relationship Rule',
        prompt: 'How should you model `Car` having an `Engine` (`Car` "has-a" `Engine`), compared to `Bus` being a `Vehicle` ("is-a")?',
        options: [
          'Use composition (`self.engine = Engine()`) for "has-a", and inheritance (`class Bus(Vehicle)`) for "is-a"',
          'Always inherit every component (`class Car(Engine, Wheel, Seat)`)',
          'Never write helper classes',
          'Inherit when objects share nothing',
        ],
        correctIndex: 0,
        explanation: 'Composition ("has-a", `self.engine = Engine()`) keeps components swappable and avoids brittle deep inheritance trees.',
        hints: ['Is a Car a kind of Engine? No — a Car HAS an Engine!', 'Ask "is-a" vs "has-a".', 'Composition for "has-a"!'],
      },
      {
        id: 'p2e-m14-mcq6',
        context: 'Dunder `__len__` Integration Benefit',
        prompt: 'Adding `def __len__(self): return len(self.items)` to `class Cart:` unlocks which standard Python syntax?',
        options: [
          '`len(cart)` and truthiness checks (`if cart:`) work naturally on custom `Cart` instances',
          '`cart.sort()` works automatically',
          '`cart + 5` multiplies prices by 5',
          '`isinstance(cart, int)` becomes `True`',
        ],
        correctIndex: 0,
        explanation: 'Dunder methods plug your classes directly into Python built-ins: `len(obj)` calls `obj.__len__()`, and if `__bool__` is absent, truthiness also consults `__len__()`.',
        hints: ['Think of built-in `len(x)`.', 'Python protocol methods double-underscore.', 'Powers `len(cart)` and `bool(cart)`!'],
      },
      {
        id: 'p2e-m14-mcq7',
        context: 'Property Encapsulation Guard Check',
        prompt: 'Why turn `price` into a `@property` with `@price.setter` instead of leaving `item.price` completely unguarded?',
        options: [
          'You keep simple `item.price` syntax while validating negatives (`if val < 0: raise ValueError`) automatically',
          'Properties delete negative numbers quietly without notice',
          'Setters run before `__init__` finishes',
          '`@property` forces callers to switch to `item.get_price()`',
        ],
        correctIndex: 0,
        explanation: '`@property` lets external code read/assign `item.price` naturally while running validation behind the scenes.',
        hints: ['Attribute syntax + validation!', 'No ugly `get_price()`/`set_price()` changes needed for callers.', 'Enforces invariants cleanly!'],
      },
      {
        id: 'p2e-m14-mcq8',
        context: 'Equality `__eq__` Default Identity Trap',
        prompt: 'Without defining `__eq__` on `class Coin: def __init__(self, v): self.v = v`, what is `Coin(50) == Coin(50)`?',
        options: ['False (compares memory identity unless `__eq__` is defined)', 'True', 'TypeError', '50'],
        correctIndex: 0,
        explanation: 'By default, custom objects compare by identity (`is`), so two separate `Coin(50)` instances are NOT equal until you implement `__eq__`.',
        hints: ['Two distinct instances in memory.', 'Default `object.__eq__` checks `self is other`.', 'Returns `False`!'],
      },
      {
        id: 'p2e-m14-mcq9',
        context: 'Staticmethod Utility Design Check',
        prompt: 'When should a method inside a class use `@staticmethod` instead of taking `self`?',
        options: [
          'When it belongs conceptually to the class namespace (e.g. `Wallet.is_valid_kobo(n)`) without needing `self` or `cls`',
          'When it needs to modify every instance’s `self.balance`',
          'Whenever the class uses inheritance',
          'Whenever the method returns `None`',
        ],
        correctIndex: 0,
        explanation: '`@staticmethod` groups a clean helper function inside the class without binding `self` or `cls`.',
        hints: ['Does it read `self.x` or `cls.x`?', 'Pure helper attached to class.', '`@staticmethod` takes no implicit argument!'],
      },
      {
        id: 'p2e-m14-mcq10',
        context: 'Runtime Subclass Check `isinstance`',
        prompt: 'If `class Bike(Vehicle): pass` and `b = Bike()`, what do `isinstance(b, Vehicle)` and `type(b) is Vehicle` return?',
        options: [
          '`isinstance(b, Vehicle)` is `True`, whereas `type(b) is Vehicle` is `False`',
          'Both return `False`',
          'Both return `True`',
          '`isinstance` returns `False` for subclasses',
        ],
        correctIndex: 0,
        explanation: '`isinstance()` respects inheritance chains ("is a Bike a Vehicle? Yes"), whereas `type(b) is Vehicle` checks exact concrete class identity (`Bike is Vehicle -> False`).',
        hints: ['Respecting inheritance vs exact type.', '`isinstance` follows base classes.', 'Use `isinstance()` in Python!'],
      },
      {
        id: 'p2e-m14-mcq11',
        context: 'Polymorphism Duck Typing Benefit',
        prompt: 'If `SMSAlert` and `EmailAlert` both define `.send(msg)` without even sharing a base class, what lets `for ch in [SMSAlert(), EmailAlert()]: ch.send("Hi")` succeed?',
        options: ['Duck typing & polymorphism — Python cares that each object supports `.send()`', 'Compile-time interface inheritance', 'Static type casting', 'Decorator wrapping'],
        correctIndex: 0,
        explanation: 'Python polymorphism operates via duck typing: any object providing the expected `.send(msg)` method works interchangeably in the loop.',
        hints: ['"If it walks like a duck and quacks like a duck..."', 'Same method signature across different classes.', 'Polymorphism!'],
      },
      {
        id: 'p2e-m14-mcq12',
        context: 'Constructor Return Value Constraint',
        prompt: 'What must `__init__` ALWAYS return in Python?',
        options: ['Nothing (`None`) — returning any non-`None` value raises `TypeError`', 'Always `return self`', 'A `dict` of attributes', 'A boolean `True`'],
        correctIndex: 0,
        explanation: '`__init__` initializes an already-created object `self`; returning anything other than `None` triggers `TypeError: __init__() should return None`.',
        hints: ['Notice `__init__` mutates `self` rather than returning it.', 'What happens if you `return self` in `__init__`?', 'Always returns `None`!'],
      },
    ],
    theory: [
      {
        id: 'p2e-m14-th1',
        context: 'Bank Branch Class vs Instance Data Architecture',
        prompt: 'Distinguish class attributes from instance attributes and explain the shared-list pitfall.',
        keyPoints: ['Class attributes (defined directly inside `class`) are shared by all instances (good for constants like `bank_name`).', 'Instance attributes (set via `self.x = ...` in `__init__`) belong strictly to that individual object.', 'Placing a mutable `[]` or `{}` at class level causes all instances to accidentally share and corrupt the same collection.'],
        modelAnswer: 'Class attributes belong to the blueprint and are shared across every object, ideal for constants. Instance attributes assigned on `self` inside `__init__` are private to each object. Defining `items = []` on the class shares one list globally across all objects—always initialise mutable defaults inside `__init__`.',
        hints: ['Give examples of safe vs unsafe class attributes.', 'Explain `self.x` binding in `__init__`.', 'Mention shared mutable `[]` trap.'],
      },
      {
        id: 'p2e-m14-th2',
        context: 'Transport Fleet Inheritance vs Composition Choice',
        prompt: 'Compare inheritance ("is-a") and composition ("has-a") with Nigerian domain examples.',
        keyPoints: ['Inheritance (`class ElectricBus(Bus):`): child specialises parent behaviour and reuses methods via `super()`.', 'Composition (`class Order: self.customer = Customer(...)`): object contains collaborating helper objects cleanly.', 'Favour composition when combining independent parts to prevent rigid inheritance hierarchies.'],
        modelAnswer: 'Use inheritance when subtype truly IS a specialised parent (e.g. `ExpressTrain(Train)`). Use composition when an object HAS components (e.g. `SchoolPortal` has a `StudentRoster` and `GradeBook`), making each part easy to swap or test independently.',
        hints: ['"is-a" vs "has-a" distinction.', 'Cite concrete examples of each.', 'Why favour composition for decoupled components?'],
      },
      {
        id: 'p2e-m14-th3',
        context: 'Object Protocol Dunder Design Principles',
        prompt: 'Explain how Python’s dunder methods (`__str__`, `__repr__`, `__len__`, `__eq__`) integrate custom objects with built-in syntax.',
        keyPoints: ['`__str__` powers `print(obj)` and `str(obj)` cleanly.', '`__repr__` powers debugging displays and `repr([obj])`.', '`__len__` enables `len(obj)` and default truthiness.', '`__eq__` enables value comparison via `a == b` rather than memory-address checks.'],
        modelAnswer: 'Dunder ("double underscore") methods let custom classes speak native Python protocols: `print(obj)` calls `__str__`, containers call `__repr__`, `len(obj)` delegates to `__len__`, and `==` calls `__eq__` instead of checking raw memory addresses.',
        hints: ['Name what built-in expression triggers each dunder.', 'Distinguish `__str__` from `__repr__`.', 'Mention value equality in `__eq__`.'],
      },
      {
        id: 'p2e-m14-th4',
        context: 'Wallet Negative Balance Validation Refactor',
        prompt: 'Explain why refactoring a public `wallet.balance` attribute into `@property` preserves backward compatibility.',
        keyPoints: ['Callers keep reading `wallet.balance` and setting `wallet.balance = 500` with identical syntax.', 'Inside `@balance.setter`, validation rules reject negative values immediately.', 'Avoids hunting down hundreds of call sites to rewrite them as `.get_balance()`.'],
        modelAnswer: 'Unlike explicit `.get_balance()`/`set_balance()` methods that break existing callers, `@property` lets callers continue writing `wallet.balance` normally while running hidden getter/setter validation whenever the attribute is accessed or assigned.',
        hints: ['API stability for existing callers.', 'Validation inside `@x.setter`.', 'Compare to rewriting callers to `.set_x()`.'],
      },
      {
        id: 'p2e-m14-th5',
        context: 'Alert Notification Polymorphism Principle',
        prompt: 'Explain polymorphism in Python and why `def notify_all(channels): for c in channels: c.send(...)` works without `if isinstance(...)` chains.',
        keyPoints: ['Polymorphism allows different classes to share a uniform method interface (e.g. `.send(msg)`).', 'Adding a new class like `WhatsAppAlert` requires zero edits to `notify_all()`.', 'Avoids fragile `if/elif isinstance` branching across the codebase.'],
        modelAnswer: 'Polymorphism lets objects of different classes answer the same `.send(msg)` message in their own way. `notify_all()` simply calls `c.send()` without checking object types, so adding a brand-new `WhatsAppAlert` class requires no changes to existing dispatch code.',
        hints: ['Uniform interface across multiple classes.', 'Contrast with `if type == ... elif ...`.', 'Extensibility benefit.'],
      },
    ],
    coding: [
      {
        id: 'p2e-m14-code1',
        context: 'Prepaid Meter Class Deposit Counter',
        title: 'Define `Meter` With `__init__` & Method',
        prompt: 'Create `class Meter:` storing `self.owner` and `self.units = 0`, add `top_up(self, u)` increasing `self.units`, create `m = Meter("Amina")`, call `m.top_up(25)`, and print `f"{m.owner}:{m.units}"`.',
        starterCode: `class Meter:
    # Add __init__(self, owner) and top_up(self, u)
    pass

m = Meter("Amina")
m.top_up(25)
print(f"{m.owner}:{m.units}")`,
        expectedOutput: 'Amina:25',
        hint: 'Set `self.owner = owner; self.units = 0` inside `__init__`, and `self.units += u` in `top_up`.',
        hints: ['Do not forget `self` on both methods.', 'Initialise `self.units = 0`.', 'Outputs `Amina:25`.'],
      },
      {
        id: 'p2e-m14-code2',
        context: 'Classroom Book `__str__` Display Card',
        title: 'Implement `__str__` Dunder Formatting',
        prompt: 'Define `class Book:` with `title` and `pages`, implement `__str__(self)` returning `f"{self.title} ({self.pages}p)"`, then print `Book("Biology", 210)`.',
        starterCode: `class Book:
    def __init__(self, title, pages):
        self.title = title
        self.pages = pages

    # Implement __str__(self)

print(Book("Biology", 210))`,
        expectedOutput: 'Biology (210p)',
        hint: '`def __str__(self): return f"{self.title} ({self.pages}p)"`.',
        hints: ['`print(obj)` calls `obj.__str__()`.', 'Return the formatted string from `__str__` (do NOT call `print` inside `__str__`).', 'Outputs `Biology (210p)`.'],
      },
      {
        id: 'p2e-m14-code3',
        context: 'Playlist `__len__` Integration',
        title: 'Support `len()` on Custom Container Class',
        prompt: 'Complete `class Playlist:` with `self.tracks = list(tracks)` and `__len__(self)` so `print(len(Playlist(["A", "B", "C"])))` prints `3`.',
        starterCode: `class Playlist:
    def __init__(self, tracks):
        self.tracks = list(tracks)

    # Implement __len__(self)

print(len(Playlist(["A", "B", "C"])))`,
        expectedOutput: '3',
        hint: '`def __len__(self): return len(self.tracks)`.',
        hints: ['`len(p)` invokes `p.__len__()`.', 'Return an integer count.', 'Outputs `3`.'],
      },
      {
        id: 'p2e-m14-code4',
        context: 'Savings Account Subclass With `super()`',
        title: 'Override Method via `super()` Inheritance',
        prompt: 'Extend `Wallet` with `class BonusWallet(Wallet):` whose `tag()` returns `super().tag() + "+VIP"`. Print `BonusWallet("Ada").tag()`.',
        starterCode: `class Wallet:
    def __init__(self, owner):
        self.owner = owner

    def tag(self):
        return self.owner

class BonusWallet(Wallet):
    # Override tag(self) using super().tag() + "+VIP"
    pass

print(BonusWallet("Ada").tag())`,
        expectedOutput: 'Ada+VIP',
        hint: 'Inside `BonusWallet`: `def tag(self): return super().tag() + "+VIP"`.',
        hints: ['Call parent implementation with `super().tag()`.', 'Concatenate `"+VIP"`.', 'Outputs `Ada+VIP`.'],
      },
      {
        id: 'p2e-m14-code5',
        context: 'Delivery Truck Composition Container',
        title: 'Model "Has-a" Engine Composition',
        prompt: 'Create `Engine` with `hp`, pass an `Engine(140)` into `Truck("Lagos", Engine(140))`, and print `f"{t.city}-{t.engine.hp}"`.',
        starterCode: `class Engine:
    def __init__(self, hp):
        self.hp = hp

class Truck:
    # Store self.city and self.engine
    pass

t = Truck("Lagos", Engine(140))
print(f"{t.city}-{t.engine.hp}")`,
        expectedOutput: 'Lagos-140',
        hint: '`def __init__(self, city, engine): self.city = city; self.engine = engine`.',
        hints: ['Composition stores collaborator inside `self.engine`.', 'Read `t.engine.hp`.', 'Outputs `Lagos-140`.'],
      },
      {
        id: 'p2e-m14-code6',
        context: 'Ticket Value Equality Dunder Check',
        title: 'Implement `__eq__` Value Comparison',
        prompt: 'Implement `__eq__(self, other)` on `Ticket` comparing `self.code == other.code` so `print(Ticket("X9") == Ticket("X9"))` prints `True`.',
        starterCode: `class Ticket:
    def __init__(self, code):
        self.code = code

    # Implement __eq__(self, other)

print(Ticket("X9") == Ticket("X9"))`,
        expectedOutput: 'True',
        hint: '`def __eq__(self, other): return isinstance(other, Ticket) and self.code == other.code`.',
        hints: ['Default object equality compares identity (`is`).', 'Override `__eq__(self, other)` to compare `.code`.', 'Outputs `True`.'],
      },
    ],
    debugging: [
      {
        id: 'p2e-m14-dbg1',
        context: 'Shared Class List Basket Contamination',
        title: 'Move Mutable Class List Into `__init__`',
        prompt: 'Fix `Basket` so `b1 = Basket()` and `b2 = Basket()` do NOT share the same `items` list, printing `1 0`.',
        buggyCode: `class Basket:
    items = []
    def add(self, x):
        self.items.append(x)

b1 = Basket()
b2 = Basket()
b1.add("Yam")
print(len(b1.items), len(b2.items))`,
        expectedOutput: '1 0',
        hint: 'Replace class attribute `items = []` with `def __init__(self): self.items = []`.',
        hints: ['Class-level `items = []` is shared by every `Basket`.', 'Create `self.items = []` inside `__init__`.', 'Expect `1 0`.'],
      },
      {
        id: 'p2e-m14-dbg2',
        context: 'Missing `self` Parameter Method Crash',
        title: 'Add Missing `self` to Method Signature',
        prompt: 'Fix `TypeError` when calling `s.greet()` by adding `self` to `greet`.',
        tracebackPreview: `TypeError: Student.greet() takes 0 positional arguments but 1 was given`,
        buggyCode: `class Student:
    def __init__(self, name):
        self.name = name
    def greet():
        return f"Hi {self.name}"

s = Student("Chidi")
print(s.greet())`,
        expectedOutput: 'Hi Chidi',
        hint: 'Change `def greet():` to `def greet(self):`.',
        hints: ['Python automatically passes `s` as arg 1.', 'Add `self` inside parentheses.', 'Outputs `Hi Chidi`.'],
      },
      {
        id: 'p2e-m14-dbg3',
        context: 'Missing `super().__init__` Subclass Crash',
        title: 'Call `super().__init__` in Child Class',
        prompt: 'Fix `AttributeError: \'Manager\' object has no attribute \'name\'` by calling `super().__init__(name)` inside `Manager.__init__`.',
        tracebackPreview: `AttributeError: 'Manager' object has no attribute 'name'`,
        buggyCode: `class Staff:
    def __init__(self, name):
        self.name = name

class Manager(Staff):
    def __init__(self, name, dept):
        self.dept = dept

m = Manager("Tolu", "ICT")
print(m.name, m.dept)`,
        expectedOutput: 'Tolu ICT',
        hint: 'Add `super().__init__(name)` as first line inside `Manager.__init__`.',
        hints: ['`Manager.__init__` overrode `Staff.__init__`.', 'Delegate `name` initialisation via `super().__init__(name)`.', 'Expect `Tolu ICT`.'],
      },
      {
        id: 'p2e-m14-dbg4',
        context: 'Constructor Returning String Instead of None Bug',
        title: 'Remove Non-None Return From `__init__`',
        prompt: 'Remove the invalid `return self.label` inside `__init__` and move it to `__str__` so printing `Badge("Gold")` outputs `"Gold"`.',
        tracebackPreview: `TypeError: __init__() should return None, not 'str'`,
        buggyCode: `class Badge:
    def __init__(self, label):
        self.label = label
        return self.label

print(Badge("Gold"))`,
        expectedOutput: 'Gold',
        hint: 'Delete `return self.label` from `__init__` and define `def __str__(self): return self.label`.',
        hints: ['`__init__` must never return a value.', 'Add `def __str__(self): return self.label`.', 'Prints `Gold`.'],
      },
    ],
  },

  // =========================================================================
  // M15: pip PACKAGE MANAGER (12 MCQ, 5 Theory, 6 Terminal/Python, 4 Debugging)
  // =========================================================================
  {
    moduleId: 'p2-m15-pip',
    mcq: [
      {
        id: 'p2e-m15-mcq1',
        context: 'Stdlib vs PyPI Package Split Check',
        prompt: 'Which of these packages is ALREADY built into Python’s standard library (no `pip install` required)?',
        options: ['`json` and `datetime`', '`requests` and `pandas`', '`numpy` and `beautifulsoup4`', '`fastapi` and `pytest`'],
        correctIndex: 0,
        explanation: 'Modules like `json`, `csv`, `re`, `datetime`, `math`, `statistics`, and `pathlib` ship bundled inside Python! Third-party libraries like `requests`, `numpy`, and `pandas` come from PyPI via `pip`.',
        hints: ['Separate built-in stdlib from PyPI.', 'Think about `import json` on day one.', '`json` and `datetime` are stdlib!'],
      },
      {
        id: 'p2e-m15-mcq2',
        context: 'Requirements Pin Freeze Workflow',
        prompt: 'What does running `pip freeze > requirements.txt` accomplish before handing code to a teammate?',
        options: [
          'Writes exact installed package names and versions (`requests==2.32.3`) into `requirements.txt` for reproducible installs',
          'Uninstalls unused packages automatically',
          'Uploads source code to PyPI',
          'Upgrades every package to its latest beta version',
        ],
        correctIndex: 0,
        explanation: '`pip freeze` outputs pinned `package==version` lines so anyone can recreate your exact tested environment via `pip install -r requirements.txt`.',
        hints: ['Exact reproducible snapshots.', 'Look at `requirements.txt` lines.', 'Captures `name==version` pairs!'],
      },
      {
        id: 'p2e-m15-mcq3',
        context: 'Wrong-Interpreter Pip Trap (`python -m pip`)',
        prompt: 'Why is running `python -m pip install pandas` often safer than plain `pip install pandas` when multiple Pythons are installed?',
        options: [
          'It guarantees `pip` installs into the EXACT same Python interpreter you use when running `python script.py`',
          '`python -m pip` bypasses internet connectivity checks',
          'Plain `pip` only works on Linux',
          '`python -m pip` skips downloading dependencies',
        ],
        correctIndex: 0,
        explanation: 'If your PATH points `pip` at Python 3.10 while `python` runs Python 3.12 (or a `.venv`), `python -m pip` guarantees both match.',
        hints: ['Prevents `ModuleNotFoundError` right after installing!', 'Links `pip` directly to the active `python` binary.', 'Ensures matching interpreter!'],
      },
      {
        id: 'p2e-m15-mcq4',
        context: 'Import Name vs Package Name Mismatch',
        prompt: 'You run `pip install beautifulsoup4` to parse web HTML. What module name do you actually `import` in Python code?',
        options: [`from bs4 import BeautifulSoup`, `import beautifulsoup4`, `import soup4`, `import bs4_html`],
        correctIndex: 0,
        explanation: 'A PyPI distribution name (`beautifulsoup4`, `pillow`, `scikit-learn`) sometimes differs from its Python import name (`bs4`, `PIL`, `sklearn`).',
        hints: ['PyPI name vs import name!', 'Short 3-character module name.', '`from bs4 import BeautifulSoup`!'],
      },
      {
        id: 'p2e-m15-mcq5',
        context: 'Breaking Major Upgrade Pinning Guard',
        prompt: 'In `requirements.txt`, what does `pandas>=2.2,<3.0` mean?',
        options: [
          'Allow any version from `2.2.0` up to `2.x`, while blocking breaking `3.0` major releases',
          'Install both pandas 2 and pandas 3 simultaneously',
          'Downgrade pandas below `2.2`',
          'Uninstall pandas if version `2.2` is found',
        ],
        correctIndex: 0,
        explanation: 'Bounded version ranges (`>=2.2,<3.0` or `~=2.2.0`) accept safe patches/minor updates while protecting apps from breaking major-version rewrites.',
        hints: ['Notice `<3.0` upper bound.', 'Semantic versioning: MAJOR.MINOR.PATCH.', 'Permits 2.x updates without 3.0 breakage!'],
      },
      {
        id: 'p2e-m15-mcq6',
        context: 'Transitive Dependencies Inspection Command',
        prompt: 'Which command displays a package’s installed version, summary, license, AND the packages it depends on (`Requires: ...`)?',
        options: [`pip show pandas`, `pip list --tree-off`, `pip import pandas`, `pip get pandas`],
        correctIndex: 0,
        explanation: '`pip show <pkg>` prints metadata including `Version`, `Location`, `Requires` (dependencies), and `Required-by`.',
        hints: ['Displays package metadata card.', 'Verb to inspect one installed package.', '`pip show <name>`!'],
      },
      {
        id: 'p2e-m15-mcq7',
        context: 'PyPI Security Typosquatting Check',
        prompt: 'Before typing `pip install <pkg>`, why double-check spelling (`requests` vs `reqeusts`)?',
        options: [
          'Malicious actors upload fake "typosquatted" packages with nearly identical names on public registries',
          'PyPI silently installs the closest spelling anyway',
          'Misspelled packages wipe Python itself',
          '`pip` converts misspelled names to stdlib modules',
        ],
        correctIndex: 0,
        explanation: 'Supply-chain typosquatting tricks hurried developers into running `setup.py` / install scripts from look-alike package names.',
        hints: ['Supply-chain hygiene.', 'One swapped letter in a famous package name.', 'Verify official PyPI package spelling!'],
      },
      {
        id: 'p2e-m15-mcq8',
        context: 'Batch Install From Manifest Command',
        prompt: 'Which command installs every library listed inside a project’s `requirements.txt` file at once?',
        options: [
          '`pip install -r requirements.txt`',
          '`pip read requirements.txt`',
          '`pip install requirements.txt`',
          '`pip freeze requirements.txt`',
        ],
        correctIndex: 0,
        explanation: 'Passing `-r` (requirements file) instructs `pip install` to read each line from `requirements.txt` rather than looking for a PyPI package literally named `"requirements.txt"`.',
        hints: ['Forgetting `-r` searches PyPI for a package called `requirements.txt`!', 'Flag `-r` stands for requirements.', '`pip install -r requirements.txt`!'],
      },
      {
        id: 'p2e-m15-mcq9',
        context: 'Exact Version Pin Installation Syntax',
        prompt: 'How do you ask `pip` to install SPECIFICALLY `numpy` version `2.1.3`?',
        options: [
          '`pip install numpy==2.1.3`',
          '`pip install numpy=2.1.3`',
          '`pip install numpy@2.1.3`',
          '`pip upgrade numpy 2.1.3`',
        ],
        correctIndex: 0,
        explanation: 'Double equals (`==`) specifies an exact version pin; single `=` raises a syntax error in `pip install`.',
        hints: ['Single `=` vs double `==`.', 'Same syntax used in `pip freeze`.', '`pip install numpy==2.1.3`!'],
      },
      {
        id: 'p2e-m15-mcq10',
        context: 'Force Latest Version Upgrade Flag',
        prompt: 'If `rich` is already installed at `12.0`, what happens if you run plain `pip install rich` vs `pip install --upgrade rich`?',
        options: [
          'Plain `pip install rich` stops with "Requirement already satisfied"; `--upgrade` fetches the newer release',
          'Plain `pip install` always upgrades automatically',
          '`--upgrade` deletes all other packages first',
          '`--upgrade` pins version `1.0.0`',
        ],
        correctIndex: 0,
        explanation: '`pip install` is satisfied if any version is already present unless `-U` / `--upgrade` is passed.',
        hints: ['How do you tell `pip` to fetch newer versions?', 'Flag `-U` or `--upgrade`.', 'Plain install stays at satisfied version!'],
      },
      {
        id: 'p2e-m15-mcq11',
        context: 'Clean Package Removal Confirmation',
        prompt: 'How do you remove an unwanted third-party library without confirming `y` interactively in scripts?',
        options: [`pip uninstall -y flask`, `pip delete flask`, `pip remove --force flask`, `rm -rf flask`],
        correctIndex: 0,
        explanation: '`pip uninstall -y <package>` removes the library cleanly without halting for `[y/N]` input.',
        hints: ['Standard removal command `pip uninstall`.', 'Non-interactive yes flag `-y`.', '`pip uninstall -y flask`!'],
      },
      {
        id: 'p2e-m15-mcq12',
        context: 'Pillow Image Package Import Gotcha',
        prompt: 'After running `pip install pillow`, why does `import pillow` raise `ModuleNotFoundError`?',
        options: [
          'Pillow keeps its legacy Python module name `PIL` (`from PIL import Image`)',
          'Pillow is Python 2 only',
          'You must restart the computer after installing Pillow',
          'Pillow is part of `math`',
        ],
        correctIndex: 0,
        explanation: 'Just like `beautifulsoup4` imports as `bs4`, `pillow` imports as `PIL` for backwards compatibility with the classic Python Imaging Library.',
        hints: ['Check PyPI name vs import name!', 'PIL = Python Imaging Library.', '`from PIL import Image`!'],
      },
    ],
    theory: [
      {
        id: 'p2e-m15-th1',
        context: 'School Workstation Standard vs Third-Party Split',
        prompt: 'Explain the relationship between Python’s Standard Library, PyPI, and `pip`.',
        keyPoints: ['Standard Library (`json`, `csv`, `re`, `datetime`) ships built-in with every Python install ("batteries included").', 'PyPI (Python Package Index) is the public catalogue hosting hundreds of thousands of community packages (`numpy`, `pandas`, `requests`, `fastapi`).', '`pip` is the official command-line installer connecting Python to PyPI to fetch, upgrade, list, and uninstall packages and their dependencies.'],
        modelAnswer: 'Python includes a rich Standard Library (`datetime`, `re`, `json`) out of the box. Additional community tools like `pandas`, `requests`, and `beautifulsoup4` live on PyPI (the Python Package Index), and `pip` is the CLI package manager that downloads and tracks them along with their dependencies.',
        hints: ['Cover stdlib, PyPI, and `pip`.', 'Name examples in stdlib vs PyPI.', 'Explain transitive dependencies.'],
      },
      {
        id: 'p2e-m15-th2',
        context: 'Reproducible Lab Assignment Setup',
        prompt: 'Why should every serious Python repository include a pinned `requirements.txt` file?',
        keyPoints: ['Prevents "works on my laptop" version drift when libraries introduce breaking changes.', 'Documents exact dependencies needed (`pip freeze > requirements.txt`).', 'Enables single-command setup (`pip install -r requirements.txt`) for teammates, graders, and deployment servers.'],
        modelAnswer: 'Without `requirements.txt`, teammates don’t know which packages to install or might pull a newer breaking version months later. Generating `requirements.txt` via `pip freeze` locks tested versions so anyone can rebuild the exact environment in one command.',
        hints: ['Reproducibility across machines & time.', 'Commands to create & consume `requirements.txt`.', 'Compare unpinned vs pinned versions.'],
      },
      {
        id: 'p2e-m15-th3',
        context: 'Transitive Dependency Chain Risk',
        prompt: 'What is a transitive dependency, and why can installing just ONE library (`pandas`) pull in four other packages?',
        keyPoints: ['Packages reuse other packages internally (e.g. `pandas` depends on `numpy` and `python-dateutil`).', 'When you install `pandas`, `pip` resolves and installs its dependency tree automatically.', 'Pinning helps resolve diamond version conflicts cleanly.'],
        modelAnswer: 'A transitive dependency is a helper library required by the library you asked for—for instance, `pandas` depends on `numpy` and `tzdata`. `pip` walks the dependency graph automatically to install compatible versions of everything needed.',
        hints: ['Direct vs indirect (transitive) dependency.', 'Cite `pandas -> numpy`.', 'Why `pip show` lists `Requires`.'],
      },
      {
        id: 'p2e-m15-th4',
        context: 'Multi-Python `python -m pip` Rule',
        prompt: 'Explain how `ModuleNotFoundError: No module named "requests"` happens even right after `pip install requests` succeeds, and how to fix it.',
        keyPoints: ['The machine has multiple Python installations (e.g. system Python 3.11 + project `.venv`).', 'Bare `pip` installed `requests` into Interpreter A while the IDE runs Interpreter B.', 'Fix: always invoke `python -m pip install requests` using the active interpreter!'],
        modelAnswer: 'This happens when `pip` points to a different Python installation than the `python` command or editor interpreter running your script. Running `python -m pip install requests` ensures the package installs strictly into the exact interpreter executing your code.',
        hints: ['Two interpreters on one PC.', 'Mismatch between `pip` and active `python`.', 'Solution: `python -m pip ...`.'],
      },
      {
        id: 'p2e-m15-th5',
        context: 'Package Vetting & Open-Source Hygiene',
        prompt: 'List three safety checks a developer should perform before running `pip install` on an unfamiliar package.',
        keyPoints: ['Verify exact PyPI spelling to avoid typosquatting.', 'Check active maintenance, recent releases, and clear GitHub/PyPI documentation.', 'Inspect transitive dependencies and open-source license compatibility.'],
        modelAnswer: 'First verify exact spelling against official docs to dodge typosquatting; second check PyPI metadata (recent releases, maintainer history, community usage); third inspect dependencies (`pip show`) and license terms before adding it to `requirements.txt`.',
        hints: ['Typosquatting check.', 'Maintenance/popularity.', 'Dependencies & licensing.'],
      },
    ],
    coding: [
      {
        id: 'p2e-m15-code1',
        context: 'Terminal Drill: Safe Module Pip Install',
        title: 'Terminal Command: Safe Interpreter Install',
        prompt: 'Type the command that guarantees `requests` is installed into your active `python` interpreter (`python -m pip ...`).',
        practiceKind: 'terminal',
        starterCode: 'python -m pip install requests',
        expectedOutput: 'TERMINAL_MATCH',
        hint: 'Use `python -m pip install requests`.',
        hints: ['Start with `python -m pip`.', 'Include action `install`.', 'Target package `requests`.'],
        terminalSpec: {
          acceptedPrefixes: ['python -m pip install', 'python3 -m pip install'],
          requiredTokens: ['requests'],
          sampleCommand: 'python -m pip install requests',
        },
      },
      {
        id: 'p2e-m15-code2',
        context: 'Terminal Drill: Batch Install Manifest',
        title: 'Terminal Command: Install From `requirements.txt`',
        prompt: 'Write the `pip` command that reads and installs every pinned package inside `requirements.txt`.',
        practiceKind: 'terminal',
        starterCode: 'pip install -r requirements.txt',
        expectedOutput: 'TERMINAL_MATCH',
        hint: 'Remember the `-r` flag before `requirements.txt`.',
        hints: ['Use `pip install`.', 'Pass `-r` before the filename.', 'Target `requirements.txt`.'],
        terminalSpec: {
          acceptedPrefixes: ['pip install -r', 'python -m pip install -r', 'python3 -m pip install -r'],
          requiredTokens: ['-r', 'requirements.txt'],
          sampleCommand: 'pip install -r requirements.txt',
        },
      },
      {
        id: 'p2e-m15-code3',
        context: 'Terminal Drill: Exact Version Pin Install',
        title: 'Terminal Command: Pin Exact `pandas==2.2.3`',
        prompt: 'Write the command to install exact version `2.2.3` of `pandas`.',
        practiceKind: 'terminal',
        starterCode: 'pip install pandas==2.2.3',
        expectedOutput: 'TERMINAL_MATCH',
        hint: 'Use double equals: `pip install pandas==2.2.3`.',
        hints: ['Command starts with `pip install` (or `python -m pip install`).', 'No spaces around `==`.', 'Pin `pandas==2.2.3`.'],
        terminalSpec: {
          acceptedPrefixes: ['pip install', 'python -m pip install'],
          requiredTokens: ['pandas==2.2.3'],
          sampleCommand: 'pip install pandas==2.2.3',
        },
      },
      {
        id: 'p2e-m15-code4',
        context: 'Terminal Drill: Upgrade Existing Library',
        title: 'Terminal Command: Upgrade `numpy` With `--upgrade`',
        prompt: 'Write the `pip` command to upgrade an already-installed `numpy` package to its latest version.',
        practiceKind: 'terminal',
        starterCode: 'pip install --upgrade numpy',
        expectedOutput: 'TERMINAL_MATCH',
        hint: 'Pass `--upgrade` (or `-U`) to `pip install`.',
        hints: ['Start with `pip install`.', 'Add `--upgrade` flag.', 'Target `numpy`.'],
        terminalSpec: {
          acceptedPrefixes: ['pip install', 'python -m pip install'],
          requiredTokens: ['--upgrade', 'numpy'],
          sampleCommand: 'pip install --upgrade numpy',
        },
      },
      {
        id: 'p2e-m15-code5',
        context: 'Requirements Spec Parser Helper',
        title: 'Parse `package==version` Lines in Python',
        prompt: 'Given `req = "requests==2.32.3\\nnumpy==2.1.3"`, split by lines and `==` to print a dict `{"requests": "2.32.3", "numpy": "2.1.3"}`.',
        starterCode: `req = "requests==2.32.3\\nnumpy==2.1.3"
# Split lines on "==" and print dict of name -> version
`,
        expectedOutput: "{'requests': '2.32.3', 'numpy': '2.1.3'}",
        hint: '`print(dict(line.split("==") for line in req.splitlines()))`.',
        hints: ['Use `req.splitlines()`.', 'Split each line on `"=="`.', 'Build and print dictionary.'],
      },
      {
        id: 'p2e-m15-code6',
        context: 'Version Tuple Comparison Check',
        title: 'Compare Semantic Versions Numerically',
        prompt: 'Convert `"2.10.1"` and `"2.9.4"` into tuples of ints `[int(x) for x in v.split(".")]` and print `tuple("2.10.1") > tuple("2.9.4")` properly as `True` (why string `"2.10" < "2.9"` fails!).',
        starterCode: `def parse_ver(s):
    # Return tuple of ints
    pass

print(parse_ver("2.10.1") > parse_ver("2.9.4"))`,
        expectedOutput: 'True',
        hint: '`return tuple(int(x) for x in s.split("."))`.',
        hints: ['Remember string `"10" < "9"` alphabetically!', 'Convert each dot segment with `int(x)`.', 'Returns `True`.'],
      },
    ],
    debugging: [
      {
        id: 'p2e-m15-dbg1',
        context: 'BS4 Import Name Mismatch Fix',
        title: 'Fix PyPI `beautifulsoup4` Import Name',
        prompt: 'Fix `ModuleNotFoundError: No module named "beautifulsoup4"` by importing `BeautifulSoup` from `bs4` instead and printing `"TagCount:1"`.',
        tracebackPreview: `ModuleNotFoundError: No module named 'beautifulsoup4'`,
        buggyCode: `from beautifulsoup4 import BeautifulSoup
soup = BeautifulSoup("<h1>Hello</h1>")
print("TagCount:" + str(len(soup.find_all("h1"))))`,
        expectedOutput: 'TagCount:1',
        hint: 'Change `from beautifulsoup4` to `from bs4`.',
        hints: ['PyPI package name is `beautifulsoup4`, import name is `bs4`.', 'Fix line 1.', 'Expect `TagCount:1`.'],
      },
      {
        id: 'p2e-m15-dbg2',
        context: 'String Version Compare Ordering Trap',
        title: 'Fix Lexicographical `"2.10" < "2.2"` Bug',
        prompt: 'Replace raw string comparison `"2.10" >= "2.2"` (which falsely evaluates to `False`!) with integer version tuples so `True` prints.',
        buggyCode: `installed = "2.10"
required = "2.2"
print(installed >= required)`,
        expectedOutput: 'True',
        hint: 'Compare `[int(p) for p in installed.split(".")] >= [int(p) for p in required.split(".")]`.',
        hints: ['`"2.10" < "2.2"` as strings because `"1" < "2"`.', 'Split by `"."` and cast parts to `int`.', 'Expect `True`.'],
      },
      {
        id: 'p2e-m15-dbg3',
        context: 'Requirements Parser Blank & Comment Guard',
        title: 'Skip Comments (`#`) in `requirements.txt`',
        prompt: 'Filter out `# comment` and empty lines before splitting `==` so `Name:2.2.3` prints without `ValueError: not enough values to unpack`.',
        tracebackPreview: `ValueError: not enough values to unpack (expected 2, got 1)`,
        buggyCode: `lines = ["# Data tools", "", "pandas==2.2.3"]
pairs = [ln.split("==") for ln in lines]
print(":".join(pairs[0]))`,
        expectedOutput: 'pandas:2.2.3',
        hint: 'Add `if ln.strip() and not ln.strip().startswith("#")` in the comprehension.',
        hints: ['Skip blank lines and `#` comments.', 'Only `"pandas==2.2.3"` remains.', 'Prints `pandas:2.2.3`.'],
      },
      {
        id: 'p2e-m15-dbg4',
        context: 'Duplicate Dependency Name Deduplication Bug',
        title: 'Fix Version Pin Overwrite Dict Order',
        prompt: 'Parse lines in order keeping only the package name before `==` cleanly into a dict so `len(deps)` prints `2` instead of crashing on `>=` vs `==`.',
        buggyCode: `reqs = ["requests==2.32.3", "numpy>=2.0.0"]
deps = {r.split("==")[0]: r for r in reqs}
print("numpy" in deps and "requests" in deps, len(deps))`,
        expectedOutput: 'True 2',
        hint: 'Use `import re; name = re.split(r"[=<>!~]+", r)[0]` so both `==` and `>=` extract the clean package name!',
        hints: ['`"numpy>=2.0.0".split("==")[0]` leaves the entire string as key!', 'Split on `[=<>!~]+` with `re`.', 'Prints `True 2`.'],
      },
    ],
  },
];
