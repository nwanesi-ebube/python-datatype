import { LessonDefinition } from '../../types/lab';

export const P2_M04_LESSONS: LessonDefinition[] = [
  {
    id: 'p2-m04-1',
    moduleId: 'p2-m04-packing-unpacking',
    number: '2.4a',
    title: 'Sequence Unpacking, Star * Targets, _ Ignores & Nested Patterns',
    subtitle: 'Suitcase unpacking onto labelled shelves, first/*middle/last, and count-mismatch errors',
    scenarioTitle: 'Traveller Suitcase: Unpacking onto Labelled Shelves',
    sceneType: 'p2-suitcase-unpack',
    refresherLinks: [
      { label: 'Multiple Assignment & Swap', lessonId: 'a4-multiple-unpacking-swap' },
      { label: 'Tuples & Unpacking Basics', lessonId: 'd3-3-tuples-unpacking' },
    ],
    starterCode: `# Suitcase unpacking: exact slots, starred middle, _ ignore & nested tuples
record = ("Amina", 88, 91, 79, 95)
student, first_test, *middle_tests, final_test = record

# Ignore unwanted values cleanly with _
_, best_score = ("Ignored Code", final_test)

# Nested unpacking matches nested tuple structure directly
profile = ("Chidi", (92, 84))
pupil, (maths, english) = profile

print(f"{student}: first={first_test}, middle={middle_tests}, final={final_test}")
print(f"Best recorded: {best_score}")
print(f"{pupil} scored Maths={maths}, English={english}")`,
    predict: {
      prompt: 'When nums = [10, 20] and you run first, *middle, last = nums, what value is stored in middle?',
      options: [
        '[] (an empty list — star targets ALWAYS unpack to a list, even with zero leftovers)',
        'None',
        'ValueError because there is nothing between 10 and 20',
        '() (an empty tuple)',
      ],
      correctIndex: 0,
      explanation:
        'A starred target (*middle) absorbs zero or more leftover elements and always produces a list (here []). ValueError happens only when there are too few items for the non-starred slots.',
    },
    realLifeUses: [
      {
        context: 'CSV & Log Parsing',
        title: 'Grabbing header + body + footer in one line',
        description:
          'first, *body, footer = lines splits a file header and summary row from the middle records effortlessly.',
      },
      {
        context: 'GPS & Coordinates',
        title: 'Naming tuple slots instead of cryptic [0] and [1]',
        description:
          'lat, lon = gps_point reads clearly everywhere in your program, whereas gps_point[0] hides meaning.',
      },
      {
        context: 'Skipping Metadata Columns',
        title: 'Using _ for values you intentionally discard',
        description:
          'id_code, _, amount = transaction signals to fellow developers that the middle column is deliberately ignored.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m04-m1',
        title: 'Too many values to unpack (missing a slot or *rest)',
        badCode: `scores = [70, 82, 91]\na, b = scores\nprint(a, b)`,
        errorLabel: 'ValueError',
        explanation:
          'There are 3 items in scores but only 2 variable slots. Either add a 3rd name or use a, *rest = scores.',
        fixedCode: `scores = [70, 82, 91]\na, *rest = scores\nprint(a, rest)`,
      },
      {
        id: 'p2-m04-m2',
        title: 'Using two starred targets on the same side',
        badCode: `items = [1, 2, 3, 4]\n*left, *right = items\nprint(left, right)`,
        errorLabel: 'SyntaxError',
        explanation:
          'Python allows at most ONE starred expression per assignment target, otherwise it would not know how to split the middle.',
        fixedCode: `items = [1, 2, 3, 4]\nfirst, *middle, last = items\nprint(first, middle, last)`,
      },
    ],
    conceptsCounted: ['sequence-unpacking', 'star-unpacking', 'underscore-ignore', 'nested-unpacking', 'unpack-value-error'],
  },
  {
    id: 'p2-m04-2',
    moduleId: 'p2-m04-packing-unpacking',
    number: '2.4b',
    title: '*args, **kwargs & Unpacking in Function Calls f(*list), f(**dict)',
    subtitle: 'Accepting flexible arguments inside functions and spreading packed collections into calls',
    scenarioTitle: 'Event Ticket Counter: Packing *args & **kwargs',
    sceneType: 'p2-args-kwargs',
    refresherLinks: [
      { label: 'Functions & Parameters', lessonId: 'p2-m03-1' },
      { label: 'Dictionary Records', lessonId: 'd4-1-dict-records' },
    ],
    starterCode: `# *args packs extra positional items into a tuple
# **kwargs packs extra keyword tags into a dict
def print_receipt(customer, *items, **options):
    currency = options.get("currency", "₦")
    discount = options.get("discount", 0)
    print(f"Receipt for {customer}: {items}")
    print(f"Options -> currency={currency}, discount={discount}%")

# Packed data ready in variables
basket = ["Yam", "Palm Oil", "Garri"]
settings = {"currency": "₦", "discount": 5}

# Unpack list (*) and dict (**) directly into the function call!
print_receipt("Ngozi", *basket, **settings)`,
    predict: {
      prompt: 'Inside def summary(title, *scores, **meta): what types are scores and meta?',
      options: [
        'scores is a tuple and meta is a dict',
        'scores is a list and meta is a set',
        'Both scores and meta are dicts',
        'scores is a dict and meta is a tuple',
      ],
      correctIndex: 0,
      explanation:
        '*args always packs extra positional arguments into an immutable tuple, while **kwargs packs extra keyword=value pairs into a dictionary.',
    },
    realLifeUses: [
      {
        context: 'Flexible Utility Functions',
        title: 'print(*values) or sum_all(*nums) with any count of inputs',
        description:
          'Python’s own print() accepts *objects so you can pass 1 item or 20 items separated by commas.',
      },
      {
        context: 'API Wrapper & Forwarding',
        title: 'Forwarding optional settings with **kwargs',
        description:
          'Wrapper functions and decorators forward *args and **kwargs untouched down to the underlying function.',
      },
      {
        context: 'Config-Driven Calls',
        title: 'Spreading a dictionary directly into parameters',
        description:
          'connect(**db_config) unpacks {"host": ..., "port": ...} as named keyword arguments cleanly.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m04-m3',
        title: 'Passing a list without * when a function expects separate *args',
        badCode: `def total_items(*items):\n    return len(items)\n\nbag = ["Pen", "Book", "Ruler"]\nprint("Count:", total_items(bag))`,
        errorLabel: 'Logic Bug (Returns 1)',
        explanation:
          'total_items(bag) packs the whole list as 1 single item inside a 1-element tuple! Add *bag to unpack the 3 strings as 3 arguments.',
        fixedCode: `def total_items(*items):\n    return len(items)\n\nbag = ["Pen", "Book", "Ruler"]\nprint("Count:", total_items(*bag))`,
      },
      {
        id: 'p2-m04-m4',
        title: 'Putting **kwargs before *args in a def signature',
        badCode: `def demo(**kwargs, *args):\n    print(args, kwargs)`,
        errorLabel: 'SyntaxError',
        explanation:
          'Parameter order in Python is always: standard parameters, then *args, then **kwargs.',
        fixedCode: `def demo(*args, **kwargs):\n    print(args, kwargs)\n\ndemo(10, 20, role="Prefect")`,
      },
    ],
    conceptsCounted: ['star-args', 'double-star-kwargs', 'call-site-unpacking'],
  },
  {
    id: 'p2-m04-3',
    moduleId: 'p2-m04-packing-unpacking',
    number: '2.4c',
    title: 'Swapping, Merging Lists/Dicts (* / **) & Unpacking in for Loops',
    subtitle: 'Clean tuple swaps, [*a, *b], {**defaults, **custom}, and key-value unpacking in loops',
    scenarioTitle: 'Market Price Merge & Swap Board',
    sceneType: 'p2-merge-swap',
    refresherLinks: [
      { label: 'For Loops Over Dicts', lessonId: 'p2-m02-2' },
      { label: 'Variable Swaps', lessonId: 'a4-multiple-unpacking-swap' },
    ],
    starterCode: `# Swapping without a temporary variable
morning_leader, afternoon_leader = "Bola", "Chidi"
morning_leader, afternoon_leader = afternoon_leader, morning_leader
print("Updated shift:", morning_leader, "->", afternoon_leader)

# Merging lists and dictionaries cleanly with * and **
north_stalls = ["Tomatoes", "Onions"]
south_stalls = ["Plantain", "Garri"]
all_stalls = [*north_stalls, "Yams", *south_stalls]
print("Merged stalls:", all_stalls)

defaults = {"currency": "₦", "delivery": 500, "express": False}
vip_override = {"delivery": 0, "express": True}
final_cfg = {**defaults, **vip_override}
print("Config:", final_cfg)

# Unpacking pairs directly inside a for loop header
cart = [("Yam", 2), ("Rice", 1)]
for item, qty in cart:
    print(f"Pack {qty}x {item}")`,
    predict: {
      prompt: 'When merging {**{"delivery": 500}, **{"delivery": 0}}, which value wins for "delivery"?',
      options: [
        '0 — later keys overwrite earlier keys from left to right',
        '500 — the first dictionary always wins',
        'TypeError because duplicate keys are forbidden',
        '[500, 0] — Python stores both values in a list',
      ],
      correctIndex: 0,
      explanation:
        'When unpacking dictionaries with **, entries are inserted left to right, so later overrides replace earlier defaults cleanly without mutating the original dictionaries.',
    },
    realLifeUses: [
      {
        context: 'App Settings & Defaults',
        title: 'Combining default config with user overrides',
        description:
          '{**BASE_SETTINGS, **user_prefs} creates a new merged dictionary without mutating BASE_SETTINGS.',
      },
      {
        context: 'Sorting & Queue Algorithms',
        title: 'Swapping elements in one clean statement',
        description:
          'a, b = b, a evaluates the right-hand tuple first before unpacking into a and b simultaneously.',
      },
      {
        context: 'Clean Report Loops',
        title: 'Unpacking dict.items() & rows directly',
        description:
          'for subject, score in grades.items(): eliminates clunky row[0] and row[1] indexing.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m04-m5',
        title: 'Forgetting .items() when unpacking a dictionary in a for loop',
        badCode: `prices = {"Yam": 1200, "Rice": 2500}\nfor k, v in prices:\n    print(k, v)`,
        errorLabel: 'ValueError',
        explanation:
          'Looping directly over a dict yields its keys only (strings like "Yam", length 3 -> not 2!). Call prices.items() to yield (key, value) pairs.',
        fixedCode: `prices = {"Yam": 1200, "Rice": 2500}\nfor k, v in prices.items():\n    print(k, v)`,
      },
      {
        id: 'p2-m04-m6',
        title: 'Using * instead of ** when merging dictionaries',
        badCode: `d1 = {"a": 1}\nd2 = {"b": 2}\nmerged = {*d1, *d2}\nprint(merged)`,
        errorLabel: 'Logic Bug (Creates a set)',
        explanation:
          '{*d1, *d2} creates a set containing ONLY the keys {"a", "b"}! Use ** to unpack key-value pairs into a dictionary.',
        fixedCode: `d1 = {"a": 1}\nd2 = {"b": 2}\nmerged = {**d1, **d2}\nprint(merged)`,
      },
    ],
    conceptsCounted: ['tuple-swap', 'list-dict-merge-unpack', 'for-loop-unpacking'],
  },
];
