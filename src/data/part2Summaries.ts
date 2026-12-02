import { ModuleSummarySheet } from '../types/lab';

export const PART2_SUMMARY_SHEETS: ModuleSummarySheet[] = [
  {
    moduleId: 'p2-m01-conditionals',
    code: 'Module 1',
    title: 'Conditionals & Branching',
    bigIdea: 'Python chooses ONE path down an if / elif / else ladder, checking conditions top-to-bottom using truthiness, guard clauses, and match/case.',
    keyRules: [
      { syntax: 'if cond1: ... elif cond2: ... else:', meaning: 'Mutually exclusive ladder — stops at first matching condition' },
      { syntax: 'if score < 0: return "Invalid"', meaning: 'Guard clause handles edge errors flatly without deep nesting' },
      { syntax: 'label = "Pass" if s >= 50 else "Retry"', meaning: 'Inline ternary conditional expression chooses one value' },
      { syntax: 'match code: case "A" | "B": ... case _:', meaning: 'Structural pattern matching on fixed commands or options' },
    ],
    commonTraps: [
      'Putting low thresholds first (if score >= 40 before >= 70) shadows higher grades.',
      'Writing separate `if` blocks instead of `elif` executes multiple branches.',
      'Using `if count:` treats a valid count of `0` the same as missing (`None`) — check `is not None`.',
    ],
    classroomDemoCode: `score = 74
if score < 0 or score > 100:
    print("Invalid score")
elif score >= 75:
    print("Distinction (A1)")
elif score >= 50:
    print("Credit (C6)")
else:
    print("Retry")`,
    discussionPrompts: [
      'Why does reversing an `if/elif` threshold ladder silently assign wrong WAEC grades?',
      'When is `is not None` safer than `if value:` in attendance or exam systems?',
    ],
    cheatSheetTitle: 'Cheat Sheet: Boolean Logic & Operator Precedence',
    cheatSheetRows: [
      { item: 'Strict None check', syntax: 'x is None / x is not None', note: 'Never confuses 0 or "" with unset None' },
      { item: 'Short-circuit AND', syntax: 'user and user["active"]', note: 'Stops right away if left side is falsy' },
      { item: 'Precedence order', syntax: 'not -> and -> or', note: 'Use () around mixed `or` and `and` conditions' },
      { item: 'Chained compare', syntax: '0 <= score <= 100', note: 'Clean range check without repeating variable' },
      { item: 'match / case wildcard', syntax: 'case _:', note: 'Default catch-all branch at the end' },
    ],
  },
  {
    moduleId: 'p2-m02-loops',
    code: 'Module 2',
    title: 'Loops: for, while & Control',
    bigIdea: '`for` iterates cleanly over items in a sequence; `while` repeats until a changing condition becomes False; `break`, `continue`, and `loop-else` control flow precisely.',
    keyRules: [
      { syntax: 'for item in items:', meaning: 'Visits every element directly without fragile index counters' },
      { syntax: 'while balance > 0:', meaning: 'Repeats as long as condition stays True (must change inside!)' },
      { syntax: 'break / continue', meaning: '`break` exits loop now; `continue` skips rest of current step' },
      { syntax: 'for x in xs: ... else:', meaning: '`else:` runs ONLY if loop finished without hitting `break`' },
    ],
    commonTraps: [
      'Off-by-one `range(1, 5)` stops at `4` — pass `range(1, 6)` to include `5`.',
      'Infinite `while` loops caused by forgetting to update the loop counter or accumulator.',
      'Deleting items from a list while looping directly over the same list skips neighbours.',
    ],
    classroomDemoCode: `registers = ["Amaka", "Chidi", "Tunde"]
target = "Chidi"
for seat, name in enumerate(registers, start=1):
    if name == target:
        print(f"Found {name} at desk {seat}")
        break
else:
    print("Absent")`,
    discussionPrompts: [
      'How can `for ... else:` remove an extra `found = False` flag variable in search code?',
      'Why does iterating over `[x for x in xs if keep(x)]` beat removing items inside a `for` loop?',
    ],
    cheatSheetTitle: 'Cheat Sheet: Loop Iteration Patterns',
    cheatSheetRows: [
      { item: 'Counted steps', syntax: 'range(start, stop, step)', note: 'Includes start, stops BEFORE stop' },
      { item: 'Early exit', syntax: 'break', note: 'Jumps completely past loop AND its else block' },
      { item: 'Skip iteration', syntax: 'continue', note: 'Jumps straight to the next item' },
      { item: 'Loop-else', syntax: 'for ...: if hit: break; else:', note: 'Executes only when loop finishes naturally' },
      { item: 'Safe retry guard', syntax: 'for attempt in range(max_tries):', note: 'Prevents unbounded infinite while loops' },
    ],
  },
  {
    moduleId: 'p2-m03-functions',
    code: 'Module 3',
    title: 'Functions, Scope & lambda',
    bigIdea: 'Functions turn repeated calculations into reusable building blocks that `return` values cleanly, isolate local variables (LEGB), and avoid mutable default traps.',
    keyRules: [
      { syntax: 'def calc(price, rate=0.075): return ...', meaning: 'Reusable helper with optional default parameter' },
      { syntax: 'def log(x, items=None): items = items or []', meaning: 'Safe None sentinel avoids shared mutable `[]` defaults' },
      { syntax: 'LEGB Lookup Order', meaning: 'Local -> Enclosing -> Global -> Built-in scope search' },
      { syntax: 'sorted(rows, key=lambda r: r[1])', meaning: 'Compact one-line anonymous key function' },
    ],
    commonTraps: [
      'Calling `print()` inside a helper instead of `return` returns `None`, causing `TypeError` in later math.',
      'Writing `def add(item, bucket=[]):` reuses one shared `list` object across every call!',
      'Assigning a global variable inside a function without `return` triggers `UnboundLocalError`.',
    ],
    classroomDemoCode: `def add_vat(amount, rate=0.075):
    return round(amount * (1 + rate), 2)

items = [("Garri", 2400), ("Rice", 1850)]
ordered = sorted(items, key=lambda pair: pair[1])
print("Cheapest first:", ordered, "| Plus VAT:", add_vat(ordered[0][1]))`,
    discussionPrompts: [
      'Why does Python evaluate default parameter values once at `def` time rather than per call?',
      'When is a named `def` cleaner and easier to read than an inline `lambda`?',
    ],
    cheatSheetTitle: 'Cheat Sheet: Functions & LEGB Scope',
    cheatSheetRows: [
      { item: 'Return vs Print', syntax: 'return total', note: 'Passes result to caller; print() returns None' },
      { item: 'Multiple returns', syntax: 'return low, high', note: 'Packs values into a tuple ready for unpacking' },
      { item: 'Safe mutable arg', syntax: 'def f(xs=None): xs = [] if xs is None else xs', note: 'Fresh list per call' },
      { item: 'LEGB rule', syntax: 'Local -> Enclosing -> Global -> Built-in', note: 'Inner read-lookup order' },
      { item: 'Anonymous key', syntax: 'lambda x: x["score"]', note: 'Single-expression helper for sort/min/max' },
    ],
  },
  {
    moduleId: 'p2-m04-packing-unpacking',
    code: 'Module 4',
    title: 'Packing & Unpacking',
    bigIdea: 'Python lets you unpack sequences cleanly into named variables (`a, *rest, z = row`), pack flexible function arguments (`*args`, `**kwargs`), and merge dicts (`|`).',
    keyRules: [
      { syntax: 'first, *mid, last = scores', meaning: 'Starred target collects middle items as a list' },
      { syntax: 'a, b = b, a', meaning: 'Swaps two bindings cleanly without a temporary variable' },
      { syntax: 'def fn(*args, **kwargs):', meaning: '`*args` packs extra positionals into a tuple; `**kwargs` packs keywords into a dict' },
      { syntax: 'merged = base | overrides', meaning: 'Builds a merged dict cleanly (right-hand keys win)' },
    ],
    commonTraps: [
      'Unpacking 3 values into 2 variables without `*rest` raises `ValueError: too many values to unpack`.',
      'Using more than one starred `*` variable on the same left-hand assignment raises `SyntaxError`.',
      'Remember `**kwargs` merges/passes dictionary keys as strings — duplicate keys raise `TypeError`.',
    ],
    classroomDemoCode: `top, *others, last = [98, 91, 85, 79, 64]
defaults = {"currency": "NGN", "vat": 0.075}
shop = defaults | {"market": "Wuse II"}
print("Top:", top, "| Middle:", others, "| Config:", shop)`,
    discussionPrompts: [
      'How does `first, *rest, last = records` simplify parsing variable-length receipts?',
      'In a function call `fn(*lst, **cfg)`, what do `*` and `**` do compared to inside `def fn(*args, **kwargs):`?',
    ],
    cheatSheetTitle: 'Cheat Sheet: `*` and `**` Packing & Unpacking',
    cheatSheetRows: [
      { item: 'Starred unpack', syntax: 'head, *tail = seq', note: '`tail` is always a `list` (even if 0 items)' },
      { item: 'Discard throwaway', syntax: 'name, _, score = row', note: 'Single `_` signals ignored slot by convention' },
      { item: 'Variadic positional', syntax: 'def total(*nums):', note: '`nums` arrives inside as a `tuple`' },
      { item: 'Variadic keyword', syntax: 'def cfg(**opts):', note: '`opts` arrives inside as a `dict`' },
      { item: 'Dict merge / spread', syntax: 'c = a | b  /  {**a, **b}', note: 'Creates new combined dictionary cleanly' },
    ],
  },
  {
    moduleId: 'p2-m05-enumerate-zip',
    code: 'Module 5',
    title: 'enumerate() & zip() Helpers',
    bigIdea: 'Replace error-prone `range(len(xs))` index counters with `enumerate()` for numbered items and `zip()` for lock-step parallel sequences.',
    keyRules: [
      { syntax: 'for i, name in enumerate(names, 1):', meaning: 'Pairs 1-based rank counter directly with each value' },
      { syntax: 'for n, s in zip(names, scores):', meaning: 'Pairs matching positions across multiple lists' },
      { syntax: 'zip(a, b, strict=True)', meaning: 'Raises `ValueError` immediately if lengths differ instead of dropping extras silently' },
      { syntax: 'dict(zip(keys, vals))', meaning: 'Builds a lookup dictionary cleanly in one line' },
    ],
    commonTraps: [
      'Expecting `zip(a, b)` to be a list you can iterate twice — `zip()` and `enumerate()` are lazy single-pass iterators.',
      'Mismatched list lengths silently stop at the shortest list unless `strict=True` is passed.',
      'Reversing `i, item` order in `enumerate()` (`for item, i` binds index to `item`!).',
    ],
    classroomDemoCode: `items = ["Garri", "Yam", "Palm Oil"]
prices = [2400, 2200, 1600]
for rank, (item, price) in enumerate(zip(items, prices, strict=True), start=1):
    print(f"#{rank} {item}: ₦{price:,}")`,
    discussionPrompts: [
      'Why does `zip(..., strict=True)` catch data alignment bugs much earlier than plain `zip()`?',
      'How do `zip(*rows)` and matrix transposition work in one line?',
    ],
    cheatSheetTitle: 'Cheat Sheet: `enumerate()` & `zip()` Workflows',
    cheatSheetRows: [
      { item: 'Numbered loop', syntax: 'enumerate(seq, start=1)', note: 'Yields `(index, item)` without `range(len(...))`' },
      { item: 'Pair 2+ lists', syntax: 'zip(xs, ys)', note: 'Stops at shortest input by default' },
      { item: 'Strict alignment', syntax: 'zip(xs, ys, strict=True)', note: 'Protects against unequal lengths (Python 3.10+)' },
      { item: 'Build dict fast', syntax: 'dict(zip(keys, values))', note: 'One-line dictionary construction' },
      { item: 'Transpose rows', syntax: 'list(zip(*matrix))', note: 'Converts rows to columns cleanly' },
    ],
  },
  {
    moduleId: 'p2-m06-list-comprehension',
    code: 'Module 6',
    title: 'List, Dict & Set Comprehensions',
    bigIdea: 'Comprehensions express collection transformations concisely in `[expr for x in seq if cond]`, while generator expressions `(expr for ...)` stream data in constant memory.',
    keyRules: [
      { syntax: '[f(x) for x in xs if ok(x)]', meaning: 'Builds filtered/transformed list in one readable expression' },
      { syntax: '[A if cond else B for x in xs]', meaning: 'Conditional transform before `for` maps every element' },
      { syntax: '{k: v for k, v in pairs}', meaning: 'Builds dictionary with colon; without colon `{x for x in xs}` makes a set' },
      { syntax: 'sum(x * 2 for x in big)', meaning: 'Lazy generator stream uses O(1) RAM inside reductions' },
    ],
    commonTraps: [
      'Trying to put trailing `if ... else` after `for` raises `SyntaxError` — ternary belongs BEFORE `for`.',
      'Mistaking `(x for x in xs)` for a "tuple comprehension" — it makes a lazy generator (wrap in `tuple(...)`).',
      'Misusing `[print(x) for x in xs]` creates a throwaway list of `[None, None, ...]` instead of using a normal `for` loop.',
    ],
    classroomDemoCode: `prices = [900, 2400, 450, 1800]
above_1k = [round(p * 0.9) for p in prices if p >= 1000]
tags = ["High" if p >= 1500 else "Low" for p in prices]
print("Discounted >=1k:", above_1k, "| Tags:", tags)`,
    discussionPrompts: [
      'Where is the visual boundary between a crisp, readable comprehension and one that should become a normal `for` loop?',
      'Why does `sum(x for x in range(1_000_000))` scale cleanly where `sum([...])` wastes memory?',
    ],
    cheatSheetTitle: 'Cheat Sheet: Comprehensions vs Generators',
    cheatSheetRows: [
      { item: 'List filter + map', syntax: '[f(x) for x in xs if ok(x)]', note: 'Trailing `if` drops non-matching elements' },
      { item: 'Two-way transform', syntax: '[A if cond else B for x in xs]', note: 'Leading `if/else` keeps output same length' },
      { item: 'Dict comprehension', syntax: '{k: f(v) for k, v in d.items()}', note: 'Builds transformed dictionary' },
      { item: 'Set comprehension', syntax: '{f(x) for x in xs}', note: 'Deduplicates automatically' },
      { item: 'Generator stream', syntax: 'any(ok(x) for x in seq)', note: 'Short-circuits lazily without building a list' },
    ],
  },
  {
    moduleId: 'p2-m07-higher-order-functions',
    code: 'Module 7',
    title: 'Higher-Order Functions & Pipeline Tools',
    bigIdea: 'Functions in Python are first-class objects you can pass to `map`, `filter`, `sorted(..., key=...)`, `any`, `all`, `partial`, and `reduce` pipelines.',
    keyRules: [
      { syntax: 'any(p > 1000 for p in prices)', meaning: 'Short-circuits True on first passing element' },
      { syntax: 'all(s >= 50 for s in scores)', meaning: 'Short-circuits False on first failing element' },
      { syntax: 'sorted(rows, key=lambda r: r["score"])', meaning: 'Custom sort rule without altering original data' },
      { syntax: 'functools.partial(fn, fixed_arg)', meaning: 'Freezes configuration arguments into a specialised helper' },
    ],
    commonTraps: [
      '`map()` and `filter()` return lazy single-use iterators, so printing them directly displays `<map object>`.',
      'Passing `all([])` returns `True` cleanly (vacuous truth) — guard empty collections explicitly when needed!',
      'Using `sort()` returns `None`; assign `sorted(...)` when returning transformed lists.',
    ],
    classroomDemoCode: `from functools import partial

def apply_fee(rate, amt):
    return round(amt * (1 + rate), 2)

lagos_vat = partial(apply_fee, 0.075)
totals = list(map(lagos_vat, [1000, 2000]))
print("With VAT:", totals, "| Any >=2000?", any(x >= 2000 for x in totals))`,
    discussionPrompts: [
      'Why do modern Python teams often choose `[f(x) for x in xs]` over `list(map(f, xs))`, yet still love `sorted(..., key=...)`, `any`, and `all`?',
      'How does `functools.partial` replace repetitive `lambda` wrappers in callbacks?',
    ],
    cheatSheetTitle: 'Cheat Sheet: Higher-Order Built-ins & `functools`',
    cheatSheetRows: [
      { item: 'Existential check', syntax: 'any(cond for x in xs)', note: 'Stops immediately at first True' },
      { item: 'Universal check', syntax: 'all(cond for x in xs)', note: 'Stops immediately at first False' },
      { item: 'Custom ordering', syntax: 'sorted(xs, key=fn, reverse=True)', note: 'Returns new sorted list safely' },
      { item: 'Lazy transform', syntax: 'list(map(fn, xs))', note: 'Wrap in `list()` or loop to consume' },
      { item: 'Pre-fill args', syntax: 'partial(fn, fixed=val)', note: 'Binds reusable config into a cleaner function' },
    ],
  },
  {
    moduleId: 'p2-m08-closures-decorators',
    code: 'Module 8',
    title: 'Closures & Decorators',
    bigIdea: 'Inner functions remember enclosing variables inside closure cells (needing `nonlocal` to mutate), empowering `@decorator` wrappers that add timing, auth, or logging cleanly.',
    keyRules: [
      { syntax: 'nonlocal count', meaning: 'Allows inner function to rebind an enclosing variable without UnboundLocalError' },
      { syntax: 'def make_tax(rate): def fn(x): ...', meaning: 'Factory closure bundles `rate` into returned function' },
      { syntax: '@decorator above def target():', meaning: 'Syntactic sugar for `target = decorator(target)`' },
      { syntax: '@wraps(func) on wrapper(*a, **kw)', meaning: 'Preserves original function `__name__`, docstring, and arbitrary args' },
    ],
    commonTraps: [
      'Forgetting `*args, **kwargs` inside a decorator’s `wrapper` crashes whenever decorated functions accept parameters.',
      'Rebinding an enclosing counter variable (`n += 1`) without `nonlocal n` raises `UnboundLocalError`.',
      'Writing a decorator that forgets `return result` from `wrapper` quietly drops the wrapped function’s return value (`None`)!',
    ],
    classroomDemoCode: `from functools import wraps

def audit(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        print("Calling:", fn.__name__)
        return fn(*args, **kwargs)
    return wrapper

@audit
def square(n):
    return n * n

print("Result:", square(6), "| Name kept:", square.__name__)`,
    discussionPrompts: [
      'What happens inside `wrapper` if you call `fn(*args, **kwargs)` cleanly yet forget the word `return`?',
      'Why do stacked decorators apply from the bottom upward when wrapping?',
    ],
    cheatSheetTitle: 'Cheat Sheet: Closures & Decorator Anatomy',
    cheatSheetRows: [
      { item: 'Closure cell', syntax: 'fn.__closure__', note: 'Holds enclosing outer variables even after outer returns' },
      { item: 'Rebind enclosing', syntax: 'nonlocal var', note: 'Prevents `UnboundLocalError` on `var += 1`' },
      { item: 'General wrapper', syntax: 'def wrapper(*args, **kwargs):', note: 'Forwards any signature cleanly' },
      { item: 'Preserve identity', syntax: '@functools.wraps(fn)', note: 'Copies `__name__` and `__doc__` onto wrapper' },
      { item: 'Late loop binding fix', syntax: 'lambda x, i=i: x + i', note: 'Captures loop variable value cleanly per step' },
    ],
  },
  {
    moduleId: 'p2-m09-type-errors',
    code: 'Module 9',
    title: 'Type Errors & Tracebacks',
    bigIdea: 'Reading a traceback from the bottom line up reveals the exact error type, fault line, and variable mismatch—distinguishing `TypeError` (wrong type) from `ValueError` (wrong content).',
    keyRules: [
      { syntax: 'Read bottom line FIRST', meaning: 'Shows Exception type & reason immediately before stack frames' },
      { syntax: 'TypeError vs ValueError', meaning: '`int([1])` -> TypeError; `int("abc")` -> ValueError' },
      { syntax: 'isinstance(x, (int, float))', meaning: 'Checks runtime type safely before operations' },
      { syntax: 'x is not None', meaning: 'Prevents `NoneType has no attribute ...` bugs early' },
    ],
    commonTraps: [
      'Ignoring bottom-line frame clues and guessing randomly at line 1.',
      'Forgetting `list.sort()` returns `None`, causing `NoneType object is not subscriptable` later.',
      'Checking `type(x) == Parent` instead of `isinstance(x, Parent)` breaks for subclasses.',
    ],
    classroomDemoCode: `def average(nums):
    if not nums:
        return 0.0
    if not all(isinstance(n, (int, float)) for n in nums):
        raise TypeError("All scores must be numbers")
    return round(sum(nums) / len(nums), 2)

print("Safe average:", average([80, 92, 75]))`,
    discussionPrompts: [
      'Trace how `data = scores.sort()` silently sets up an `AttributeError` or `TypeError` three lines later.',
      'Why does `int("12.5")` raise `ValueError` instead of returning `12`?',
    ],
    cheatSheetTitle: 'Cheat Sheet: Built-in Exceptions & Causes',
    cheatSheetRows: [
      { item: 'TypeError', syntax: '"Age: " + 14  or  len(50)', note: 'Incompatible data type passed to operation' },
      { item: 'ValueError', syntax: 'int("₦500") / int("12.5")', note: 'Right type (`str`), unusable content' },
      { item: 'KeyError', syntax: 'student["phone"]', note: 'Dictionary key absent — use `.get()`' },
      { item: 'IndexError', syntax: 'items[5] on len 3', note: 'Sequence index out of range' },
      { item: 'AttributeError', syntax: 'None.strip()', note: 'Often caused by forgetting return or `find()` miss' },
    ],
  },
  {
    moduleId: 'p2-m10-exception-handling',
    code: 'Module 10',
    title: 'Exception Handling & Safety Nets',
    bigIdea: 'Wrap only risky boundaries in targeted `try / except (Err1, Err2) / else / finally` blocks, raising clear explicit errors instead of hiding bugs under bare `except:`.',
    keyRules: [
      { syntax: 'except (ValueError, KeyError) as e:', meaning: 'Catches specific expected failures safely while letting typos crash loudly' },
      { syntax: 'else: runs ONLY if try succeeded', meaning: 'Keeps follow-up code out of `try:` so unrelated errors are not mis-caught' },
      { syntax: 'finally: ALWAYS runs last', meaning: 'Guarantees closing files, locks, or resetting state even after `return`' },
      { syntax: 'class QuotaError(Exception): pass', meaning: 'Custom exception names domain failures explicitly' },
    ],
    commonTraps: [
      'Bare `except:` traps `KeyboardInterrupt` and hides real syntax/typo bugs silently.',
      'Writing `except ValueError or KeyError:` evaluates only `ValueError`! Always use a tuple `(ValueError, KeyError)`.',
      'Placing parent `except LookupError:` above child `except KeyError:` makes the `KeyError` handler unreachable.',
    ],
    classroomDemoCode: `def parse_naira(text):
    try:
        amt = int(text.strip())
    except ValueError:
        return None
    else:
        return amt if amt >= 0 else None

print("Valid:", parse_naira(" 1500 "), "| Bad:", parse_naira("₦free"))`,
    discussionPrompts: [
      'Why must `try:` contain the smallest possible line count while happy-path follow-up logic belongs in `else:`?',
      'When should validation raise `ValueError` vs using `assert`?',
    ],
    cheatSheetTitle: 'Cheat Sheet: `try / except / else / finally` Flow',
    cheatSheetRows: [
      { item: 'try:', syntax: 'Risky call ONLY', note: 'Minimal block that might raise an expected error' },
      { item: 'except (E1, E2):', syntax: 'Tuple of specific errors', note: 'Most specific subclasses FIRST, general parent LAST' },
      { item: 'else:', syntax: 'Runs when NO error raised', note: 'Avoids accidentally catching downstream bugs' },
      { item: 'finally:', syntax: 'Guaranteed cleanup', note: 'Executes even if `try` returns or raises' },
      { item: 'Re-raise cleanly', syntax: 'raise', note: 'Inside `except:` re-throws original exception & traceback' },
    ],
  },
  {
    moduleId: 'p2-m11-date-and-time',
    code: 'Module 11',
    title: 'Date, Time & Timezones',
    bigIdea: 'Model calendar dates (`date`), wall clocks (`datetime`), durations (`timedelta`), and explicit offsets (`ZoneInfo("Africa/Lagos")`), formatting cleanly with ISO-8601 (`YYYY-MM-DD`).',
    keyRules: [
      { syntax: 'dt.strftime("%Y-%m-%d %H:%M")', meaning: 'Formats datetime object into clean readable text' },
      { syntax: 'datetime.strptime(s, "%d/%m/%Y")', meaning: 'Parses incoming text string into real `datetime`' },
      { syntax: 'd + timedelta(days=14)', meaning: 'Shifts calendar dates cleanly across month & year boundaries' },
      { syntax: 'ZoneInfo("Africa/Lagos")', meaning: 'Attaches unambiguous WAT (UTC+1) timezone context' },
    ],
    commonTraps: [
      'Confusing `%m` (month `01..12`) with `%M` (minute `00..59`) in `strftime` / `strptime`.',
      'Reading `td.seconds` on multi-day durations ignores whole `days` — use `td.total_seconds()`.',
      'Adding `date.day + 10` crashes at month ends (`ValueError`) instead of using `+ timedelta(days=10)`.',
    ],
    classroomDemoCode: `from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

kickoff = datetime(2026, 10, 14, 15, 0, tzinfo=ZoneInfo("Africa/Lagos"))
deadline = kickoff + timedelta(days=7)
print("Start:", kickoff.strftime("%d %b %Y %H:%M"), "| +7d:", deadline.strftime("%Y-%m-%d"))`,
    discussionPrompts: [
      'Why do global backend databases store UTC timestamps and format `Africa/Lagos` only in the user interface?',
      'How does ISO-8601 (`YYYY-MM-DD`) guarantee exported filenames sort chronologically?',
    ],
    cheatSheetTitle: 'Cheat Sheet: `strftime` & `strptime` Format Codes',
    cheatSheetRows: [
      { item: 'Year (4-digit)', syntax: '%Y  -> 2026', note: 'Prefer %Y over 2-digit %y to avoid century ambiguity' },
      { item: 'Month vs Minute', syntax: '%m (01..12) vs %M (00..59)', note: 'Lowercase m = month; Uppercase M = minute!' },
      { item: 'Day of Month', syntax: '%d  -> 01..31', note: 'Zero-padded day number' },
      { item: 'Hour 24h / 12h', syntax: '%H (00..23) / %I + %p', note: '%p adds AM or PM' },
      { item: 'Names (Month/Day)', syntax: '%B / %b  |  %A / %a', note: 'Full ("October") vs short ("Oct")' },
    ],
  },
  {
    moduleId: 'p2-m12-regex',
    code: 'Module 12',
    title: 'Regular Expressions (re)',
    bigIdea: 'Raw strings `r"..."` express compact text patterns for searching (`re.search`), full validation (`re.fullmatch`), extraction (`re.findall`), and redaction (`re.sub`).',
    keyRules: [
      { syntax: 'r"\\b0[789][01]\\d{8}\\b"', meaning: 'Always use `r""` raw strings so `\\b` stays word-boundary' },
      { syntax: 're.fullmatch(pat, text)', meaning: 'Requires ENTIRE string to match — safest validator' },
      { syntax: 're.findall(r"#\\w+", text)', meaning: 'Extracts every non-overlapping match as a list' },
      { syntax: 'r"<.*?>" vs r"<.*>"', meaning: '`*?` stops lazily at first match instead of greedy stretch' },
    ],
    commonTraps: [
      'Forgetting `r"..."` turns `"\\bgo\\b"` into ASCII backspace characters.',
      'Using unescaped `.` matches ANY character (`appXcom`) instead of a literal dot (`\\.`).',
      'Using `re.match()` or `re.search()` for PIN/form validation leaves extra trailing characters unrejected.',
    ],
    classroomDemoCode: `import re

note = "Call 08031234567 or 07098765432 today (#TechLagos)."
phones = re.findall(r"\\b0[789][01]\\d{8}\\b", note)
masked = re.sub(r"\\d{4}\\b", "****", note)
print("Found:", phones, "| Masked:", masked)`,
    discussionPrompts: [
      'Why do multiple capture groups `(...)` change what `re.findall()` returns, and how does `(?:...)` keep strings whole?',
      'When should you STOP writing a regex and switch to BeautifulSoup or `json.loads()`?',
    ],
    cheatSheetTitle: 'Cheat Sheet: Regex Tokens & Quantifiers',
    cheatSheetRows: [
      { item: 'Character classes', syntax: '\\d (digit)  \\w (word)  \\s (space)', note: 'Uppercase \\D, \\W, \\S mean the opposite' },
      { item: 'Anchors & Bounds', syntax: '^ (start)  $ (end)  \\b (word edge)', note: 'Or use `re.fullmatch()` for full-string checks' },
      { item: 'Quantifiers', syntax: '+ (1+)  * (0+)  ? (0 or 1)  {m,n}', note: 'Append `?` (`+?`, `.*?`) for lazy shortest match' },
      { item: 'Sets & Literal dot', syntax: '[A-Z0-9]  [^0-9]  \\.', note: '`^` inside `[...]` negates; escape literal `.` as `\\.`' },
      { item: 'Grouping', syntax: '(...) capture  (?:...) non-capture', note: '`a|b` alternates choices' },
    ],
  },
  {
    moduleId: 'p2-m13-file-handling',
    code: 'Module 13',
    title: 'File Handling, CSV, JSON & pathlib',
    bigIdea: 'Always open files inside `with open(..., encoding="utf-8") as f:`, choose `"r"`, `"w"`, `"a"`, or `"x"` carefully, and reach for `pathlib.Path`, `csv`, and `json` for structured persistence.',
    keyRules: [
      { syntax: 'with open(p, "r", encoding="utf-8") as f:', meaning: 'Auto-flushes & closes file even if errors occur inside block' },
      { syntax: 'for line in f:', meaning: 'Streams huge files lazily line-by-line instead of loading all RAM' },
      { syntax: 'Path("/data") / "students.csv"', meaning: 'Cross-platform `pathlib` path builder & `.read_text()` / `.exists()`' },
      { syntax: 'csv.DictReader / json.load(f)', meaning: 'Handles quoted commas (`"Ada, Bola"`) and native JSON types cleanly' },
    ],
    commonTraps: [
      'Opening an existing log in `"w"` mode erases all old data immediately — use `"a"` to append!',
      'Calling `f.read()` twice without `f.seek(0)` returns `""` on the second read (EOF cursor).',
      'Confusing `json.load(f)` (open file handle) with `json.loads(text)` (`str`).',
    ],
    classroomDemoCode: `import csv, json

with open("/data/students.csv", "r") as f:
    top = [r["name"] for r in csv.DictReader(f) if int(r["computer"]) >= 90]

with open("/data/market_prices.json", "r") as jf:
    market = json.load(jf)["market"]

print("Top Computer:", top, "| Market:", market)`,
    discussionPrompts: [
      'Why does `line.split(",")` silently break real CSV exports where `csv.DictReader` succeeds?',
      'When is `.json` clearly better than `.csv` or `.txt` for saving application state?',
    ],
    cheatSheetTitle: 'Cheat Sheet: File Modes, `pathlib`, `csv` & `json`',
    cheatSheetRows: [
      { item: 'File modes', syntax: '"r" read  "w" overwrite  "a" append  "x" new-only', note: 'Add `"b"` (`"rb"`, `"wb"`) for images/binaries' },
      { item: 'Safe UTF-8 I/O', syntax: 'encoding="utf-8", newline=""', note: 'Keeps `₦` intact & stops extra CSV blank lines' },
      { item: 'pathlib helpers', syntax: 'p.exists() / p.read_text() / p.parent', note: 'Join subfolders cleanly with `p / "file.txt"`' },
      { item: 'File vs String JSON', syntax: 'json.load(f) vs json.loads(s)', note: '`dump`/`load` use file handles; `dumps`/`loads` use `str`' },
      { item: 'Cursor rewind', syntax: 'f.seek(0)', note: 'Moves file handle back to byte 0 before re-reading' },
    ],
  },
  {
    moduleId: 'p2-m14-classes-objects',
    code: 'Module 14',
    title: 'Classes, Objects & OOP Design',
    bigIdea: 'Classes package state (`self.attrs` inside `__init__`) with behaviour (methods + dunders like `__str__`, `__len__`, `__eq__`), preferring composition ("has-a") and clean inheritance via `super()`.',
    keyRules: [
      { syntax: 'def __init__(self, ...): self.items = []', meaning: 'Sets private per-instance attributes on creation' },
      { syntax: '__str__ / __repr__ / __len__ / __eq__', meaning: 'Dunder protocols connect classes to `print()`, `len()`, and `==`' },
      { syntax: 'super().__init__(...)', meaning: 'Runs parent setup cleanly when overriding child `__init__`' },
      { syntax: '@property + @x.setter', meaning: 'Validates attribute assignment cleanly without breaking dot syntax' },
    ],
    commonTraps: [
      'Putting `items = []` directly on the class body instead of `self.items = []` in `__init__` shares one list across ALL instances!',
      'Returning `self` (or any non-`None` value) from `__init__` raises `TypeError`.',
      'Forgetting `self` as the first parameter on instance methods triggers `TypeError: takes 0 arguments but 1 was given`.',
    ],
    classroomDemoCode: `class Wallet:
    def __init__(self, owner, naira=0):
        self.owner = owner
        self.naira = naira

    def __str__(self):
        return f"Wallet({self.owner}: ₦{self.naira:,})"

w = Wallet("Amaka", 4500)
print(w)`,
    discussionPrompts: [
      'When does `has-a` composition (`Order` has a `Customer`) make cleaner architecture than `is-a` inheritance?',
      'Why does duck typing (`for channel in channels: channel.send(msg)`) remove brittle `if isinstance` chains?',
    ],
    cheatSheetTitle: 'Cheat Sheet: OOP & Python Dunder Methods',
    cheatSheetRows: [
      { item: 'Constructor', syntax: 'def __init__(self, x): self.x = x', note: 'Must always return None implicitly' },
      { item: 'Display dunders', syntax: '__str__(self) vs __repr__(self)', note: 'User `print(obj)` vs developer/container `repr([obj])`' },
      { item: 'Container & Equality', syntax: '__len__(self)  /  __eq__(self, other)', note: 'Powers `len(obj)` and `a == b` value checks' },
      { item: 'Inheritance hook', syntax: 'super().__init__(...)', note: 'Forwards base setup in child subclasses' },
      { item: 'Static vs Property', syntax: '@staticmethod  /  @property', note: 'No `self` helper vs validated attribute access' },
    ],
  },
  {
    moduleId: 'p2-m15-pip',
    code: 'Module 15',
    title: 'pip & Third-Party Packages',
    bigIdea: '`pip` installs verified libraries from PyPI beyond Python’s Standard Library—always verify exact package spellings, target the right Python (`python -m pip`), and freeze `requirements.txt`.',
    keyRules: [
      { syntax: 'python -m pip install requests', meaning: 'Installs cleanly into the exact active Python interpreter' },
      { syntax: 'pip freeze > requirements.txt', meaning: 'Records exact `pkg==version` snapshot for teammates' },
      { syntax: 'pip install -r requirements.txt', meaning: 'Restores an identical environment in one command' },
      { syntax: 'pip show pandas', meaning: 'Displays version, install path, and transitive dependencies' },
    ],
    commonTraps: [
      'Importing by PyPI name (`import beautifulsoup4` or `import pillow`) fails — use `bs4` and `PIL`.',
      'Installing with bare `pip` when multiple Pythons exist installs into the wrong interpreter.',
      'Forgetting `-r` in `pip install requirements.txt` tries searching PyPI for a package literally named `requirements.txt`.',
    ],
    classroomDemoCode: `# Virtual pip workflow summary demo (runs offline!)
reqs = ["requests==2.32.3", "beautifulsoup4==4.12.3", "pandas==2.2.3"]
pinned = dict(line.split("==") for line in reqs)
print("Pinned environment:", pinned)`,
    discussionPrompts: [
      'Which daily tasks stay in Python’s Standard Library (`json`, `re`, `datetime`), and which move to PyPI (`numpy`, `pandas`, `requests`)?',
      'What two checks protect a team from installing typosquatted or unstable packages?',
    ],
    cheatSheetTitle: 'Cheat Sheet: Essential `pip` Commands & Package Aliases',
    cheatSheetRows: [
      { item: 'Install / Safe target', syntax: 'python -m pip install <pkg>', note: 'Binds pip directly to active `python` executable' },
      { item: 'Pin exact / range', syntax: 'pip install numpy==2.1.3  /  "pandas>=2.2,<3.0"', note: 'Exact pin vs non-breaking version ceiling' },
      { item: 'Snapshot & Restore', syntax: 'pip freeze > requirements.txt  |  pip install -r requirements.txt', note: 'Required `-r` flag for files' },
      { item: 'Inspect & Upgrade', syntax: 'pip show <pkg>  |  pip install -U <pkg>', note: 'Shows dependencies (`Requires:`) and updates cleanly' },
      { item: 'PyPI vs import aliases', syntax: 'beautifulsoup4 -> bs4  |  pillow -> PIL  |  scikit-learn -> sklearn', note: 'PyPI install name differs from Python import name' },
    ],
  },
  {
    moduleId: 'p2-m16-venv',
    code: 'Module 16',
    title: 'Virtual Environments (.venv)',
    bigIdea: 'Give every Python project an isolated `.venv` workspace so packages never clash globally, never push `.venv/` to Git, and keep secrets in untracked `.env` files.',
    keyRules: [
      { syntax: 'python -m venv .venv', meaning: 'Creates isolated per-project package sandbox using stdlib `venv`' },
      { syntax: 'source .venv/bin/activate (Linux/Mac) | .venv\\Scripts\\Activate.ps1 (Win)', meaning: 'Prepends `.venv` binaries to `PATH`' },
      { syntax: 'deactivate', meaning: 'Exits `.venv` cleanly back to system shell' },
      { syntax: 'Add `.venv/` and `.env` to `.gitignore`', meaning: 'Keep repos lean and credentials completely private' },
    ],
    commonTraps: [
      'Running `pip install` before activating `.venv` pollutes global Python and breaks clean checkouts.',
      'Committing gigabytes of OS-specific `.venv/` files into Git instead of lightweight `requirements.txt`.',
      'Saving your own `.py` source files INSIDE `.venv/` where they get wiped when rebuilding `.venv`.',
    ],
    classroomDemoCode: `import os
print("Active SCHOOL_ENV:", os.getenv("SCHOOL_ENV", "development"))
print("Active VIRTUAL_ENV:", os.getenv("VIRTUAL_ENV", "none"))
print("Missing secret fallback:", os.getenv("PROD_SECRET", "safe-default"))`,
    discussionPrompts: [
      'Why is deleting a broken `.venv/` and rebuilding it from `requirements.txt` completely safe when source files stay outside `.venv/`?',
      'What does `sys.prefix != sys.base_prefix` confirm at runtime?',
    ],
    cheatSheetTitle: 'Cheat Sheet: `.venv` Cross-Platform Commands',
    cheatSheetRows: [
      { item: 'Create `.venv`', syntax: 'python -m venv .venv  (or python3 -m venv .venv)', note: 'Built into Python 3 standard library' },
      { item: 'Activate (Linux/Mac)', syntax: 'source .venv/bin/activate', note: 'Prompt shows `(.venv)` prefix' },
      { item: 'Activate (Windows PS)', syntax: '.venv\\Scripts\\Activate.ps1  (CMD: .venv\\Scripts\\activate.bat)', note: 'Windows uses `Scripts\\` instead of `bin/`' },
      { item: 'Check & Leave', syntax: 'which python / sys.prefix   |   deactivate', note: 'Verify isolation, exit anytime cleanly' },
      { item: 'Repo hygiene', syntax: '.gitignore -> .venv/, __pycache__/, .env', note: 'Commit `requirements.txt`, never commit `.venv/` or keys' },
    ],
  },
  {
    moduleId: 'p2-m17-statistics-numpy',
    code: 'Module 17',
    title: 'Statistics & NumPy Arrays',
    bigIdea: 'Stdlib `statistics` handles quick classroom summaries (`median` resists outlier skew better than `mean`), while NumPy `ndarray` unlocks vectorized math, boolean masks, and fast 2D axis reductions.',
    keyRules: [
      { syntax: 'statistics.mean / median / mode', meaning: 'Use `median` whenever huge outliers skew averages' },
      { syntax: 'np.array / arange / linspace / reshape', meaning: 'Contiguous uniform arrays (`dtype`) with fast shapes' },
      { syntax: 'arr[arr >= threshold]', meaning: 'Boolean masking selects matching cells without `for` loops' },
      { syntax: 'grid.mean(axis=0) vs axis=1', meaning: '`axis=0` collapses rows (per column); `axis=1` collapses columns (per row)' },
    ],
    commonTraps: [
      'Expecting Python `list * 2` to double numbers (`[1, 2] * 2 == [1, 2, 1, 2]`) — convert to `np.array` for element-wise scaling.',
      'Swapping `axis=0` (down columns) and `axis=1` (across rows) on 2D matrices.',
      'Mixing a string into `np.array([10, "20"])` upcasts every element in the array into strings.',
    ],
    classroomDemoCode: `import statistics
import numpy as np

salaries = [120000, 125000, 130000, 5000000]
print("Skewed Mean:", int(statistics.mean(salaries)), "| Honest Median:", int(statistics.median(salaries)))
grid = np.array([[80, 90], [70, 85]])
print("Subject Means (axis=0):", grid.mean(axis=0).tolist(), "| Student Sums (axis=1):", grid.sum(axis=1).tolist())`,
    discussionPrompts: [
      'Why does `grid.sum(axis=0)` on a `(4 students x 3 subjects)` table return 3 numbers instead of 4?',
      'When is built-in `statistics` enough vs reaching for NumPy?',
    ],
    cheatSheetTitle: 'Cheat Sheet: `statistics` & NumPy `ndarray` Reference',
    cheatSheetRows: [
      { item: 'Array creation', syntax: 'np.array([...]) / np.arange(0, 10, 2) / np.linspace(0, 1, 5)', note: '`linspace` includes both endpoints with exact count' },
      { item: '2D reductions', syntax: 'arr.sum(axis=0) [down cols]  |  arr.sum(axis=1) [across rows]', note: 'The specified axis dimension collapses away' },
      { item: 'Boolean filter & mux', syntax: 'arr[arr > 50]  |  np.where(arr >= 50, "P", "F")', note: 'Vectorized selection with zero Python loops' },
      { item: 'Shape control', syntax: 'arr.shape / arr.reshape(2, -1) / arr.flatten()', note: '`-1` auto-computes matching dimension' },
      { item: 'Summary spread', syntax: 'statistics.median(xs)  /  np.std(arr)', note: 'Median ignores extreme outliers; `std` measures spread' },
    ],
  },
  {
    moduleId: 'p2-m18-pandas',
    code: 'Module 18',
    title: 'pandas DataFrames & Data Cleaning',
    bigIdea: 'pandas organises heterogeneous CSV/JSON tables into 2D `DataFrame`s with named columns, giving concise cleaning (`.isna`, `.fillna`, `.drop_duplicates`, `.str`), filtering (`&`, `.query`), and `.groupby()` analysis.',
    keyRules: [
      { syntax: 'df["col"] (Series) vs df[["c1", "c2"]] (DataFrame)', meaning: 'Single bracket returns 1D column; list keeps 2D table' },
      { syntax: 'df[(c1) & (c2)]  /  df.query("score >= 80")', meaning: 'Bitwise `&`/`|` with `()` filters multi-condition rows cleanly' },
      { syntax: 'df.isna() / df.fillna(0) / df.drop_duplicates()', meaning: 'Standard cleaning toolkit before reporting or charts' },
      { syntax: 'df.groupby("class")["maths"].mean()', meaning: 'Split-Apply-Combine group summaries in one line' },
    ],
    commonTraps: [
      'Writing `and` / `or` inside `df[...]` raises `ValueError: truth value of a Series is ambiguous` — use `&` and `|`.',
      'Forgetting `.str` on string columns (`df["city"].strip()` crashes — must write `df["city"].str.strip()`).',
      'Calling `df.sort_values("score")` or `df.fillna(0)` without reassigning (`df = ...`) drops the cleaned output.',
    ],
    classroomDemoCode: `import pandas as pd

df = pd.read_csv("/data/students.csv")
print("Mean by class:")
print(df.groupby("class")[["maths", "computer"]].mean())
top = df.query("computer >= 90")
print("Top coders:", top["name"].tolist())`,
    discussionPrompts: [
      'Explain Split -> Apply -> Combine in `df.groupby("hub")["sales"].sum()`.',
      'Why does `how="left"` expose missing student payment rows where default `how="inner"` drops them silently?',
    ],
    cheatSheetTitle: 'Cheat Sheet: pandas Operations Reference',
    cheatSheetRows: [
      { item: 'Inspect EDA', syntax: 'df.head(5)  /  df.info()  /  df.describe()', note: 'Sample rows, schema/nulls, and numeric summary' },
      { item: 'Select labels/pos', syntax: 'df.loc[row_label]  vs  df.iloc[0]', note: '`loc` uses index labels; `iloc` uses 0-based position' },
      { item: 'Clean missing/dups', syntax: 'df.fillna(val) / df.dropna(subset=[...]) / df.drop_duplicates()', note: 'Reassign `df = ...` unless saved cleanly' },
      { item: 'Text cleaning', syntax: 'df["col"].str.strip().str.upper()', note: '`.str` accessor vectorizes string methods across rows' },
      { item: 'Combine tables', syntax: 'pd.merge(a, b, on="id", how="left")  |  pd.concat([a, b])', note: 'SQL-style join on key vs stacking tables' },
    ],
  },
  {
    moduleId: 'p2-m19-web-scraping',
    code: 'Module 19',
    title: 'Web Scraping & Ethical Extraction',
    bigIdea: 'Check for an official API and inspect `/robots.txt` first; use `BeautifulSoup` DOM selectors (`find`, `select`), guard missing tags against `None`, sleep politely between fetches, and sanitise extracted text cleanly.',
    keyRules: [
      { syntax: 'robots.txt + time.sleep(2) + timeout=10', meaning: 'Core polite scraping discipline to protect target sites' },
      { syntax: 'soup.select("#price-table td.price")', meaning: 'Target exact DOM hierarchy cleanly with CSS selectors' },
      { syntax: 'tag = soup.find(...); if tag: txt = tag.text.strip()', meaning: 'Always guard `.find()` before touching `.text`' },
      { syntax: '" ".join(tag.text.split())  /  tag.get("href")', meaning: 'Collapse messy spacing or read safe HTML attributes' },
    ],
    commonTraps: [
      'Chaining `soup.find("span").text` without checking `if tag:` crashes with `AttributeError` when layout shifts.',
      'Writing `class="price"` inside `soup.find_all(...)` causes `SyntaxError` — use `class_="price"` or `select(".price")`.',
      'Scraping private personal info or ignoring `robots.txt` / Terms of Service.',
    ],
    classroomDemoCode: `import requests
from bs4 import BeautifulSoup

html = requests.get("https://naijamarket.mock/").text
soup = BeautifulSoup(html)
for row in soup.select("tr.item-row"):
    cells = [c.text.strip() for c in row.find_all("td")]
    print(f"{cells[0]} ({cells[3]}): ₦{cells[2]}")`,
    discussionPrompts: [
      'Why is calling a documented JSON endpoint almost always preferable to scraping visual HTML tables?',
      'Trace what happens if a script scrapes 200 pages inside a tight loop with no `time.sleep()`.',
    ],
    cheatSheetTitle: 'Cheat Sheet: BeautifulSoup & CSS Selectors',
    cheatSheetRows: [
      { item: 'Class vs ID CSS', syntax: 'soup.select(".price")  /  soup.select("#price-table")', note: 'Dot `.` matches class; hash `#` matches ID' },
      { item: 'Descendant / Child', syntax: 'section#articles article.post > h2.headline', note: 'Space = any descendant; `>` = direct child' },
      { item: 'Tag keyword filter', syntax: 'soup.find_all("td", class_="price")', note: 'Note trailing underscore on `class_`' },
      { item: 'Extract attr safely', syntax: 'link.get("href")', note: 'Returns `None` instead of `KeyError` if absent' },
      { item: 'Collapse dirty text', syntax: '" ".join(raw.split())', note: 'Turns uneven tabs/newlines into single spaces' },
    ],
  },
  {
    moduleId: 'p2-m20-apis',
    code: 'Module 20',
    title: 'APIs: Consume & Build Endpoints',
    bigIdea: 'Modern Python apps exchange structured JSON cleanly over HTTP using `requests` (`params=`, `json=`, `.ok`, `.raise_for_status()`) and serve validated JSON routes with `FastAPI` and accurate HTTP status codes.',
    keyRules: [
      { syntax: 'r = requests.get(url, params=..., timeout=10)', meaning: 'Safe encoded query string GET with timeout protection' },
      { syntax: 'if r.ok: data = r.json()  # or r.raise_for_status()', meaning: 'Verify HTTP 2xx success BEFORE indexing JSON fields' },
      { syntax: 'requests.post(url, json=payload)', meaning: 'Serializes body & sets `Content-Type: application/json`' },
      { syntax: '@app.get("/items/{id}") / raise HTTPException(404)', meaning: 'FastAPI route & honest error status codes' },
    ],
    commonTraps: [
      'Indexing `resp.text["key"]` instead of calling `resp.json()` first (`TypeError: string indices must be integers`).',
      'Retrying `400/401/403/404` endlessly in a loop without fixing credentials/request, or putting secret keys in URL query strings.',
      'Returning `{"error": ...}` with HTTP `200 OK` hides server failures from `resp.ok` and monitoring.',
    ],
    classroomDemoCode: `import requests

w = requests.get("https://api.naija.mock/weather", params={"city": "Lagos"}).json()
created = requests.post(
    "https://api.naija.mock/students",
    json={"name": "Zainab", "class": "SS2", "score": 93},
)
print("Weather:", w["city"], w["temp_c"], "C | POST Status:", created.status_code)`,
    discussionPrompts: [
      'Distinguish clearly between HTTP `401` and `403` using a school portal example.',
      'Why should private API keys always live in server `.env` / environment variables rather than browser code or Git commits?',
    ],
    cheatSheetTitle: 'Cheat Sheet: HTTP Status Codes & REST Reference',
    cheatSheetRows: [
      { item: '200 OK / 201 Created', syntax: 'GET -> 200  |  POST -> 201', note: 'Success (`resp.ok` is True for all 2xx)' },
      { item: '400 Bad Request', syntax: 'Invalid JSON or missing required field', note: 'Client mistake — inspect payload before retrying' },
      { item: '401 Unauthorized', syntax: 'Missing, expired, or invalid auth token', note: '"Who are you?" — fix Authorization header' },
      { item: '403 Forbidden', syntax: 'Authenticated user lacks permission/role', note: '"You are logged in, yet not permitted here"' },
      { item: '404 Not Found', syntax: 'Wrong endpoint path or non-existent record ID', note: 'Raise `HTTPException(status_code=404)` in FastAPI' },
      { item: '429 Too Many Requests', syntax: 'Rate quota exceeded (check Retry-After)', note: 'Slow down with exponential backoff' },
      { item: '500 Internal Server Error', syntax: 'Unhandled exception or crash on backend server', note: 'Server fault — log traceback on backend' },
    ],
  },
];
