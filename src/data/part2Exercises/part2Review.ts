import { MCQExercise, ModuleExerciseBank } from '../../types/lab';

export const PART2_FINAL_REVIEW_QUESTIONS: MCQExercise[] = [
  {
    id: 'p2e-review-01',
    kindTag: 'checkpoint',
    context: 'Final Review: Guard Clause & Short-Circuit Order',
    prompt: 'In `if user is not None and user.get("role") == "admin":`, why must `user is not None` come FIRST?',
    options: [
      'Short-circuit `and` stops immediately when `user is None`, preventing `AttributeError` on `user.get()`',
      'Python always evaluates the rightmost clause first',
      '`is not None` turns `None` into `{}` automatically',
      'Order never matters in `and` expressions',
    ],
    correctIndex: 0,
    explanation: 'Logical `and` short-circuits on the first falsy side, acting as a safe guard before touching methods or keys on `user`.',
    hints: ['Trace what happens if `user` is `None`.', 'Does Python run the right side if left side is `False`?', 'Short-circuit safety guard!'],
  },
  {
    id: 'p2e-review-02',
    kindTag: 'checkpoint',
    context: 'Final Review: Loop Else Break Semantics',
    prompt: 'When searching a clinic queue with `for p in queue: if p == target: break` followed by `else:`, when does `else:` run?',
    options: [
      'ONLY when the loop finishes every item WITHOUT hitting `break`',
      'Always after any loop finishes',
      'ONLY when `break` is triggered',
      'Whenever `queue` has more than 5 items',
    ],
    correctIndex: 0,
    explanation: 'Think of `for ... else:` as `if no break occurred`: ideal for "search found vs not found" loops without flag booleans.',
    hints: ['Read `else:` as "nobreak".', 'Triggered only if search finishes empty-handed.', 'Skipped on `break`!'],
  },
  {
    id: 'p2e-review-03',
    kindTag: 'checkpoint',
    context: 'Final Review: Mutable Default Trap',
    prompt: 'Why should `def add_item(item, cart=None):` use `None` instead of `cart=[]`?',
    options: [
      'A default list `cart=[]` is created ONCE at `def` time and quietly shared across every subsequent call!',
      '`cart=[]` raises `SyntaxError` in Python 3.12',
      '`None` automatically sorts `cart` alphabetically',
      '`cart=[]` makes lists immutable',
    ],
    correctIndex: 0,
    explanation: 'Default argument values evaluate once when `def` executes, so mutating a default list persists across unrelated calls. Allocate `if cart is None: cart = []` inside the function.',
    hints: ['When is a default value evaluated?', 'Once at function definition time!', 'Create fresh `[]` inside the body when `None`!'],
  },
  {
    id: 'p2e-review-04',
    kindTag: 'checkpoint',
    context: 'Final Review: Unpacking & Enumerate Trio',
    prompt: 'Given `names = ["Ada", "Bola"]` and `scores = [91, 84]`, what does `list(enumerate(zip(names, scores), start=1))` produce?',
    options: [
      `[(1, ('Ada', 91)), (2, ('Bola', 84))]`,
      `[(0, 'Ada', 91), (1, 'Bola', 84)]`,
      `{'Ada': 91, 'Bola': 84}`,
      `TypeError`,
    ],
    correctIndex: 0,
    explanation: '`zip` pairs `(\'Ada\', 91)` and `(\'Bola\', 84)`, then `enumerate(..., start=1)` numbers each pair starting from `1` as `(1, (\'Ada\', 91))`.',
    hints: ['Evaluate inner `zip(names, scores)` first.', 'Remember tuple nesting inside `enumerate`!', 'Indices start at `1` -> `(1, (\'Ada\', 91))`.'],
  },
  {
    id: 'p2e-review-05',
    kindTag: 'checkpoint',
    context: 'Final Review: Dict Comp vs Generator Stream',
    prompt: 'Which expression calculates the sum of even numbers in `range(10_000)` WITHOUT allocating an intermediate list in memory?',
    options: [
      '`sum(n for n in range(10_000) if n % 2 == 0)`',
      '`sum([n for n in range(10_000) if n % 2 == 0])`',
      '`{n for n in range(10_000) if n % 2 == 0}`',
      '`len([n for n in range(10_000)])`',
    ],
    correctIndex: 0,
    explanation: 'Omitting square brackets passes a lazy generator expression straight to `sum()`, consuming numbers one-by-one in O(1) extra memory.',
    hints: ['Compare list comprehension `[...]` vs generator expression `(...)`.', 'No intermediate RAM allocation.', 'Passes lazy iterator to `sum()`.'],
  },
  {
    id: 'p2e-review-06',
    kindTag: 'checkpoint',
    context: 'Final Review: Closure Late-Binding & Nonlocal',
    prompt: 'Inside a closure counter factory `def make_counter(): count = 0; def inc(): ...`, which keyword lets `inc()` reassign `count`?',
    options: [`nonlocal count`, `global count`, `static count`, `self.count`],
    correctIndex: 0,
    explanation: 'Without `nonlocal count`, writing `count += 1` inside the nested function binds a new local `count` and triggers `UnboundLocalError`.',
    hints: ['Enclosing function scope is neither local nor module-global.', 'Uses keyword `nonlocal`.', '`nonlocal count`!'],
  },
  {
    id: 'p2e-review-07',
    kindTag: 'checkpoint',
    context: 'Final Review: TypeError vs ValueError Diagnosis',
    prompt: 'Contrast `int("₦500")` versus `len(500)`: which exact exception does each raise?',
    options: [
      '`int("₦500")` raises `ValueError` (right type `str`, invalid digits); `len(500)` raises `TypeError` (`int` has no length)',
      'Both raise `TypeError`',
      'Both raise `ValueError`',
      '`int("₦500")` raises `KeyError`; `len(500)` returns `3`',
    ],
    correctIndex: 0,
    explanation: 'Python checks type compatibility first (`TypeError`), and raises `ValueError` when the type IS valid (`str`) yet its characters make no sense.',
    hints: ['Is `str` an accepted type for `int()`? Yes — invalid characters = `ValueError`.', 'Is `int` accepted by `len()`? No — `TypeError`.', 'Exact distinction helps rapid debugging!'],
  },
  {
    id: 'p2e-review-08',
    kindTag: 'checkpoint',
    context: 'Final Review: Exception Hierarchy Ordering',
    prompt: 'Why must `except FileNotFoundError:` ALWAYS appear ABOVE `except OSError:` in multi-except blocks?',
    options: [
      'Because `FileNotFoundError` is a subclass of `OSError`; placing parent `OSError` first swallows the specific handler before it can run',
      'Because Python sorts `except` blocks alphabetically',
      '`OSError` cannot catch missing files',
      'Putting child first creates a syntax error',
    ],
    correctIndex: 0,
    explanation: 'Always order `except` clauses from most specific subclass to most general parent class.',
    hints: ['Check parent/child inheritance (`issubclass(FileNotFoundError, OSError)`).', 'First matching `except` wins.', 'Specific before general!'],
  },
  {
    id: 'p2e-review-09',
    kindTag: 'checkpoint',
    context: 'Final Review: Datetime ISO Parsing & WAT',
    prompt: 'Which snippet adds 7 days to an aware Lagos timestamp accurately?',
    options: [
      '`datetime(2026, 6, 1, 9, 0, tzinfo=ZoneInfo("Africa/Lagos")) + timedelta(days=7)`',
      '`datetime(2026, 6, 1, 9, 0) + 7`',
      '`strftime("%Y-%m-%d") + 7`',
      '`strptime("2026-06-01") + "7d"`',
    ],
    correctIndex: 0,
    explanation: 'Attach explicit `ZoneInfo("Africa/Lagos")` for WAT (UTC+1) and perform calendar/clock shifts via `timedelta`.',
    hints: ['Needs `ZoneInfo("Africa/Lagos")` and `timedelta(days=7)`.', 'You cannot add plain `int` 7 to `datetime`.', 'Option A cleanly adds 7 days!'],
  },
  {
    id: 'p2e-review-10',
    kindTag: 'checkpoint',
    context: 'Final Review: Regex Full-String Validation Guard',
    prompt: 'You want to validate that a user’s coupon matches EXACTLY 3 capital letters and 3 digits (`ABC123`) with zero trailing junk. Which call is safest?',
    options: [
      '`re.fullmatch(r"[A-Z]{3}\\d{3}", code)`',
      '`re.match(r"[A-Z]{3}\\d{3}", code)`',
      '`re.search(r"[A-Z]{3}\\d{3}", code)`',
      '`re.findall("[A-Z]*", code)`',
    ],
    correctIndex: 0,
    explanation: '`re.match` allows `"ABC123!!!"` at the end and `re.search` allows `"xxABC123xx"`; `re.fullmatch` strictly demands the entire string match!',
    hints: ['Remember `match` only anchors at the start!', '`search` matches anywhere inside.', '`fullmatch` enforces both ends!'],
  },
  {
    id: 'p2e-review-11',
    kindTag: 'checkpoint',
    context: 'Final Review: Context Manager & File JSON Protocol',
    prompt: 'What is the cleanest cross-platform Python snippet to save `data` cleanly into `path = Path("/logs/summary.json")` with UTF-8 Naira symbols?',
    options: [
      '`with path.open("w", encoding="utf-8") as f: json.dump(data, f, indent=2)`',
      '`f = open(path, "r"); json.dumps(data, f)`',
      '`with path.open("a"): path.read_text()`',
      '`json.load(path)`',
    ],
    correctIndex: 0,
    explanation: '`with` guarantees buffer flush/close, `encoding="utf-8"` preserves `₦`, and `json.dump(obj, file)` serializes directly to the file handle.',
    hints: ['Check file mode (`"w"`), UTF-8 encoding, and `json.dump` vs `dumps`.', 'Context manager closes cleanly.', 'Option A checks every box!'],
  },
  {
    id: 'p2e-review-12',
    kindTag: 'checkpoint',
    context: 'Final Review: OOP Instance vs Class Isolation',
    prompt: 'In an OOP Ledger class, where should `transactions = []` live so each wallet tracks ONLY its own receipts?',
    options: [
      'Inside `__init__` as `self.transactions = []`',
      'Directly under `class Ledger:` above `__init__`',
      'Inside `__str__` as a global variable',
      'As a default mutable parameter `def __init__(self, tx=[])`',
    ],
    correctIndex: 0,
    explanation: 'Allocating `self.transactions = []` inside `__init__` creates a brand-new private list for each instance—unlike class attributes or mutable defaults.',
    hints: ['Avoid BOTH class-level mutable lists AND mutable default arguments!', 'Per-instance setup belongs inside `__init__`.', '`self.transactions = []`!'],
  },
  {
    id: 'p2e-review-13',
    kindTag: 'checkpoint',
    context: 'Final Review: Pip + Venv Project Setup Sequence',
    prompt: 'You just cloned an unfamiliar Python project that has `requirements.txt`. What is the recommended 3-step setup order on Linux/macOS?',
    options: [
      '`python3 -m venv .venv` -> `source .venv/bin/activate` -> `python -m pip install -r requirements.txt`',
      '`pip install -r requirements.txt` -> `mkdir .venv` -> `deactivate`',
      '`git add .venv` -> `pip freeze` -> `pip uninstall`',
      '`python requirements.txt` -> `pip upgrade` -> `venv`',
    ],
    correctIndex: 0,
    explanation: 'First isolate a `.venv`, second activate it cleanly, third install dependencies from `requirements.txt` inside `.venv`.',
    hints: ['Isolate BEFORE installing packages!', 'Activate after creating `.venv`.', 'Install `-r requirements.txt` inside active `.venv`!'],
  },
  {
    id: 'p2e-review-14',
    kindTag: 'checkpoint',
    context: 'Final Review: PyPI Package Import Mapping',
    prompt: 'You run `pip install beautifulsoup4 pillow requests` in `.venv`. Which import block is valid Python?',
    options: [
      '`import requests; from bs4 import BeautifulSoup; from PIL import Image`',
      '`import requests, beautifulsoup4, pillow`',
      '`from bs4 import bs4; from pillow import PIL`',
      '`import req, soup, img`',
    ],
    correctIndex: 0,
    explanation: '`requests` keeps its PyPI name, while `beautifulsoup4` imports as `bs4` and `pillow` imports as `PIL`.',
    hints: ['Recall two classic PyPI-vs-import aliases.', '`bs4` and `PIL`!', 'Option A matches all three!'],
  },
  {
    id: 'p2e-review-15',
    kindTag: 'checkpoint',
    context: 'Final Review: NumPy Axis Collapse Check',
    prompt: 'You store monthly Naira sales for `4` shops across `12` months in `sales` with shape `(4, 12)`. Which expression computes each SHOP’s yearly total (shape `(4,)`)?',
    options: [
      '`sales.sum(axis=1)`',
      '`sales.sum(axis=0)`',
      '`sales.mean(axis=0)`',
      '`sales.reshape(12)`',
    ],
    correctIndex: 0,
    explanation: 'Shape `(4, 12)` has shops on axis 0 and months on axis 1. Collapsing `axis=1` (12 months) leaves 1 annual total for each of the 4 shops!',
    hints: ['Collapse the 12-month axis (`axis=1`) so shape shrinks from `(4, 12)` to `(4,)`.', 'Sum along columns horizontally.', '`sales.sum(axis=1)`!'],
  },
  {
    id: 'p2e-review-16',
    kindTag: 'checkpoint',
    context: 'Final Review: pandas Multi-Filter & Immutability',
    prompt: 'Given DataFrame `df`, which line cleanly filters rows where `price >= 1000` AND `city == "Lagos"`, sorted descending by `price`?',
    options: [
      '`df[(df["price"] >= 1000) & (df["city"] == "Lagos")].sort_values("price", ascending=False)`',
      '`df[df["price"] >= 1000 and df["city"] == "Lagos"].sort()`',
      '`df.filter("price >= 1000").reverse()`',
      '`df.groupby("city").dropna()`',
    ],
    correctIndex: 0,
    explanation: 'Parenthesised conditions joined by `&` build an element-wise boolean mask, and `.sort_values("price", ascending=False)` sorts descending.',
    hints: ['Element-wise boolean AND uses `(c1) & (c2)` — never `and`!', 'Sorting uses `.sort_values(..., ascending=False)`.', 'Check Option A!'],
  },
  {
    id: 'p2e-review-17',
    kindTag: 'checkpoint',
    context: 'Final Review: Ethical Scraping First Question',
    prompt: 'Before scraping a public weather portal every 5 seconds with BeautifulSoup, what is the single smartest engineering & ethical step?',
    options: [
      'Check if the site already exposes a public JSON API, then inspect `/robots.txt` and Terms of Service with generous delays',
      'Spin up 20 threads with zero `sleep()` delay',
      'Scrape hidden `/admin` URLs anyway',
      'Parse raw HTML with `split("<")` instead of BeautifulSoup',
    ],
    correctIndex: 0,
    explanation: 'Official JSON APIs are cleaner, faster, and less fragile than HTML scraping; whenever scraping is appropriate, respect `/robots.txt` and rate limits.',
    hints: ['API -> `robots.txt` -> polite throttling.', 'Protects both your script stability and target server.', 'Option A!'],
  },
  {
    id: 'p2e-review-18',
    kindTag: 'checkpoint',
    context: 'Final Review: Web Scraper Null & Messy Text Safe Chain',
    prompt: 'On a BeautifulSoup card where `<span class="cost">  ₦ 1,500 !! </span>` might occasionally be missing, what prevents BOTH `AttributeError` and `ValueError`?',
    options: [
      'Check `if tag:` first, collapse/strip currency commas (`1500`), then wrap `int(...)` cleanly',
      'Write `int(soup.find("span", class_="cost").text)` directly',
      'Use `soup.find_all()[99].text`',
      'Call `eval(tag.text)`',
    ],
    correctIndex: 0,
    explanation: 'Guard `None` returns from `.find()`, clean currency/whitespace formatting, and validate conversion before computing statistics.',
    hints: ['Guard `.find()` returning `None`.', 'Clean symbols/commas before `int()`.', 'Never `eval()` scraped web text!'],
  },
  {
    id: 'p2e-review-19',
    kindTag: 'checkpoint',
    context: 'Final Review: API Auth & Error Status Triage',
    prompt: 'Your script calls a protected API endpoint and receives HTTP `401`, whereas your classmate gets `429`. What should each of you fix?',
    options: [
      'You must supply a valid authentication token (`401`); your classmate must slow down with `Retry-After` / backoff (`429`)',
      'You both crashed the server (`500`)',
      'You hit a broken route (`404`); classmate created a record (`201`)',
      'Both of you should keep retrying every 10ms cleanly',
    ],
    correctIndex: 0,
    explanation: '`401 Unauthorized` points to missing/expired credentials; `429 Too Many Requests` demands throttling and backoff.',
    hints: ['`401` = missing/bad identity; `429` = rate limit.', 'Retrying `401` without fixing credentials never succeeds!', 'Option A accurately splits both codes!'],
  },
  {
    id: 'p2e-review-20',
    kindTag: 'checkpoint',
    context: 'Final Review: Full Capstone Architecture Integration',
    prompt: 'In an offline Market Trader 2.0 backend combining M1–M20 tools cleanly, which library owns each step: schedule check -> fetch API/HTML -> clean table -> export summary?',
    options: [
      '`datetime` -> `requests` / `BeautifulSoup` -> `pandas` + `re` -> `json` / `.csv` + logging',
      '`random` -> `input()` -> `zip` only -> `bytes`',
      '`math` -> `eval()` -> nested globals -> bare `except:`',
      '`calendar` -> `tuple` -> `itertools` -> `SyntaxError`',
    ],
    correctIndex: 0,
    explanation: 'Part 2 unites stdlib pillars (`datetime`, `re`, `json`, `csv`, `logging`) with modern Python ecosystem libraries (`requests`, `bs4`, `numpy`, `pandas`, `fastapi`) inside `.venv` workflows!',
    hints: ['Match each stage of the pipeline to its dedicated module.', 'Time (`datetime`), Web (`requests`/`bs4`), Data (`pandas`/`re`), Persistence (`json`/`csv`).', 'Option A integrates the full Part 2 stack!'],
  },
];

