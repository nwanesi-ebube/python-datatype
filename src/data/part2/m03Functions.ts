import { LessonDefinition } from '../../types/lab';

export const P2_M03_LESSONS: LessonDefinition[] = [
  {
    id: 'p2-m03-1',
    moduleId: 'p2-m03-functions',
    number: '2.3a',
    title: 'Defining Functions, Parameters, return vs print & Multiple Outputs',
    subtitle: 'Tuck-shop till function machine, default/keyword arguments, docstrings & type hints',
    scenarioTitle: 'Tuck-Shop Till Function Machine',
    sceneType: 'p2-function-machine',
    refresherLinks: [
      { label: 'Variables & Assignment', lessonId: 'a1-what-is-a-variable' },
      { label: 'print() Pipeline', lessonId: 'b1-print-pipeline' },
    ],
    starterCode: `# Function Machine: tuck-shop checkout with docstring & type hints
def calculate_bill(item: str, qty: int, unit_price: int, discount_pct: int = 0) -> tuple:
    """Compute subtotal, discount amount, and final payable total."""
    subtotal = qty * unit_price
    discount = subtotal * discount_pct // 100
    final_total = subtotal - discount
    return subtotal, discount, final_total

# Calling with positional and keyword arguments
sub, disc, total = calculate_bill("Meat Pie", 3, unit_price=450, discount_pct=10)
print(f"Subtotal: ₦{sub} | Saved: ₦{disc} | Pay: ₦{total}")

# Default discount_pct=0 applies automatically when omitted
_, _, plain_total = calculate_bill("Water", 2, 150)
print("Water bill:", plain_total)`,
    predict: {
      prompt: 'If a function prints an answer using print(total) instead of return total, what does bill = calc() store?',
      options: [
        'None — print() writes text to the screen and returns None by default',
        'The integer value of total',
        'A SyntaxError because return is mandatory',
        'The printed string with a newline',
      ],
      correctIndex: 0,
      explanation:
        'print() only displays output on the console. Without a return statement, Python automatically returns None from the function, so further arithmetic raises a TypeError.',
    },
    realLifeUses: [
      {
        context: 'School Tuck-Shop Till',
        title: 'Reusable pricing formulas',
        description:
          'Writing calculate_bill() once keeps receipt totals, discounts, and tax rules consistent across every cashier screen.',
      },
      {
        context: 'WAEC Portal Helpers',
        title: 'Clean, self-documenting modules',
        description:
          'Docstrings ("""...""") and type hints (score: int -> str) tell teammates exactly what inputs a function expects.',
      },
      {
        context: 'Mobile Banking Apps',
        title: 'Multiple return values in one call',
        description:
          'Returning (fee, vat, total_debit) as a tuple lets one calculation feed both the confirmation prompt and the ledger.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m03-m1',
        title: 'Using print() when you actually need return',
        badCode: `def add_tax(amount):\n    print(amount + 50)\n\nbill = add_tax(500)\nprint(bill + 100)`,
        errorLabel: 'TypeError',
        explanation:
          'add_tax() has no return statement, so bill becomes None. Trying None + 100 fails with TypeError.',
        fixedCode: `def add_tax(amount):\n    return amount + 50\n\nbill = add_tax(500)\nprint(bill + 100)`,
      },
      {
        id: 'p2-m03-m2',
        title: 'Forgetting () when calling a function',
        badCode: `def greet():\n    return "Welcome to class!"\n\nmsg = greet\nprint(msg)`,
        errorLabel: 'Logic Bug',
        explanation:
          'Without parentheses (), greet refers to the function blueprint itself rather than running it. Add () to invoke it.',
        fixedCode: `def greet():\n    return "Welcome to class!"\n\nmsg = greet()\nprint(msg)`,
      },
      {
        id: 'p2-m03-m3',
        title: 'Placing a positional argument after a keyword argument',
        badCode: `def order(item, qty):\n    return f"{qty}x {item}"\n\nprint(order(item="Gala", 2))`,
        errorLabel: 'SyntaxError',
        explanation:
          'In Python function calls, positional arguments must always come before keyword arguments like item="Gala".',
        fixedCode: `def order(item, qty):\n    return f"{qty}x {item}"\n\nprint(order("Gala", qty=2))`,
      },
    ],
    conceptsCounted: ['def-call', 'return-vs-print', 'default-keyword-args', 'multiple-return', 'docstrings-hints'],
  },
  {
    id: 'p2-m03-2',
    moduleId: 'p2-m03-functions',
    number: '2.3b',
    title: 'LEGB Scope, global, Pure Functions & the Mutable-Default Trap',
    subtitle: 'Why variables inside def stay local, global side effects, and why def f(cart=[]) is dangerous',
    scenarioTitle: 'LEGB Scope Layers & Safe Cart Defaults',
    sceneType: 'p2-legb-scope',
    refresherLinks: [
      { label: 'Mutability & Aliasing', lessonId: 'e3-mutability-aliasing' },
      { label: 'Reassignment Rules', lessonId: 'a2-reassignment-dynamic-typing' },
    ],
    starterCode: `# LEGB Scope + Pure Function vs Shared Mutable Default Trap
school_tax = 50  # Global (G)

def add_snack(item: str, cart=None):
    """Create a fresh list when cart is None (never use cart=[]!)."""
    if cart is None:
        cart = []
    cart.append(item)
    return cart

# Separate customers keep independent baskets
ada_cart = add_snack("Buns")
tunde_cart = add_snack("Zobo")

# Pure function: depends only on arguments, touches no globals
def line_total(price, qty):
    local_sum = price * qty  # Local (L)
    return local_sum + school_tax

print("Ada:", ada_cart, "| Tunde:", tunde_cart)
print("Total with levy:", line_total(200, 3))`,
    predict: {
      prompt: 'If you write def add_item(x, items=[]): and call add_item("A") then add_item("B"), what is in the second result?',
      options: [
        '["A", "B"] — Python creates default [] ONCE when def runs, so every call shares that same list',
        '["B"] — Python creates a brand-new [] on each function call',
        'A NameError because items is local',
        'None because lists cannot be default arguments',
      ],
      correctIndex: 0,
      explanation:
        'Default parameter values are evaluated once when def defines the function, not on each call. Use items=None and create items = [] inside the body instead.',
    },
    realLifeUses: [
      {
        context: 'Online Shopping Carts',
        title: 'Preventing customer baskets from leaking together',
        description:
          'Using cart=None instead of cart=[] guarantees Customer B never inherits items from Customer A.',
      },
      {
        context: 'Automated Unit Testing',
        title: 'Preferring pure functions over global state',
        description:
          'Pure functions always give the same output for the same inputs, making bugs far easier to spot than hidden global mutations.',
      },
      {
        context: 'Game Score Counters',
        title: 'Understanding when global is needed',
        description:
          'Reading a global constant works directly, but modifying a module-level counter inside a function requires global (or returning the new value).',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m03-m4',
        title: 'Using a mutable list [] as a default argument',
        badCode: `def log_visitor(name, visitors=[]):\n    visitors.append(name)\n    return visitors\n\nprint(log_visitor("Chidi"))\nprint(log_visitor("Ngozi"))`,
        errorLabel: 'Shared State Trap',
        explanation:
          'Ngozi ends up with Chidi still inside visitors! Default [] is created once at def time and reused across calls.',
        fixedCode: `def log_visitor(name, visitors=None):\n    if visitors is None:\n        visitors = []\n    visitors.append(name)\n    return visitors\n\nprint(log_visitor("Chidi"))\nprint(log_visitor("Ngozi"))`,
      },
      {
        id: 'p2-m03-m5',
        title: 'Trying to reassign a global variable without the global keyword',
        badCode: `tickets = 10\ndef sell_one():\n    tickets = tickets - 1\n    return tickets\n\nprint(sell_one())`,
        errorLabel: 'UnboundLocalError',
        explanation:
          'Assigning to tickets inside sell_one() marks tickets as local throughout the function, so reading tickets on the right side fails. Pass it in and return it, or declare global tickets.',
        fixedCode: `tickets = 10\ndef sell_one(count):\n    return count - 1\n\ntickets = sell_one(tickets)\nprint("Tickets left:", tickets)`,
      },
    ],
    conceptsCounted: ['legb-scope', 'global-keyword', 'mutable-default-trap', 'pure-vs-side-effect'],
  },
  {
    id: 'p2-m03-3',
    moduleId: 'p2-m03-functions',
    number: '2.3c',
    title: 'Recursion & Call-Stack Stacked Boxes',
    subtitle: 'Self-calling functions, base cases, call-stack unwinding & RecursionError limits',
    scenarioTitle: 'Call-Stack Frame Boxes: Factorial & Countdown',
    sceneType: 'p2-function-machine',
    refresherLinks: [
      { label: 'While Loops & Exit Conditions', lessonId: 'p2-m02-1' },
    ],
    starterCode: `# Recursion: each call pushes a new frame box onto the call stack
def factorial(n):
    # Base case stops the recursion cleanly
    if n <= 1:
        return 1
    # Recursive step waits for the smaller call to return
    sub = factorial(n - 1)
    return n * sub

def countdown(n):
    if n == 0:
        print("Go!")
        return
    print("T-minus", n)
    countdown(n - 1)

ans = factorial(4)
print("4! =", ans)
countdown(3)`,
    predict: {
      prompt: 'When factorial(4) runs, which call finishes and returns FIRST?',
      options: [
        'factorial(1) — it hits the base case and returns 1 back up the stacked frames',
        'factorial(4) — it finishes before factorial(3) even starts',
        'All four frames return at the exact same moment',
        'factorial(0) because Python always stops at zero',
      ],
      correctIndex: 0,
      explanation:
        'Each recursive call pauses in its frame while waiting for the inner call. Only when factorial(1) reaches the base case does it return 1, letting factorial(2), factorial(3), and factorial(4) unwind in reverse order.',
    },
    realLifeUses: [
      {
        context: 'Folder & Tree Explorers',
        title: 'Walking nested directories of files',
        description:
          'A folder can contain sub-folders inside sub-folders — recursion handles arbitrary depth naturally.',
      },
      {
        context: 'Combinatorics & Maths',
        title: 'Factorials, Fibonacci & tree search',
        description:
          'Problems defined in terms of smaller versions of themselves translate cleanly into a base case plus recursive step.',
      },
      {
        context: 'Nested JSON Menus',
        title: 'Searching multi-level categories',
        description:
          'Category trees on e-commerce sites use recursive lookup to gather every child product under a parent section.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m03-m6',
        title: 'Missing base case (Infinite Recursion -> RecursionError)',
        badCode: `def count_up(n):\n    print(n)\n    count_up(n + 1)\n\ncount_up(1)`,
        errorLabel: 'RecursionError',
        explanation:
          'Without an if base case that returns without calling itself, frames pile up until Python stops with RecursionError.',
        fixedCode: `def count_up(n, limit=3):\n    if n > limit:\n        return\n    print(n)\n    count_up(n + 1, limit)\n\ncount_up(1)`,
      },
      {
        id: 'p2-m03-m7',
        title: 'Forgetting return in front of the recursive call',
        badCode: `def fact(n):\n    if n <= 1:\n        return 1\n    n * fact(n - 1)\n\nprint(fact(3))`,
        errorLabel: 'TypeError / None',
        explanation:
          'When fact(2) finishes without return, it hands back None, causing 3 * None to fail.',
        fixedCode: `def fact(n):\n    if n <= 1:\n        return 1\n    return n * fact(n - 1)\n\nprint(fact(3))`,
      },
    ],
    conceptsCounted: ['recursion-base-case', 'call-stack-frames', 'recursion-error'],
  },
  {
    id: 'p2-m03-4',
    moduleId: 'p2-m03-functions',
    number: '2.3d',
    title: 'lambda Expressions with sorted(key=), min/max, map & filter',
    subtitle: 'Short anonymous one-expression functions, key= sorting, and when to prefer def',
    scenarioTitle: 'Market Stall Price Sorter with lambda',
    sceneType: 'p2-lambda-sort',
    refresherLinks: [
      { label: 'Lists & Sorting', lessonId: 'd3-2-list-methods-copy' },
      { label: 'Tuple Records', lessonId: 'd3-3-tuples-unpacking' },
    ],
    starterCode: `# lambda creates a small anonymous function for one expression
menu = [
    ("Meat Pie", 450),
    ("Water", 150),
    ("Puff-Puff", 200),
    ("Jollof Pack", 1200),
]

# Sort by price (item[1]) ascending, and find most expensive with key=
by_price = sorted(menu, key=lambda pair: pair[1])
priciest = max(menu, key=lambda pair: pair[1])
budget_snacks = list(filter(lambda pair: pair[1] <= 500, menu))
labels = list(map(lambda pair: f"{pair[0]} (₦{pair[1]})", by_price))

print("Sorted:", by_price)
print("Most expensive:", priciest)
print("Budget <= 500:", budget_snacks)
print("Menu tags:", labels)`,
    predict: {
      prompt: 'Which restriction ALWAYS applies to a Python lambda expression?',
      options: [
        'It can contain only a single expression (no multi-line loops, if-blocks, or return keyword)',
        'It cannot take more than one parameter',
        'It is faster than def and replaces all normal functions',
        'It cannot be passed into sorted() or max()',
      ],
      correctIndex: 0,
      explanation:
        'A lambda evaluates one expression and returns its value automatically. Whenever logic needs multiple steps, comments, or a docstring, use a named def instead.',
    },
    realLifeUses: [
      {
        context: 'Sports & Exam League Tables',
        title: 'Sorting records by any column',
        description:
          'Passing key=lambda team: team["points"] sorts teams by points without reshaping the whole dataset.',
      },
      {
        context: 'Price Comparison Apps',
        title: 'Finding cheapest or nearest option with min(key=)',
        description:
          'min(riders, key=lambda r: r["eta_mins"]) picks the closest dispatch rider in one readable line.',
      },
      {
        context: 'Quick UI Event Callbacks',
        title: 'Tiny inline transformations',
        description:
          'One-off key functions stay tidy right at the call site without cluttering the module with throwaway names.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m03-m8',
        title: 'Writing return inside a lambda expression',
        badCode: `double = lambda x: return x * 2\nprint(double(5))`,
        errorLabel: 'SyntaxError',
        explanation:
          'lambda automatically returns the value of its single expression — writing the word return is a SyntaxError.',
        fixedCode: `double = lambda x: x * 2\nprint(double(5))`,
      },
      {
        id: 'p2-m03-m9',
        title: 'Assigning complicated lambdas instead of using def',
        badCode: `# Hard to read & violates PEP 8 style\ncalc = lambda x, y: (x * y) + (x // 2) if x > 0 else 0\nprint(calc(4, 5))`,
        errorLabel: 'Readability Smell',
        explanation:
          'If you are naming a multi-part lambda with =, write a clear def function with a descriptive name and docstring instead.',
        fixedCode: `def calc_bonus(x, y):\n    """Compute bonus when x is positive."""\n    if x > 0:\n        return (x * y) + (x // 2)\n    return 0\n\nprint(calc_bonus(4, 5))`,
      },
    ],
    conceptsCounted: ['lambda-syntax', 'sorted-min-max-key', 'map-filter', 'lambda-vs-def'],
  },
];
