import { LessonDefinition } from '../../types/lab';

export const P2_M09_LESSONS: LessonDefinition[] = [
  {
    id: 'p2-m09-1',
    moduleId: 'p2-m09-type-errors',
    number: '2.9a',
    title: 'What TypeError Means & Reading Tracebacks Bottom-Up',
    subtitle: 'Decoding call-stack tracebacks from the bottom error line upward to fix mismatched types fast',
    scenarioTitle: 'Market Receipt Formatter Traceback Investigation',
    sceneType: 'p2-traceback-anatomy',
    refresherLinks: [
      { label: 'Type Conversion Bridge', moduleId: 'module-c' },
      { label: 'Calling Functions', lessonId: 'p2-m03-1' },
    ],
    starterCode: `# Read tracebacks from the BOTTOM UP:
#   Bottom line  -> Error type + clear message
#   Line above   -> Exact line of code that broke
#   Lines higher -> Which caller function led there

def format_receipt(item, price):
    # Guard against mixing str + int before concatenating
    if not isinstance(price, (int, float)):
        return f"{item}: ₦{price}"
    return item + " -> ₦" + str(price)

def checkout(cart_item, amount):
    return format_receipt(cart_item, amount)

receipt_line = checkout("Basmati Rice 5kg", 8500)
print(receipt_line)`,
    predict: {
      prompt: 'When Python prints a 5-line traceback ending with `TypeError: can only concatenate str (not "int") to str`, which line should you read FIRST?',
      options: [
        'The very bottom line (the TypeError type and message), then work upward to find where the bad value entered',
        'Only the very top line, ignoring the error message at the bottom',
        'Python runs code from bottom to top, so you delete the last function',
        'Tracebacks only appear for SyntaxError, never for TypeError',
      ],
      correctIndex: 0,
      explanation:
        'A Python traceback shows the call stack top-down, ending at the exact failure line and error type at the bottom. Reading bottom-up immediately tells you WHAT failed before you trace WHO called it.',
    },
    realLifeUses: [
      {
        context: 'Market & POS Checkout Scripts',
        title: 'Catching string-vs-number bugs from user forms',
        description:
          'HTML forms and input() always deliver strings ("8500"), so multiplying or adding numbers safely prevents TypeError crashes at checkout.',
      },
      {
        context: 'Debugging Multi-File School Portals',
        title: 'Following caller frames back to the root bug',
        description:
          'When print_report() calls calculate_average() which breaks on str + int, reading bottom-up pinpoints whether the caller passed text instead of numbers.',
      },
      {
        context: 'Readable Receipt Output',
        title: 'Using f-strings instead of + concatenation',
        description:
          'f"{item} -> ₦{price}" formats numbers automatically without raising TypeError.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m09-m1',
        title: 'Joining a str and int directly with +',
        badCode: `item = "Plantain"\nprice = 1200\nlabel = item + ": ₦" + price\nprint(label)`,
        errorLabel: 'TypeError (str + int)',
        explanation:
          'Python does not guess whether `"₦" + 1200` should add numbers or glue text together. Convert with str(price) or use an f-string.',
        fixedCode: `item = "Plantain"\nprice = 1200\nlabel = f"{item}: ₦{price}"\nprint(label)`,
      },
      {
        id: 'p2-m09-m2',
        title: 'Passing the wrong number of arguments to a function',
        badCode: `def discount_price(price, rate):\n    return price * (1 - rate)\n\nprint(discount_price(5000))`,
        errorLabel: 'TypeError (missing argument)',
        explanation:
          'discount_price expects 2 positional arguments (`price` and `rate`), so calling it with only 1 triggers TypeError.',
        fixedCode: `def discount_price(price, rate=0.1):\n    return price * (1 - rate)\n\nprint(discount_price(5000))`,
      },
    ],
    conceptsCounted: ['traceback-anatomy', 'typeerror-str-int', 'typeerror-arg-count'],
  },
  {
    id: 'p2-m09-2',
    moduleId: 'p2-m09-type-errors',
    number: '2.9b',
    title: 'Tricky TypeErrors: NoneType, Unhashable Lists & Mixed Sorting',
    subtitle: 'Why forgotten return statements, list dict keys, overwritten built-ins, and mixed sorts trigger TypeError',
    scenarioTitle: 'Type Collision Lab: Four Classic Traps',
    sceneType: 'p2-type-collision',
    refresherLinks: [
      { label: 'None Locker', lessonId: 'd1-5-none' },
      { label: 'Dictionaries & Hashability', moduleId: 'module-d4' },
    ],
    starterCode: `# 1. Return sorted list (don't assign list.sort(), which returns None!)
scores = [74, 92, 68]
ordered = sorted(scores)
print("Top score:", ordered[-1])

# 2. Tuples (not lists!) are hashable dict keys
seat_map = {("JSS2", 14): "Chidi", ("JSS2", 15): "Ada"}
print("Seat 14:", seat_map[("JSS2", 14)])

# 3. Avoid shadowing built-ins like 'sum' or 'list', and keep sort keys consistent
total_sum = sum(scores)
print("Total marks:", total_sum)`,
    predict: {
      prompt: 'Why does `nums = [3, 1, 2].sort()` followed by `print(nums[0])` raise `TypeError: \'NoneType\' object is not subscriptable`?',
      options: [
        'list.sort() changes the list in place and returns None, so nums became None',
        'Python lists do not support indexing with [0]',
        'sort() only works on strings, never numbers',
        'nums had fewer than 5 items',
      ],
      correctIndex: 0,
      explanation:
        'In-place mutators like .sort() and .append() — and functions missing a `return` statement — return `None`. Indexing `None[0]` collides with NoneType!',
    },
    realLifeUses: [
      {
        context: 'Grid & Seating Lookups',
        title: 'Using immutable tuples as dictionary keys',
        description:
          'Pairs like (class_name, seat_number) work cleanly as dict keys, whereas mutable lists [class_name, seat_number] raise TypeError: unhashable type.',
      },
      {
        context: 'School Leaderboard Sorts',
        title: 'Keeping numeric vs string data uniform before sorting',
        description:
          'Convert stray strings like "85" to int first so sorted() compares numbers consistently without `<` TypeError.',
      },
      {
        context: 'Clean Variable Naming',
        title: 'Never naming variables list, dict, sum, or total()',
        description:
          'Naming an integer `sum = 400` breaks subsequent `sum([1, 2])` calls with `TypeError: \'int\' object is not callable`.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m09-m3',
        title: "'NoneType' object is not subscriptable after forgotten return",
        badCode: `def get_top_two(marks):\n    ranked = sorted(marks, reverse=True)\n    # Forgot return!\n\ntop = get_top_two([55, 88, 72])\nprint(top[0])`,
        errorLabel: 'TypeError (NoneType subscript)',
        explanation:
          'Because get_top_two() had no `return ranked`, Python returned `None`. Trying `top[0]` then attempts `None[0]`.',
        fixedCode: `def get_top_two(marks):\n    ranked = sorted(marks, reverse=True)\n    return ranked\n\ntop = get_top_two([55, 88, 72])\nprint(top[0])`,
      },
      {
        id: 'p2-m09-m4',
        title: 'Using a mutable list as a dictionary key',
        badCode: `stations = {}\nstations[["Lagos", "Ikeja"]] = "Hub A"`,
        errorLabel: "TypeError (unhashable type: 'list')",
        explanation:
          'Lists can mutate after hashing, so Python forbids them as dict keys or set items. Use a tuple `("Lagos", "Ikeja")` instead!',
        fixedCode: `stations = {}\nstations[("Lagos", "Ikeja")] = "Hub A"\nprint(stations[("Lagos", "Ikeja")])`,
      },
      {
        id: 'p2-m09-m5',
        title: 'Calling a number or overwriting a built-in function',
        badCode: `fee = 2500\nprint(fee(2))`,
        errorLabel: "TypeError ('int' object is not callable)",
        explanation:
          'Putting parentheses `()` after an int, str, or overwritten built-in tells Python to call it like a function.',
        fixedCode: `fee = 2500\nprint(fee * 2)`,
      },
      {
        id: 'p2-m09-m6',
        title: 'Sorting a list containing both int and str',
        badCode: `mixed = [90, "75", 82]\nprint(sorted(mixed))`,
        errorLabel: 'TypeError (mixed < comparison)',
        explanation:
          'Python refuses to guess whether `"75"` comes before or after `90`. Convert elements cleanly via `[int(x) for x in mixed]`.',
        fixedCode: `mixed = [90, "75", 82]\nclean = sorted([int(x) for x in mixed])\nprint(clean)`,
      },
    ],
    conceptsCounted: ['nonetype-subscriptable', 'unhashable-list', 'not-callable', 'mixed-type-sorting'],
  },
  {
    id: 'p2-m09-3',
    moduleId: 'p2-m09-type-errors',
    number: '2.9c',
    title: 'Look-Alike Errors & Defensive Tools (type, isinstance, Type Hints)',
    subtitle: 'Distinguishing TypeError from ValueError/NameError/KeyError, and enforcing checks safely at runtime',
    scenarioTitle: 'POS Guard: Defensive isinstance() vs Type Hints',
    sceneType: 'p2-defensive-types',
    refresherLinks: [
      { label: 'Name Rules Lab', moduleId: 'module-a' },
      { label: 'Functions & Signatures', lessonId: 'p2-m03-1' },
    ],
    starterCode: `# Type hints help readers & editors, but Python does NOT enforce them at runtime!
def add_wallet_funds(balance: int, deposit: int) -> int:
    # Defensive runtime check using isinstance()
    if isinstance(deposit, bool) or not isinstance(deposit, (int, float)):
        print(f"Blocked {type(deposit)}: deposit must be numeric")
        return balance
    return balance + deposit

wallet = 5000
wallet = add_wallet_funds(wallet, "1500")   # Blocked politely!
wallet = add_wallet_funds(wallet, 1500)     # Accepted!
print("Final balance: ₦" + str(wallet))`,
    predict: {
      prompt: 'If you write `def double(n: int) -> int: return n * 2` and call `double("Ha")`, what happens in standard Python?',
      options: [
        'It returns "HaHa" because Python treats `: int` as a hint for tools, not a runtime blocker',
        'Python refuses to run the file and raises a SyntaxError',
        'Python raises ValueError automatically on line 1',
        'It converts "Ha" to integer 0 silently',
      ],
      correctIndex: 0,
      explanation:
        'Python type annotations are documentation metadata for humans and static checkers (like mypy/IDEs). When strict runtime safety matters, check explicitly with `isinstance()`.',
    },
    realLifeUses: [
      {
        context: 'TypeError vs ValueError Diagnosis',
        title: 'Right type with wrong content vs completely wrong type',
        description:
          '`int("abc")` raises ValueError (str is an allowed input type, just unreadable as digits), whereas `int([1, 2])` raises TypeError (list is not allowed).',
      },
      {
        context: 'Boolean Gotcha in isinstance()',
        title: 'Remembering bool is a subclass of int',
        description:
          'In Python `isinstance(True, int)` is True! Check `not isinstance(x, bool)` when validating real money or marks.',
      },
      {
        context: 'Clear API Helper Guards',
        title: 'Validating helper arguments early',
        description:
          'Checking `isinstance(items, list)` at the top of a helper prevents cryptic AttributeErrors deeper inside.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m09-m7',
        title: 'Confusing ValueError with TypeError when parsing text',
        badCode: `age = int("twenty")\nprint(age)`,
        errorLabel: 'ValueError (valid str type, invalid digits)',
        explanation:
          'int() accepts strings cleanly (`int("20")` works), so `"twenty"` gives ValueError, NOT TypeError. Check `.isdigit()` before converting.',
        fixedCode: `raw = "20"\nage = int(raw) if raw.isdigit() else 0\nprint("Age:", age)`,
      },
      {
        id: 'p2-m09-m8',
        title: 'Calling a string method like .append() (AttributeError vs TypeError)',
        badCode: `name = "Kemi"\nname.append("!")\nprint(name)`,
        errorLabel: 'AttributeError (missing tool on str)',
        explanation:
          'TypeError happens on operators/calls with incompatible types; AttributeError means the object’s class doesn’t own that method.',
        fixedCode: `name = "Kemi"\nname = name + "!"\nprint(name)`,
      },
    ],
    conceptsCounted: ['lookalike-errors', 'isinstance-defensive', 'type-hints-runtime'],
  },
];