/**
 * Generates a deterministic 10-question module checkpoint mixing:
 * - 6 core scenario MCQs from the module bank
 * - 2 output-prediction questions built cleanly from the module's coding challenges
 * - 2 bug-diagnosis questions built cleanly from the module's debugging challenges
 */
export function buildModuleCheckpointQuestions(bank: ModuleExerciseBank): MCQExercise[] {
  if (bank.checkpoint && bank.checkpoint.length >= 10) {
    return bank.checkpoint.slice(0, 10);
  }

  const fromMcq: MCQExercise[] = bank.mcq.slice(0, 6).map((q, idx) => ({
    ...q,
    id: `${bank.moduleId}-chk-mcq-${idx + 1}`,
    kindTag: 'checkpoint' as const,
  }));

  const pythonCoding = bank.coding.filter((c) => !c.practiceKind || c.practiceKind === 'python');
  const fromCoding: MCQExercise[] = pythonCoding.slice(0, 2).map((c, idx) => {
    const cleanExpected = c.expectedOutput.trim();
    const distractorSet = new Set<string>();
    distractorSet.add(cleanExpected);
    const candidates = [
      cleanExpected.toLowerCase() === cleanExpected ? cleanExpected.toUpperCase() : cleanExpected.toLowerCase(),
      cleanExpected.includes('[') ? cleanExpected.replace(/,/g, ' |') : `${cleanExpected} (None)`,
      'None (nothing printed)',
      'TypeError / ValueError',
    ];
    for (const d of candidates) {
      if (!distractorSet.has(d) && distractorSet.size < 4) distractorSet.add(d);
    }
    while (distractorSet.size < 4) {
      distractorSet.add(`${cleanExpected}_${distractorSet.size}`);
    }
    const opts = Array.from(distractorSet);
    const rotate = (idx + 1) % 4;
    const rotated = opts.map((_, i) => opts[(i - rotate + 4) % 4]);
    return {
      id: `${bank.moduleId}-chk-code-${idx + 1}`,
      kindTag: 'checkpoint' as const,
      context: `Checkpoint Prediction · ${c.title}`,
      prompt: `For "${c.title}", which exact output matches the task specification? (${c.prompt})`,
      options: rotated,
      correctIndex: rotated.indexOf(cleanExpected),
      explanation: `Expected output is \`${cleanExpected}\`. ${c.hint}`,
      hints: c.hints,
    };
  });

  const fromDebugging: MCQExercise[] = bank.debugging.slice(0, 2).map((d, idx) => {
    const cleanOut = d.expectedOutput.trim();
    const opts = [
      cleanOut,
      'Raises unhandled exception at runtime',
      'Prints an empty line cleanly',
      'Returns None without running',
    ];
    if (opts.slice(1).includes(cleanOut)) {
      opts[1] = `${cleanOut} (stale value)`;
    }
    const rotate = (idx + 2) % 4;
    const rotated = opts.map((_, i) => opts[(i - rotate + 4) % 4]);
    return {
      id: `${bank.moduleId}-chk-dbg-${idx + 1}`,
      kindTag: 'checkpoint' as const,
      context: `Checkpoint Debug · ${d.title}`,
      prompt: `After applying the intended fix for "${d.title}" (${d.prompt}), what exact output should pass the test?`,
      code: d.buggyCode,
      options: rotated,
      correctIndex: rotated.indexOf(cleanOut),
      explanation: `Fixing this issue outputs \`${cleanOut}\`. Hint: ${d.hint}`,
      hints: d.hints,
    };
  });

  const combined = [...fromMcq, ...fromCoding, ...fromDebugging];
  let extraIdx = 6;
  while (combined.length < 10 && extraIdx < bank.mcq.length) {
    const q = bank.mcq[extraIdx++];
    combined.push({
      ...q,
      id: `${bank.moduleId}-chk-extra-${combined.length + 1}`,
      kindTag: 'checkpoint' as const,
    });
  }
  return combined.slice(0, 10);
}
