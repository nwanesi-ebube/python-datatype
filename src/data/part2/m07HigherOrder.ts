import { LessonDefinition } from '../../types/lab';

export const P2_M07_LESSONS: LessonDefinition[] = [
  {
    id: 'p2-m07-1',
    moduleId: 'p2-m07-higher-order-functions',
    number: '2.7a',
    title: 'Functions as Values, Passing/Returning Functions, map & filter',
    subtitle: 'First-class function tool cards, callbacks, and comparing map/filter with comprehensions',
    scenarioTitle: 'Tool-Card Dispatch & map / filter Stations',
    sceneType: 'p2-assembly-pipeline',
    refresherLinks: [
      { label: 'Functions & lambda', lessonId: 'p2-m03-4' },
      { label: 'List Comprehensions', lessonId: 'p2-m06-1' },
    ],
    starterCode: `# Functions are first-class objects: store, pass & return them!
def add_vat(price):
    return round(price * 1.075, 2)

def apply_station(items, fn):
    return [fn(x) for x in items]

# Store functions inside a dictionary lookup!
pricing_modes = {
    "vip": lambda p: round(p * 0.85, 2),
    "retail": add_vat,
}

sales = [2000, 6500, 4800, 9200]
discounted = list(map(pricing_modes["vip"], sales))
big_orders = list(filter(lambda p: p >= 5000, discounted))

print("VIP station:", discounted)
print("Filtered >= 5000:", big_orders)
print("Direct helper:", apply_station([1000, 2000], add_vat))`,
    predict: {
      prompt: 'When you write `handler = add_vat` (without parentheses), what does `handler` hold?',
      options: [
        'A reference to the add_vat function object itself, which you can later call as handler(1000)',
        'The return value of add_vat(0)',
        'A SyntaxError because () are missing',
        'A string containing the function name',
      ],
      correctIndex: 0,
      explanation:
        'In Python, functions are objects just like ints or lists. Leaving off `()` hands over the function tool card itself so another function can invoke it whenever needed.',
    },
    realLifeUses: [
      {
        context: 'Plugin & Discount Engines',
        title: 'Swapping pricing strategies by passing a function',
        description:
          'Checkout code calls calc_fn(cart) without caring whether calc_fn is wholesale, student discount, or holiday promo.',
      },
      {
        context: 'Dispatch Dictionaries',
        title: 'Replacing long if/elif command chains',
        description:
          'actions = {"save": save_file, "export": export_json} looks up and runs handlers cleanly in O(1) time.',
      },
      {
        context: 'Data Transformation Pipelines',
        title: 'Choosing clearly between map/filter and comprehensions',
        description:
          'map(str.strip, names) shines when reusing an existing function, whereas [x * 2 for x in nums if x > 0] reads cleaner with lambdas.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m07-m1',
        title: 'Calling fn() immediately when passing it as a callback',
        badCode: `def double(x):\n    return x * 2\n\nnums = [1, 2, 3]\nprint(list(map(double(), nums)))`,
        errorLabel: 'TypeError',
        explanation:
          'Writing double() calls double right away with 0 arguments instead of handing the function object to map(). Pass `double` without ().',
        fixedCode: `def double(x):\n    return x * 2\n\nnums = [1, 2, 3]\nprint(list(map(double, nums)))`,
      },
      {
        id: 'p2-m07-m2',
        title: 'Forgetting list() around map() or filter() before indexing',
        badCode: `res = map(lambda x: x + 1, [10, 20, 30])\nprint(res[0])`,
        errorLabel: 'TypeError',
        explanation:
          'Like zip(), map and filter yield results lazily and cannot be indexed with [0] until converted with list(...).',
        fixedCode: `res = list(map(lambda x: x + 1, [10, 20, 30]))\nprint(res[0])`,
      },
    ],
    conceptsCounted: ['first-class-functions', 'map-filter', 'map-vs-comprehension'],
  },
  {
    id: 'p2-m07-2',
    moduleId: 'p2-m07-higher-order-functions',
    number: '2.7b',
    title: 'functools.reduce, any()/all() & sorted/min/max with key=',
    subtitle: 'Combining sequences to one total, predicate checks, and custom key projections',
    scenarioTitle: 'Market Sales Pipeline: Reduce & Safety Audits',
    sceneType: 'p2-hof-predicates',
    refresherLinks: [
      { label: 'lambda Key Sorting', lessonId: 'p2-m03-4' },
    ],
    starterCode: `from functools import reduce

orders = [
    {"item": "Garri Bag", "total": 12500, "paid": True},
    {"item": "Palm Oil", "total": 4200, "paid": True},
    {"item": "Rice 50kg", "total": 48000, "paid": False},
]

# any() / all() inspect boolean conditions cleanly
all_settled = all(o["paid"] for o in orders)
has_bulk_order = any(o["total"] >= 20000 for o in orders)

# sorted / max with key=
by_amount = sorted(orders, key=lambda o: o["total"], reverse=True)
top_order = max(orders, key=lambda o: o["total"])

# reduce folds a running accumulator across items (with initial=0!)
paid_totals = [o["total"] for o in orders if o["paid"]]
revenue = reduce(lambda acc, val: acc + val, paid_totals, 0)

print("All settled?", all_settled, "| Bulk order?", has_bulk_order)
print("Top order:", top_order["item"])
print("Confirmed revenue: ₦" + str(revenue))`,
    predict: {
      prompt: 'Why should you pass an initial value (like 0) as the 3rd argument to `reduce(fn, items, 0)`?',
      options: [
        'If `items` is empty, reduce() returns 0 cleanly instead of crashing with TypeError',
        'Without 0, reduce() skips the last item in the list',
        'Python forbids 2-argument reduce()',
        'It reverses the list order',
      ],
      correctIndex: 0,
      explanation:
        'Calling reduce() on an empty sequence with no initialiser raises `TypeError: reduce() of empty sequence with no initial value`. Supplying 0 (or an identity value) keeps pipelines crash-proof.',
    },
    realLifeUses: [
      {
        context: 'Compliance & Form Audits',
        title: 'Verifying every field or flag with all() / any()',
        description:
          'all(mark >= 40 for mark in scores) checks exam pass rules in one line and short-circuits on the first failure.',
      },
      {
        context: 'Leaderboards & Pricing',
        title: 'Multi-field sorting with tuple keys',
        description:
          'key=lambda s: (-s["score"], s["name"]) sorts highest score first, then breaks ties alphabetically!',
      },
      {
        context: 'Rolling Totals & Compounding',
        title: 'Folding transactions into a single metric with reduce()',
        description:
          'Combining running balances, compounding interest multipliers, or merging nested dictionaries cleanly.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m07-m3',
        title: 'Calling reduce() on a possibly empty list without an initial value',
        badCode: `from functools import reduce\nempty_sales = []\nprint(reduce(lambda a, b: a + b, empty_sales))`,
        errorLabel: 'TypeError',
        explanation:
          'With no elements and no initial value, reduce() has nothing to return. Always provide a safe 3rd argument like 0.',
        fixedCode: `from functools import reduce\nempty_sales = []\nprint(reduce(lambda a, b: a + b, empty_sales, 0))`,
      },
      {
        id: 'p2-m07-m4',
        title: 'Using any([cond for x in huge]) instead of a generator inside any()/all()',
        badCode: `nums = [1, 3, 4, 5]\n# Builds the whole list first instead of stopping early at 4\nprint(any([n % 2 == 0 for n in nums]))`,
        errorLabel: 'Wasted Memory / No Short-Circuit',
        explanation:
          'Pass a generator `any(n % 2 == 0 for n in nums)` so Python stops as soon as it sees 4!',
        fixedCode: `nums = [1, 3, 4, 5]\nprint(any(n % 2 == 0 for n in nums))`,
      },
    ],
    conceptsCounted: ['functools-reduce', 'any-all-predicates', 'key-sorting'],
  },
  {
    id: 'p2-m07-3',
    moduleId: 'p2-m07-higher-order-functions',
    number: '2.7c',
    title: 'functools.partial & Composing Reusable Function Pipelines',
    subtitle: 'Pre-filling arguments with partial() and snapping small functions together cleanly',
    scenarioTitle: 'Pre-Configured Till Helpers & Function Composition',
    sceneType: 'p2-hof-partial',
    refresherLinks: [
      { label: 'Default & Keyword Args', lessonId: 'p2-m03-1' },
    ],
    starterCode: `from functools import partial

def apply_discount(price, pct, levy=0):
    return round(price * (1 - pct / 100) + levy, 2)

# partial() freezes specific arguments into a simpler ready-to-use tool!
promo_15 = partial(apply_discount, pct=15)
express_promo = partial(apply_discount, pct=10, levy=350)

# Compose two small functions into a clean pipeline
def compose(f, g):
    return lambda x: f(g(x))

clean_and_upper = compose(lambda s: s.upper(), lambda s: s.strip())

print("15% off ₦4000:", promo_15(4000))
print("Express ₦4000:", express_promo(4000))
print("Composed text:", repr(clean_and_upper("  abuja market  ")))`,
    predict: {
      prompt: 'What does `double = partial(pow_fn, exp=2)` create?',
      options: [
        'A new callable function with `exp=2` already locked in, waiting only for the remaining arguments',
        'The integer result 2',
        'A syntax error unless lambda is used',
        'A tuple of (pow_fn, 2)',
      ],
      correctIndex: 0,
      explanation:
        'functools.partial creates a specialised wrapper function with some positional or keyword arguments pre-filled.',
    },
    realLifeUses: [
      {
        context: 'School Tax & Levy Calculators',
        title: 'Specialising general formulas per region or term',
        description:
          'Freeze state_vat=0.075 once with partial() so cashier screens only pass the item price.',
      },
      {
        context: 'Sorting & Callback Configs',
        title: 'Reusing base comparators with fixed parameters',
        description:
          'Cleanly passes extra settings into callbacks where the caller only supplies one argument.',
      },
      {
        context: 'ETL Cleaning Pipelines',
        title: 'Chaining small single-purpose functions',
        description:
          'Small composable steps (strip -> title -> validate) are easy to test individually and rearrange.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m07-m5',
        title: 'Binding positional argument out of order with partial()',
        badCode: `from functools import partial\ndef greet(greeting, name):\n    return f"{greeting}, {name}!"\n\n# Intended name="Ada", not greeting="Ada"\nsay_to_ada = partial(greet, "Ada")\nprint(say_to_ada("Hello"))`,
        errorLabel: 'Swapped Argument Order',
        explanation:
          'Positional arguments in partial() fill parameters left-to-right! Use a keyword argument `partial(greet, name="Ada")` when fixing a later parameter.',
        fixedCode: `from functools import partial\ndef greet(greeting, name):\n    return f"{greeting}, {name}!"\n\nsay_to_ada = partial(greet, name="Ada")\nprint(say_to_ada("Hello"))`,
      },
    ],
    conceptsCounted: ['functools-partial', 'function-composition', 'pipeline-design'],
  },
];
