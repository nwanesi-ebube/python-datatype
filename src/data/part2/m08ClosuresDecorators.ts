import { LessonDefinition } from '../../types/lab';

export const P2_M08_LESSONS: LessonDefinition[] = [
  {
    id: 'p2-m08-1',
    moduleId: 'p2-m08-closures-decorators',
    number: '2.8a',
    title: 'Closures, Free Variables ("Backpack") & nonlocal Counter Factories',
    subtitle: 'Returning inner functions that carry private state safely after the outer def exits',
    scenarioTitle: 'Per-Trader Counter Backpack & Private Wallet State',
    sceneType: 'p2-closure-backpack',
    refresherLinks: [
      { label: 'LEGB Scope & global', lessonId: 'p2-m03-2' },
    ],
    starterCode: `# A closure keeps an inner function + its outer free variables in a "backpack"
def make_trader_counter(trader_name):
    sales_count = 0  # Free variable captured in closure cell

    def record_sale(amount):
        nonlocal sales_count  # Mutate enclosing cell, NOT global
        sales_count += 1
        return f"{trader_name} sale #{sales_count}: ₦{amount}"

    return record_sale

ada_counter = make_trader_counter("Ada")
tunde_counter = make_trader_counter("Tunde")

print(ada_counter(1200))
print(ada_counter(3500))
print(tunde_counter(800))`,
    predict: {
      prompt: 'After `make_trader_counter("Ada")` finishes and returns `record_sale`, why can `ada_counter(1200)` still remember `sales_count`?',
      options: [
        'Python saves `sales_count` in a closure cell inside `record_sale` like a personal backpack',
        'sales_count automatically turns into a global variable shared by everyone',
        'make_trader_counter restarts from line 1 every call',
        'It raises a NameError unless you pass sales_count back in',
      ],
      correctIndex: 0,
      explanation:
        'Each call to `make_trader_counter()` creates its own fresh enclosing cell. The returned inner function keeps a backpack reference to that private cell, so `ada_counter` and `tunde_counter` never mix!',
    },
    realLifeUses: [
      {
        context: 'Encapsulated Private Counters',
        title: 'Tracking per-user attempts or requests without classes',
        description:
          'make_rate_limiter() keeps attempt counts private inside the closure so outside code cannot accidentally overwrite them.',
      },
      {
        context: 'Custom Pricing & Tax Multipliers',
        title: 'Factory functions returning specialised calculators',
        description:
          'make_multiplier(rate) returns a ready-to-use converter carrying its own rate in memory.',
      },
      {
        context: 'UI Event Handlers',
        title: 'Remembering row IDs or button context inside callbacks',
        description:
          'Callbacks carry the exact record ID created when the button handler was built.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m08-m1',
        title: 'Reassigning an enclosing variable without nonlocal',
        badCode: `def make_tally():\n    total = 0\n    def add(n):\n        total = total + n\n        return total\n    return add\n\nt = make_tally()\nprint(t(5))`,
        errorLabel: 'UnboundLocalError',
        explanation:
          '`total = total + n` treats `total` as a brand-new local variable inside `add()`. Add `nonlocal total` so Python updates the backpack cell.',
        fixedCode: `def make_tally():\n    total = 0\n    def add(n):\n        nonlocal total\n        total = total + n\n        return total\n    return add\n\nt = make_tally()\nprint(t(5), t(10))`,
      },
      {
        id: 'p2-m08-m2',
        title: 'Using global instead of nonlocal inside nested functions',
        badCode: `def outer():\n    x = 10\n    def inner():\n        global x\n        x += 1\n        return x\n    return inner\n\nfn = outer()\nprint(fn())`,
        errorLabel: 'NameError',
        explanation:
          '`global x` looks at module top-level scope, skipping `outer()` completely! Use `nonlocal x` for enclosing function variables.',
        fixedCode: `def outer():\n    x = 10\n    def inner():\n        nonlocal x\n        x += 1\n        return x\n    return inner\n\nfn = outer()\nprint(fn())`,
      },
    ],
    conceptsCounted: ['closures-free-vars', 'nonlocal-keyword', 'closure-backpack'],
  },
  {
    id: 'p2-m08-2',
    moduleId: 'p2-m08-closures-decorators',
    number: '2.8b',
    title: 'The Late-Binding Closure Loop Gotcha & Early Capture',
    subtitle: 'Why lambdas built inside a for loop all print the final i, and fixing it with i=i',
    scenarioTitle: 'Late-Binding Classroom Bell Buttons',
    sceneType: 'p2-closure-backpack',
    refresherLinks: [
      { label: 'For Loops & Variables', lessonId: 'p2-m02-2' },
    ],
    starterCode: `# GOTCHA: lambdas look up 'i' when CALLED (late binding), not when created!
buggy_buttons = [lambda: f"Bell #{i}" for i in range(1, 4)]
print("Buggy bells:", [btn() for btn in buggy_buttons])

# FIX: capture current 'i' eagerly using a default parameter i=i
fixed_buttons = [lambda i=i: f"Bell #{i}" for i in range(1, 4)]
print("Fixed bells:", [btn() for btn in fixed_buttons])`,
    predict: {
      prompt: 'What does `[btn() for btn in [lambda: i for i in range(3)]]` print?',
      options: [
        '[2, 2, 2] — all three lambdas look up the same loop variable `i` after the loop ends at 2',
        '[0, 1, 2]',
        '[3, 3, 3]',
        'NameError: i is not defined',
      ],
      correctIndex: 0,
      explanation:
        'A closure stores a reference to the variable cell `i`, not a snapshot of its number. By the time you call the lambdas, the loop has finished and `i` holds 2. Adding `i=i` binds each snapshot immediately!',
    },
    realLifeUses: [
      {
        context: 'Dynamic UI Button Grids',
        title: 'Binding each row index safely to click callbacks',
        description:
          'When generating numbered keypad buttons inside a loop, default capture `n=n` ensures Button 1 runs 1, not 9!',
      },
      {
        context: 'Scheduled Task Lists',
        title: 'Building deferred check functions in batches',
        description:
          'Using a helper factory `def make_checker(item):` or default arg locks the right record per task.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m08-m3',
        title: 'Expecting closures in a loop to snapshot the loop counter automatically',
        badCode: `handlers = []\nfor idx in range(3):\n    handlers.append(lambda: idx * 10)\n\nprint([h() for h in handlers])`,
        errorLabel: 'Late-Binding Gotcha ([20, 20, 20])',
        explanation:
          'All three lambdas share the same `idx` variable whose final value is 2. Capture `idx=idx` in the lambda parameters.',
        fixedCode: `handlers = []\nfor idx in range(3):\n    handlers.append(lambda idx=idx: idx * 10)\n\nprint([h() for h in handlers])`,
      },
    ],
    conceptsCounted: ['late-binding-gotcha', 'default-arg-capture'],
  },
  {
    id: 'p2-m08-3',
    moduleId: 'p2-m08-closures-decorators',
    number: '2.8c',
    title: 'Decorators (@syntax), *args/**kwargs Wrappers & functools.wraps',
    subtitle: 'Gift-wrapping functions to log visitors and enforce admin checkpoints cleanly',
    scenarioTitle: 'School Gate Log & Admin Security Checkpoint',
    sceneType: 'p2-decorator-checkpoint',
    refresherLinks: [
      { label: '*args and **kwargs', lessonId: 'p2-m04-2' },
    ],
    starterCode: `from functools import wraps

current_role = "Admin"

def log_gate(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        print(f"[Gate Log] Calling {func.__name__} with {args}")
        result = func(*args, **kwargs)
        print(f"[Gate Log] Finished -> {result}")
        return result
    return wrapper

def require_admin(func):
    @wraps(func)
    def guard(*args, **kwargs):
        if current_role != "Admin":
            return "Access denied: Admin badge required!"
        return func(*args, **kwargs)
    return guard

@log_gate
@require_admin
def update_grade(student, mark):
    return f"{student} updated to {mark}%"

print(update_grade("Chidi", 91))
print("Preserved __name__:", update_grade.__name__)`,
    predict: {
      prompt: 'What is `@log_gate` above `def greet():` short for?',
      options: [
        '`greet = log_gate(greet)` — Python passes the function into `log_gate` and replaces `greet` with the wrapper',
        'Python deletes `greet` and creates a class named `log_gate`',
        'It runs `log_gate()` only when `greet()` raises an error',
        'It copies `greet` twice in memory without wrapping',
      ],
      correctIndex: 0,
      explanation:
        'Decorator `@name` is clean syntactic sugar for `func = name(func)`, executed right when the `def` statement defines the function.',
    },
    realLifeUses: [
      {
        context: 'School Portals & Web Security',
        title: '@require_admin & login-required checkpoints',
        description:
          'Security decorators check session permissions BEFORE the sensitive grade-editing function can run.',
      },
      {
        context: 'Performance Timing & Audit Logs',
        title: 'Recording calls, timings, and results without editing core logic',
        description:
          'Logging and timing stay modular inside one reusable decorator rather than copy-pasted print calls inside every function.',
      },
      {
        context: 'Metadata Preservation',
        title: 'Why @wraps(func) matters for debugging & docs',
        description:
          '@wraps copies the original __name__ and docstring onto wrapper so tracebacks and help() stay accurate.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m08-m4',
        title: 'Forgetting `return result` inside the wrapper function',
        badCode: `def trace(fn):\n    def wrapper(*args, **kwargs):\n        print("Before call")\n        fn(*args, **kwargs)\n    return wrapper\n\n@trace\ndef add(a, b):\n    return a + b\n\nprint("Sum:", add(3, 4))`,
        errorLabel: 'Lost Return Value (None)',
        explanation:
          'Calling fn(*args, **kwargs) without capturing and returning its result drops the answer and returns None! Always capture `res = fn(...)` and `return res`.',
        fixedCode: `def trace(fn):\n    def wrapper(*args, **kwargs):\n        print("Before call")\n        res = fn(*args, **kwargs)\n        return res\n    return wrapper\n\n@trace\ndef add(a, b):\n    return a + b\n\nprint("Sum:", add(3, 4))`,
      },
      {
        id: 'p2-m08-m5',
        title: 'Writing def wrapper(): without *args, **kwargs',
        badCode: `def announce(fn):\n    def wrapper():\n        print("Starting...")\n        return fn()\n    return wrapper\n\n@announce\ndef welcome(name):\n    return "Hi " + name\n\nprint(welcome("Ada"))`,
        errorLabel: 'TypeError',
        explanation:
          'wrapper() accepts 0 arguments, so calling welcome("Ada") crashes! Always write `def wrapper(*args, **kwargs):` so any signature works.',
        fixedCode: `def announce(fn):\n    def wrapper(*args, **kwargs):\n        print("Starting...")\n        return fn(*args, **kwargs)\n    return wrapper\n\n@announce\ndef welcome(name):\n    return "Hi " + name\n\nprint(welcome("Ada"))`,
      },
    ],
    conceptsCounted: ['decorator-at-syntax', 'wrapper-args-kwargs', 'functools-wraps', 'access-control-logging'],
  },
  {
    id: 'p2-m08-4',
    moduleId: 'p2-m08-closures-decorators',
    number: '2.8d',
    title: 'Decorator Stacking Order, Decorators with Args, lru_cache & Built-in Previews',
    subtitle: 'Bottom-up wrapping vs top-down calls, @repeat(n), caching with lru_cache & @property preview',
    scenarioTitle: 'Gift-Wrap Layers, Caching & Retry Wrapper',
    sceneType: 'p2-decorator-wrap',
    refresherLinks: [
      { label: 'Recursion & Factorial', lessonId: 'p2-m03-3' },
    ],
    starterCode: `from functools import lru_cache, wraps

# Decorator with arguments needs THREE nested functions: factory -> decorator -> wrapper
def repeat(times):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            out = None
            for _ in range(times):
                out = func(*args, **kwargs)
            return out
        return wrapper
    return decorator

@repeat(3)
def ring_bell(room):
    print("Bell rings in", room)
    return "Done"

# @lru_cache remembers previous results for fast repeat calls!
@lru_cache(maxsize=32)
def fib(n):
    if n <= 1:
        return n
    return fib(n - 1) + fib(n - 2)

ring_bell("JSS3 Hall")
print("fib(12) =", fib(12))`,
    predict: {
      prompt: 'When you stack `@outer` above `@inner` on `def hello():`, which order wraps `hello`?',
      options: [
        'Bottom-up wrapping (`outer(inner(hello))`), so at runtime `outer` runs first, then `inner`, then `hello`',
        'Top-down wrapping (`inner(outer(hello))`), ignoring the outer layer',
        'Python runs only `@outer` and skips `@inner`',
        'Stacking two decorators raises a SyntaxError',
      ],
      correctIndex: 0,
      explanation:
        'Python applies decorators closest-to-`def` first (`hello = outer(inner(hello))`). That puts `outer` on the outside of the gift wrap, so calling `hello()` enters `outer` first!',
    },
    realLifeUses: [
      {
        context: 'Fast Memoisation (@lru_cache)',
        title: 'Caching expensive calculations or database lookups',
        description:
          'fib(30) drops from millions of redundant calls down to 30 instant dictionary hits thanks to @lru_cache.',
      },
      {
        context: 'Retry & Validation Factories',
        title: '@retry(attempts=3) & @validate_positive',
        description:
          'Decorator factories customise behaviour per endpoint without duplicating wrapper boilerplate.',
      },
      {
        context: 'Classes Preview (@property, @staticmethod, @classmethod)',
        title: 'Built-in Python class decorators you will use in Module 14',
        description:
          'In Module 14 (Classes), you will use @property for safe computed attributes and @classmethod/@staticmethod for factory methods.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m08-m6',
        title: 'Forgetting the middle decorator layer when writing a decorator with arguments',
        badCode: `def repeat(times, func):\n    def wrapper(*args):\n        return func(*args)\n    return wrapper\n\n@repeat(2)\ndef hi():\n    print("Hi")`,
        errorLabel: 'TypeError',
        explanation:
          '@repeat(2) is called FIRST with just (2), expecting a decorator function back! You need 3 levels: `repeat(times)` -> `decorator(func)` -> `wrapper(*args, **kwargs)`.',
        fixedCode: `def repeat(times):\n    def decorator(func):\n        def wrapper(*args, **kwargs):\n            for _ in range(times):\n                res = func(*args, **kwargs)\n            return res\n        return wrapper\n    return decorator\n\n@repeat(2)\ndef hi():\n    print("Hi")\n\nhi()`,
      },
    ],
    conceptsCounted: ['decorator-stacking', 'decorator-with-args', 'lru-cache', 'builtin-decorators-preview'],
  },
];
