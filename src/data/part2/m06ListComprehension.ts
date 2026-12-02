import { LessonDefinition } from '../../types/lab';

export const P2_M06_LESSONS: LessonDefinition[] = [
  {
    id: 'p2-m06-1',
    moduleId: 'p2-m06-list-comprehension',
    number: '2.6a',
    title: 'List Comprehension Anatomy: Conveyor Belt & Conditional Output',
    subtitle: 'Converting a for loop to [expr for x in items if filter] and ternary if-else inside',
    scenarioTitle: 'Conveyor-Belt Factory: Pass Marks & Naira Conversion',
    sceneType: 'p2-conveyor-comp',
    refresherLinks: [
      { label: 'For Loops Over Lists', lessonId: 'p2-m02-2' },
      { label: 'Ternary Conditions', lessonId: 'p2-m01-3' },
    ],
    starterCode: `# List comprehension = [transform for item in source if gate]
scores = [42, 78, 55, 91, 36, 68]
pass_marks = [s for s in scores if s >= 50]

# Conditional expression (if...else) BEFORE 'for' labels every item
labels = ["Pass" if s >= 50 else "Resit" for s in scores]

# Convert Naira prices to Dollars (~1500 NGN per USD)
naira_prices = [1500, 3000, 7500]
usd_prices = [round(p / 1500, 2) for p in naira_prices]

print("Pass marks:", pass_marks)
print("Labels:", labels)
print("USD prices:", usd_prices)`,
    predict: {
      prompt: 'Where does the filter `if x > 0` go versus a value choice `"Yes" if x > 0 else "No"`?',
      options: [
        'A filter `if` goes at the END (no else), while an `if/else` value choice goes BEFORE `for`',
        'Both must go at the end after `for`',
        'Both must go at the very front before `for`',
        'List comprehensions cannot contain `else`',
      ],
      correctIndex: 0,
      explanation:
        'A trailing `if cond` acts as a gate deciding which items enter the list, so it has no `else`. An `A if cond else B` ternary chooses WHICH value to keep for every item, so it sits at the front before `for`.',
    },
    realLifeUses: [
      {
        context: 'WAEC Marks & Report Cards',
        title: 'Filtering pass scores & assigning Pass/Resit labels',
        description:
          'One clear line builds clean filtered mark sheets ready for summary dashboards.',
      },
      {
        context: 'Cross-Border Stores',
        title: 'Converting product price lists across currencies',
        description:
          '[round(ngn / rate, 2) for ngn in prices] converts hundreds of catalogue items cleanly without manual .append() boilerplate.',
      },
      {
        context: 'Text Cleaning Pipelines',
        title: 'Stripping whitespace from uploaded names',
        description:
          '[name.strip().title() for name in raw_rows if name.strip()] drops blanks and tidies formatting in one sweep.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m06-m1',
        title: 'Putting if-else AFTER for instead of before for',
        badCode: `marks = [40, 80]\nres = [m for m in marks if m >= 50 else 0]\nprint(res)`,
        errorLabel: 'SyntaxError',
        explanation:
          'When transforming every element with if/else, move the ternary expression BEFORE the `for` keyword.',
        fixedCode: `marks = [40, 80]\nres = [m if m >= 50 else 0 for m in marks]\nprint(res)`,
      },
      {
        id: 'p2-m06-m2',
        title: 'Using .append() inside a comprehension',
        badCode: `out = []\n[out.append(x * 2) for x in [1, 2, 3]]\nprint(out)`,
        errorLabel: 'Anti-Pattern (Builds [None, None, None])',
        explanation:
          'A comprehension already builds and returns the new list automatically! Calling out.append() inside it wastes a list of Nones.',
        fixedCode: `out = [x * 2 for x in [1, 2, 3]]\nprint(out)`,
      },
    ],
    conceptsCounted: ['list-comp-anatomy', 'comp-conditional-ternary', 'loop-to-comp'],
  },
  {
    id: 'p2-m06-2',
    moduleId: 'p2-m06-list-comprehension',
    number: '2.6b',
    title: 'Nested Matrix Comprehensions, Dict & Set Comprehensions',
    subtitle: 'Flattening 2D grids, building lookup dicts {k: v for ...}, and deduplicating sets {x for ...}',
    scenarioTitle: 'Classroom Seating Grid & Unique City Lookup',
    sceneType: 'p2-dict-set-comp',
    refresherLinks: [
      { label: 'Nested Loops & Grids', lessonId: 'p2-m02-4' },
      { label: 'Dictionaries & Sets', lessonId: 'd4-2-set-venn' },
    ],
    starterCode: `# Nested comprehension reads outer-to-inner (left to right!)
seating_grid = [["Ada", "Bola"], ["Chidi", "Ngozi"], ["Tunde", "Kemi"]]
flat_roll = [name for row in seating_grid for name in row]

# Dict comprehension builds key: value maps cleanly
prices = {"Yam": 1200, "Rice": 2800, "Beans": 1900}
discounted = {item: int(cost * 0.9) for item, cost in prices.items()}

# Set comprehension keeps unique values automatically
raw_cities = ["lagos", "ABUJA", "Lagos", "kano", "abuja"]
unique_cities = {city.strip().title() for city in raw_cities}

print("Flat roll:", flat_roll)
print("10% off prices:", discounted)
print("Unique cities:", sorted(unique_cities))`,
    predict: {
      prompt: 'In `[cell for row in matrix for cell in row]`, which loop runs as the OUTER loop?',
      options: [
        '`for row in matrix` — multi-clause comprehensions run left-to-right just like nested loops',
        '`for cell in row` runs first',
        'Python runs both loops backwards from right to left',
        'It creates a 2D nested list instead of flattening',
      ],
      correctIndex: 0,
      explanation:
        'Comprehensions with two `for` clauses keep the exact same top-to-bottom nesting order as writing `for row in matrix:` followed by `for cell in row:`.',
    },
    realLifeUses: [
      {
        context: 'Inverting Lookup Tables',
        title: 'Swapping keys & values with {v: k for k, v in d.items()}',
        description:
          'Flip a {student_id: name} dictionary into a {name: student_id} index in one readable expression.',
      },
      {
        context: 'Spreadsheet Data Cleaning',
        title: 'Collecting unique normalised categories with a set comprehension',
        description:
          '{tag.lower().strip() for tag in rows} eliminates messy case duplicates automatically.',
      },
      {
        context: 'Flattening Batched Pages',
        title: 'Combining pages of items into one continuous list',
        description:
          '[item for page in pages for item in page] turns nested API pages into a single flat feed.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m06-m3',
        title: 'Reversing the outer and inner for clauses when flattening',
        badCode: `grid = [[1, 2], [3, 4]]\nflat = [x for x in row for row in grid]\nprint(flat)`,
        errorLabel: 'NameError',
        explanation:
          'Putting `for x in row` before `for row in grid` tries to read `row` before it is defined! Outer loop goes first on the left.',
        fixedCode: `grid = [[1, 2], [3, 4]]\nflat = [x for row in grid for x in row]\nprint(flat)`,
      },
      {
        id: 'p2-m06-m4',
        title: 'Forgetting : value inside a dict comprehension (creating a set by mistake)',
        badCode: `items = ["Yam", "Rice"]\nres = {k for k in items}\nprint(type(res), res)`,
        errorLabel: 'Logic Bug (Set instead of Dict)',
        explanation:
          'Braces `{...}` without a colon `key: value` create a set, not a dict! Include `k: len(k)` for a dictionary comprehension.',
        fixedCode: `items = ["Yam", "Rice"]\nres = {k: len(k) for k in items}\nprint(type(res), res)`,
      },
    ],
    conceptsCounted: ['nested-list-comp', 'dict-comp', 'set-comp'],
  },
  {
    id: 'p2-m06-3',
    moduleId: 'p2-m06-list-comprehension',
    number: '2.6c',
    title: 'Generator Expressions vs Lists & When NOT to Use Comprehensions',
    subtitle: 'Memory-saving (x for x in ...), single-use exhaustion, and keeping code readable',
    scenarioTitle: 'Stream Generator vs Full Basket Memory',
    sceneType: 'p2-gen-vs-list',
    refresherLinks: [
      { label: 'One-Shot Lazy Iterators', lessonId: 'p2-m05-3' },
    ],
    starterCode: `# Square brackets [...] build every item immediately in memory.
# Round brackets (...) build a lazy generator yielding one item at a time!
sales = [1200, 4500, 800, 6200]

big_sales_gen = (s * 2 for s in sales if s >= 1000)
print("Generator summary sum:", sum(big_sales_gen))

# Just like zip/enumerate, a generator expression runs out after ONE use:
print("After exhaustion:", list(big_sales_gen))

# Readability rule: keep complex multi-step business rules in a clear for loop
totals = []
for s in sales:
    with_vat = round(s * 1.075, 2)
    if with_vat > 1000:
        totals.append(with_vat)
print("Clean for-loop totals:", totals)`,
    predict: {
      prompt: 'Why is `sum(x * x for x in range(100_000))` better than `sum([x * x for x in range(100_000)])`?',
      options: [
        'A generator expression computes one square at a time instead of allocating a 100,000-element list in RAM',
        'Generator expressions can be indexed with gen[0]',
        'Lists cannot be passed into sum()',
        'Generator expressions can be looped infinitely',
      ],
      correctIndex: 0,
      explanation:
        'Round-bracket generator expressions stream values lazily into sum(), any(), or max() with tiny constant memory—no intermediate list needed.',
    },
    realLifeUses: [
      {
        context: 'Large File & Sensor Logs',
        title: 'Scanning huge records with sum(...) or any(...)',
        description:
          'any(line.startswith("ERROR") for line in log_lines) stops immediately on the first match without loading extra data.',
      },
      {
        context: 'Team Code Reviews',
        title: 'Knowing when to unfold back into a readable for loop',
        description:
          'If a comprehension spans 3 lines with nested ternary logic or side effects, a plain for loop is far easier for classmates to debug.',
      },
      {
        context: 'Joining Formatted Text',
        title: 'Clean ", ".join(str(x) for x in nums) calls',
        description:
          'Inside a single function call, Python lets you omit extra inner brackets cleanly.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m06-m5',
        title: 'Trying to slice or take len() of a generator expression',
        badCode: `gen = (x * 10 for x in range(5))\nprint(len(gen))`,
        errorLabel: 'TypeError',
        explanation:
          'Generators produce items on demand so they have no known len() and cannot be indexed with [0]. Convert to list(gen) first if you need indexing.',
        fixedCode: `nums = [x * 10 for x in range(5)]\nprint("Length:", len(nums), "| First:", nums[0])`,
      },
      {
        id: 'p2-m06-m6',
        title: 'Over-packing complex logic into an unreadable one-liner',
        badCode: `data = [-2, 0, 5, 12]\n# Hard to decipher at a glance\nout = [x * 3 if x > 5 else (x + 10 if x > 0 else 0) for x in data if x != 0]\nprint(out)`,
        errorLabel: 'Readability Smell',
        explanation:
          'Nested ternaries inside a filtered comprehension confuse readers. A clear def helper or standard for loop communicates intent immediately.',
        fixedCode: `def transform(x):\n    if x > 5:\n        return x * 3\n    if x > 0:\n        return x + 10\n    return 0\n\ndata = [-2, 0, 5, 12]\nout = [transform(x) for x in data if x != 0]\nprint(out)`,
      },
    ],
    conceptsCounted: ['generator-expression', 'memory-lazy-vs-eager', 'comprehension-readability'],
  },
];
