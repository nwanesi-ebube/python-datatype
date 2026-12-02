import { ModuleExerciseBank } from '../../types/lab';

export const PART2_GROUP2_BANKS: ModuleExerciseBank[] = [
  // =========================================================================
  // M6: LIST COMPREHENSION (12 MCQ, 5 Theory, 6 Coding, 4 Debugging)
  // =========================================================================
  {
    moduleId: 'p2-m06-list-comprehension',
    mcq: [
      {
        id: 'p2e-m06-mcq1',
        context: 'Farm Produce Discount Filter',
        prompt: 'What does `[round(p * 0.9) for p in [1000, 350, 2000] if p >= 500]` produce?',
        options: ['[900, 1800]', '[900, 315, 1800]', '[1000, 2000]', '[False, False, True]'],
        correctIndex: 0,
        explanation: 'The trailing `if p >= 500` filters first (`1000` and `2000`), dropping `350`, then multiplies the survivors by `0.9` -> `[900, 1800]`.',
        hints: ['Read `for` then `if` then transform expression.', 'Does `350` pass `p >= 500`?', 'Compute `round(1000*0.9)` and `round(2000*0.9)`.'],
      },
      {
        id: 'p2e-m06-mcq2',
        context: 'Exam Grade Ternary Transformation',
        prompt: 'Why does `if/else` move BEFORE `for` in `["Pass" if s >= 50 else "Retry" for s in scores]`?',
        options: [
          'A two-way `if/else` selects the output value for EVERY element rather than filtering elements out',
          'Python forbids `else` anywhere in comprehensions',
          'Putting `if/else` on the left filters out scores under 50',
          'It changes the return type from `list` to `dict`',
        ],
        correctIndex: 0,
        explanation: 'Trailing `if cond` at the right FILTERS which items stay. Leading `A if cond else B` TRANSFORMS every item into either `A` or `B`.',
        hints: ['Filter (`if`) vs conditional transform (`A if cond else B`).', 'How long is the output when transforming vs filtering?', 'Same length -> ternary goes on the left!'],
      },
      {
        id: 'p2e-m06-mcq3',
        context: 'Poultry Coop Dictionary Comprehension',
        prompt: 'What does `{k: v * 2 for k, v in {"Chicks": 12, "Hens": 5}.items()}` return?',
        options: [
          '{"Chicks": 24, "Hens": 10}',
          '[24, 10]',
          '{"Chicks", "Hens"}',
          'SyntaxError',
        ],
        correctIndex: 0,
        explanation: 'Using curly braces `{key_expr: val_expr for ...}` produces a `dict` comprehension directly.',
        hints: ['Look for `:` between key and value.', 'Multiplies every egg/bird count by 2.', 'Returns a new dictionary.'],
      },
      {
        id: 'p2e-m06-mcq4',
        context: 'Broadcast Tag Deduplication Set',
        prompt: 'What type and value does `{w.lower() for w in ["News", "Sport", "NEWS"]}` create?',
        options: [
          'A `set`: `{"news", "sport"}`',
          'A `dict` with `None` values',
          'A `list`: `["news", "sport", "news"]`',
          'A `tuple` of two items',
        ],
        correctIndex: 0,
        explanation: 'Curly braces WITHOUT a colon (`{expr for ...}`) build a `set` comprehension, automatically deduplicating `"news"` and `"NEWS"`.',
        hints: ['Is there a `:` colon inside `{...}`?', 'Sets eliminate duplicates.', 'Lowercasing turns `"NEWS"` into `"news"`.'],
      },
      {
        id: 'p2e-m06-mcq5',
        context: 'Sensor Telemetry Generator Memory Check',
        prompt: 'How does `sum(x * x for x in range(1000))` differ from `sum([x * x for x in range(1000)])`?',
        options: [
          'The generator expression streams numbers one by one without building a 1,000-element list in memory',
          'Generator expressions cannot be passed into `sum()`',
          'The generator runs backwards from `999` down to `0`',
          'List comprehensions calculate a different numeric sum',
        ],
        correctIndex: 0,
        explanation: 'Omitting square brackets passes a lazy generator expression straight to `sum()`, using constant O(1) memory instead of allocating a temporary list.',
        hints: ['Think about memory allocation for `range(1_000_000)`.', 'Lazy stream vs eager list.', 'Both produce the identical sum.'],
      },
      {
        id: 'p2e-m06-mcq6',
        context: 'Classroom Matrix Flattening Order',
        prompt: 'Which nested list comprehension flattens `grid = [[1, 2], [3, 4]]` into `[1, 2, 3, 4]`?',
        options: [
          '`[num for row in grid for num in row]`',
          '`[num for num in row for row in grid]`',
          '`[row for num in grid]`',
          '`[grid[row][num]]`',
        ],
        correctIndex: 0,
        explanation: 'Multiple `for` clauses inside a comprehension follow the EXACT left-to-right nesting order of standard loops: outer `for row in grid:` first, inner `for num in row:` second.',
        hints: ['Write it as two nested loops top-to-bottom.', 'Copy those `for` lines in that same left-to-right order.', '`for row in grid` comes before `for num in row`.'],
      },
      {
        id: 'p2e-m06-mcq7',
        context: 'Library Shelf Comprehension Readability Guard',
        prompt: 'When should a developer replace a list comprehension with a normal `for` loop?',
        options: [
          'When it uses 3+ nested loops, complex error handling, or side effects like logging/saving files',
          'Whenever the input list has more than 5 items',
          'Whenever a ternary `if/else` is included',
          'Whenever building a new filtered list',
        ],
        correctIndex: 0,
        explanation: 'Comprehensions shine for clear 1–2 clause filtering/mapping. Deep nesting, side-effects (`print`/`append`), or `try/except` belong in readable `for` blocks.',
        hints: ['Readability beats clever one-liners.', 'Can `try/except` live inside a comprehension?', 'Complex multi-step logic suits `for`.'],
      },
      {
        id: 'p2e-m06-mcq8',
        context: 'Logistics Manifest Comprehension Variable Scope',
        prompt: 'In Python 3, if you run `res = [x * 2 for x in [1, 2, 3]]` inside a function, is `x` defined AFTER the comprehension?',
        options: [
          'No — the loop variable `x` stays private inside the comprehension scope',
          'Yes — `x` leaks out equal to `3`',
          'Yes — `x` becomes a global variable',
          'Only if the list has 3 or fewer items',
        ],
        correctIndex: 0,
        explanation: 'Python 3 executes comprehensions in their own isolated scope so loop variables like `x` never overwrite or leak into the surrounding variables.',
        hints: ['Python 3 fixed the old Python 2 variable leak.', 'Check whether `x` exists outside `[...]`.', 'Isolated scope -> `NameError` if accessed outside.'],
      },
      {
        id: 'p2e-m06-mcq9',
        context: 'Naira-to-USD Comprehension Map',
        prompt: 'What is `len([p / 1600 for p in [3200, 4800, 6400]])`?',
        options: ['3', '1', '0', '6400'],
        correctIndex: 0,
        explanation: 'Without an `if` filter, mapping produces one output item per input item (length 3).',
        hints: ['Count input items in `[3200, 4800, 6400]`.', 'There is no filter clause.', '3 items in -> 3 items out.'],
      },
      {
        id: 'p2e-m06-mcq10',
        context: 'Bakery Side-Effect Anti-Pattern',
        prompt: 'Why is `[print(c) for c in ["Bread", "Cake"]]` discouraged in Python?',
        options: [
          'It allocates an unnecessary list of `[None, None]` just for `print` side effects; a normal `for` loop is cleaner',
          '`print()` raises `TypeError` inside list brackets',
          'It prints items in reverse order',
          'It converts `"Bread"` to lowercase automatically',
        ],
        correctIndex: 0,
        explanation: 'Comprehensions exist to BUILD a new collection. Using one purely for `print()` creates and discards `[None, None]`, wasting memory and confusing readers.',
        hints: ['What value does `print(c)` return?', '`[None, None]` is created and thrown away.', 'Use a regular `for` loop for side effects.'],
      },
      {
        id: 'p2e-m06-mcq11',
        context: 'Hospital Room Odd-Number Selector',
        prompt: 'What does `tuple(x for x in range(1, 6) if x % 2 == 1)` return?',
        options: ['(1, 3, 5)', '[1, 3, 5]', 'Generator object <genexpr>', '(1, 2, 3, 4, 5)'],
        correctIndex: 0,
        explanation: 'Note there is no "tuple comprehension" syntax `(x for ...)` alone — that creates a generator! Passing that generator into `tuple(...)` creates `(1, 3, 5)`.',
        hints: ['`(...)` around `x for ...` is a generator expression.', 'Passing it to `tuple(...)` consumes it into a tuple.', 'Odds in 1..5 are 1, 3, 5.'],
      },
      {
        id: 'p2e-m06-mcq12',
        context: 'Dictionary Key-Value Invert Comprehension',
        prompt: 'What does `{v: k for k, v in {"A": 1, "B": 2}.items()}` produce?',
        options: ['{1: "A", 2: "B"}', '{"A": 1, "B": 2}', '[(1, "A"), (2, "B")]', 'TypeError'],
        correctIndex: 0,
        explanation: 'Swapping key `k` and value `v` in a dict comprehension cleanly inverts the lookup mapping.',
        hints: ['Look at `{v: k ...}`.', '`v` becomes key, `k` becomes value.', 'Gives `{1: "A", 2: "B"}`.'],
      },
    ],
    theory: [
      {
        id: 'p2e-m06-th1',
        context: 'Toll Gate Fee Bracket Transformation',
        prompt: 'Contrast placing `if` at the END of a list comprehension vs `if/else` BEFORE `for`.',
        keyPoints: ['Trailing `if cond` acts as a FILTER that drops items failing `cond` (shorter output).', 'Leading `A if cond else B` is a conditional EXPRESSION evaluated for every item (same length).', 'You can combine both: `[A if cond else B for x in seq if keep(x)]`.'],
        modelAnswer: 'A trailing `if` after `for` filters items out so only matching items appear in the result. An `if ... else ...` before `for` is a ternary mapping expression that chooses which value every surviving item becomes without dropping elements.',
        hints: ['Filter vs conditional transform.', 'Which changes output length?', 'Can both appear in one comprehension?'],
      },
      {
        id: 'p2e-m06-th2',
        context: 'Power Meter Bulk Streaming Sum',
        prompt: 'Compare `[x for x in big]` (list comprehension) against `(x for x in big)` (generator expression).',
        keyPoints: ['List comprehension computes and stores every item immediately in RAM (eager); supports `len()`, indexing, and multiple loops.', 'Generator expression yields one element lazily on demand (tiny O(1) RAM) and exhausts after one pass.', 'Prefer generator expressions inside `sum()`, `any()`, `all()`, `max()`, or `min()`.'],
        modelAnswer: 'List comprehensions build the entire list in memory at once, supporting indexing, `len()`, and reuse. Generator expressions produce values lazily one at a time using almost zero memory, ideal for passing directly into `sum()`, `any()`, or `max()` when only one pass is needed.',
        hints: ['Memory usage and eagerness.', 'Reusability and `len()`.', 'Give examples like `sum(...)`.'],
      },
      {
        id: 'p2e-m06-th3',
        context: 'Cinema Multiplex Grid Loop Conversion',
        prompt: 'Show the exact equivalence between a 2-level nested `for` loop and a nested list comprehension.',
        keyPoints: ['Outer `for` clause comes FIRST on the left; inner `for` clause comes SECOND.', 'Body expression sits at the very front.', 'Both loops append items in identical traversal order.'],
        modelAnswer: 'A nested loop `for row in m: for cell in row: out.append(cell)` translates directly into `[cell for row in m for cell in row]`—copying the outer `for` first and the inner `for` second from left to right.',
        hints: ['Read outer-to-inner left-to-right.', 'Where does the final expression go?', 'Trace `[[1, 2], [3, 4]]`.'],
      },
      {
        id: 'p2e-m06-th4',
        context: 'Choir Track Normalization Set vs List',
        prompt: 'Explain the visual difference in Python syntax between list, set, and dict comprehensions.',
        keyPoints: ['List comprehension uses square brackets `[expr for x in seq]`.', 'Set comprehension uses curly braces without a colon `{expr for x in seq}` (removes duplicates).', 'Dict comprehension uses curly braces WITH a colon `{k: v for k, v in seq}`.'],
        modelAnswer: '`[...]` creates an ordered `list` preserving duplicates, `{expr for ...}` creates an unordered `set` of unique elements, and `{k: v for ...}` builds a key-value `dict`. `(expr for ...)` is NOT a tuple comprehension—it creates a generator.',
        hints: ['Notice brackets `[ ]` vs `{ }`.', 'What distinguishes dict `{k: v}` from set `{x}`?', 'Clarify `(x for ...)`!'],
      },
      {
        id: 'p2e-m06-th5',
        context: 'Editorial Style Review Gate',
        prompt: 'Give two signs that a comprehension has become over-engineered and should be rewritten as a normal `for` loop.',
        keyPoints: ['Side effects (`print()`, mutating external dicts, writing files) instead of building a collection.', 'Deeply nested loops (3+ clauses), stacked conditions, or lines requiring awkward `\\` wraps.', 'Need for `try/except` error recovery or `break` early exits.'],
        modelAnswer: 'Rewrite a comprehension as a normal `for` loop whenever it exists for side effects (`print()`, file writes) rather than building a value, or when 3+ loops/conditions make it cramped and unreadable—or whenever you need `try/except` or `break`.',
        hints: ['Check for side effects and `[None, None]` waste.', 'Think about readability and `break`/`try`.', 'List two concrete clues.'],
      },
    ],
    coding: [
      {
        id: 'p2e-m06-code1',
        context: 'Solar Voltage High-Output Filter',
        title: 'Filter & Scale in One Comprehension',
        prompt: 'Using a list comprehension on `volts = [11.4, 12.8, 13.1, 10.9]`, double only readings `>= 12.0` rounded to 1 decimal, and print the list.',
        starterCode: `volts = [11.4, 12.8, 13.1, 10.9]
# Build filtered & doubled list comprehension
`,
        expectedOutput: '[25.6, 26.2]',
        hint: '`[round(v * 2, 1) for v in volts if v >= 12.0]`.',
        hints: ['Filter with `if v >= 12.0`.', 'Transform each kept `v` with `round(v * 2, 1)`.', 'Print list.'],
      },
      {
        id: 'p2e-m06-code2',
        context: 'Football Match Outcome Labelling',
        title: 'Ternary Inside Comprehension',
        prompt: 'Map `goals = [2, 0, 3, 0]` to `["Scored" if g > 0 else "Blank" for g in goals]` and print the result.',
        starterCode: `goals = [2, 0, 3, 0]
# Label each match in one comprehension
`,
        expectedOutput: "['Scored', 'Blank', 'Scored', 'Blank']",
        hint: 'Put `"Scored" if g > 0 else "Blank"` before `for g in goals`.',
        hints: ['Use conditional expression before `for`.', 'Do NOT put `else` after `for`.', 'Print result.'],
      },
      {
        id: 'p2e-m06-code3',
        context: 'Courier City-Rate Dict Comprehension',
        title: 'Dict Comprehension Discount',
        prompt: 'Reduce every delivery price in `fees = {"Yaba": 1000, "Lekki": 1800}` by `200` using a dict comprehension and print it.',
        starterCode: `fees = {"Yaba": 1000, "Lekki": 1800}
# Build new dict subtracting 200 per city
`,
        expectedOutput: "{'Yaba': 800, 'Lekki': 1600}",
        hint: '`{city: price - 200 for city, price in fees.items()}`.',
        hints: ['Loop over `fees.items()`.', 'Write `{city: price - 200 ...}`.', 'Print the new dict.'],
      },
      {
        id: 'p2e-m06-code4',
        context: 'Hospital Dept Unique Prefix Set',
        title: 'Set Comprehension Clean Domains',
        prompt: 'Extract unique uppercase 3-letter prefixes using `{code[:3].upper() for code in ["med-1", "lab-2", "MED-9"]}` and print `sorted(prefixes)`.',
        starterCode: `codes = ["med-1", "lab-2", "MED-9"]
# Build set comprehension then print sorted(...)
`,
        expectedOutput: "['LAB', 'MED']",
        hint: '`prefixes = {c[:3].upper() for c in codes}; print(sorted(prefixes))`.',
        hints: ['Slice `c[:3]` and call `.upper()`.', 'Wrap in `{...}` set comprehension.', 'Print `sorted(prefixes)`.'],
      },
      {
        id: 'p2e-m06-code5',
        context: 'Warehouse Crate Shelf Flattener',
        title: 'Flatten 2D Matrix',
        prompt: 'Flatten `shelves = [["Tea", "Milk"], ["Sugar", "Milo"]]` into one list `["Tea", "Milk", "Sugar", "Milo"]` using a nested comprehension and print it.',
        starterCode: `shelves = [["Tea", "Milk"], ["Sugar", "Milo"]]
# Flatten with nested comprehension
`,
        expectedOutput: "['Tea', 'Milk', 'Sugar', 'Milo']",
        hint: '`flat = [item for row in shelves for item in row]`.',
        hints: ['Outer loop `for row in shelves`.', 'Inner loop `for item in row`.', 'Print `flat`.'],
      },
      {
        id: 'p2e-m06-code6',
        context: 'Meter Generator Total Memory Saver',
        title: 'Generator Expression Inside `sum()`',
        prompt: 'Compute the sum of squares of even numbers in `range(1, 9)` using a generator expression inside `sum(...)` (no `[...]`) and print it.',
        starterCode: `# Use sum(n * n for n in range(1, 9) if n % 2 == 0)
`,
        expectedOutput: '120',
        hint: '`2^2 + 4^2 + 6^2 + 8^2 = 4 + 16 + 36 + 64 = 120`.',
        hints: ['Filter `if n % 2 == 0`.', 'Compute `n * n`.', 'Pass directly into `sum(...)` without square brackets.'],
      },
    ],
    debugging: [
      {
        id: 'p2e-m06-dbg1',
        context: 'Scholarship Eligibility Ternary Syntax Fix',
        title: 'Fix Misplaced `if/else` in Comprehension',
        prompt: 'Move `"Full" if s >= 80 else "Half"` before `for` so `["Full", "Half"]` prints cleanly.',
        tracebackPreview: 'SyntaxError: invalid syntax (`else` after `for` filter)',
        buggyCode: `scores = [85, 72]
labels = [s for s in scores "Full" if s >= 80 else "Half"]
print(labels)`,
        expectedOutput: "['Full', 'Half']",
        hint: 'Write `["Full" if s >= 80 else "Half" for s in scores]`.',
        hints: ['Ternary expressions always precede `for`.', 'Remove the stray `s` at the start.', 'Test and verify output.'],
      },
      {
        id: 'p2e-m06-dbg2',
        context: 'Nested Table Flatten Order Bug',
        title: 'Fix Swapped `for` Order (`NameError`)',
        prompt: 'Swap the two `for` clauses so outer `for row in mat` comes first and `[1, 2, 3, 4]` prints.',
        tracebackPreview: "NameError: name 'row' is not defined",
        buggyCode: `mat = [[1, 2], [3, 4]]
flat = [n for n in row for row in mat]
print(flat)`,
        expectedOutput: '[1, 2, 3, 4]',
        hint: 'Use `[n for row in mat for n in row]`.',
        hints: ['Outer loop must define `row` before inner loop iterates `row`.', 'Put `for row in mat` first.', 'Verify `[1, 2, 3, 4]`.'],
      },
      {
        id: 'p2e-m06-dbg3',
        context: 'Sensor Generator Re-Read Empty Bug',
        title: 'Fix Exhausted Generator Expression',
        prompt: 'Use list comprehension `[x * 10 for x in [2, 3]]` instead of `(x * 10 ...)` so both `len(vals)` and `sum(vals)` work and print `2 50`.',
        tracebackPreview: "TypeError: object of type 'generator' has no len()",
        buggyCode: `vals = (x * 10 for x in [2, 3])
print(len(vals), sum(vals))`,
        expectedOutput: '2 50',
        hint: 'Change outer `(...)` to `[...]`.',
        hints: ['Generators do not support `len()`.', 'Square brackets create a `list` comprehension.', 'Verify `2 50`.'],
      },
      {
        id: 'p2e-m06-dbg4',
        context: 'Hospital Tag Unintended Set Typo',
        title: 'Fix `{...}` Dropping Ordered Duplicates',
        prompt: 'Change `{c for c in codes}` to `[c for c in codes]` so duplicate `"A"` entries stay preserved and length prints `3`.',
        buggyCode: `codes = ["A", "B", "A"]
kept = {c for c in codes}
print(len(kept))`,
        expectedOutput: '3',
        hint: 'Curly braces built a set of size 2; use square brackets `[...]` for a list.',
        hints: ['`{...}` deduplicated `"A"`.', 'Switch `{...}` to `[...]`.', 'Verify length prints `3`.'],
      },
    ],
  },

  // =========================================================================
  // M7: HIGHER-ORDER FUNCTIONS (12 MCQ, 5 Theory, 6 Coding, 4 Debugging)
  // =========================================================================
  {
    moduleId: 'p2-m07-higher-order-functions',
    mcq: [
      {
        id: 'p2e-m07-mcq1',
        context: 'Airline Tariff Function Lookup Table',
        prompt: 'Why does `actions["vip"]` store `calc_vip` WITHOUT parentheses (`()`)?',
        options: [
          'Omitting `()` references the function object itself so it can be stored and called later',
          'Adding `()` raises `SyntaxError` inside dictionaries',
          'Parentheses turn a function into a `str`',
          'Functions without `()` execute faster automatically',
        ],
        correctIndex: 0,
        explanation: 'Writing `fn` evaluates to the function object; writing `fn()` invokes it immediately and stores its return value.',
        hints: ['Function reference vs function call.', 'When do you want it to run?', 'Without `()`, you pass the tool itself!'],
      },
      {
        id: 'p2e-m07-mcq2',
        context: 'Logistics Weight Transform Pipeline (`map`)',
        prompt: 'What does `list(map(lambda x: x + 5, [10, 20, 30]))` return?',
        options: ['[15, 25, 35]', '(15, 25, 35)', '[10, 20, 30]', '15'],
        correctIndex: 0,
        explanation: '`map(func, iterable)` applies `func` to each item lazily; wrapping with `list(...)` evaluates `[15, 25, 35]`.',
        hints: ['Apply `+ 5` to 10, 20, 30.', 'Notice `list(...)` wrapper.', 'Check `[15, 25, 35]`.'],
      },
      {
        id: 'p2e-m07-mcq3',
        context: 'Bakery Quality Inspection Filter',
        prompt: 'What does `list(filter(lambda p: p >= 500, [300, 650, 450, 900]))` evaluate to?',
        options: ['[650, 900]', '[False, True, False, True]', '[300, 450]', '[650]'],
        correctIndex: 0,
        explanation: '`filter(pred, seq)` keeps ONLY elements where `pred(item)` is truthy (`650` and `900`), NOT a list of booleans!',
        hints: ['Does `filter` return booleans or original elements?', 'Test `p >= 500` on each number.', 'Only `650` and `900` pass.'],
      },
      {
        id: 'p2e-m07-mcq4',
        context: 'Hospital Ledger Cumulative Reduce',
        prompt: 'Using `from functools import reduce`, what does `reduce(lambda acc, x: acc * x, [2, 3, 4], 10)` return?',
        options: ['240', '24', '19', 'TypeError'],
        correctIndex: 0,
        explanation: '`reduce` starts with initializer `acc = 10`, then computes `10 * 2 = 20`, `20 * 3 = 60`, `60 * 4 = 240`.',
        hints: ['Notice the third argument `10` (initial accumulator).', 'Multiply step by step from `10`.', '10 * 2 * 3 * 4 = 240.'],
      },
      {
        id: 'p2e-m07-mcq5',
        context: 'Warehouse Dispatch Sensor `any()` / `all()`',
        prompt: 'What does `any(w > 50 for w in [12, 48, 55, 19])` return, and why is it efficient?',
        options: [
          '`True` — and it short-circuits immediately upon reaching `55` without checking `19`',
          '`[False, False, True, False]`',
          '`False` — because not all weights exceed `50`',
          '`55` — the first passing item',
        ],
        correctIndex: 0,
        explanation: '`any()` returns `True` as soon as ONE element is truthy, stopping early without consuming the rest of the generator.',
        hints: ['Compare `any()` vs `all()`.', 'Is at least one weight `> 50`?', '`any()` returns a `bool` and short-circuits.'],
      },
      {
        id: 'p2e-m07-mcq6',
        context: 'Utility Bill `functools.partial` Freeze',
        prompt: 'Given `vat_add = partial(add_tax, rate=0.075)`, what does `partial` do?',
        options: [
          'Pre-binds the `rate=0.075` argument into a specialised callable awaiting only the base amount',
          'Calls `add_tax` immediately and saves a float in `vat_add`',
          'Deletes the `rate` parameter from `add_tax` permanently',
          'Runs `add_tax` asynchronously in the background',
        ],
        correctIndex: 0,
        explanation: '`functools.partial(fn, ...)` freezes specified positional or keyword arguments and returns a simpler function waiting for the remaining inputs.',
        hints: ['Think of pre-configuring a tool.', 'Does `partial` call `add_tax` immediately?', 'It returns a new pre-configured callable.'],
      },
      {
        id: 'p2e-m07-mcq7',
        context: 'Football Defender Max Age Finder',
        prompt: 'How do you find the tallest player dict in `squad = [{"name": "Ajayi", "cm": 193}, {"name": "Simon", "cm": 168}]` cleanly?',
        options: [
          '`max(squad, key=lambda p: p["cm"])`',
          '`max(squad)`',
          '`sorted(squad["cm"])`',
          '`filter(max, squad)`',
        ],
        correctIndex: 0,
        explanation: '`max(iterable, key=...)` compares dicts using the extracted `p["cm"]` integer and returns the whole winning player dictionary! Plain `max(squad)` raises `TypeError` because dicts cannot be `<`-compared.',
        hints: ['`max()` accepts a `key=` function too!', 'Return key should be `p["cm"]`.', 'Returns the full winning dict cleanly.'],
      },
      {
        id: 'p2e-m07-mcq8',
        context: 'Choir Attendance `all()` Validation',
        prompt: 'What does `all([])` evaluate to in Python?',
        options: ['True (vacuous truth: no element is False)', 'False', 'None', 'ValueError'],
        correctIndex: 0,
        explanation: '`all(iterable)` checks if no element is falsy. Because an empty iterable has zero falsy elements, `all([])` returns `True` (while `any([])` returns `False`).',
        hints: ['Think: "did any element fail?" -> No!', 'Check `all([])` vs `any([])`.', '`all([])` is `True`.'],
      },
      {
        id: 'p2e-m07-mcq9',
        context: 'Pipeline Reuse Trap (`map` Iterator)',
        prompt: 'Why should `m = map(str.upper, words)` NOT be passed twice to `list(m)`?',
        options: [
          '`map()` returns a single-use lazy iterator that becomes empty after the first pass',
          'Calling `list(m)` mutates `words` into lowercase',
          '`map()` raises `StopIteration` on the second character',
          'It doubles every string on the second call',
        ],
        correctIndex: 0,
        explanation: 'Both `map()` and `filter()` return lazy single-use iterators in Python 3; convert once to `list(...)` if reused multiple times.',
        hints: ['Same iterator rule as `zip()`.', 'First `list(m)` reaches the end.', 'Second `list(m)` returns `[]`.'],
      },
      {
        id: 'p2e-m07-mcq10',
        context: 'Function Factory Return Value',
        prompt: 'When `def make_scaler(k): return lambda n: n * k` runs `ten_x = make_scaler(10)`, what is `ten_x(7)`?',
        options: ['70', '17', 'None', 'TypeError'],
        correctIndex: 0,
        explanation: '`make_scaler(10)` returns a function that multiplies its input by `10`. Calling `ten_x(7)` computes `7 * 10 = 70`.',
        hints: ['`make_scaler` is a higher-order function returning another function.', '`k` equals `10`.', 'Evaluate `7 * 10`.'],
      },
      {
        id: 'p2e-m07-mcq11',
        context: 'Airline Booking Tie-Breaker Multi-Key Sort',
        prompt: 'How do you sort `fares` first by `stops` ascending and then by `price` ascending?',
        options: [
          '`sorted(fares, key=lambda f: (f["stops"], f["price"]))`',
          '`sorted(fares, key=lambda f: f["stops"] + f["price"])`',
          '`sorted(fares, key=f["stops"], key2=f["price"])`',
          '`fares.sort().sort()`',
        ],
        correctIndex: 0,
        explanation: 'Returning a tuple `(primary, secondary)` from `key=` makes Python sort first by `stops`, breaking ties cleanly using `price`!',
        hints: ['How are tuples compared in Python?', 'Element 0 compares first; element 1 breaks ties.', 'Return `(f["stops"], f["price"])`.'],
      },
      {
        id: 'p2e-m07-mcq12',
        context: 'E-Commerce Composed Transform Order',
        prompt: 'In `compose(f, g)(x)` defined as `f(g(x))`, which function processes `x` FIRST?',
        options: ['`g` runs first on `x`, then `f` receives `g(x)`', '`f` runs first on `x`', 'Both run simultaneously', 'Only `f` runs'],
        correctIndex: 0,
        explanation: 'Inner parentheses `g(x)` always evaluate first, feeding its result outward to `f(...)`.',
        hints: ['Evaluate inside-out.', 'Which call wraps `x` directly?', '`g(x)` runs first.'],
      },
    ],
    theory: [
      {
        id: 'p2e-m07-th1',
        context: 'Payment Gateway Callback Registry',
        prompt: 'What does it mean that Python functions are "first-class objects", and how does a dispatch dictionary use this?',
        keyPoints: ['Functions can be assigned to variables, stored in lists/dicts, passed into other functions, and returned from functions.', 'Storing handlers in `handlers = {"momo": pay_momo, "card": pay_card}` without `()` avoids rigid `if/elif` chains.', 'Call the selected handler later via `handlers[kind](amount)`.'],
        modelAnswer: 'In Python, functions are objects just like ints or strings: they can live in variables or dictionaries, be passed as arguments (`key=`), and be returned from factory functions. A dispatch dictionary maps command strings directly to function references (`routes[cmd]`), then invokes `routes[cmd](payload)` cleanly.',
        hints: ['Name 3 things you can do with a value/object.', 'Reference (`fn`) vs call (`fn()`).', 'Show a clean dict lookup call.'],
      },
      {
        id: 'p2e-m07-th2',
        context: 'Poultry Revenue `map/filter` vs Comprehension',
        prompt: 'Compare using `map()` + `filter()` vs a list comprehension `[transform(x) for x in data if cond(x)]` in modern Python.',
        keyPoints: ['Both transform and filter sequences without mutating inputs.', 'List comprehensions read more clearly than `list(map(..., filter(...)))` when combining inline lambdas.', '`map(fn, data)` shines when passing an existing named/built-in function directly (`map(int, raw_strs)`) without a `lambda`.'],
        modelAnswer: 'For custom transformations and conditions, list comprehensions `[f(x) for x in items if ok(x)]` are usually clearer than nested `list(map(..., filter(...)))` lambdas. `map(str.strip, lines)` is still super clean when reusing an existing function directly without writing a `lambda`.',
        hints: ['Compare inline `lambda` noise vs passing an existing function.', 'Lazy iterator vs eager list.', 'Readability!'],
      },
      {
        id: 'p2e-m07-th3',
        context: 'Wholesale Invoice Aggregation Pipeline',
        prompt: 'Why was `reduce` moved to `functools` in Python 3, and when are `sum()`, `min()`, `any()`, or `all()` better choices?',
        keyPoints: ['Dedicated built-ins (`sum`, `any`, `all`, `min`, `max`) express intent immediately and run faster in C.', '`reduce(fn, seq, init)` stays handy for custom binary folding like products or nested merges.', 'Pass an initializer `init` to handle empty sequences safely.'],
        modelAnswer: '`sum()`, `min()`, `max()`, `any()`, and `all()` cover ~95% of reductions with clearer names and faster execution. `functools.reduce(fn, seq, initial)` remains ideal when folding with custom rules like multiplying factors or chaining transforms—and passing `initial` guards against empty lists.',
        hints: ['Built-in clarity (`sum`, `any`, `all`).', 'Role of `initial` in `reduce`.', 'Custom folding examples.'],
      },
      {
        id: 'p2e-m07-th4',
        context: 'Tax Configurator `functools.partial` Utility',
        prompt: 'Explain how `functools.partial` works and give a scenario where it outperforms writing a full wrapper function.',
        keyPoints: ['`partial(fn, *fixed_args, **fixed_kwargs)` returns a callable with some arguments locked in.', 'Useful when a higher-order function like `sorted(key=...)` or `map()` expects a 1-argument function, while your helper takes 2 arguments.', 'Preserves readable reference metadata instead of an anonymous `<lambda>`.'],
        modelAnswer: '`functools.partial` creates a pre-filled version of an existing function by locking certain parameters. For example, if `convert(amount, rate)` takes two arguments, `to_usd = partial(convert, rate=1600)` creates a 1-arg callable ready to drop directly into `map(to_usd, prices)`.',
        hints: ['Bridge between 2-arg helper and 1-arg `map` callback.', 'Pre-bound arguments.', 'Cleaner than repeating wrappers.'],
      },
      {
        id: 'p2e-m07-th5',
        context: 'Hospital Emergency Sensor Short-Circuiting',
        prompt: 'Explain how `any()` and `all()` combined with generator expressions achieve short-circuit efficiency.',
        keyPoints: ['Combining `any(cond(x) for x in huge)` streams elements lazily.', '`any()` halts on the first `True` item; `all()` halts on the first `False` item.', 'Neither builds a full intermediate list of booleans in memory.'],
        modelAnswer: 'Passing a generator expression `(x > limit for x in stream)` to `any()` or `all()` evaluates values lazily one by one. `any()` returns `True` immediately on the first match and `all()` returns `False` immediately on the first failure, skipping remaining items and saving RAM.',
        hints: ['Lazy generator + early exit.', 'First `True` for `any()`, first `False` for `all()`.', 'No intermediate list created.'],
      },
    ],
    coding: [
      {
        id: 'p2e-m07-code1',
        context: 'Pharmacy Price Transform with `map`',
        title: 'Clean Prices via `map(int, ...)`',
        prompt: 'Convert `raw = ["250", "400", "900"]` using `map(int, raw)`, print their `sum(...)`.',
        starterCode: `raw = ["250", "400", "900"]
# Use map(int, raw) and sum() cleanly
`,
        expectedOutput: '1550',
        hint: '`print(sum(map(int, raw)))`.',
        hints: ['Pass existing `int` function directly to `map` (no lambda needed!).', '`sum()` accepts iterators directly.', 'Print result.'],
      },
      {
        id: 'p2e-m07-code2',
        context: 'Library Fine Pipeline (`filter` + `reduce`)',
        title: 'Filter & Fold with `functools.reduce`',
        prompt: 'Import `reduce` from `functools`, filter `fines = [150, 600, 250, 800]` keeping `>= 500`, then fold with `reduce(lambda a, b: a + b, ..., 0)` and print total.',
        starterCode: `from functools import reduce
fines = [150, 600, 250, 800]
# Filter >= 500, reduce sum starting at 0, and print
`,
        expectedOutput: '1400',
        hint: '`high = filter(lambda x: x >= 500, fines); print(reduce(lambda a, b: a + b, high, 0))`.',
        hints: ['First `filter(lambda x: x >= 500, fines)`.', 'Then `reduce(lambda a, b: a + b, high, 0)`.', '600 + 800 = 1400.'],
      },
      {
        id: 'p2e-m07-code3',
        context: 'Courier Van Weight Limit Validator',
        title: 'Check Limits with `all()` & `any()`',
        prompt: 'Given `boxes = [12, 18, 22]`, print `"OK True|Over False"` checking `all(b <= 25 for b in boxes)` and `any(b > 30 for b in boxes)`.',
        starterCode: `boxes = [12, 18, 22]
# Use all(...) and any(...) with generator expressions
`,
        expectedOutput: 'OK True|Over False',
        hint: '`ok = all(b <= 25 for b in boxes); over = any(b > 30 for b in boxes); print(f"OK {ok}|Over {over}")`.',
        hints: ['Use `all(b <= 25 for b in boxes)`.', 'Use `any(b > 30 for b in boxes)`.', 'Print formatted summary.'],
      },
      {
        id: 'p2e-m07-code4',
        context: 'Power Tariff Specialised `partial`',
        title: 'Pre-Configure Function via `partial`',
        prompt: 'Import `partial` from `functools`. Given `def charge(units, rate=50): return units * rate`, build `band_a = partial(charge, rate=80)` and print `band_a(15)`.',
        starterCode: `from functools import partial
def charge(units, rate=50):
    return units * rate

# Build band_a with partial and print band_a(15)
`,
        expectedOutput: '1200',
        hint: '`band_a = partial(charge, rate=80); print(band_a(15))`.',
        hints: ['Freeze keyword `rate=80` with `partial`.', 'Call `band_a(15)`.', '15 * 80 = 1200.'],
      },
      {
        id: 'p2e-m07-code5',
        context: 'Football Transfer Multi-Key Ranker',
        title: 'Find Top Candidate with `max(key=...)`',
        prompt: 'Find the dict in `players = [{"n": "Saka", "g": 12}, {"n": "Osimhen", "g": 19}]` with maximum `"g"` using `max(..., key=...)` and print its `"n"`.',
        starterCode: `players = [{"n": "Saka", "g": 12}, {"n": "Osimhen", "g": 19}]
# Use max(players, key=lambda p: p["g"]) and print name
`,
        expectedOutput: 'Osimhen',
        hint: '`top = max(players, key=lambda p: p["g"]); print(top["n"])`.',
        hints: ['Pass `key=lambda p: p["g"]` to `max()`.', 'Access `["n"]` on the returned dict.', 'Print `"Osimhen"`.'],
      },
      {
        id: 'p2e-m07-code6',
        context: 'Function Composition Utility',
        title: 'Compose Two Helpers Dynamically',
        prompt: 'Write `def pipe(val, *funcs):` that runs each function sequentially (`val = f(val)`). Print `pipe("  lagos ", str.strip, str.upper)`.',
        starterCode: `def pipe(val, *funcs):
    # Apply every function in order and return val
    pass

print(pipe("  lagos ", str.strip, str.upper))`,
        expectedOutput: 'LAGOS',
        hint: '`for f in funcs: val = f(val)` then `return val`.',
        hints: ['Loop `for f in funcs:`.', 'Update `val = f(val)`.', 'Return final `val`.'],
      },
    ],
    debugging: [
      {
        id: 'p2e-m07-dbg1',
        context: 'Broadcast Dispatch Early-Call Bug',
        title: 'Fix Accidental Function Invocation in Dict',
        prompt: 'Remove the `()` inside `routes` so storing references runs cleanly ONLY when chosen, printing `"SENT:100"`.',
        tracebackPreview: "TypeError: shout() missing 1 required positional argument: 'amt'",
        buggyCode: `def shout(amt):
    return f"SENT:{amt}"

routes = {"sms": shout()}
print(routes["sms"](100))`,
        expectedOutput: 'SENT:100',
        hint: 'Store `shout` (reference) in `routes`, NOT `shout()` (call).',
        hints: ['Look at line 4 `shout()`.', 'Remove `()`.', '`routes["sms"](100)` calls it cleanly.'],
      },
      {
        id: 'p2e-m07-dbg2',
        context: 'Cargo Sorter `max` Dict Comparison Error',
        title: 'Fix Missing `key=` in `min()`',
        prompt: 'Add `key=lambda c: c["fee"]` to `min(...)` so the cheapest courier `"GIG"` prints without `TypeError`.',
        tracebackPreview: "TypeError: '<' not supported between instances of 'dict' and 'dict'",
        buggyCode: `couriers = [{"id": "DHL", "fee": 3500}, {"id": "GIG", "fee": 1500}]
best = min(couriers)
print(best["id"])`,
        expectedOutput: 'GIG',
        hint: 'Pass `key=lambda c: c["fee"]` as second argument to `min`.',
        hints: ['Dictionaries have no `<` operator by default.', 'Tell `min()` to compare `c["fee"]`.', 'Expect `GIG`.'],
      },
      {
        id: 'p2e-m07-dbg3',
        context: 'Farm Discount `reduce` Empty-List Crash',
        title: 'Fix Missing Initializer in `reduce()`',
        prompt: 'Add initial value `0` to `reduce(...)` so empty sales list `[]` returns `0` cleanly instead of `TypeError`.',
        tracebackPreview: 'TypeError: reduce() of empty iterable with no initial value',
        buggyCode: `from functools import reduce
sales = []
total = reduce(lambda a, b: a + b, sales)
print(total)`,
        expectedOutput: '0',
        hint: 'Pass `0` as the third argument to `reduce`.',
        hints: ['`reduce(fn, [])` crashes without a starting value.', 'Add `, 0` before closing `)`.', 'Output prints `0`.'],
      },
      {
        id: 'p2e-m07-dbg4',
        context: 'Bakery `filter` Swapped Arguments Bug',
        title: 'Fix Argument Order in `filter()`',
        prompt: 'Pass the predicate function FIRST and the `scores` list SECOND to `filter(...)` so `[80, 95]` prints without `TypeError`.',
        tracebackPreview: "TypeError: 'list' object is not callable",
        buggyCode: `scores = [40, 80, 95]
passed = list(filter(scores, lambda s: s >= 50))
print(passed)`,
        expectedOutput: '[80, 95]',
        hint: '`filter(predicate, iterable)` takes the function BEFORE the list.',
        hints: ['Look at the order of arguments inside `filter(...)`.', 'Move `lambda s: s >= 50` before `scores`.', 'Expect `[80, 95]`.'],
      },
    ],
  },

  // =========================================================================
  // M8: CLOSURES AND DECORATORS (12 MCQ, 5 Theory, 6 Coding, 4 Debugging)
  // =========================================================================
  {
    moduleId: 'p2-m08-closures-decorators',
    mcq: [
      {
        id: 'p2e-m08-mcq1',
        context: 'Park Toll Counter Closure State',
        prompt: 'How does an inner function remember `count` after the outer `make_counter()` function has already returned?',
        options: [
          'Python attaches a closure cell storing referenced enclosing variables (`nonlocal`) to the returned inner function',
          'Enclosing local variables automatically move to module globals',
          'Python re-runs `make_counter()` behind the scenes every call',
          'Only strings can be remembered by closures',
        ],
        correctIndex: 0,
        explanation: 'A closure pairs an inner function object with cell references to any free variables from the enclosing scope it captured, keeping them alive privately.',
        hints: ['Think of the "backpack" closure cell.', 'Does `count` live in global scope?', 'Stored in the inner function’s closure cells!'],
      },
      {
        id: 'p2e-m08-mcq2',
        context: 'School Gate `nonlocal` Counter Fix',
        prompt: 'What happens if `def bump(): n += 1` omits `nonlocal n` inside `def make(): n = 0`?',
        options: [
          'Raises `UnboundLocalError` because `n += 1` treats `n` as local before assigning it',
          'Updates outer `n` silently',
          'Updates global `n` if one exists',
          'Returns `None` safely',
        ],
        correctIndex: 0,
        explanation: 'Modifying an immutable enclosing variable (`n += 1`) requires `nonlocal n`; otherwise Python treats `n` as a local variable in `bump()` and crashes reading it before assignment.',
        hints: ['Compare reading `n` vs reassigning `n += 1`.', 'Which keyword permits updating an enclosing variable?', '`UnboundLocalError` without `nonlocal`.'],
      },
      {
        id: 'p2e-m08-mcq3',
        context: 'Button Handler Late-Binding Loop Trap',
        prompt: 'What does calling `[f() for f in [lambda: i for i in range(3)]]` print?',
        options: ['[2, 2, 2]', '[0, 1, 2]', '[0, 0, 0]', 'NameError'],
        correctIndex: 0,
        explanation: 'All three lambdas capture the SAME variable cell `i`, whose final value after the loop ends is `2`! Fix by capturing default value `lambda i=i: i`.',
        hints: ['Closures bind by variable reference, not snapshot value at creation.', 'What value does `i` hold AFTER `range(3)` ends?', 'All three print `2`.'],
      },
      {
        id: 'p2e-m08-mcq4',
        context: 'Decorator `@syntax` Desugaring',
        prompt: 'Putting `@audit` directly above `def pay():` is exact syntactic sugar for which line right after `def pay():`?',
        options: [
          '`pay = audit(pay)`',
          '`pay() = audit()`',
          '`audit = pay(audit)`',
          '`return audit(pay)`',
        ],
        correctIndex: 0,
        explanation: '`@decorator` passes the function `pay` into `decorator(pay)` and rebinds the name `pay` to the returned wrapper function.',
        hints: ['Think of gift-wrapping `pay`.', 'Pass `pay` into `audit` and save back to `pay`.', '`pay = audit(pay)`.'],
      },
      {
        id: 'p2e-m08-mcq5',
        context: 'API Wrapper `*args, **kwargs` Forwarding',
        prompt: 'Why does a general decorator write `def wrapper(*args, **kwargs): return fn(*args, **kwargs)`?',
        options: [
          'So the decorator works on functions with ANY number of positional or keyword arguments',
          '`@` decorators fail to compile unless `*args` is named `args`',
          'To convert keyword arguments into a list automatically',
          'To delete unused arguments silently',
        ],
        correctIndex: 0,
        explanation: '`*args, **kwargs` packs whatever arguments the caller passes into `wrapper`, and forwards them transparently via `fn(*args, **kwargs)`.',
        hints: ['What if one decorated function takes 0 args and another takes 3 kwargs?', 'Pack on entry (`def`), unpack on exit (`fn(...)`).', 'Makes decorators universal!'],
      },
      {
        id: 'p2e-m08-mcq6',
        context: 'Audit Docs `functools.wraps` Metadata',
        prompt: 'What problem does `@functools.wraps(fn)` on `def wrapper(*args, **kwargs):` solve?',
        options: [
          'Copies `fn.__name__` and `fn.__doc__` onto `wrapper` instead of overwriting them with `"wrapper"`',
          'Caches return values in RAM like `@lru_cache`',
          'Prevents `fn` from ever raising exceptions',
          'Runs `wrapper` asynchronously',
        ],
        correctIndex: 0,
        explanation: 'Without `@wraps(fn)`, inspecting `pay.__name__` after decoration reveals `"wrapper"` and loses docstrings—breaking help docs, logs, and frameworks.',
        hints: ['Inspect `__name__` before vs after `@wraps`.', 'Preserves identity metadata.', '`__name__` and `__doc__` stay accurate.'],
      },
      {
        id: 'p2e-m08-mcq7',
        context: 'Stacked Decorators Execution Order',
        prompt: 'For stacked `@outer` on top of `@inner` above `def greet():`, which decorator wraps `greet` FIRST and which runs FIRST when `greet()` is called?',
        options: [
          '`inner` wraps `greet` first (`outer(inner(greet))`); `outer` runs its outer logic first on call',
          '`outer` wraps `greet` first; `inner` runs first on call',
          'Only `@outer` runs; `@inner` is replaced',
          'Python executes them simultaneously',
        ],
        correctIndex: 0,
        explanation: 'At definition time, bottom-most `@inner` wraps `greet` first, then `@outer` wraps that result: `outer(inner(greet))`. At call time, execution enters the outermost layer `outer` first!',
        hints: ['Expand `@outer` `@inner` as `outer(inner(greet))`.', 'Inside evaluates first at definition time.', 'Outside enters first at call time.'],
      },
      {
        id: 'p2e-m08-mcq8',
        context: 'Decorator Factory with Arguments (`@repeat(3)`)',
        prompt: 'How many nested `def` levels does a parameterised decorator like `@repeat(times=3)` typically use?',
        options: [
          '3 levels: `repeat(times)` -> `decorator(fn)` -> `wrapper(*args, **kwargs)`',
          '1 level: `repeat(fn)`',
          '2 levels: `repeat(fn, times)`',
          '4 levels minimum',
        ],
        correctIndex: 0,
        explanation: '`@repeat(3)` calls `repeat(3)` first, which returns the actual decorator `decorator(fn)`, which wraps `fn` and returns `wrapper`.',
        hints: ['Step 1: `repeat(3)` receives `3` and returns decorator.', 'Step 2: `decorator(fn)` receives `fn` and returns `wrapper`.', '3 nested functions total!'],
      },
      {
        id: 'p2e-m08-mcq9',
        context: 'Fibonacci Speedup `@functools.lru_cache`',
        prompt: 'When is `@lru_cache` a great fit vs a bug risk?',
        options: [
          'Great for deterministic pure functions with hashable args; risky on functions returning changing live times or mutating unhashable lists',
          'Works even if arguments are mutable lists `([1, 2])`',
          'Clears cache automatically after every single call',
          'Forces functions to run only once per program lifetime regardless of arguments',
        ],
        correctIndex: 0,
        explanation: '`@lru_cache` memoises results keyed by arguments (so args must be hashable—no raw lists/dicts!) and assumes identical inputs return identical outputs.',
        hints: ['Memoisation caches `args -> result` in a dict.', 'Can unhashable `list` be a dict key?', 'No! And live side effects get stale!'],
      },
      {
        id: 'p2e-m08-mcq10',
        context: 'Access Gate Return Value Preservation',
        prompt: 'What happens if a logging `wrapper(*a, **k)` forgets `return` when calling `fn(*a, **k)` (`fn(*a, **k)` instead of `res = fn(*a, **k); return res`)?',
        options: [
          'The decorated function silently starts returning `None` to all callers',
          'Python returns `fn`’s value automatically anyway',
          'SyntaxError inside wrapper',
          'Only keyword calls return `None`',
        ],
        correctIndex: 0,
        explanation: 'Because callers now invoke `wrapper`, forgetting `return` inside `wrapper` discards `fn`’s result and returns `None`!',
        hints: ['Callers call `wrapper`, not `fn` directly.', 'What does a function return without `return`?', 'It returns `None`!'],
      },
      {
        id: 'p2e-m08-mcq11',
        context: 'Private Wallet Closure Encapsulation',
        prompt: 'Why is a closure `deposit, get_balance = make_wallet(1000)` safer than a plain `balance = 1000` global variable?',
        options: [
          'Outside code cannot accidentally overwrite `balance = -9999`; it can only interact through the returned closures',
          'Closures encrypt integers with AES',
          'Variables inside closures cannot hold floats',
          'Global variables are deleted after 10 seconds',
        ],
        correctIndex: 0,
        explanation: 'Closed-over variables have no global name, enforcing controlled access strictly through the returned functions.',
        hints: ['Can caller type `balance = 0` directly?', 'Private state encapsulated in closure cell.', 'Access only via returned API functions.'],
      },
      {
        id: 'p2e-m08-mcq12',
        context: 'Timing Decorator Measurement Order',
        prompt: 'In a `@timer` wrapper around `fn()`, what is the exact execution sequence?',
        options: [
          'Record `t0` -> call `res = fn(*args, **kwargs)` -> record `t1` -> log `t1 - t0` -> `return res`',
          'Call `fn` -> record `t0` -> record `t1`',
          'Record `t0` -> `return fn`',
          'Log elapsed time -> call `fn`',
        ],
        correctIndex: 0,
        explanation: 'Start the clock before calling `fn`, capture `res`, stop the clock right after `fn` finishes, log elapsed time, and finally return `res`.',
        hints: ['Before -> run & save `res` -> after -> return `res`.', 'Do not return before stopping timer!', 'Return `res` last.'],
      },
    ],
    theory: [
      {
        id: 'p2e-m08-th1',
        context: 'Toll Gate Late-Binding Callback Explanation',
        prompt: 'Explain the late-binding loop closure gotcha (`[lambda: i for i in range(3)]`) and how default argument capture fixes it.',
        keyPoints: ['Python closures look up the free variable `i` when the inner function is CALLED, not when defined.', 'By the end of the loop, `i` is `2`, so all closures return `2`.', 'Writing `lambda val=i: val` binds each current integer as a local default at creation time.'],
        modelAnswer: 'Lambdas created inside a loop capture the variable `i` by reference (late binding). When any lambda is called later, the loop has finished and `i` equals `2`, so every lambda sees `2`. Fixing it via default parameter `lambda val=i: val` snapshots each iteration’s value immediately at creation time.',
        hints: ['Reference vs snapshot at creation.', 'When is `i` looked up?', 'Show the `i=i` fix.'],
      },
      {
        id: 'p2e-m08-th2',
        context: 'School Portal `@require_role` Decorator Design',
        prompt: 'Explain what `@decorator` does under the hood and why `functools.wraps` + `*args, **kwargs` are essential.',
        keyPoints: ['`@dec` replaces `f` with `dec(f)` (wrapping without editing `f`’s internals).', '`*args, **kwargs` lets `wrapper` accept and forward arbitrary function signatures.', '`@wraps(f)` copies `f.__name__` and `f.__doc__` so introspection/debugging tools see the real function.'],
        modelAnswer: '`@dec` is shorthand for `f = dec(f)`, substituting a wrapper function that adds behaviour before/after `f`. Using `*args, **kwargs` keeps the decorator signature-agnostic, and `@functools.wraps(f)` preserves `__name__`, `__doc__`, and metadata for docs and tracebacks.',
        hints: ['Desugar `@dec`.', 'Role of `*args, **kwargs`.', 'Role of `@functools.wraps(f)`.'],
      },
      {
        id: 'p2e-m08-th3',
        context: 'Bakery Ingredient `nonlocal` Counter State',
        prompt: 'Compare the `global` and `nonlocal` keywords inside nested functions.',
        keyPoints: ['`global x` targets module-level `x` in the outermost scope.', '`nonlocal x` targets `x` in the nearest enclosing outer function (NOT global scope).', 'Without `nonlocal`, reassigning `x += 1` inside an inner function raises `UnboundLocalError`.'],
        modelAnswer: '`global` rebinds variables at the top-level module scope, whereas `nonlocal` rebinds variables belonging to an enclosing outer function (closure scope). Neither is needed for simple reads, only when assigning or using `+=` on an outer name.',
        hints: ['Scope target: module vs enclosing `def`.', 'When is each required?', 'Mention `UnboundLocalError` if omitted.'],
      },
      {
        id: 'p2e-m08-th4',
        context: 'Stacked Security + Logging Decorators',
        prompt: 'Trace how `@log` stacked directly above `@auth` wraps and executes `def save():`.',
        keyPoints: ['Definition order (bottom-up): `@auth` wraps `save` first, then `@log` wraps the `auth`-wrapped function (`log(auth(save))`).', 'Call order (top-down): invoking `save()` runs `log`’s "before" code first, then `auth` checks access, then runs original `save()`.', 'Return order unwinds `auth` then `log`.'],
        modelAnswer: 'Python applies stacked decorators bottom-up (`save = log(auth(save))`), so `log` forms the outer shell around `auth`. Consequently, when `save()` is called, `log` runs first, delegates inside to `auth`, which verifies credentials and runs the original `save`.',
        hints: ['Write `log(auth(save))`.', 'Creation order vs call order.', 'Draw the onion layers.'],
      },
      {
        id: 'p2e-m08-th5',
        context: 'API Quota Memoisation Trade-Off',
        prompt: 'List 3 real-world uses of decorators and explain why `@lru_cache` requires pure functions with hashable inputs.',
        keyPoints: ['Common uses: logging, timing, access control, caching (`@lru_cache`), retries, input validation.', '`@lru_cache` stores `args -> result` in a dictionary, which hashes arguments (fails with `TypeError` on lists/dicts).', 'Caching side-effect functions returns stale results instead of re-running side effects.'],
        modelAnswer: 'Decorators shine for cross-cutting concerns like logging, access checks, timing, retries, and `@lru_cache` memoisation. `@lru_cache` uses an internal dict keyed by arguments, so inputs must be hashable (tuples/ints/strs, not lists), and cached functions must be pure so returning saved results doesn’t skip vital updates.',
        hints: ['Pick 3 practical uses (auth, logging, caching).', 'Dictionary keys require hashable values.', 'Mention purity / stale results.'],
      },
    ],
    coding: [
      {
        id: 'p2e-m08-code1',
        context: 'Ferry Ticket Number Closure',
        title: 'Closure Ticket Dispenser with `nonlocal`',
        prompt: 'Complete `make_ticket(start=100)` returning an inner `issue()` function using `nonlocal` that increments and returns the ticket number. Print `t(), t()`.',
        starterCode: `def make_ticket(start=100):
    num = start
    def issue():
        # Increment num using nonlocal and return it
        pass
    return issue

t = make_ticket(100)
print(t(), t())`,
        expectedOutput: '101 102',
        hint: 'Add `nonlocal num; num += 1; return num`.',
        hints: ['Declare `nonlocal num` first inside `issue`.', 'Increment `num += 1`.', 'Return `num`.'],
      },
      {
        id: 'p2e-m08-code2',
        context: 'Clinic Audit Tag Simple Decorator',
        title: 'Write `@prefix_tag` Decorator',
        prompt: 'Complete `@prefix_tag` so calling `greet("Ada")` returns `"[LOG] Hello Ada"` while preserving `*args, **kwargs` and `@wraps(fn)`.',
        starterCode: `from functools import wraps

def prefix_tag(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        # Call fn and prepend "[LOG] "
        pass
    return wrapper

@prefix_tag
def greet(name):
    return f"Hello {name}"

print(greet("Ada"))`,
        expectedOutput: '[LOG] Hello Ada',
        hint: '`return f"[LOG] {fn(*args, **kwargs)}"`.',
        hints: ['Forward arguments via `fn(*args, **kwargs)`.', 'Prepend `"[LOG] "` to returned text.', 'Return wrapped string.'],
      },
      {
        id: 'p2e-m08-code3',
        context: 'Button Index Snapshot Late-Binding Fix',
        title: 'Fix Late-Binding Loop Closure',
        prompt: 'Fix the lambda inside the list comprehension so `[f() for f in fns]` prints `[0, 1, 2]` instead of `[2, 2, 2]`.',
        starterCode: `fns = [lambda: i for i in range(3)]
# Fix lambda capture so output is [0, 1, 2]
print([f() for f in fns])`,
        expectedOutput: '[0, 1, 2]',
        hint: 'Bind default `lambda i=i: i`.',
        hints: ['Default values evaluate immediately during each loop pass.', 'Write `lambda i=i: i`.', 'Re-run to verify `[0, 1, 2]`.'],
      },
      {
        id: 'p2e-m08-code4',
        context: 'Admin Ledger Access-Guard Decorator',
        title: 'Security Gate Decorator',
        prompt: 'Write `@require_admin` so if `role == "admin"` it calls `fn(role, action)`, else returns `"Denied"`. Print `edit("guest", "del")`, `edit("admin", "del")`.',
        starterCode: `def require_admin(fn):
    def wrapper(role, *args, **kwargs):
        # Allow if role == "admin", else return "Denied"
        pass
    return wrapper

@require_admin
def edit(role, action):
    return f"Ran:{action}"

print(edit("guest", "del"), edit("admin", "del"))`,
        expectedOutput: 'Denied Ran:del',
        hint: 'Return `fn(role, *args, **kwargs)` when `role == "admin"`.',
        hints: ['Check `if role != "admin": return "Denied"`.', 'Otherwise return `fn(role, *args, **kwargs)`.', 'Print both results.'],
      },
      {
        id: 'p2e-m08-code5',
        context: 'Repeat Banner Decorator With Argument',
        title: '3-Level Decorator `@repeat(3)`',
        prompt: 'Complete `def wrapper(*args, **kwargs):` inside `repeat(times)` so calling `ping("Go")` runs `fn` `times` times and joins outputs with `"-"`.',
        starterCode: `def repeat(times):
    def decorator(fn):
        def wrapper(*args, **kwargs):
            # Call fn(*args, **kwargs) times times and join with "-"
            pass
        return wrapper
    return decorator

@repeat(3)
def ping(word):
    return word

print(ping("Go"))`,
        expectedOutput: 'Go-Go-Go',
        hint: '`return "-".join([fn(*args, **kwargs) for _ in range(times)])`.',
        hints: ['Notice 3 nested defs: `repeat -> decorator -> wrapper`.', 'Build `[fn(*args, **kwargs) for _ in range(times)]`.', 'Join with `"-"`.'],
      },
      {
        id: 'p2e-m08-code6',
        context: 'Step Calculator `@lru_cache` Speedup',
        title: 'Memoise Steps with `@lru_cache`',
        prompt: 'Decorate `ways(n)` (climbing 1 or 2 steps) with `@lru_cache()` and finish `return ways(n - 1) + ways(n - 2)` so `ways(6)` prints `13`.',
        starterCode: `from functools import lru_cache

# Decorate ways(n) with @lru_cache() and complete recursive step
def ways(n):
    if n <= 1:
        return 1
    return 0

print(ways(6))`,
        expectedOutput: '13',
        hint: 'Place `@lru_cache()` right above `def ways(n):` and return `ways(n - 1) + ways(n - 2)`.',
        hints: ['Add `@lru_cache()` on the line above `def ways(n):`.', 'Replace `return 0` with `return ways(n - 1) + ways(n - 2)`.', '`ways(6)` equals `13`.'],
      },
    ],
    debugging: [
      {
        id: 'p2e-m08-dbg1',
        context: 'Shop Queue Missing `nonlocal` Counter Bug',
        title: 'Fix Closure `UnboundLocalError`',
        prompt: 'Add `nonlocal served` inside `serve()` so `s(), s()` prints `1 2`.',
        tracebackPreview: "UnboundLocalError: cannot access local variable 'served'",
        buggyCode: `def queue_counter():
    served = 0
    def serve():
        served += 1
        return served
    return serve

s = queue_counter()
print(s(), s())`,
        expectedOutput: '1 2',
        hint: 'Add `nonlocal served` before `served += 1`.',
        hints: ['Enclosing scalar integer updates need `nonlocal`.', 'Add `nonlocal served` at line 4.', 'Expect `1 2`.'],
      },
      {
        id: 'p2e-m08-dbg2',
        context: 'Decorator Wrapper Drops Return Value',
        title: 'Fix Missing `return` in Wrapper',
        prompt: 'Return `res` from `wrapper` instead of swallowing it as `None` so `10` prints.',
        buggyCode: `def trace(fn):
    def wrapper(*args, **kwargs):
        res = fn(*args, **kwargs)
    return wrapper

@trace
def double(x):
    return x * 2

print(double(5))`,
        expectedOutput: '10',
        hint: 'Add `return res` right after `res = fn(*args, **kwargs)`.',
        hints: ['Currently `wrapper` forgets `return`.', 'Return `res` from `wrapper`.', 'Expect `10`.'],
      },
      {
        id: 'p2e-m08-dbg3',
        context: 'Metadata Lost Without `@wraps`',
        title: 'Preserve Original Function Name',
        prompt: 'Decorate `wrapper` with `@wraps(fn)` so `invoice.__name__` prints `"invoice"` instead of `"wrapper"`.',
        buggyCode: `from functools import wraps

def audit(fn):
    def wrapper(*a, **k):
        return fn(*a, **k)
    return wrapper

@audit
def invoice():
    return 1

print(invoice.__name__)`,
        expectedOutput: 'invoice',
        hint: 'Place `@wraps(fn)` immediately above `def wrapper(*a, **k):`.',
        hints: ['`wraps` is already imported on line 1.', 'Add `@wraps(fn)` at line 4.', 'Output becomes `invoice`.'],
      },
      {
        id: 'p2e-m08-dbg4',
        context: 'Stacked Wrapper Missing Outer Return',
        title: 'Fix Decorator Returning Wrong Function',
        prompt: 'Make `add_star` return `wrapper` (not `fn`), so `say()` prints `"*Ready*"`.',
        buggyCode: `def add_star(fn):
    def wrapper():
        return "*" + fn() + "*"
    return fn

@add_star
def say():
    return "Ready"

print(say())`,
        expectedOutput: '*Ready*',
        hint: 'Line 4 returns original `fn`; change it to `return wrapper`.',
        hints: ['Look at line 4 `return fn`.', 'The wrapper never got installed!', 'Change `return fn` to `return wrapper`.'],
      },
    ],
  },

  // =========================================================================
  // M9: PYTHON TYPE ERRORS (12 MCQ, 5 Theory, 6 Coding, 4 Debugging)
  // =========================================================================
  {
    moduleId: 'p2-m09-type-errors',
    mcq: [
      {
        id: 'p2e-m09-mcq1',
        context: 'Hospital Billing Traceback Navigation',
        prompt: 'Where should you read a multi-line Python Traceback FIRST?',
        options: [
          'From the BOTTOM up: first read the exception type & message on the last line, then find the lowest line in your own code',
          'Always change line 1 of the traceback regardless of the error',
          'Ignore the bottom error name and guess from imports',
          'Read only the middle frame of third-party libraries',
        ],
        correctIndex: 0,
        explanation: 'Python tracebacks place the oldest call at the top and the exact error type, message, and failing line at the BOTTOM.',
        hints: ['Where is the error name (`TypeError: ...`) printed?', 'Most recent call is last.', 'Bottom-up reading finds your bug fastest!'],
      },
      {
        id: 'p2e-m09-mcq2',
        context: 'School Fee Calculator `NoneType` Subscript',
        prompt: 'Which bug most commonly triggers `TypeError: \'NoneType\' object is not subscriptable` on `res[0]`?',
        options: [
          'The helper function returning `res` forgot its `return` statement (or used `list.sort()` in-place), returning `None`',
          'The list inside `res` has more than 100 items',
          '`[0]` only works on tuples, not lists',
          'The user forgot quotes around the integer `0`',
        ],
        correctIndex: 0,
        explanation: 'Functions without `return` (and methods like `.sort()`, `.append()`, `.reverse()`) return `None`. Indexing `None[0]` raises `TypeError: \'NoneType\' object is not subscriptable`.',
        hints: ['Look at what expression evaluated to `None`.', 'Did you save `nums = nums.sort()` or forget `return`?', 'Indexing `None[0]` causes this exact error.'],
      },
      {
        id: 'p2e-m09-mcq3',
        context: 'Bakery Receipt `TypeError` vs `ValueError`',
        prompt: 'Contrast `int([5])` vs `int("five")`: which error does each raise?',
        options: [
          '`int([5])` raises `TypeError` (wrong type `list`); `int("five")` raises `ValueError` (right type `str`, unparseable content)',
          'Both raise `ValueError`',
          'Both raise `TypeError`',
          '`int("five")` raises `SyntaxError`',
        ],
        correctIndex: 0,
        explanation: '`TypeError` means Python received the wrong kind of object entirely (`list` cannot parse as int). `ValueError` means the type was acceptable (`str`) but the characters `"five"` aren’t valid digits.',
        hints: ['Right type bad content -> ValueError.', 'Completely wrong object type -> TypeError.', 'Apply to `[5]` vs `"five"`.'],
      },
      {
        id: 'p2e-m09-mcq4',
        context: 'Ride-Hailing Cache Unhashable List Key',
        prompt: 'Why does `seen = {}; seen[[6.5, 3.3]] = "Lagos"` raise `TypeError: unhashable type: \'list\'`?',
        options: [
          'Dictionary keys must be immutable/hashable so their hash stays constant; convert `[6.5, 3.3]` to a tuple `(6.5, 3.3)`',
          'Dictionaries only accept strings as keys in Python 3',
          'Floats cannot be stored inside dictionaries',
          'Nested lists cannot exceed 2 items',
        ],
        correctIndex: 0,
        explanation: 'Mutable objects like `list`, `dict`, and `set` have no hash value (`__hash__` is `None`) so they cannot be dict keys or set members. Use a `tuple` `(6.5, 3.3)` instead.',
        hints: ['Why can lists not go in dicts or sets?', 'Hash tables require constant hashes (immutability).', 'Use a `tuple` key!'],
      },
      {
        id: 'p2e-m09-mcq5',
        context: 'Phone Bundle Caller Not Callable Error',
        prompt: 'What typically causes `TypeError: \'int\' object is not callable` on `print(total(5))`?',
        options: [
          'A variable earlier in the code shadowed a function name (`total = 100`) before calling `total(5)`',
          'Parentheses cannot follow `print`',
          '`5` is too small an argument',
          'Python functions cannot return integers',
        ],
        correctIndex: 0,
        explanation: 'Writing `sum = 50` or `total = 100` rebinds the name to an `int`. Later writing `total(5)` attempts to call `100(5)` -> `\'int\' object is not callable`.',
        hints: ['Look for `(...)` right after a non-function variable.', 'E.g. writing `len = 5` then `len("abc")`.', 'Shadowed function name!'],
      },
      {
        id: 'p2e-m09-mcq6',
        context: 'Mixed-Type Sorting Failure',
        prompt: 'Why does `sorted([10, "20", 5])` fail with `TypeError`?',
        options: [
          'Sorting compares items with `<`, which cannot compare `int` and `str` in Python 3',
          '`sorted()` only works on strings',
          'Lists with 3 elements require `key=`',
          'It actually returns `["20", 10, 5]` without error',
        ],
        correctIndex: 0,
        explanation: 'Python 3 raises `TypeError: \'<\' not supported between instances of \'str\' and \'int\'` instead of arbitrarily ordering strings vs integers.',
        hints: ['`sorted()` runs `<` comparisons between items.', 'Can Python compare `10 < "20"`?', 'Raises `TypeError`!'],
      },
      {
        id: 'p2e-m09-mcq7',
        context: 'Type Hints Runtime Illusion Check',
        prompt: 'If code defines `def add(a: int, b: int) -> int: return a + b`, what happens when someone runs `add("Hi ", "Ada")`?',
        options: [
          'It runs and returns `"Hi Ada"` because type hints are annotations for tools/humans and are NOT enforced by Python at runtime',
          'Python immediately raises `TypeError` when arguments don’t match hints',
          'Python converts strings into integers automatically',
          'Python refuses to compile the `def` line',
        ],
        correctIndex: 0,
        explanation: 'Python type annotations (`: int`, `-> int`) document intent and power editors/linters like `mypy`, but Python’s runtime still uses dynamic duck typing unless you check with `isinstance()`.',
        hints: ['Are type hints enforced by Python’s interpreter?', 'Check `add("Hi ", "Ada")` -> string `+` works!', 'Hints do not trigger runtime errors by themselves.'],
      },
      {
        id: 'p2e-m09-mcq8',
        context: 'Weather Logger Look-Alike Error Diagnosis',
        prompt: 'Which exception occurs on `items = ["Rain", "Sun"]; items.append_all(...)` vs `record["missing"]`?',
        options: [
          '`AttributeError` for missing method `.append_all`; `KeyError` for missing dict key `"missing"`',
          '`TypeError` for both',
          '`NameError` for both',
          '`IndexError` for both',
        ],
        correctIndex: 0,
        explanation: 'Calling a non-existent attribute/method raises `AttributeError`; indexing a missing dictionary key raises `KeyError`; indexing out of range on a list raises `IndexError`; using an undefined variable raises `NameError`.',
        hints: ['Distinguish `.missing_attr`, `dict["missing"]`, `list[99]`, `unknown_var`.', '`.attr` -> `AttributeError`.', '`dict[k]` -> `KeyError`.'],
      },
      {
        id: 'p2e-m09-mcq9',
        context: 'Defensive `isinstance` vs `type()` Subclass Check',
        prompt: 'Why is `isinstance(x, (int, float))` preferred over `type(x) == int` for defensive checks?',
        options: [
          '`isinstance` cleanly handles multiple allowed types as a tuple AND respects class inheritance',
          '`type()` raises `SyntaxError` inside `if` statements',
          '`isinstance` automatically casts strings to integers',
          '`type(x) == int` returns `"int"` string instead of a bool',
        ],
        correctIndex: 0,
        explanation: '`isinstance(obj, ClassOrTuple)` checks subclasses cleanly and lets you check `(int, float)` in one call. Bonus tip: note that `bool` is a subclass of `int` in Python!',
        hints: ['Supports tuple of types and subclasses.', 'Think of inheritance (`PerishableItem` is an `Item`).', '`isinstance` is standard Python practice.'],
      },
      {
        id: 'p2e-m09-mcq10',
        context: 'Wrong Argument Count Exception',
        prompt: 'What error is raised when calling `def discount(price, pct):` with only ONE argument `discount(500)`?',
        options: [
          "`TypeError: discount() missing 1 required positional argument: 'pct'`",
          "`ValueError: not enough values`",
          "`NameError: name 'pct' is not defined`",
          "`SyntaxError: missing argument`",
        ],
        correctIndex: 0,
        explanation: 'Calling a function with too few or too many arguments always raises `TypeError` in Python.',
        hints: ['Signature mismatch on call.', 'Not `ValueError` or `NameError`.', 'Always `TypeError`.'],
      },
      {
        id: 'p2e-m09-mcq11',
        context: 'Poultry Weight Multiplication Mistake',
        prompt: 'If `weight = "4"` (`str`), what surprising output does `print(weight * 3)` produce instead of `12` or an error?',
        options: ['444', '12', 'TypeError', '4 4 4'],
        correctIndex: 0,
        explanation: '`str * int` is valid in Python and repeats the string (`"444"`), creating a silent logic bug when you meant numeric multiplication `int(weight) * 3`!',
        hints: ['Python supports `"abc" * 3`.', 'Does `"4" * 3` raise `TypeError`?', 'No — it repeats `"4"` three times -> `"444"`.'],
      },
      {
        id: 'p2e-m09-mcq12',
        context: 'Pharmacy Sort Key Type Guard',
        prompt: 'What raises `TypeError: \'NoneType\' object is not iterable` on `for item in items:`?',
        options: [
          '`items` holds `None` (e.g. from `items = raw.sort()` or a failed function without `return`), which cannot be looped over',
          '`items` is an empty list `[]`',
          '`items` contains a string `"None"`',
          'Loops cannot use the variable name `item`',
        ],
        correctIndex: 0,
        explanation: 'Empty lists `[]` iterate 0 times cleanly without error. Only when the container variable itself became `None` does `for ... in None:` raise `TypeError: \'NoneType\' object is not iterable`.',
        hints: ['Empty `[]` is iterable (0 steps); `None` is NOT.', 'Check why `items` became `None`.', '`list.sort()` returns `None`!'],
      },
    ],
    theory: [
      {
        id: 'p2e-m09-th1',
        context: 'Call Stack Debugging Walkthrough',
        prompt: 'Describe the 4-step habit for reading a Python traceback accurately from bottom to top.',
        keyPoints: ['Step 1: Read the bottom line for the exact exception class and message (`TypeError: ...`).', 'Step 2: Read the bottom-most frame pointing to YOUR file & line number.', 'Step 3: Inspect the types/values of expressions on that exact line (check for `None`, `str` vs `int`, shadowed built-ins).', 'Step 4: Walk upwards one frame at a time to see which caller passed the bad value.'],
        modelAnswer: 'Start at the very bottom line to identify the exact error class and message, then look just above it for the lowest frame inside your own script. Inspect every variable’s actual runtime type on that line (looking out for `None`, strings disguised as numbers, or shadowed built-in names), and trace upwards through callers to see where the bad value originated.',
        hints: ['Bottom line first.', 'Lowest user frame vs library frames.', 'Check runtime types (`type(x)`), then trace callers upward.'],
      },
      {
        id: 'p2e-m09-th2',
        context: 'Form Validation Error Comparison Sheet',
        prompt: 'Distinguish `TypeError`, `ValueError`, `KeyError`, `IndexError`, `AttributeError`, and `NameError` with one tiny trigger each.',
        keyPoints: ['`TypeError`: `"5" + 2` (wrong object type).', '`ValueError`: `int("abc")` (right type, invalid value).', '`KeyError` / `IndexError`: missing dict key vs out-of-bounds list index.', '`AttributeError` / `NameError`: missing `.method()` vs undefined variable.'],
        modelAnswer: '`TypeError` = incompatible object types (`"5" + 2`); `ValueError` = right type but bad content (`int("abc")`); `KeyError` = missing dict key (`d["x"]`); `IndexError` = out-of-range sequence index (`lst[99]`); `AttributeError` = non-existent attribute (`num.upper()`); `NameError` = unrecognised variable name (`prnt`).',
        hints: ['Group them cleanly by what was missing or mismatched.', 'Type vs Value vs Key vs Index vs Attr vs Name.', 'Give a 1-expression example for each.'],
      },
      {
        id: 'p2e-m09-th3',
        context: 'In-Place Method Chain Trap Audit',
        prompt: 'Why do expressions like `nums = nums.sort()` or `s.append(4).sort()` fail with `NoneType` `AttributeError`/`TypeError`?',
        keyPoints: ['Mutating list methods (`.append()`, `.sort()`, `.extend()`, `.reverse()`) update the list IN PLACE and return `None`.', 'Assigning `nums = nums.sort()` overwrites your list reference with `None`.', 'Use `nums.sort()` standalone OR `sorted(nums)` when assigning a new sorted list.'],
        modelAnswer: 'In Python, mutating methods like `nums.sort()` and `nums.append()` change the list directly in place and return `None` as a signal that mutation happened. Assigning their result back to `nums` replaces the list with `None`, causing downstream `TypeError` or `AttributeError` on `NoneType`.',
        hints: ['In-place methods return `None`.', 'Compare `nums.sort()` vs `sorted(nums)`.', 'Show what `nums` holds after `nums = nums.sort()`.'],
      },
      {
        id: 'p2e-m09-th4',
        context: 'Clinic Helper Type Annotations Check',
        prompt: 'Why doesn’t `def price(kg: float) -> float:` prevent callers from passing `"3"` at runtime, and how do you guard critical inputs?',
        keyPoints: ['Type annotations are purely metadata for IDEs and static checkers (`mypy`, `pyright`); Python does not block mismatched calls at runtime.', 'Check critical boundaries explicitly with `isinstance(kg, (int, float))` or convert/validate.', 'Remember `bool` subclasses `int` (`isinstance(True, int)` is `True`).'],
        modelAnswer: 'Python uses dynamic typing and leaves type hints unenforced at runtime—annotations aid editors and tools like `mypy`. When a helper needs strict runtime safety, validate with `if not isinstance(kg, (int, float)) or isinstance(kg, bool): raise TypeError(...)`.',
        hints: ['Static checkers vs Python runtime.', 'How to enforce at runtime (`isinstance`).', 'Bonus nuance: `bool` is an `int` subclass!'],
      },
      {
        id: 'p2e-m09-th5',
        context: 'Unhashable Set Element Explanation',
        prompt: 'Explain why Python lets `(1, 2)` be a dictionary key or set element, while `[1, 2]` triggers `TypeError: unhashable type: \'list\'`.',
        keyPoints: ['Dicts and sets compute a hash integer to place keys in fast lookup buckets.', 'If a mutable list’s contents changed after insertion, its hash would change and corrupt lookups.', 'Tuples containing immutable items are hashable and keep fixed hashes.'],
        modelAnswer: 'Dictionaries and sets locate keys using hash tables, requiring keys whose hash never changes during their lifetime. Mutable lists have no hash because changing an element would invalidate their lookup bucket; immutable tuples like `(1, 2)` keep constant hashes and work safely.',
        hints: ['Hash tables depend on unchanging hashes.', 'Mutable list vs immutable tuple.', 'Think about `seen.add(...)` or `d[...]`.'],
      },
    ],
    coding: [
      {
        id: 'p2e-m09-code1',
        context: 'Defensive Number Validator Helper',
        title: 'Validate Input Type with `isinstance`',
        prompt: 'Complete `double_safe(val)`: return `val * 2` if `isinstance(val, (int, float))` AND `not isinstance(val, bool)`, else return `"BadType"`. Print `double_safe("5"), double_safe(True), double_safe(7)`.',
        starterCode: `def double_safe(val):
    # Return val * 2 only for int/float (excluding bool), else "BadType"
    pass

print(double_safe("5"), double_safe(True), double_safe(7))`,
        expectedOutput: 'BadType BadType 14',
        hint: 'Check `if isinstance(val, bool) or not isinstance(val, (int, float)): return "BadType"`.',
        hints: ['Remember `isinstance(True, int)` is `True`!', 'Reject `bool` explicitly first.', 'Then check `(int, float)`.'],
      },
      {
        id: 'p2e-m09-code2',
        context: 'Clean Numeric String Sorter',
        title: 'Homogenise Types Before `sorted()`',
        prompt: 'Sort `mixed = ["12", 4, "30", 9]` numerically using `key=int` in `sorted(...)` and print `[int(x) for x in ...]`.',
        starterCode: `mixed = ["12", 4, "30", 9]
# Convert all to int cleanly and print sorted ints
`,
        expectedOutput: '[4, 9, 12, 30]',
        hint: '`print(sorted(int(x) for x in mixed))`.',
        hints: ['Cast each `x` via `int(x)`.', 'Pass into `sorted(...)`.', 'Print `[4, 9, 12, 30]`.'],
      },
      {
        id: 'p2e-m09-code3',
        context: 'Coordinate Cache Tuple Key Fix',
        title: 'Use Hashable Tuple Key in Dict',
        prompt: 'Build `zones = {}` keyed by tuple `(6, 3)` mapped to `"Ikoyi"` (instead of list `[6, 3]`) and print `zones[(6, 3)]`.',
        starterCode: `zones = {}
pt = [6, 3]
# Store using tuple(pt) as dict key and print lookup
`,
        expectedOutput: 'Ikoyi',
        hint: '`key = tuple(pt); zones[key] = "Ikoyi"; print(zones[(6, 3)])`.',
        hints: ['Convert `pt` with `tuple(pt)`.', 'Assign `zones[tuple(pt)] = "Ikoyi"`.', 'Print lookup.'],
      },
      {
        id: 'p2e-m09-code4',
        context: 'Safe List Sort Return Pattern',
        title: 'Use `sorted()` Without Assigning `None`',
        prompt: 'Sort `temps = [38, 36, 39]` cleanly into `ordered` using `sorted(temps)` and print `ordered[0]`.',
        starterCode: `temps = [38, 36, 39]
# Assign ordered cleanly without NoneType error
`,
        expectedOutput: '36',
        hint: '`ordered = sorted(temps); print(ordered[0])`.',
        hints: ['`temps.sort()` returns `None`.', 'Use built-in `sorted(temps)`.', 'Print `ordered[0]`.'],
      },
      {
        id: 'p2e-m09-code5',
        context: 'Avoid Shadowing Built-In `sum`',
        title: 'Rename Shadowed Variable Safely',
        prompt: 'Rename variable `sum` to `prev_sum = 10` so built-in `sum([4, 6])` works and prints `20`.',
        starterCode: `prev_sum = 10
# Compute prev_sum + sum([4, 6]) cleanly
`,
        expectedOutput: '20',
        hint: '`print(prev_sum + sum([4, 6]))`.',
        hints: ['Never name variables `sum`, `list`, `len`, `str`, `dict`.', 'Keep `sum(...)` free for built-in use.', 'Print `20`.'],
      },
      {
        id: 'p2e-m09-code6',
        context: 'Safe Optional Callback Invocation',
        title: 'Guard Callables with `callable()`',
        prompt: 'Write `run_hook(fn, x)` that returns `fn(x)` if `callable(fn)` else `"NotCallable"`. Print `run_hook(42, 5)`, `run_hook(lambda v: v + 1, 5)`.',
        starterCode: `def run_hook(fn, x):
    # Return fn(x) only when callable(fn) is True
    pass

print(run_hook(42, 5), run_hook(lambda v: v + 1, 5))`,
        expectedOutput: 'NotCallable 6',
        hint: '`return fn(x) if callable(fn) else "NotCallable"`.',
        hints: ['Use built-in `callable(fn)`.', 'Avoid calling `42(5)`.', 'Print `NotCallable 6`.'],
      },
    ],
    debugging: [
      {
        id: 'p2e-m09-dbg1',
        context: 'Hospital Marks `NoneType` Traceback Fix',
        title: 'Debug the Traceback: Forgotten `return`',
        prompt: 'Read the traceback: `top_score()` returns `None`. Add `return` so `top[0]` prints `94`.',
        tracebackPreview: `Traceback (most recent call last):
  File "marks.py", line 6, in <module>
    print(top[0])
TypeError: 'NoneType' object is not subscriptable`,
        buggyCode: `def top_score(vals):
    ordered = sorted(vals, reverse=True)
    result = ordered

top = top_score([78, 94, 81])
print(top[0])`,
        expectedOutput: '94',
        hint: 'Add `return ordered` inside `top_score`.',
        hints: ['`top` became `None` because `top_score` had no `return`.', 'Return `ordered` on line 3.', 'Expect `94`.'],
      },
      {
        id: 'p2e-m09-dbg2',
        context: 'Shadowed `list` Built-In Traceback Fix',
        title: 'Debug the Traceback: `list` Not Callable',
        prompt: 'Rename `list = 5` to `limit = 5` so `list(range(limit))` runs cleanly without `TypeError`.',
        tracebackPreview: `Traceback (most recent call last):
  File "roster.py", line 2, in <module>
    print(list(range(list)))
TypeError: 'int' object is not callable`,
        buggyCode: `list = 5
print(list(range(list)))`,
        expectedOutput: '[0, 1, 2, 3, 4]',
        hint: 'Rename the integer variable from `list` to `limit`.',
        hints: ['Rebinding `list = 5` erased the built-in `list()` constructor.', 'Rename `list = 5` to `limit = 5`.', 'Update `range(limit)`.'],
      },
      {
        id: 'p2e-m09-dbg3',
        context: 'Geo-Cache Unhashable List Traceback Fix',
        title: 'Debug the Traceback: Unhashable Key',
        prompt: 'Fix `seen.add([6, 3])` by using a tuple `(6, 3)` so `1` prints cleanly.',
        tracebackPreview: `Traceback (most recent call last):
  File "gps.py", line 2, in <module>
    seen.add([6, 3])
TypeError: unhashable type: 'list'`,
        buggyCode: `seen = set()
seen.add([6, 3])
print(len(seen))`,
        expectedOutput: '1',
        hint: 'Pass `(6, 3)` instead of `[6, 3]` into `seen.add(...)`.',
        hints: ['Sets require hashable elements.', 'Replace `[6, 3]` with tuple `(6, 3)`.', 'Verify `1` prints.'],
      },
      {
        id: 'p2e-m09-dbg4',
        context: 'Sort Mixed Types Traceback Fix',
        title: 'Debug the Traceback: `str` vs `int` Sort',
        prompt: 'Convert all values in `prices` with `key=int` or `[int(p) for p in prices]` so `sorted(...)` prints `[500, 1200, 2500]`.',
        tracebackPreview: `Traceback (most recent call last):
  File "ledger.py", line 2, in <module>
    print(sorted(prices))
TypeError: '<' not supported between instances of 'str' and 'int'`,
        buggyCode: `prices = [2500, "500", 1200]
print(sorted(prices))`,
        expectedOutput: '[500, 1200, 2500]',
        hint: 'Use `sorted(int(p) for p in prices)`.',
        hints: ['`"500"` cannot compare against integers with `<`.', 'Convert every item with `int(p)` first.', 'Expect `[500, 1200, 2500]`.'],
      },
    ],
  },

  // =========================================================================
  // M10: EXCEPTION HANDLING (12 MCQ, 5 Theory, 6 Coding, 4 Debugging)
  // =========================================================================
  {
    moduleId: 'p2-m10-exception-handling',
    mcq: [
      {
        id: 'p2e-m10-mcq1',
        context: 'Mobile Transfer `try/except/else/finally` Flow',
        prompt: 'When NO exception occurs inside `try:`, which blocks execute in a `try / except / else / finally` statement?',
        options: [
          '`try` -> `else` -> `finally`',
          '`try` -> `except` -> `finally`',
          '`try` -> `else` only (`finally` is skipped on success)',
          '`try` -> `finally` -> `else`',
        ],
        correctIndex: 0,
        explanation: '`else:` runs ONLY when `try:` succeeds without raising; `finally:` ALWAYS runs last (success OR failure) for cleanup.',
        hints: ['Think: what does `else:` guard?', '`else:` runs on no exception.', '`finally:` runs every single time last.'],
      },
      {
        id: 'p2e-m10-mcq2',
        context: 'Silent Bug Swallowing Anti-Pattern',
        prompt: 'Why is `except: pass` (bare except) dangerous in production apps?',
        options: [
          'It catches EVERYTHING—including typos (`NameError`), Ctrl+C interruptions, and real bugs—and hides them silently',
          'Bare `except:` raises a `SyntaxError` in Python 3',
          'Bare `except:` only catches `ZeroDivisionError`',
          'It automatically deletes variables created inside `try:`',
        ],
        correctIndex: 0,
        explanation: 'A bare `except:` even swallows `KeyboardInterrupt` and hides programmer bugs like `NameError`. Always catch specific exception classes (e.g. `except ValueError as err:`) and log or handle clearly.',
        hints: ['What exceptions does bare `except:` catch?', 'Can a typo like `prnt()` go unnoticed?', 'Catch specific exceptions cleanly!'],
      },
      {
        id: 'p2e-m10-mcq3',
        context: 'Multi-Branch Exception Hierarchy Order',
        prompt: 'What happens if `except LookupError:` is placed BEFORE `except KeyError:`?',
        options: [
          '`except KeyError:` becomes unreachable because `KeyError` is a subclass of `LookupError`',
          '`KeyError` automatically jumps past `LookupError`',
          'Both blocks run back-to-back',
          '`LookupError` catches only integers',
        ],
        correctIndex: 0,
        explanation: 'Python picks the FIRST matching `except` branch top-to-bottom. Since `KeyError` inherits from `LookupError`, put specific subclasses BEFORE parent classes!',
        hints: ['Is `KeyError` a subclass of `LookupError`?', 'Top-to-bottom matching stops at first hit.', 'Most specific exception goes first!'],
      },
      {
        id: 'p2e-m10-mcq4',
        context: 'School Clinic Custom Exception Definition',
        prompt: 'How do you define a valid custom exception class `LowBalanceError` in Python?',
        options: [
          '`class LowBalanceError(Exception): pass`',
          '`def LowBalanceError(Exception): raise`',
          '`class LowBalanceError(BaseException): pass` (recommended for normal app errors)',
          '`error LowBalanceError: pass`',
        ],
        correctIndex: 0,
        explanation: 'User-defined application exceptions should inherit from `Exception` (not `BaseException`, which sits above `KeyboardInterrupt` and `SystemExit`).',
        hints: ['Inherit from `Exception`, not `BaseException`.', 'Keyword is `class`.', '`class LowBalanceError(Exception): pass`.'],
      },
      {
        id: 'p2e-m10-mcq5',
        context: 'Catching Multiple Specific Errors Together',
        prompt: 'Which syntax catches BOTH `ValueError` and `ZeroDivisionError` in a single `except` clause?',
        options: [
          '`except (ValueError, ZeroDivisionError) as err:`',
          '`except ValueError or ZeroDivisionError as err:`',
          '`except ValueError, ZeroDivisionError as err:`',
          '`except [ValueError + ZeroDivisionError]:`',
        ],
        correctIndex: 0,
        explanation: 'Tuple grouping `except (A, B) as err:` handles multiple exception types safely in Python 3. Note: `or` evaluates only to the first class (`ValueError`), silently ignoring `ZeroDivisionError`!',
        hints: ['Parenthesised tuple `(A, B)`.', 'Avoid `A or B` — in Python `A or B` evaluates to `A`!', 'Use `(ValueError, ZeroDivisionError) as err:`.'],
      },
      {
        id: 'p2e-m10-mcq6',
        context: 'Banking Validation `raise` vs `assert`',
        prompt: 'Why should user input validation (`if amount <= 0:`) use `raise ValueError(...)` instead of `assert amount > 0`?',
        options: [
          '`assert` is stripped when running `python -O`, whereas explicit `raise ValueError(...)` is ALWAYS enforced',
          '`assert` cannot include an error message',
          '`assert` raises `SyntaxError` at runtime',
          '`raise` prints without stopping execution',
        ],
        correctIndex: 0,
        explanation: '`assert` checks internal programmer invariants during development/testing and disappears under `python -O`. User/API validation must use `if ...: raise ...`.',
        hints: ['What happens under `python -O`?', 'Internal invariant vs external input validation.', 'Always use `raise` for user validation!'],
      },
      {
        id: 'p2e-m10-mcq7',
        context: 'Audit Logger Re-Raise Pattern',
        prompt: 'Inside an `except ValueError:` block that logs an error, what does a bare `raise` statement do?',
        options: [
          'Re-raises the active exception cleanly so the caller still knows it failed',
          'Raises a brand new `RuntimeError(None)`',
          'Suppresses the error permanently',
          'Restarts the `try:` block from line 1',
        ],
        correctIndex: 0,
        explanation: 'Writing `raise` with no arguments inside an `except` block logs/cleans up locally and preserves the original exception & traceback up the call stack.',
        hints: ['Log locally, then bubble up.', 'Does bare `raise` lose original error type?', 'Preserves original exception cleanly!'],
      },
      {
        id: 'p2e-m10-mcq8',
        context: 'Stack Propagation Across 3 Functions',
        prompt: 'If `inner()` raises `KeyError`, `middle()` has NO `try/except`, and `outer()` wraps `middle()` in `try / except KeyError:`, what happens?',
        options: [
          'Python unwinds `inner()` -> skips `middle()` -> catches cleanly in `outer()`',
          'Python crashes inside `inner()` before `outer()` can catch it',
          '`middle()` silently converts it to `None`',
          '`outer()` catches a `TypeError` instead',
        ],
        correctIndex: 0,
        explanation: 'Unhandled exceptions bubble up the call stack frame by frame until a matching `except` handler catches them.',
        hints: ['Exceptions climb up the call stack.', 'Does `middle()` stop propagation without `try`?', 'Caught safely in `outer()`!'],
      },
      {
        id: 'p2e-m10-mcq9',
        context: 'Pharmacy Record `with` Context Manager',
        prompt: 'What happens if an error is raised INSIDE a `with open("drugs.csv") as f:` block?',
        options: [
          '`with` guarantees `f.close()` STILL runs automatically while the exception propagates',
          'The file stays permanently locked open',
          '`with` silently catches all exceptions so code keeps running',
          '`with` deletes `drugs.csv` immediately',
        ],
        correctIndex: 0,
        explanation: 'A `with` statement wraps resource cleanup like `try ... finally: f.close()`, closing cleanly even on error—while still allowing the exception to be caught or reported.',
        hints: ['Does `with` catch errors or close resources?', 'It guarantees `__exit__` cleanup like `finally:`.', 'File closes safely AND exception surfaces.'],
      },
      {
        id: 'p2e-m10-mcq10',
        context: 'Logging Module Severity Level',
        prompt: 'Using Python’s `logging` module, which method cleanly records an error without crashing the whole service?',
        options: [
          '`logging.error("Payment timeout")`',
          '`logging.crash("Payment timeout")`',
          '`raise logging("Payment timeout")`',
          '`logging.exit(1)`',
        ],
        correctIndex: 0,
        explanation: 'Standard `logging` levels from lowest to highest are `debug`, `info`, `warning`, `error`, and `critical` — recording structured alerts cleanly.',
        hints: ['Think of standard log levels (`info`, `warning`, `error`).', 'Logs do NOT crash your program.', '`logging.error(...)`!'],
      },
      {
        id: 'p2e-m10-mcq11',
        context: 'Retry Loop With Safety Cap',
        prompt: 'Why should a validation/network retry `while` loop include a `max_tries` counter alongside `try/except`?',
        options: [
          'So persistent failures eventually stop cleanly instead of looping infinitely',
          'Python forbids `while` loops containing `try/except` without counters',
          '`try:` stops working after 3 retries automatically',
          '`max_tries` converts `ValueError` into `200 OK`',
        ],
        correctIndex: 0,
        explanation: 'Bounding retries prevents infinite hangs when an input or service keeps failing persistently.',
        hints: ['Think about an offline network.', 'What happens if a retry loop never exits?', 'Safety cap prevents endless retries!'],
      },
      {
        id: 'p2e-m10-mcq12',
        context: 'Except Return vs Finally Surprise',
        prompt: 'What runs even AFTER a `return` statement executes inside `try:`?',
        options: [
          'The `finally:` block always runs before leaving the function',
          'Nothing — `return` skips `finally:`',
          'The `else:` block runs after `return`',
          'The `except:` block runs as cleanup',
        ],
        correctIndex: 0,
        explanation: 'Python guarantees `finally:` executes regardless of `return`, `break`, `continue`, or raised exceptions inside `try:`.',
        hints: ['Is `finally:` ever skipped by `return`?', 'Guaranteed cleanup!', '`finally:` runs before returning.'],
      },
    ],
    theory: [
      {
        id: 'p2e-m10-th1',
        context: 'Hospital Billing Four-Block Flow',
        prompt: 'Explain the exact role of each block in `try / except / else / finally` and why separating `else` from `try` matters.',
        keyPoints: ['`try`: small block containing ONLY lines expected to potentially raise.', '`except`: handles expected specific failures.', '`else`: runs ONLY if `try` succeeded (keeps follow-up code from accidentally getting caught by `except`).', '`finally`: ALWAYS runs last for cleanup.'],
        modelAnswer: 'Keep `try` minimal around the risky operation so `except` catches only that failure. Use `else` for code that should run only after `try` succeeds (preventing later bugs from mistakenly triggering the earlier `except`), and `finally` for cleanup that must run whether an error happened or not.',
        hints: ['Why keep `try` small?', 'Why put post-success work in `else` instead of inside `try`?', 'What guarantee does `finally` give?'],
      },
      {
        id: 'p2e-m10-th2',
        context: 'Bank Gateway Specific vs Bare Except',
        prompt: 'Why is `except (ValueError, KeyError) as e:` strictly better than `except:` or `except Exception:` everywhere?',
        keyPoints: ['Bare `except:` catches `KeyboardInterrupt` and `SystemExit`, preventing clean shutdown.', 'Catching overly broad errors hides real bugs like `NameError` typos.', 'Specific catching ensures unrelated bugs fail loudly while expected runtime issues are handled gracefully.'],
        modelAnswer: 'Bare `except:` traps even `KeyboardInterrupt`, and broad `except Exception:` hides accidental typos (`NameError`, `AttributeError`) as if they were expected user errors. Catching exact expected exceptions like `(ValueError, KeyError) as e` isolates recoverable problems while letting genuine bugs surface during testing.',
        hints: ['Think of typos hidden behind `except:`.', 'Remember `KeyboardInterrupt`.', 'Targeted recovery vs blind swallowing.'],
      },
      {
        id: 'p2e-m10-th3',
        context: 'Solar Inverter Custom Exception Design',
        prompt: 'Explain why domain-specific custom exceptions (`class GridOverloadError(Exception): pass`) improve large applications.',
        keyPoints: ['Makes domain failures explicit and self-documenting.', 'Lets callers catch `GridOverloadError` without colliding with unrelated built-in `ValueError`s.', 'Inheriting from `Exception` fits smoothly into standard exception handling.'],
        modelAnswer: 'Custom exceptions like `class GridOverloadError(Exception): pass` give clear, domain-meaningful names in tracebacks and let callers catch business failures specifically (`except GridOverloadError:`) without accidentally trapping unrelated internal `ValueError`s.',
        hints: ['Domain clarity in tracebacks.', 'Distinguish business rule failure from generic `ValueError`.', 'Which class should you inherit from?'],
      },
      {
        id: 'p2e-m10-th4',
        context: 'Order Validation `raise` vs `assert` Rule',
        prompt: 'When should you write `assert`, and when should you write `if bad: raise ValueError(...)`?',
        keyPoints: ['Use `assert` strictly for internal developer self-checks / test invariants that should never occur if code is bug-free.', 'Use explicit `if ...: raise ...` for validating external user inputs, API payloads, or file data.', 'Reason: running Python with `-O` skips `assert` statements completely.'],
        modelAnswer: 'Use `assert` only for internal logic invariants during development and unit tests, because `python -O` disables every `assert`. For user input, form data, security permissions, or external API checks, always write `if invalid: raise ValueError(...)` so checks can never be turned off.',
        hints: ['Internal invariant vs external input.', 'What flag disables `assert`?', 'Consequence for security/validation!'],
      },
      {
        id: 'p2e-m10-th5',
        context: 'Call Stack Propagation Architecture',
        prompt: 'Explain why raising an exception inside a low-level helper rather than returning `-1` or `"ERROR"` leads to cleaner code.',
        keyPoints: ['Magic sentinel values like `-1` can easily be ignored or treated as valid math (`total += -1`).', 'Exceptions force callers to handle failures explicitly or automatically bubble up the stack to a top-level boundary handler.', 'Separates normal happy-path return types from failure paths cleanly.'],
        modelAnswer: 'Sentinel return codes like `-1` or `None` force every caller to write boilerplate `if res == -1` checks and silently corrupt calculations if forgotten. Exceptions separate error paths completely, propagate automatically up the call stack until caught cleanly, and keep return types clean.',
        hints: ['Compare returning `-1` vs raising an exception.', 'What happens if caller ignores `-1`?', 'Mention automatic stack propagation.'],
      },
    ],
    coding: [
      {
        id: 'p2e-m10-code1',
        context: 'Safe Division Helper With `else` & `finally`',
        title: 'Four-Part `try/except/else/finally` Flow',
        prompt: 'Write `safe_ratio(a, b)` that tries `a / b`, catches `ZeroDivisionError` (prints `"ZeroDiv"`), uses `else:` to print `round(r, 2)`, and uses `finally:` to print `"Done"`. Call `safe_ratio(9, 2)`.',
        starterCode: `def safe_ratio(a, b):
    # Implement try / except ZeroDivisionError / else / finally
    pass

safe_ratio(9, 2)`,
        expectedOutput: '4.5\nDone',
        hint: 'Inside `try: r = a / b`; `except ZeroDivisionError: print("ZeroDiv")`; `else: print(round(r, 2))`; `finally: print("Done")`.',
        hints: ['Compute `r = a / b` in `try:`.', 'Handle `ZeroDivisionError` in `except:`.', 'Put `print(round(r, 2))` in `else:` and `print("Done")` in `finally:`.'],
      },
      {
        id: 'p2e-m10-code2',
        context: 'Pharmacy Dosage Custom Exception',
        title: 'Define & Catch Custom Exception',
        prompt: 'Define `class DoseLimitError(Exception): pass`. Raise it in `check_mg(mg)` if `mg > 1000`; call with `1500` inside `try/except DoseLimitError as e:` and print `str(e)`.',
        starterCode: `# Define DoseLimitError(Exception), raise on mg > 1000, catch & print message
class DoseLimitError(Exception):
    pass

def check_mg(mg):
    if mg > 1000:
        raise DoseLimitError("Max 1000mg")

# Try calling check_mg(1500) and catching DoseLimitError
`,
        expectedOutput: 'Max 1000mg',
        hint: 'Catch `except DoseLimitError as err: print(err)`.',
        hints: ['Wrap `check_mg(1500)` in `try:`.', 'Catch `DoseLimitError as err:`.', 'Print `err`.'],
      },
      {
        id: 'p2e-m10-code3',
        context: 'Multi-Exception Parser Guard',
        title: 'Catch Tuple `(ValueError, KeyError)`',
        prompt: 'Given `rates = {"rice": "1200", "tea": "bad"}`, catch `(KeyError, ValueError)` cleanly when reading `"tea"` with `int(rates["tea"])` and print `"InvalidEntry"`.',
        starterCode: `rates = {"rice": "1200", "tea": "bad"}
# Try int(rates["tea"]) catching (KeyError, ValueError)
`,
        expectedOutput: 'InvalidEntry',
        hint: '`try: print(int(rates["tea"]))` then `except (KeyError, ValueError): print("InvalidEntry")`.',
        hints: ['Group both classes inside parentheses `(KeyError, ValueError)`.', 'Do not use `or` between exception names.', 'Print `"InvalidEntry"`.'],
      },
      {
        id: 'p2e-m10-code4',
        context: 'Sensor Invariant `assert` Guard',
        title: 'Catch `AssertionError` Safely',
        prompt: 'Test `assert temp >= 0, "Negative Kelvin"` for `temp = -5` inside `try / except AssertionError as err:` and print `err`.',
        starterCode: `temp = -5
# Assert temp >= 0, "Negative Kelvin" and catch AssertionError
`,
        expectedOutput: 'Negative Kelvin',
        hint: '`try: assert temp >= 0, "Negative Kelvin"` -> `except AssertionError as e: print(e)`.',
        hints: ['Write `assert temp >= 0, "Negative Kelvin"` inside `try:`.', 'Catch `AssertionError as e:`.', 'Print `e`.'],
      },
      {
        id: 'p2e-m10-code5',
        context: 'Diagnostic `logging` Error Record',
        title: 'Record Failure via `logging.error`',
        prompt: 'Import `logging`. Inside `except ZeroDivisionError:`, log `"Split zero"` with `logging.error("Split zero")` so the simulated log line runs cleanly (verify by printing `"Handled"`).',
        starterCode: `import logging

try:
    x = 10 / 0
except ZeroDivisionError:
    logging.error("Split zero")
    print("Handled")`,
        expectedOutput: 'Handled',
        hint: 'Check that `logging.error` records cleanly to stderr without crashing and `Handled` prints!',
        hints: ['Notice how `logging.error` logs diagnostics cleanly.', 'Does `logging.error` crash the script?', 'Run to observe both stderr log and `Handled`.'],
      },
      {
        id: 'p2e-m10-code6',
        context: 'Retry Attempt Counter Guard',
        title: 'Bounded Validation Retry',
        prompt: 'Loop over `attempts = ["bad", "no", "45"]`, try `int(a)`, break and print `"Parsed: 45"` on first valid integer, catching `ValueError` silently.',
        starterCode: `attempts = ["bad", "no", "45"]
# Try int(a) per attempt, print f"Parsed: {val}" and break
`,
        expectedOutput: 'Parsed: 45',
        hint: 'Catch `ValueError: continue`, else `print(f"Parsed: {val}"); break`.',
        hints: ['Iterate `for a in attempts:`.', 'Inside `try: val = int(a)`.', 'Catch `ValueError` and keep trying; break on success.'],
      },
    ],
    debugging: [
      {
        id: 'p2e-m10-dbg1',
        context: 'Subclasses Trapped Under Parent `LookupError`',
        title: 'Debug the Traceback / Handler Order Bug',
        prompt: 'Reorder `except KeyError:` ABOVE `except LookupError:` so looking up missing key `"z"` prints `"MissingKey"` instead of `"GenericLookup"`.',
        buggyCode: `d = {"a": 1}
try:
    val = d["z"]
except LookupError:
    print("GenericLookup")
except KeyError:
    print("MissingKey")`,
        expectedOutput: 'MissingKey',
        hint: 'Specific subclass `KeyError` must come BEFORE parent `LookupError`.',
        hints: ['`KeyError` inherits from `LookupError`.', 'Swap the two `except` blocks.', 'Expect `MissingKey`.'],
      },
      {
        id: 'p2e-m10-dbg2',
        context: 'Tuition Check Wrong Multi-Except Operator',
        title: 'Fix `except ValueError or KeyError:` Bug',
        prompt: 'Replace `or` with tuple `(ValueError, KeyError)` so missing key `"vip"` is caught cleanly and prints `"Caught"`.',
        tracebackPreview: 'KeyError: \'vip\' escaped uncaught because `ValueError or KeyError` evaluated to `ValueError`!',
        buggyCode: `fees = {"std": 5000}
try:
    print(int(fees["vip"]))
except ValueError or KeyError:
    print("Caught")`,
        expectedOutput: 'Caught',
        hint: 'Change `ValueError or KeyError` to `(ValueError, KeyError)`.',
        hints: ['In Python, `ValueError or KeyError` evaluates only to `ValueError`!', 'Use a tuple of exception classes.', 'Expect `Caught`.'],
      },
      {
        id: 'p2e-m10-dbg3',
        context: 'Loan Wallet Exception Swallowing Fix',
        title: 'Replace Bare `except` & Raise Explicit Error',
        prompt: 'Raise `ValueError("Empty")` when `amt <= 0`, catch `ValueError as e:`, and print `str(e)` instead of printing `"All good"`.',
        buggyCode: `def withdraw(amt):
    if amt <= 0:
        return "All good"
    return "Paid"

try:
    print(withdraw(-50))
except ValueError as e:
    print(e)`,
        expectedOutput: 'Empty',
        hint: 'Replace `return "All good"` with `raise ValueError("Empty")`.',
        hints: ['Negative withdrawal should NOT return `"All good"`.', 'Use `raise ValueError("Empty")` on line 3.', 'Expect `Empty`.'],
      },
      {
        id: 'p2e-m10-dbg4',
        context: 'Else Clause Swallowed Inside `try` Bug',
        title: 'Move Post-Success Logic into `else:`',
        prompt: 'Keep ONLY `num = int("10")` in `try:` and move `print(100 // num)` into `else:` (Wait: `denom = int("0")` test!). Actually change `int("25")` -> print `"OK:4"` using `else:` cleanly without catching an unrelated `ZeroDivisionError`.',
        buggyCode: `raw = "25"
try:
    n = int(raw)
except ValueError:
    print("BadInt")
else:
    # Print f"OK:{100 // n}" cleanly inside else
    pass`,
        expectedOutput: 'OK:4',
        hint: 'Replace `pass` in `else:` with `print(f"OK:{100 // n}")`.',
        hints: ['Look at the `else:` block.', 'Compute `100 // 25 = 4`.', 'Print `OK:4`.'],
      },
    ],
  },
];
