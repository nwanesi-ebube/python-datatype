export type Part2GameGroup = 'M1–M5' | 'M6–M10' | 'M11–M15' | 'M16–M20';

export interface ChoiceGameRound {
  kind: 'choice';
  id: string;
  scenario: string;
  prompt: string;
  code?: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

export interface RegexGameRound {
  kind: 'regex';
  id: string;
  scenario: string;
  prompt: string;
  starterPattern: string;
  shouldMatch: string[];
  shouldNotMatch: string[];
  suggestedPattern: string;
  hint: string;
  explanation: string;
}

export interface ScraperGameRound {
  kind: 'scraper';
  id: string;
  siteTitle: string;
  siteUrl: string;
  robotsTxt: string;
  htmlSnippet: string;
  goal: string;
  targetPath: string;
  minDelaySec: number;
  selectorOptions: string[];
  correctSelectorIndex: number;
  explanation: string;
}

export interface ApiPostmanRound {
  kind: 'api';
  id: string;
  scenario: string;
  goal: string;
  endpointHint: string;
  expectedMethod: 'GET' | 'POST' | 'PUT' | 'DELETE';
  expectedUrlContains: string;
  sampleBody?: string;
  requireJsonField?: string;
  explanation: string;
}

export type Part2GameRound =
  | ChoiceGameRound
  | RegexGameRound
  | ScraperGameRound
  | ApiPostmanRound;

export interface Part2MiniGameDef {
  id: string;
  title: string;
  moduleId: string;
  moduleCode: string;
  group: Part2GameGroup;
  tagline: string;
  mechanic: 'Decision Trace' | 'Live Regex' | 'Polite Scraping' | 'API Composer' | 'Bug & Output';
  rounds: Part2GameRound[];
}

export const PART2_MINI_GAMES: Part2MiniGameDef[] = [
  {
    id: 'p2g-condition-maze',
    title: 'Condition Maze',
    moduleId: 'p2-m01-conditionals',
    moduleCode: 'M1',
    group: 'M1–M5',
    tagline: 'Steer WAEC scores, loans, and traffic lights through chained comparisons & match-case.',
    mechanic: 'Decision Trace',
    rounds: [
      {
        kind: 'choice',
        id: 'cm-1',
        scenario: 'WAEC Grade Router',
        prompt: 'What grade prints when score = 74?',
        code: `score = 74\nif score >= 75:\n    grade = "A1"\nelif 65 <= score < 75:\n    grade = "B2"\nelif score >= 50:\n    grade = "C4"\nelse:\n    grade = "F9"\nprint(grade)`,
        options: ['B2', 'A1', 'C4', 'F9'],
        correctIndex: 0,
        hint: '65 <= 74 < 75 checks both bounds inclusively on 65 and strictly under 75.',
        explanation: '74 fails >= 75, then satisfies the chained comparison 65 <= 74 < 75 -> "B2".',
      },
      {
        kind: 'choice',
        id: 'cm-2',
        scenario: 'Short-Circuit Gate',
        prompt: 'What prints without raising ZeroDivisionError?',
        code: `items = 0\ntotal = 4500\nif items > 0 and (total / items) > 500:\n    print("Bulk order")\nelse:\n    print("Skipped safely")`,
        options: ['Skipped safely', 'Bulk order', 'ZeroDivisionError', 'None'],
        correctIndex: 0,
        hint: 'When the left side of `and` is False, Python stops before evaluating the division.',
        explanation: 'Short-circuiting skips `(total / items)` because `items > 0` is already False!',
      },
      {
        kind: 'choice',
        id: 'cm-3',
        scenario: 'match-case Dispatch',
        prompt: 'Which lane runs for command = "express"?',
        code: `command = "express"\nmatch command:\n    case "standard":\n        fee = 800\n    case "express" | "same_day":\n        fee = 2500\n    case _:\n        fee = 0\nprint(fee)`,
        options: ['2500', '800', '0', 'SyntaxError'],
        correctIndex: 0,
        hint: 'The `|` pattern matches either "express" OR "same_day".',
        explanation: 'OR-pattern `case "express" | "same_day":` matches `"express"` cleanly and sets fee = 2500.',
      },
    ],
  },
  {
    id: 'p2g-loop-runner',
    title: 'Loop Runner',
    moduleId: 'p2-m02-loops',
    moduleCode: 'M2',
    group: 'M1–M5',
    tagline: 'Track accumulators, break/continue shortcuts, and loop-else finishes.',
    mechanic: 'Decision Trace',
    rounds: [
      {
        kind: 'choice',
        id: 'lr-1',
        scenario: 'Attendance Skip',
        prompt: 'What is printed for scores = [40, 82, 30, 91]?',
        code: `scores = [40, 82, 30, 91]\ntotal = 0\nfor s in scores:\n    if s < 50:\n        continue\n    total += s\nprint(total)`,
        options: ['173', '243', '70', '82'],
        correctIndex: 0,
        hint: 'continue skips scores below 50 (40 and 30) and moves to the next iteration.',
        explanation: 'Only 82 and 91 reach `total += s`, summing to 173.',
      },
      {
        kind: 'choice',
        id: 'lr-2',
        scenario: 'Search with loop-else',
        prompt: 'When does the `else:` block attached to a `for` loop execute?',
        code: `bins = [12, 18, 25]\nfor b in bins:\n    if b == 99:\n        print("Found")\n        break\nelse:\n    print("Not in bins")`,
        options: ['Not in bins', 'Found', 'Both messages', 'SyntaxError'],
        correctIndex: 0,
        hint: 'Loop `else:` runs only when the loop finishes naturally without hitting `break`.',
        explanation: 'Because 99 is never found, `break` never fires, so `else:` prints "Not in bins".',
      },
      {
        kind: 'choice',
        id: 'lr-3',
        scenario: 'Reverse Step Countdown',
        prompt: 'What sequence does `list(range(10, 0, -4))` produce?',
        code: `print(list(range(10, 0, -4)))`,
        options: ['[10, 6, 2]', '[10, 6, 2, -2]', '[10, 7, 4, 1]', '[6, 2]'],
        correctIndex: 0,
        hint: 'Step -4 stops before reaching or passing 0.',
        explanation: 'Starting at 10 and subtracting 4 gives 10, 6, 2; the next (-2) crosses stop=0.',
      },
    ],
  },
  {
    id: 'p2g-off-by-one',
    title: 'Off-by-one Hunter',
    moduleId: 'p2-m02-loops',
    moduleCode: 'M2',
    group: 'M1–M5',
    tagline: 'Catch range stop bounds and list-mutation bugs before they bite.',
    mechanic: 'Bug & Output',
    rounds: [
      {
        kind: 'choice',
        id: 'obo-1',
        scenario: 'Days of a 5-day Market Week',
        prompt: 'You want days 1, 2, 3, 4, 5. Which range call works without an off-by-one mistake?',
        options: ['range(1, 6)', 'range(1, 5)', 'range(0, 5)', 'range(1, 6, 2)'],
        correctIndex: 0,
        hint: 'Remember Python stops ONE step before the end value.',
        explanation: 'range(1, 6) yields 1, 2, 3, 4, 5 — inclusive of start (1) and exclusive of stop (6).',
      },
      {
        kind: 'choice',
        id: 'obo-2',
        scenario: 'Deleting While Iterating',
        prompt: 'Why does `for x in nums: if x < 0: nums.remove(x)` miss `-2` in `[-1, -2, 5]`?',
        code: `nums = [-1, -2, 5]\nfor x in nums:\n    if x < 0:\n        nums.remove(x)\nprint(nums)`,
        options: [
          'Removing -1 shifts -2 back into index 0, so the loop advances past it',
          'Python forbids negative numbers in lists',
          'remove() always deletes from the end',
          'The loop reverses direction',
        ],
        correctIndex: 0,
        hint: 'Use a comprehension `[x for x in nums if x >= 0]` instead of mutating in place.',
        explanation: 'Mutating a list while looping skips the shifted element! Build a fresh list instead.',
      },
      {
        kind: 'choice',
        id: 'obo-3',
        scenario: 'Last Index Access',
        prompt: 'For a 4-item list `stalls`, which index gets the last item safely?',
        options: ['stalls[-1] (or stalls[3])', 'stalls[4]', 'stalls[len(stalls)]', 'stalls[1:4]'],
        correctIndex: 0,
        hint: 'Indices for 4 items run 0, 1, 2, 3.',
        explanation: 'Indexing at length `stalls[4]` raises IndexError; `stalls[-1]` always targets the final slot.',
      },
    ],
  },
  {
    id: 'p2g-function-factory',
    title: 'Function Factory',
    moduleId: 'p2-m03-functions',
    moduleCode: 'M3',
    group: 'M1–M5',
    tagline: 'Master return values, LEGB scope, mutable defaults, and key= lambdas.',
    mechanic: 'Decision Trace',
    rounds: [
      {
        kind: 'choice',
        id: 'ff-1',
        scenario: 'Mutable Default Trap',
        prompt: 'What prints after calling `add_item("Yam")` then `add_item("Rice")`?',
        code: `def add_item(item, bag=[]):\n    bag.append(item)\n    return bag\nprint(add_item("Yam"))\nprint(add_item("Rice"))`,
        options: [`['Yam', 'Rice']`, `['Rice']`, `['Yam']`, 'TypeError'],
        correctIndex: 0,
        hint: 'Default lists in `def` are created once when the function is defined!',
        explanation: 'The same default list stays alive across calls -> use `bag=None` then `if bag is None: bag = []`.',
      },
      {
        kind: 'choice',
        id: 'ff-2',
        scenario: 'Sorting Stalls by Revenue',
        prompt: 'How do you sort `stalls` highest-revenue first using a lambda?',
        code: `stalls = [("Yam", 12000), ("Garri", 18500), ("Rice", 9400)]`,
        options: [
          'sorted(stalls, key=lambda s: s[1], reverse=True)',
          'sorted(stalls, key=lambda s: s[0])',
          'stalls.sort(reverse=False)',
          'min(stalls, key=lambda s: s[1])',
        ],
        correctIndex: 0,
        hint: 'Index 1 holds the Naira figure; `reverse=True` puts the highest first.',
        explanation: '`key=lambda s: s[1]` extracts the Naira amount and `reverse=True` ranks highest to lowest.',
      },
      {
        kind: 'choice',
        id: 'ff-3',
        scenario: 'return vs print()',
        prompt: 'What is `receipt` after running this code?',
        code: `def calc(price):\n    print(price * 2)\nreceipt = calc(400)\nprint(receipt)`,
        options: ['None', '800', '400', 'TypeError'],
        correctIndex: 0,
        hint: 'print() sends text to the console, not back to the caller!',
        explanation: 'Without a `return` statement, a Python function always returns `None`.',
      },
    ],
  },
  {
    id: 'p2g-pack-unpack',
    title: 'Pack and Unpack',
    moduleId: 'p2-m04-packing-unpacking',
    moduleCode: 'M4',
    group: 'M1–M5',
    tagline: 'Starred unpacking, *args collectors, **kwargs merges, and dictionary spreads.',
    mechanic: 'Decision Trace',
    rounds: [
      {
        kind: 'choice',
        id: 'pu-1',
        scenario: 'Podium & Runners-up',
        prompt: 'What does `middle` equal after unpacking?',
        code: `top, *middle, last = [98, 92, 87, 81, 64]\nprint(middle)`,
        options: ['[92, 87, 81]', '(92, 87, 81)', '[98, 92]', 'ValueError'],
        correctIndex: 0,
        hint: 'Star targets (`*middle`) always collect excess items into a Python `list`.',
        explanation: '`top=98`, `last=64`, and `*middle` gathers the inner values `[92, 87, 81]` as a list.',
      },
      {
        kind: 'choice',
        id: 'pu-2',
        scenario: 'Merging Receipt Configs',
        prompt: 'When merging two dicts `{**base, **promo}`, which value wins for `"tax"`?',
        code: `base = {"currency": "NGN", "tax": 7.5}\npromo = {"tax": 0.0}\ncfg = {**base, **promo}\nprint(cfg["tax"])`,
        options: ['0.0', '7.5', 'KeyError', 'TypeError'],
        correctIndex: 0,
        hint: 'Later keys overwrite earlier keys from left to right.',
        explanation: 'Unpacking `**promo` second overrides `"tax"` cleanly to `0.0`.',
      },
      {
        kind: 'choice',
        id: 'pu-3',
        scenario: '*args and **kwargs Collector',
        prompt: 'In `def log(tag, *args, **kwargs):`, what type is `kwargs`?',
        options: ['dict', 'tuple', 'list', 'set'],
        correctIndex: 0,
        hint: 'Single star packs positional arguments into a tuple; double star packs keyword pairs.',
        explanation: '`*args` collects positional arguments as a `tuple`, while `**kwargs` collects named arguments as a `dict`.',
      },
    ],
  },
  {
    id: 'p2g-zip-race',
    title: 'Zip Race',
    moduleId: 'p2-m05-enumerate-zip',
    moduleCode: 'M5',
    group: 'M1–M5',
    tagline: 'Match enumerate offsets, zip lengths, unzipping zip(*pairs), and lazy iterators.',
    mechanic: 'Decision Trace',
    rounds: [
      {
        kind: 'choice',
        id: 'zr-1',
        scenario: 'Classroom Roll Numbers',
        prompt: 'What is the FIRST line printed by `for pos, name in enumerate(["Ada", "Chidi"], start=1):`?',
        options: ['1 Ada', '0 Ada', '2 Ada', 'TypeError'],
        correctIndex: 0,
        hint: 'start=1 shifts the counter from 0 to 1 without skipping index 0 of the list.',
        explanation: '`enumerate(..., start=1)` starts numbering at 1 while still starting at the first item `"Ada"`.',
      },
      {
        kind: 'choice',
        id: 'zr-2',
        scenario: 'Unequal Lists & strict=True',
        prompt: 'What happens with `list(zip(["Yam", "Rice", "Garri"], [600, 900]))`?',
        code: `print(list(zip(["Yam", "Rice", "Garri"], [600, 900])))`,
        options: [
          `[('Yam', 600), ('Rice', 900)] (stops at shortest)`,
          `[('Yam', 600), ('Rice', 900), ('Garri', None)]`,
          'ValueError',
          'IndexError',
        ],
        correctIndex: 0,
        hint: 'Plain zip() stops as soon as the shorter sequence finishes unless strict=True or zip_longest() is used.',
        explanation: 'Default `zip()` safely truncates to length 2; pass `strict=True` if silent mismatch should raise `ValueError`.',
      },
      {
        kind: 'choice',
        id: 'zr-3',
        scenario: 'Single-Use Lazy Iterator',
        prompt: 'What prints on the SECOND `list(paired)` line?',
        code: `paired = zip(["A", "B"], [1, 2])\nprint(list(paired))\nprint(list(paired))`,
        options: ['[] (empty list)', `[('A', 1), ('B', 2)]`, 'StopIteration', 'None'],
        correctIndex: 0,
        hint: 'zip objects exhaust once you iterate through them completely.',
        explanation: 'A `zip` iterator produces items once; the second `list(paired)` finds it empty (`[]`).',
      },
    ],
  },
  {
    id: 'p2g-comp-conveyor',
    title: 'Comprehension Conveyor',
    moduleId: 'p2-m06-list-comprehension',
    moduleCode: 'M6',
    group: 'M6–M10',
    tagline: 'Read filter gates, ternary transforms, dict comps, and memory-light generators.',
    mechanic: 'Decision Trace',
    rounds: [
      {
        kind: 'choice',
        id: 'cc-1',
        scenario: 'Pass-Mark Transformer',
        prompt: 'What list does `[s + 5 for s in [45, 72, 88] if s >= 60]` build?',
        code: `print([s + 5 for s in [45, 72, 88] if s >= 60])`,
        options: ['[77, 93]', '[50, 77, 93]', '[72, 88]', 'SyntaxError'],
        correctIndex: 0,
        hint: 'Items must pass the trailing `if s >= 60` gate before `+ 5` runs.',
        explanation: '45 is filtered out; 72 and 88 pass the gate and become `[77, 93]`.',
      },
      {
        kind: 'choice',
        id: 'cc-2',
        scenario: 'Dictionary Comprehension',
        prompt: 'What structure does `{k: v * 2 for k, v in [("yam", 500), ("egg", 100)]}` produce?',
        options: [`{'yam': 1000, 'egg': 200}`, `[('yam', 1000), ('egg', 200)]`, `{1000, 200}`, 'TypeError'],
        correctIndex: 0,
        hint: 'Curly braces with `key: value` create a dict.',
        explanation: 'Dict comprehension builds `{ "yam": 1000, "egg": 200 }` cleanly in one expression.',
      },
      {
        kind: 'choice',
        id: 'cc-3',
        scenario: 'Generator Expression vs List',
        prompt: 'When processing 1 million log lines just for `sum(...)`, which saves memory?',
        options: [
          'sum(x * 2 for x in rows) — generator computes one item at a time',
          'sum([x * 2 for x in rows]) — builds all 1 million values in RAM',
          'Both allocate identical memory',
          'Generators cannot work inside sum()',
        ],
        correctIndex: 0,
        hint: 'Parentheses inside `sum(...)` stream items lazily.',
        explanation: 'A generator expression computes values on the fly without allocating a full list.',
      },
    ],
  },
  {
    id: 'p2g-pipeline-builder',
    title: 'Pipeline Builder',
    moduleId: 'p2-m07-higher-order-functions',
    moduleCode: 'M7',
    group: 'M6–M10',
    tagline: 'Chain map, filter, reduce, any/all, and functools.partial cleanly.',
    mechanic: 'Decision Trace',
    rounds: [
      {
        kind: 'choice',
        id: 'pb-1',
        scenario: 'Any & All Checkers',
        prompt: 'For `marks = [62, 74, 48, 90]`, what do `any(m >= 80 ...)` and `all(m >= 50 ...)` return?',
        code: `marks = [62, 74, 48, 90]\nprint(any(m >= 80 for m in marks), all(m >= 50 for m in marks))`,
        options: ['True False', 'True True', 'False False', 'False True'],
        correctIndex: 0,
        hint: '90 satisfies >= 80 (so `any` is True), while 48 breaks `>= 50` (so `all` is False).',
        explanation: '`any` needs just one match (`True`); `all` requires every single item (`False` because of 48).',
      },
      {
        kind: 'choice',
        id: 'pb-2',
        scenario: 'functools.reduce Running Total',
        prompt: 'What does `reduce(lambda acc, x: acc + x, [100, 250, 150], 50)` return?',
        code: `from functools import reduce\nprint(reduce(lambda acc, x: acc + x, [100, 250, 150], 50))`,
        options: ['550', '500', '50', 'TypeError'],
        correctIndex: 0,
        hint: 'Notice the initial value `50` as the third argument!',
        explanation: 'Starting from initialiser 50: 50 + 100 + 250 + 150 = 550.',
      },
      {
        kind: 'choice',
        id: 'pb-3',
        scenario: 'Freezing Arguments with partial',
        prompt: 'After `apply_vat = partial(add_tax, rate=0.075)`, how do you tax ₦2,000?',
        options: ['apply_vat(2000)', 'apply_vat.freeze(2000)', 'add_tax(apply_vat)', 'partial(2000)'],
        correctIndex: 0,
        hint: 'partial returns a new callable with `rate` already locked in.',
        explanation: 'Calling `apply_vat(2000)` supplies the remaining price argument cleanly.',
      },
    ],
  },
  {
    id: 'p2g-closure-vault',
    title: 'Closure Vault',
    moduleId: 'p2-m08-closures-decorators',
    moduleCode: 'M8',
    group: 'M6–M10',
    tagline: 'Keep private trader counters alive with nonlocal and spot late-binding loops.',
    mechanic: 'Decision Trace',
    rounds: [
      {
        kind: 'choice',
        id: 'cv-1',
        scenario: 'Updating Enclosing State',
        prompt: 'Why does omitting `nonlocal count` inside `def bump(): count += 1` raise UnboundLocalError?',
        options: [
          'Assigning `count += 1` makes Python treat `count` as an uninitialised local unless `nonlocal` is declared',
          'Closures cannot store integers',
          'Inner functions never see enclosing variables',
          'Python deletes enclosing frames after return',
        ],
        correctIndex: 0,
        hint: 'Reading an enclosing name works automatically, but mutating the binding requires `nonlocal`.',
        explanation: '`nonlocal count` tells Python to update the closure cell in the outer function.',
      },
      {
        kind: 'choice',
        id: 'cv-2',
        scenario: 'Per-Trader Independent Counter',
        prompt: 'What does `c2()` print after `c1()` ran twice?',
        code: `def make_counter():\n    n = 0\n    def step():\n        nonlocal n\n        n += 1\n        return n\n    return step\nc1 = make_counter()\nc2 = make_counter()\nc1(); c1()\nprint(c2())`,
        options: ['1', '3', '2', '0'],
        correctIndex: 0,
        hint: 'Each call to `make_counter()` packs its own separate backpack (`n = 0`).',
        explanation: 'c1 and c2 hold independent closure cells, so `c2()` starts at 1.',
      },
      {
        kind: 'choice',
        id: 'cv-3',
        scenario: 'Late-Binding Loop Gotcha',
        prompt: 'How do you fix `[lambda: i for i in range(3)]` so each lambda remembers its own `i`?',
        options: ['[lambda i=i: i for i in range(3)]', '[lambda: global i for i in range(3)]', '[lambda(): i for i in range(3)]', 'Use a set comprehension'],
        correctIndex: 0,
        hint: 'Default argument `i=i` is evaluated when each lambda is created.',
        explanation: '`lambda i=i: i` snapshots each loop value right away instead of sharing the final `i = 2`.',
      },
    ],
  },
  {
    id: 'p2g-decorator-dress',
    title: 'Decorator Dress-Up',
    moduleId: 'p2-m08-closures-decorators',
    moduleCode: 'M8',
    group: 'M6–M10',
    tagline: 'Trace @decorator wrapping order, @functools.wraps, and @lru_cache.',
    mechanic: 'Decision Trace',
    rounds: [
      {
        kind: 'choice',
        id: 'dd-1',
        scenario: 'Desugaring `@log_trade`',
        prompt: 'Placing `@log_trade` right above `def sell(): ...` is shorthand for which statement?',
        options: [
          'sell = log_trade(sell)',
          'log_trade = sell(log_trade)',
          'sell() -> log_trade()',
          'import log_trade as sell',
        ],
        correctIndex: 0,
        hint: 'A decorator accepts the original function and returns the wrapped replacement.',
        explanation: '`@decorator` passes the function below into `decorator(func)` and rebinds the function name.',
      },
      {
        kind: 'choice',
        id: 'dd-2',
        scenario: 'Why Use `@functools.wraps(func)`?',
        prompt: 'What metadata does `@wraps(func)` preserve on your wrapper function?',
        options: [
          'Original function `__name__` and `__doc__` docstring',
          'Execution speed doubles automatically',
          'Turns a function into a class',
          'Bypasses TypeError checks',
        ],
        correctIndex: 0,
        hint: 'Without `@wraps`, `sell.__name__` becomes `"wrapper"`.',
        explanation: '`@wraps(func)` copies `__name__` and `__doc__` so debugging and docs stay clear.',
      },
      {
        kind: 'choice',
        id: 'dd-3',
        scenario: 'Stacked Decorators Order',
        prompt: 'Given `@outer` above `@inner` above `def greet():`, which wrapper finishes applying last (outermost)?',
        options: ['@outer wraps the result of @inner', '@inner wraps @outer', 'Only @outer runs', 'SyntaxError'],
        correctIndex: 0,
        hint: 'Python applies decorators bottom-up: `outer(inner(greet))`.',
        explanation: '`@inner` wraps `greet` first, then `@outer` wraps that result — so `@outer` runs first when called!',
      },
    ],
  },
  {
    id: 'p2g-error-detective',
    title: 'Error Detective',
    moduleId: 'p2-m09-type-errors',
    moduleCode: 'M9',
    group: 'M6–M10',
    tagline: 'Read tracebacks from bottom to top and distinguish TypeError look-alikes.',
    mechanic: 'Bug & Output',
    rounds: [
      {
        kind: 'choice',
        id: 'ed-1',
        scenario: 'Forgotten Return Crash',
        prompt: 'Why does `print(rows[0])` fail with `TypeError: \'NoneType\' object is not subscriptable`?',
        code: `def load():\n    items = ["Yam", "Rice"]\nrows = load()\nprint(rows[0])`,
        options: [
          'load() has no `return` statement, so `rows` is `None`',
          'Lists cannot hold strings',
          'Index 0 is invalid on 2 items',
          'print() cannot accept slices',
        ],
        correctIndex: 0,
        hint: 'Read the error literally: the object you put `[0]` on is `NoneType`.',
        explanation: 'Add `return items` inside `load()` so `rows` receives the list instead of `None`.',
      },
      {
        kind: 'choice',
        id: 'ed-2',
        scenario: 'TypeError vs ValueError',
        prompt: 'What error does `int("twenty")` raise — `TypeError` or `ValueError`?',
        options: [
          'ValueError — str is an accepted type, but "twenty" has invalid base-10 digits',
          'TypeError — int() rejects all strings',
          'NameError — twenty is undefined',
          'KeyError',
        ],
        correctIndex: 0,
        hint: 'int("20") works fine, proving strings are the right type — only the content fails!',
        explanation: '`TypeError` means wrong type (`int([1, 2])`); `ValueError` means right type (`str`), bad value.',
      },
      {
        kind: 'choice',
        id: 'ed-3',
        scenario: 'Unhashable Dict Key',
        prompt: 'Why does `{[6.5, 3.4]: "Lagos"}` raise `TypeError: unhashable type: \'list\'`?',
        options: [
          'Mutable lists can change in place, so Python forbids them as dictionary keys — use a tuple `(6.5, 3.4)`',
          'Dictionaries only accept strings',
          'Floats cannot be packed together',
          'Dict literals cannot hold values',
        ],
        correctIndex: 0,
        hint: 'Dictionary keys and set members must be hashable (immutable).',
        explanation: 'Swap `[6.5, 3.4]` for an immutable tuple `(6.5, 3.4)`.',
      },
    ],
  },
  {
    id: 'p2g-safety-net',
    title: 'Safety Net Catcher',
    moduleId: 'p2-m10-exception-handling',
    moduleCode: 'M10',
    group: 'M6–M10',
    tagline: 'Follow try / except / else / finally execution paths and clean guards.',
    mechanic: 'Decision Trace',
    rounds: [
      {
        kind: 'choice',
        id: 'sn-1',
        scenario: 'Which Blocks Run?',
        prompt: 'When `try:` finishes WITHOUT any error, which blocks run?',
        code: `try:\n    val = int("45")\nexcept ValueError:\n    print("except")\nelse:\n    print("else")\nfinally:\n    print("finally")`,
        options: ['else then finally', 'except then finally', 'only else', 'only try'],
        correctIndex: 0,
        hint: '`else` runs only if no exception occurred; `finally` runs every single time.',
        explanation: 'Clean execution skips `except`, runs `else`, and always closes with `finally`.',
      },
      {
        kind: 'choice',
        id: 'sn-2',
        scenario: 'Catching Multiple Specific Errors',
        prompt: 'What is the idiomatic way to catch both `ValueError` and `ZeroDivisionError` together?',
        options: [
          'except (ValueError, ZeroDivisionError) as err:',
          'except ValueError and ZeroDivisionError:',
          'except:',
          'except [ValueError | ZeroDivisionError]:',
        ],
        correctIndex: 0,
        hint: 'Group multiple exception types in a tuple.',
        explanation: '`except (ValueError, ZeroDivisionError) as err:` catches only those two without hiding unexpected bugs.',
      },
      {
        kind: 'choice',
        id: 'sn-3',
        scenario: 'Custom InsufficientFundsError',
        prompt: 'Why avoid a bare `except:` block in real payments code?',
        options: [
          'It silently hides typos (`NameError`), `KeyboardInterrupt`, and unrelated bugs',
          'Bare except runs slower by 100x',
          'Python forbids bare except inside functions',
          'Bare except deletes variables in locals()',
        ],
        correctIndex: 0,
        hint: 'Name the exact exception classes you actually know how to recover from.',
        explanation: 'Swallowing every exception hides real coding mistakes and makes debugging much harder.',
      },
    ],
  },
  {
    id: 'p2g-time-traveller',
    title: 'Time Traveller',
    moduleId: 'p2-m11-date-and-time',
    moduleCode: 'M11',
    group: 'M11–M15',
    tagline: 'Calculate timedeltas, format dates with strftime, and convert Africa/Lagos zones.',
    mechanic: 'Decision Trace',
    rounds: [
      {
        kind: 'choice',
        id: 'tt-1',
        scenario: 'Library Book Due Date',
        prompt: 'Adding `timedelta(days=14)` to `date(2026, 10, 20)` yields which ISO date?',
        code: `from datetime import date, timedelta\nprint((date(2026, 10, 20) + timedelta(days=14)).isoformat())`,
        options: ['2026-11-03', '2026-10-34', '2026-11-04', 'TypeError'],
        correctIndex: 0,
        hint: 'October has 31 days: 20 + 11 reaches Oct 31, leaving 3 days into November.',
        explanation: '`timedelta` handles month boundaries automatically -> `2026-11-03`.',
      },
      {
        kind: 'choice',
        id: 'tt-2',
        scenario: 'Parsing vs Formatting',
        prompt: 'Which method parses the string `"15/10/2026"` into a `datetime` object?',
        options: [
          'datetime.strptime("15/10/2026", "%d/%m/%Y")',
          'datetime.strftime("15/10/2026", "%d/%m/%Y")',
          'datetime.strftime("%Y-%m-%d")',
          'date.split("/")',
        ],
        correctIndex: 0,
        hint: '`p` in `strptime` stands for parse; `f` in `strftime` stands for format.',
        explanation: '`strptime(text, fmt)` parses text into a `datetime` using `%d/%m/%Y`.',
      },
      {
        kind: 'choice',
        id: 'tt-3',
        scenario: 'UTC to Africa/Lagos',
        prompt: 'Nigeria (WAT, `Africa/Lagos`) is UTC+1 year-round. 14:00 UTC equals what time in Lagos?',
        options: ['15:00 WAT', '13:00 WAT', '14:00 WAT', '16:00 WAT'],
        correctIndex: 0,
        hint: 'Add 1 hour to UTC for West Africa Time.',
        explanation: '`ZoneInfo("Africa/Lagos")` has a fixed +01:00 offset: `14:00 UTC` = `15:00` in Lagos.',
      },
    ],
  },
  {
    id: 'p2g-regex-hunter',
    title: 'Regex Hunter',
    moduleId: 'p2-m12-regex',
    moduleCode: 'M12',
    group: 'M11–M15',
    tagline: 'Write and test live regular expressions against Nigerian phones, prices & market commands.',
    mechanic: 'Live Regex',
    rounds: [
      {
        kind: 'regex',
        id: 'rh-1',
        scenario: 'Nigerian Mobile Validator',
        prompt: 'Write a regex that matches local Nigerian numbers starting with 080, 081, 070, or 090 followed by 8 digits (11 digits total).',
        starterPattern: '^0[789][01]\\d{8}$',
        shouldMatch: ['08031234567', '08129876543', '09051112233', '07064445566'],
        shouldNotMatch: ['05031234567', '0803123', '080312345678', '08231234567'],
        suggestedPattern: '^0(70|80|81|90)\\d{8}$',
        hint: 'Anchor with ^ and $, allow prefixes (70|80|81|90), and require \\d{8} after.',
        explanation: '`^0(70|80|81|90)\\d{8}$` rejects invalid prefixes like `050`/`082` and wrong lengths.',
      },
      {
        kind: 'regex',
        id: 'rh-2',
        scenario: 'Market Command Parser',
        prompt: 'Match interactive Market Trader 2.0 commands like `buy 3 yam` or `sell 12 rice` (verb, spaces, digits, item word).',
        starterPattern: '^(buy|sell)\\s+\\d+\\s+[a-z]+$',
        shouldMatch: ['buy 3 yam', 'sell 12 rice', 'buy 1 garri'],
        shouldNotMatch: ['buy yam', 'drop 2 rice', 'buy -3 yam', 'buy 3'],
        suggestedPattern: '^(buy|sell)\\s+\\d+\\s+[a-z]+$',
        hint: 'Group `(buy|sell)`, require whitespace `\\s+`, positive digits `\\d+`, whitespace, and lowercase item name.',
        explanation: 'Named groups in Python (`(?P<action>buy|sell)`) let Market Trader 2.0 extract verb, quantity, and item in one match!',
      },
      {
        kind: 'regex',
        id: 'rh-3',
        scenario: 'WAEC Candidate Code',
        prompt: 'Match exam registration codes starting with `NG-`, followed by 4 digits and 2 uppercase letters (e.g. `NG-2026AB`).',
        starterPattern: '^NG-\\d{4}[A-Z]{2}$',
        shouldMatch: ['NG-2026AB', 'NG-0142ZK'],
        shouldNotMatch: ['GH-2026AB', 'NG-202AB', 'NG-2026ab', 'NG-2026ABC'],
        suggestedPattern: '^NG-\\d{4}[A-Z]{2}$',
        hint: 'Literal `NG-` + 4 digits `\\d{4}` + 2 capital letters `[A-Z]{2}` anchored with ^ and $.',
        explanation: '`^NG-\\d{4}[A-Z]{2}$` enforces prefix, exact year/number length, and uppercase suffix.',
      },
    ],
  },
  {
    id: 'p2g-file-clerk',
    title: 'File Cabinet Clerk',
    moduleId: 'p2-m13-file-handling',
    moduleCode: 'M13',
    group: 'M11–M15',
    tagline: 'Pick safe file modes (r/w/a/x), with-blocks, JSON load/dump, and CSV DictReader.',
    mechanic: 'Decision Trace',
    rounds: [
      {
        kind: 'choice',
        id: 'fc-1',
        scenario: 'Adding a Line Without Wiping History',
        prompt: 'Which `open()` mode adds a new attendance entry to the END of `"log.txt"` without erasing yesterday’s rows?',
        options: ['"a" (append)', '"w" (write)', '"r" (read)', '"x" (exclusive create)'],
        correctIndex: 0,
        hint: '`"w"` truncates existing contents to zero bytes!',
        explanation: '`"a"` preserves existing lines and writes new content at the end; `"w"` overwrites from scratch.',
      },
      {
        kind: 'choice',
        id: 'fc-2',
        scenario: 'Dictionary to JSON String vs File',
        prompt: 'You want to serialise `state` directly into an open file handle `f`. Which call fits?',
        options: ['json.dump(state, f)', 'json.dumps(state, f)', 'json.load(state, f)', 'f.write(state)'],
        correctIndex: 0,
        hint: 'Think `dump` -> file handle, `dumps` -> `s`tring.',
        explanation: '`json.dump(obj, file)` writes straight to `f`; `json.dumps(obj)` returns a JSON string.',
      },
      {
        kind: 'choice',
        id: 'fc-3',
        scenario: 'Reading Named CSV Columns',
        prompt: 'After `reader = csv.DictReader(f)`, how do you access the `"Score"` column of `row`?',
        options: ['row["Score"]', 'row[1]', 'reader.column("Score")', 'row.Score'],
        correctIndex: 0,
        hint: 'DictReader turns each row into a dictionary keyed by header name.',
        explanation: 'With `csv.DictReader`, every row maps header strings to string cell values (`row["Score"]`).',
      },
    ],
  },
  {
    id: 'p2g-class-builder',
    title: 'Class Builder',
    moduleId: 'p2-m14-classes-objects',
    moduleCode: 'M14',
    group: 'M11–M15',
    tagline: 'Inspect self, inheritance with super(), @property guards, and class vs instance attrs.',
    mechanic: 'Decision Trace',
    rounds: [
      {
        kind: 'choice',
        id: 'cb-1',
        scenario: 'Calling Parent Initialiser',
        prompt: 'Inside `class PerishableItem(MarketItem):`, how do you pass `name, price` up to `MarketItem.__init__`?',
        options: [
          'super().__init__(name, price)',
          'self.parent(name, price)',
          'MarketItem.create(name, price)',
          'super.init(self)',
        ],
        correctIndex: 0,
        hint: 'Use `super()` followed by `.__init__(...)` without passing `self` manually.',
        explanation: '`super().__init__(...)` automatically binds `self` and delegates setup to the parent class.',
      },
      {
        kind: 'choice',
        id: 'cb-2',
        scenario: 'Missing `self` Parameter',
        prompt: 'Calling `t.balance()` raises `TypeError: balance() takes 0 positional arguments but 1 was given`. Why?',
        options: [
          'Method was defined as `def balance():` instead of `def balance(self):`',
          'Too many floats passed',
          't is not an instance',
          'Missing `@dataclass` decorator',
        ],
        correctIndex: 0,
        hint: 'Python automatically passes the instance `t` as the hidden first argument.',
        explanation: 'Every normal instance method must declare `self` as its first parameter!',
      },
      {
        kind: 'choice',
        id: 'cb-3',
        scenario: 'Validated Attribute Updates',
        prompt: 'Which decorator lets `trader.cash = -500` run validation and raise `ValueError` instead of storing negative money?',
        options: ['@property paired with @cash.setter', '@staticmethod', '@classmethod', '@functools.wraps'],
        correctIndex: 0,
        hint: 'Getters and setters on Python attributes use `@property`.',
        explanation: '`@property` exposes computed/validated access with natural dot syntax (`trader.cash = ...`).',
      },
    ],
  },
  {
    id: 'p2g-pip-shop',
    title: 'Pip Shop Challenge',
    moduleId: 'p2-m15-pip',
    moduleCode: 'M15',
    group: 'M11–M15',
    tagline: 'Pin dependencies cleanly, inspect pip show, and dodge dangerous typosquatting.',
    mechanic: 'Decision Trace',
    rounds: [
      {
        kind: 'choice',
        id: 'ps-1',
        scenario: 'Spotting Typosquatting Safety',
        prompt: 'You want the famous HTTP library for Python APIs. Which package name is genuine on PyPI?',
        options: ['requests', 'reqeusts', 'python-requestss', 'http-requests-ng'],
        correctIndex: 0,
        hint: 'Read letter by letter before running `pip install` — fake look-alike names steal credentials!',
        explanation: '`requests` is the real package; attackers register typos like `reqeusts` to trick hurried developers.',
      },
      {
        kind: 'choice',
        id: 'ps-2',
        scenario: 'Version Pinning in requirements.txt',
        prompt: 'What does `pandas==2.2.3` inside `requirements.txt` guarantee?',
        options: [
          'Exact version 2.2.3 is installed so teammates get identical behaviour',
          'Latest pre-release beta is installed every hour',
          'pandas is uninstalled first',
          'Python 2 is required',
        ],
        correctIndex: 0,
        hint: '`==` locks the exact release.',
        explanation: '`==` pins a reproducible version, while `~=` permits safe patch updates and `>=` allows newer major versions.',
      },
      {
        kind: 'choice',
        id: 'ps-3',
        scenario: 'Best Way When `pip` Is Not on PATH',
        prompt: 'If Windows warns `"pip is not recognised"`, which command runs the pip tied directly to your active Python?',
        options: ['python -m pip install requests', 'sudo apt pip install', 'import pip()', 'pip.exe --bypass'],
        correctIndex: 0,
        hint: '`-m` runs a library module using the active interpreter.',
        explanation: '`python -m pip install ...` ensures packages land in the exact Python environment you run.',
      },
    ],
  },
  {
    id: 'p2g-room-keeper',
    title: 'Room Keeper',
    moduleId: 'p2-m16-venv',
    moduleCode: 'M16',
    group: 'M16–M20',
    tagline: 'Isolate conflicting projects across Windows & macOS/Linux and protect `.env` secrets.',
    mechanic: 'Decision Trace',
    rounds: [
      {
        kind: 'choice',
        id: 'rk-1',
        scenario: 'Cross-Platform Activation',
        prompt: 'On macOS/Linux you run `source .venv/bin/activate`. What is the Windows equivalent in CMD/PowerShell?',
        options: [
          '.\\.venv\\Scripts\\activate',
          'source .venv/bin/activate.exe',
          'cd .venv && python run',
          'pip activate .venv',
        ],
        correctIndex: 0,
        hint: 'Windows venv puts activation scripts inside `Scripts\\` rather than `bin/`.',
        explanation: 'On Windows PowerShell/CMD run `.\\.venv\\Scripts\\activate` (and allow RemoteSigned if execution policy blocks scripts).',
      },
      {
        kind: 'choice',
        id: 'rk-2',
        scenario: 'Git Hygiene Check',
        prompt: 'Which two items should ALWAYS appear in `.gitignore` for a Python API project?',
        options: [
          '.venv/ and .env',
          'requirements.txt and main.py',
          'README.md and tests/',
          'app.py and __init__.py',
        ],
        correctIndex: 0,
        hint: 'Never push megabytes of installed environment files or secret API keys to GitHub!',
        explanation: 'Ignore `.venv/` (rebuilt via `requirements.txt`) and `.env` (contains private tokens/secrets).',
      },
      {
        kind: 'choice',
        id: 'rk-3',
        scenario: 'Two Projects Need Different Pandas Versions',
        prompt: 'Project A requires `pandas==1.5.3` while Project B needs `pandas==2.2.3`. How does `venv` help?',
        options: [
          'Each project keeps its own separate site-packages folder so versions never collide',
          'venv merges both versions into one hybrid library',
          'venv deletes Project A automatically',
          'Python switches versions inside requirements.txt at runtime',
        ],
        correctIndex: 0,
        hint: 'Think of each venv as a separate locked workshop room.',
        explanation: 'Virtual environments isolate installed dependencies per project cleanly.',
      },
    ],
  },
  {
    id: 'p2g-stats-lab',
    title: 'Stats Lab',
    moduleId: 'p2-m17-statistics-numpy',
    moduleCode: 'M17',
    group: 'M16–M20',
    tagline: 'Separate mean vs median outliers, standard deviation, and linear regression.',
    mechanic: 'Decision Trace',
    rounds: [
      {
        kind: 'choice',
        id: 'sl-1',
        scenario: 'Outlier-Resistant Average',
        prompt: 'Weekly stall sales are `[2000, 2200, 2100, 2300, 50000]`. Which average best shows the typical day?',
        options: [
          'statistics.median -> 2200 (ignores the 50,000 spike)',
          'statistics.mean -> 11720',
          'statistics.stdev -> 21398',
          'max(sales) -> 50000',
        ],
        correctIndex: 0,
        hint: 'Extreme spikes pull the arithmetic mean sharply upward.',
        explanation: 'The median (`2200`) stays anchored at the middle value even when one extreme day occurs.',
      },
      {
        kind: 'choice',
        id: 'sl-2',
        scenario: 'Correlation Meaning',
        prompt: 'What does `statistics.correlation(study_hours, scores) = 0.91` tell a teacher?',
        options: [
          'Strong positive linear relationship — higher hours track higher scores',
          'Study hours have zero connection to scores',
          'Studying lowers scores strongly',
          '91 learners took the exam',
        ],
        correctIndex: 0,
        hint: 'Correlation ranges from -1.0 (opposite) through 0 (none) to +1.0 (together).',
        explanation: 'A value near +1 (+0.91) indicates strong positive co-movement (while remembering correlation is not automatic proof of cause!).',
      },
      {
        kind: 'choice',
        id: 'sl-3',
        scenario: 'Sample vs Population Stdev',
        prompt: 'Which `statistics` function divides by `n - 1` (Bessel’s correction) for a sample of 15 students?',
        options: ['statistics.stdev(scores)', 'statistics.pstdev(scores)', 'statistics.median(scores)', 'statistics.quantiles(scores)'],
        correctIndex: 0,
        hint: 'The `p` prefix stands for population (`N`); without `p` it is sample (`n - 1`).',
        explanation: '`stdev` computes sample standard deviation (`n - 1`); `pstdev` computes full-population spread (`N`).',
      },
    ],
  },
  {
    id: 'p2g-numpy-grid',
    title: 'NumPy Grid',
    moduleId: 'p2-m17-statistics-numpy',
    moduleCode: 'M17',
    group: 'M16–M20',
    tagline: 'Master 2D matrix shapes, broadcasting rules, boolean masks, and axis=0/1.',
    mechanic: 'Decision Trace',
    rounds: [
      {
        kind: 'choice',
        id: 'ng-1',
        scenario: 'Axis Collapse Direction',
        prompt: 'For a `scores` matrix of shape `(3, 4)` (3 students x 4 subjects), what shape does `scores.mean(axis=0)` return?',
        code: `import numpy as np\nscores = np.array([[80, 70, 90, 85], [60, 75, 88, 92], [90, 85, 84, 79]])\nprint(scores.mean(axis=0).shape)`,
        options: ['(4,) — one average per subject column', '(3,) — one average per student row', '(3, 4)', '() scalar'],
        correctIndex: 0,
        hint: '`axis=0` collapses downwards across rows, leaving one value per column.',
        explanation: '`axis=0` aggregates along the 3 rows to produce `(4,)` subject averages; `axis=1` collapses columns to `(3,)`.',
      },
      {
        kind: 'choice',
        id: 'ng-2',
        scenario: '2D Broadcasting Check',
        prompt: 'Can you add a `(3, 1)` Naira bonus column to a `(3, 4)` matrix directly?',
        options: [
          'Yes -> stretches cleanly to `(3, 4)`',
          'No -> raises ValueError',
          'Result becomes `(4, 3)`',
          'Only if converted to a Python list first',
        ],
        correctIndex: 0,
        hint: 'Trailing axes match when equal or when one side has size `1`.',
        explanation: '`(3, 4)` and `(3, 1)` match on axis 0 (`3 == 3`) and stretch `1 -> 4` on axis 1!',
      },
      {
        kind: 'choice',
        id: 'ng-3',
        scenario: 'Boolean Mask Filter',
        prompt: 'What does `arr[arr > 80]` return for `arr = np.array([75, 88, 60, 95])`?',
        code: `import numpy as np\narr = np.array([75, 88, 60, 95])\nprint(arr[arr > 80])`,
        options: ['[88 95]', '[False  True False  True]', '[1 3]', 'TypeError'],
        correctIndex: 0,
        hint: '`arr > 80` makes the boolean mask; indexing `arr[mask]` keeps matching values.',
        explanation: 'Boolean indexing selects only elements where the mask is `True` -> `array([88, 95])`.',
      },
    ],
  },
  {
    id: 'p2g-pandas-detective',
    title: 'Pandas Detective',
    moduleId: 'p2-m18-pandas',
    moduleCode: 'M18',
    group: 'M16–M20',
    tagline: 'Solve school & market DataFrame queries with loc/iloc, fillna, groupby & merge.',
    mechanic: 'Decision Trace',
    rounds: [
      {
        kind: 'choice',
        id: 'pd2-1',
        scenario: 'loc vs iloc Indexing',
        prompt: 'Which selector uses **integer positions** (like Python slice `0:2`, exclusive end) rather than index labels?',
        options: ['df.iloc[0:2, 1:3]', 'df.loc[0:2, ["Maths"]]', 'df.query("0:2")', 'df.at[0]'],
        correctIndex: 0,
        hint: 'Think `i` in `iloc` = integer position; `loc` = label.',
        explanation: '`iloc` slices by integer position (stop-exclusive); `loc` selects by index/column label (stop-inclusive!).',
      },
      {
        kind: 'choice',
        id: 'pd2-2',
        scenario: 'Combining Two Conditions in Pandas',
        prompt: 'Which syntax correctly filters `df` where Maths >= 70 AND Arm == "SS2A"?',
        options: [
          'df[(df["Maths"] >= 70) & (df["Arm"] == "SS2A")]',
          'df[df["Maths"] >= 70 and df["Arm"] == "SS2A"]',
          'df.where("Maths >= 70 && Arm == SS2A")',
          'df["Maths" >= 70]',
        ],
        correctIndex: 0,
        hint: 'Wrap each Series condition in parentheses and use `&` instead of `and`.',
        explanation: 'Pandas boolean Series require bitwise `&` / `|` with parentheses around each comparison.',
      },
      {
        kind: 'choice',
        id: 'pd2-3',
        scenario: 'Grouping Per Market Stall',
        prompt: 'How do you find the total Naira revenue per `"Market"` in sales DataFrame `df`?',
        options: [
          'df.groupby("Market")["Revenue"].sum()',
          'df.sort_values("Market").count()',
          'df["Revenue"].merge("Market")',
          'df.pivot_table("Revenue")',
        ],
        correctIndex: 0,
        hint: 'Group by the category column first, select the numeric column, then aggregate.',
        explanation: '`df.groupby("Market")["Revenue"].sum()` buckets rows by market and sums revenue cleanly.',
      },
    ],
  },
  {
    id: 'p2g-scraper-safari',
    title: 'Scraper Safari',
    moduleId: 'p2-m19-web-scraping',
    moduleCode: 'M19',
    group: 'M16–M20',
    tagline: 'Read robots.txt first, pace your requests politely, and extract data without hitting traps!',
    mechanic: 'Polite Scraping',
    rounds: [
      {
        kind: 'scraper',
        id: 'ss-1',
        siteTitle: 'Naija Market Prices',
        siteUrl: 'https://naijamarket.mock/',
        robotsTxt: `User-agent: *\nAllow: /\nDisallow: /private-bids/\nCrawl-delay: 2`,
        htmlSnippet: `<table id="price-table">\n  <tr class="item-row"><td>White Garri</td><td class="price">2400</td></tr>\n  <tr class="item-row"><td>Ofada Rice</td><td class="price">1850</td></tr>\n</table>`,
        goal: 'Extract every produce price from the market table cleanly while obeying Crawl-delay.',
        targetPath: '/',
        minDelaySec: 2,
        selectorOptions: [
          'soup.select("tr.item-row td.price")',
          'soup.find("a", class_="admin")',
          'soup.select("#private-bids")',
          'soup.find_all("script")',
        ],
        correctSelectorIndex: 0,
        explanation: 'Checking `robots.txt` shows `Crawl-delay: 2` and `/` is allowed; `tr.item-row td.price` targets the price cells cleanly.',
      },
      {
        kind: 'scraper',
        id: 'ss-2',
        siteTitle: 'Unity College Weekly',
        siteUrl: 'https://schoolnews.mock/',
        robotsTxt: `User-agent: *\nAllow: /\nDisallow: /admin/\nCrawl-delay: 1`,
        htmlSnippet: `<section id="articles">\n  <article class="post"><h2 class="headline">JETS Club Wins</h2></article>\n</section>`,
        goal: 'Extract all article headlines cleanly from `#articles` with polite pacing.',
        targetPath: '/',
        minDelaySec: 1,
        selectorOptions: [
          'soup.select("#articles article.post h2.headline")',
          'soup.select("div.login-admin input")',
          'soup.find("table")',
          'soup.select("nav.pagination > span")',
        ],
        correctSelectorIndex: 0,
        explanation: 'Respecting `Crawl-delay: 1` and scoping `#articles article.post h2.headline` avoids navigation links and `/admin/`.',
      },
      {
        kind: 'scraper',
        id: 'ss-3',
        siteTitle: 'NPFL Matchday Results',
        siteUrl: 'https://npflresults.mock/',
        robotsTxt: `User-agent: *\nAllow: /\nDisallow: /api/internal/\nCrawl-delay: 2`,
        htmlSnippet: `<ul class="fixtures">\n  <li data-home="Enyimba">Enyimba 2 - 1 Kano Pillars</li>\n  <li data-home="Remo Stars">Remo Stars 1 - 0 Shooting Stars</li>\n</ul>`,
        goal: 'Collect all match result lines politely according to robots.txt.',
        targetPath: '/',
        minDelaySec: 2,
        selectorOptions: [
          'soup.select("ul.fixtures li")',
          'soup.select("#internal-key")',
          'soup.find_all("footer")',
          'soup.select("tr.hidden-row")',
        ],
        correctSelectorIndex: 0,
        explanation: 'Honour `Crawl-delay: 2` (`time.sleep(2)`) and iterate over `soup.select("ul.fixtures li")` with `.get_text(strip=True)`.',
      },
    ],
  },
  {
    id: 'p2g-api-postman',
    title: 'API Postman',
    moduleId: 'p2-m20-apis',
    moduleCode: 'M20',
    group: 'M16–M20',
    tagline: 'Compose HTTP requests interactively (method, URL, JSON payload) and inspect real status codes.',
    mechanic: 'API Composer',
    rounds: [
      {
        kind: 'api',
        id: 'ap-1',
        scenario: 'Check Live Abuja Weather',
        goal: 'Send a GET request with query parameter `?city=Abuja` to read Abuja weather JSON.',
        endpointHint: 'https://api.naija.mock/weather?city=Abuja',
        expectedMethod: 'GET',
        expectedUrlContains: '/weather?city=abuja',
        explanation: 'Safe read requests use HTTP `GET` with query parameters (`?city=Abuja`) and expect `200 OK`.',
      },
      {
        kind: 'api',
        id: 'ap-2',
        scenario: 'Enrol a New Learner via REST POST',
        goal: 'Send a POST request to `https://api.naija.mock/students` with JSON containing `"name"` (e.g. `"Zainab"`), `"class"`, and `"score"`.',
        endpointHint: 'https://api.naija.mock/students',
        expectedMethod: 'POST',
        expectedUrlContains: '/students',
        sampleBody: '{"name": "Zainab", "class": "SS2", "score": 94}',
        requireJsonField: 'name',
        explanation: 'Creating a record uses HTTP `POST` + JSON payload, returning `201 Created` on valid input or `400` if `"name"` is blank.',
      },
      {
        kind: 'api',
        id: 'ap-3',
        scenario: 'Update Student 12’s Score via PUT',
        goal: 'Send a PUT request to `https://api.naija.mock/students/12` updating `"score"` in the JSON body.',
        endpointHint: 'https://api.naija.mock/students/12',
        expectedMethod: 'PUT',
        expectedUrlContains: '/students/12',
        sampleBody: '{"score": 97}',
        requireJsonField: 'score',
        explanation: 'Updating a specific resource targets `/students/12` via `PUT` or `PATCH` and responds with `200 OK`.',
      },
    ],
  },
  {
    id: 'p2g-endpoint-builder',
    title: 'Endpoint Builder',
    moduleId: 'p2-m20-apis',
    moduleCode: 'M20',
    group: 'M16–M20',
    tagline: 'Design FastAPI & Flask routes, handle missing IDs with 404, and validate JSON inputs.',
    mechanic: 'Decision Trace',
    rounds: [
      {
        kind: 'choice',
        id: 'eb-1',
        scenario: 'Handling Missing Path IDs',
        prompt: 'Inside `@app.get("/students/{student_id}")`, what should run when `student_id` is absent from `STUDENTS`?',
        options: [
          'raise HTTPException(status_code=404, detail="Student not found")',
          'return 200 OK with empty string',
          'Crash with unhandled KeyError (500)',
          'Redirect to robots.txt',
        ],
        correctIndex: 0,
        hint: 'Clients rely on `404 Not Found` to distinguish missing IDs from server crashes (`500`).',
        explanation: '`HTTPException(status_code=404, detail=...)` returns a clear structured JSON error without crashing the server.',
      },
      {
        kind: 'choice',
        id: 'eb-2',
        scenario: 'Flask Status Tuple Validation',
        prompt: 'In Flask, how do you return both a JSON error message AND status code `400` when `"name"` is missing?',
        options: [
          'return jsonify({"error": "name required"}), 400',
          'return 400, "missing"',
          'print(400)',
          'status_code = 400',
        ],
        correctIndex: 0,
        hint: 'Return a 2-item tuple `(response_body, status_code)`.',
        explanation: 'Flask treats `(jsonify(...), 400)` as the JSON response body paired with HTTP `400 Bad Request`.',
      },
      {
        kind: 'choice',
        id: 'eb-3',
        scenario: 'Protecting API Secrets',
        prompt: 'Where should your secret SMS/payment API key live instead of hard-coding it into `main.py`?',
        options: [
          'An environment variable read via `os.getenv("NAIJA_API_KEY")` (with `.env` in `.gitignore`)',
          'Inside a public HTML comment on the homepage',
          'Inside the endpoint URL path `/api/v1/key=secret`',
          'In the browser page `<title>`',
        ],
        correctIndex: 0,
        hint: 'Never commit credentials to GitHub or expose them in browser HTML.',
        explanation: '`os.getenv(...)` loads secrets at runtime from environment configuration kept safely outside Git.',
      },
    ],
  },
];

export interface DailyChallengeItem {
  gameId: string;
  gameTitle: string;
  moduleCode: string;
  round: ChoiceGameRound;
}

/**
 * Deterministic daily rotating 5-question challenge seeded from YYYY-MM-DD.
 */
export function buildDailyPart2Challenge(dateStr: string): DailyChallengeItem[] {
  const pool: DailyChallengeItem[] = [];
  for (const game of PART2_MINI_GAMES) {
    for (const round of game.rounds) {
      if (round.kind === 'choice') {
        pool.push({
          gameId: game.id,
          gameTitle: game.title,
          moduleCode: game.moduleCode,
          round,
        });
      }
    }
  }
  // Simple deterministic LCG hash from YYYY-MM-DD
  let seed = 0;
  for (let i = 0; i < dateStr.length; i++) {
    seed = (seed * 31 + dateStr.charCodeAt(i)) >>> 0;
  }
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  // Pick 5 distinct games for balanced variety across modules
  const chosen: DailyChallengeItem[] = [];
  const usedGames = new Set<string>();
  for (const item of copy) {
    if (usedGames.has(item.gameId)) continue;
    chosen.push(item);
    usedGames.add(item.gameId);
    if (chosen.length >= 5) break;
  }
  return chosen;
}
