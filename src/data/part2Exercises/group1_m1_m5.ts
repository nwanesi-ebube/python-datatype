import { ModuleExerciseBank } from '../../types/lab';

export const PART2_GROUP1_BANKS: ModuleExerciseBank[] = [
  // =========================================================================
  // M1: CONDITIONALS (12 MCQ, 5 Theory, 6 Coding, 4 Debugging, 10 Checkpoint)
  // =========================================================================
  {
    moduleId: 'p2-m01-conditionals',
    mcq: [
      {
        id: 'p2e-m01-mcq1',
        context: 'Hospital Emergency Triage Desk',
        prompt: 'A clinic screens fever patients with temperature `temp = 39.2`. Which condition branches to `"Urgent review"` BEFORE falling through?',
        code: `temp = 39.2
if temp >= 40.0:
    status = "Emergency ward"
elif 38.0 <= temp < 40.0:
    status = "Urgent review"
elif temp >= 37.5:
    status = "Mild fever"
else:
    status = "Normal"`,
        options: ['Urgent review', 'Emergency ward', 'Mild fever', 'Normal'],
        correctIndex: 0,
        explanation: '39.2 fails `>= 40.0` (so Emergency ward is skipped) and satisfies `38.0 <= 39.2 < 40.0` (`Urgent review`). Note why Mild fever is tempting: 39.2 >= 37.5 is also true, but `elif` stops at the first matching branch!',
        hints: ['Check conditions from top to bottom.', 'Does 39.2 pass `temp >= 40.0`?', 'Evaluate the chained check `38.0 <= 39.2 < 40.0`.'],
      },
      {
        id: 'p2e-m01-mcq2',
        context: 'Poultry Coop Automatic Heater',
        prompt: 'A farm coop alarm uses `temp_c = 22` and checks `if temp_c < 18 or temp_c > 32:`. Why does an `and` here fail the logic?',
        options: [
          'A single temperature cannot be below 18 and above 32 simultaneously, so `and` would never fire',
          'Python forbids comparing integers with both `<` and `>` using `and`',
          '`or` runs faster than `and` only on integers under 100',
          '`and` swaps operator precedence to evaluate `temp_c` as a boolean string',
        ],
        correctIndex: 0,
        explanation: 'No single number can satisfy both `< 18` AND `> 32` at the same time (`and` would always be `False`). `or` triggers whenever either unsafe bound is crossed.',
        hints: ['Think of two separate danger zones.', 'Can `temp_c` be `< 18` AND `> 32` at the same moment?', 'Combine disjoint ranges with `or`, not `and`.'],
      },
      {
        id: 'p2e-m01-mcq3',
        context: 'Cargo Drone Wind Sensor',
        prompt: 'What prevents a `ZeroDivisionError` when computing average parcel weight in `if count > 0 and (total_kg / count) > 2.5:` with `count = 0`?',
        options: [
          'Short-circuit evaluation stops after `count > 0` returns `False`',
          'Python rounds division by zero to `0.0` inside `if` headers',
          'Parentheses turn `ZeroDivisionError` into `False`',
          '`and` checks the right side first and swaps operands safely',
        ],
        correctIndex: 0,
        explanation: 'With `and`, if the left operand (`count > 0`) is `False`, Python knows the whole `and` expression is `False` and never evaluates `(total_kg / count)`. Python never suppresses division by zero due to parentheses.',
        hints: ['Which side of `and` is evaluated first?', 'If `False and X`, does Python evaluate `X`?', 'This behaviour is called short-circuit evaluation.'],
      },
      {
        id: 'p2e-m01-mcq4',
        context: 'Airline Baggage Allowance Gate',
        prompt: 'What does `match tier:` print for `tier = "business"`?',
        code: `tier = "business"
match tier:
    case "economy":
        bag = "23kg"
    case "business" | "first":
        bag = "32kg x 2"
    case _:
        bag = "0kg"
print(bag)`,
        options: ['32kg x 2', '23kg', '0kg', 'SyntaxError because `|` only works on sets'],
        correctIndex: 0,
        explanation: 'In Python `match-case` patterns (3.10+), `|` means OR between pattern options, matching `"business"`. The fallback `case _:` only runs if earlier cases fail.',
        hints: ['Look at the `|` pipe symbol in `case`.', 'Is `"business"` one of the alternatives on line 5?', 'In `match`, `a | b` matches either `a` or `b`.'],
      },
      {
        id: 'p2e-m01-mcq5',
        context: 'Bakery Oven Pre-Heat Check',
        prompt: 'Why is `if round(ratio, 2) == 0.30:` safer than `if (0.1 + 0.2) == 0.3:` in a recipe scaler?',
        options: [
          'Binary floating-point stores `0.1 + 0.2` as `0.30000000000000004`, so exact `==` fails',
          '`0.3` is stored as a fraction type whereas `0.30` is a float',
          'Python cannot add two decimal floats inside parentheses',
          '`==` performs identity checks (`is`) on floats below 1.0',
        ],
        correctIndex: 0,
        explanation: 'Floating-point binary representation produces `0.30000000000000004` for `0.1 + 0.2`, making `(0.1 + 0.2) == 0.3` `False`. Rounding or tolerance comparison avoids subtle float drift.',
        hints: ['Remember IEEE-754 float precision.', 'What is `0.1 + 0.2` in Python?', 'Comparing exact floats without rounding can fail unexpectedly.'],
      },
      {
        id: 'p2e-m01-mcq6',
        context: 'Pharmacy Cold-Room Sensor',
        prompt: 'A sensor variable `reading = None` waits for hardware calibration. Which check accurately distinguishes `None` from `0` °C?',
        options: [
          '`if reading is None:`',
          '`if not reading:`',
          '`if reading == 0:`',
          '`if len(reading) == 0:`',
        ],
        correctIndex: 0,
        explanation: 'Using `not reading` treats `0` °C and `None` identically (both falsy!), risking missed vaccine chill readings. `is None` tests specifically for the `None` singleton.',
        hints: ['Is `0` truthy or falsy in Python?', 'Which expression stays `False` when `reading = 0`?', 'Always check sentinel `None` with identity `is None`.'],
      },
      {
        id: 'p2e-m01-mcq7',
        context: 'Cinema Evening Ticket Kiosk',
        prompt: 'Which expression assigns `fee` cleanly using Python’s ternary conditional expression?',
        options: [
          '`fee = 2000 if is_vip else 1200`',
          '`fee = is_vip ? 2000 : 1200`',
          '`if is_vip then fee = 2000 else 1200`',
          '`fee = (else 1200 if is_vip: 2000)`',
        ],
        correctIndex: 0,
        explanation: 'Python’s conditional expression syntax is `true_val if condition else false_val`. The C/JS `? :` ternary operator and `then` keyword do not exist in Python.',
        hints: ['Python puts the positive outcome first.', 'Check `value_if_true if cond else value_if_false`.', 'C-style `? :` is invalid syntax in Python.'],
      },
      {
        id: 'p2e-m01-mcq8',
        context: 'Solar Inverter Battery Alert',
        prompt: 'What does this script print when `alerts = []`?',
        code: `alerts = []
if alerts:
    print("Check roof")
else:
    print("Solar stable")`,
        options: ['Solar stable', 'Check roof', 'TypeError', '[]'],
        correctIndex: 0,
        explanation: 'An empty list `[]` is falsy in Python, so `if alerts:` evaluates to `False` and runs the `else` block (`Solar stable`).',
        hints: ['What is `bool([])` in Python?', 'Empty containers are falsy.', 'Falsy conditions jump to `else:`.'],
      },
      {
        id: 'p2e-m01-mcq9',
        context: 'Library Book Return Late Check',
        prompt: 'Suppose `days_late = "5"` comes from a text box and code writes `if days_late > 3:`. What happens in Python 3?',
        options: [
          'Raises `TypeError` because `<` and `>` cannot compare `str` with `int`',
          'Implicitly converts `"5"` to `5` and enters the `if` branch',
          'Compares ASCII codes and returns `True` silently',
          'Returns `False` without raising an error',
        ],
        correctIndex: 0,
        explanation: 'Unlike equality `==` (which returns `False`), ordering comparisons (`>`, `<`) between `str` and `int` raise `TypeError` in Python 3. Always parse `"5"` with `int()` first.',
        hints: ['Equality (`==`) and ordering (`>`) behave differently across types.', 'Does Python 3 silently convert strings to numbers on `>`?', '`>` between `str` and `int` raises `TypeError`.'],
      },
      {
        id: 'p2e-m01-mcq10',
        context: 'Courier Rider Fuel Voucher',
        prompt: 'Which line tests whether `"Abuja"` is an allowed hub in `hubs = {"Lagos", "Abuja", "Kano"}`?',
        options: [
          '`if "Abuja" in hubs:`',
          '`if hubs contains "Abuja":`',
          '`if "Abuja" is hubs:`',
          '`if hubs == "Abuja":`',
        ],
        correctIndex: 0,
        explanation: 'Membership in sets, lists, tuples, dicts, and strings uses the `in` keyword. `is` tests object identity (`id()`), and `==` compares whole objects.',
        hints: ['Python uses a short 2-letter membership operator.', 'Does Python have a `contains` keyword?', 'Check `"item" in collection`.'],
      },
      {
        id: 'p2e-m01-mcq11',
        context: 'Hydro Dam Spillway Gate',
        prompt: 'What is the subtle trap if an app writes `if water_level = 85:` instead of `==`?',
        options: [
          '`=` is assignment, so Python raises `SyntaxError` inside an `if` header',
          '`=` checks approximate equality within 1%',
          '`water_level` changes to 85 and the branch runs silently',
          'Python raises `NameError` at runtime',
        ],
        correctIndex: 0,
        explanation: 'Single `=` binds a variable, while `==` compares equality. Using `=` directly inside an `if` condition produces a `SyntaxError` at parse time.',
        hints: ['What is the difference between `=` and `==`?', 'Assignment is not valid as a bare `if` condition.', 'Expect a `SyntaxError` before code even starts running.'],
      },
      {
        id: 'p2e-m01-mcq12',
        context: 'Choir Attendance Eligibility',
        prompt: 'What prints here?',
        code: `rehearsals = 6
fee_paid = False
if rehearsals >= 5 and (fee_paid or True):
    print("Robe issued")
else:
    print("Hold robe")`,
        options: ['Robe issued', 'Hold robe', 'SyntaxError', 'False'],
        correctIndex: 0,
        explanation: '`rehearsals >= 5` is `True`. Inside `(fee_paid or True)`, `False or True` evaluates to `True`, so `True and True` runs `"Robe issued"`. Note how `and` binds tighter than `or` when parentheses are omitted.',
        hints: ['Evaluate inside parentheses first.', '`False or True` becomes what?', 'Both sides of `and` evaluate to `True`.'],
      },
    ],
    theory: [
      {
        id: 'p2e-m01-th1',
        context: 'Exam Eligibility Verification Panel',
        prompt: 'Explain the difference between writing three consecutive `if` statements versus an `if / elif / else` chain.',
        keyPoints: ['Separate `if` statements evaluate every condition independently.', '`if/elif/else` stops as soon as the first `True` branch executes.', 'Multiple `if`s can overwrite a variable or print multiple branches when mutually exclusive ranges are desired.'],
        modelAnswer: 'In separate `if` statements, Python tests every single condition even after an earlier one passed, which can trigger multiple blocks for values like a score of 85 (`>= 70` AND `>= 50`). An `if/elif/else` chain tests conditions sequentially and stops at the first match.',
        hints: ['Think about score = 85 matching `>= 75` and `>= 50`.', 'How many branches can run in `if/elif` vs `if/if`?', 'Mention mutual exclusivity and short-circuit flow.'],
      },
      {
        id: 'p2e-m01-th2',
        context: 'Mobile Money Balance Verification',
        prompt: 'Why does Python’s PEP 8 style guide insist on `if pin is None:` rather than `if pin == None:` or `if not pin:`?',
        keyPoints: ['`is None` compares object identity with the single `None` object.', '`not pin` also treats `0`, `""`, and `[]` as falsy, creating bugs when `0` is a valid input.', 'Custom objects can override `__eq__` and alter `== None` behaviour, whereas `is None` cannot be spoofed.'],
        modelAnswer: '`is None` tests strict identity against Python’s singleton `None` object. Using `if not pin:` falsely treats `0` or empty string `""` as missing, and `== None` can be overridden by custom classes.',
        hints: ['Consider when a valid integer value equals `0`.', 'Is `0` falsy under `if not x:`?', 'Mention identity (`is`) vs value (`==`) vs truthiness.'],
      },
      {
        id: 'p2e-m01-th3',
        context: 'Parcel Shipping Insurance Guard',
        prompt: 'Define short-circuit evaluation for `and` and `or` with a practical bug-prevention example.',
        keyPoints: ['In `A and B`, `B` is skipped when `A` is falsy.', 'In `A or B`, `B` is skipped when `A` is truthy.', 'Guard pattern: check `divisor != 0 and total / divisor > 10` or `user is not None and user["active"]`.'],
        modelAnswer: 'Short-circuiting means Python evaluates logical expressions left-to-right and stops immediately once the outcome is guaranteed: `False and ...` never runs the right side, and `True or ...` skips the right side. This lets us safely guard `count > 0 and total / count > 5` without a crash when `count` is `0`.',
        hints: ['Trace `A and B` when `A` is False.', 'Trace `A or B` when `A` is True.', 'Give a guard example before division or dictionary lookup.'],
      },
      {
        id: 'p2e-m01-th4',
        context: 'Toll Plaza Vehicle Classification',
        prompt: 'When is `match-case` clearer than a long `if/elif` ladder, and what role does `case _:` play?',
        keyPoints: ['`match-case` shines when dispatching one value against known discrete labels, OR-patterns (`"bus" | "van"`), or structural shapes.', '`case _:` acts as the wildcard catch-all equivalent to `else:`.', 'Complex numeric inequalities remain clearer with `if/elif` chained comparisons.'],
        modelAnswer: '`match-case` cleanly routes discrete commands, status codes, or grouped alternatives (`case "bus" | "truck":`) without repeating `vehicle == ...` on every branch. `case _:` is the wildcard default branch that matches anything earlier cases missed.',
        hints: ['Notice how `if/elif` repeats the variable name each line.', 'What does `case _:` replace?', 'Compare discrete patterns vs numeric inequality ranges.'],
      },
      {
        id: 'p2e-m01-th5',
        context: 'Cooking Recipe Timer Guard',
        prompt: 'Explain Python’s chained comparisons (e.g., `180 <= oven_c <= 220`) and why expressions like `x == y == z` work.',
        keyPoints: ['Chained comparisons evaluate `a <= b <= c` as `(a <= b) and (b <= c)` without evaluating `b` twice.', 'They mirror standard mathematical notation cleanly.', 'All pairs in the chain must hold for the full comparison to return `True`.'],
        modelAnswer: 'Python expands chained comparisons `a <= b <= c` into `(a <= b) and (b <= c)` while evaluating the middle expression `b` only once. This makes range checks and multi-equality checks (`a == b == c`) concise and less error-prone.',
        hints: ['Expand `a <= b <= c` with `and`.', 'How many times is `b` evaluated?', 'Compare with writing two separate comparisons.'],
      },
    ],
    coding: [
      {
        id: 'p2e-m01-code1',
        context: 'Cinema Weekday Discount Counter',
        title: 'Age Bracket Ticket Price',
        prompt: 'Print `"Child: 800"` if `age < 13`, `"Youth: 1200"` if `13 <= age < 20`, else `"Adult: 1800"` for `age = 17`.',
        starterCode: `age = 17
# Write if / elif / else below using chained comparisons
`,
        expectedOutput: 'Youth: 1200',
        hint: 'Use `if age < 13:`, `elif 13 <= age < 20:`, and `else:`.',
        hints: ['Start with `if age < 13:`.', 'Add `elif 13 <= age < 20: print("Youth: 1200")`.', 'End with `else: print("Adult: 1800")`.'],
      },
      {
        id: 'p2e-m01-code2',
        context: 'Power Grid Phase Load Balancer',
        title: 'Safe Average Guard (Short-Circuit)',
        prompt: 'Compute `avg = total / units` ONLY when `units > 0` (using `and` or `if`); for `units = 0`, print `"Offline"`. Keep `units = 0` and `total = 450`.',
        starterCode: `units = 0
total = 450
# Safely check units > 0 before dividing
`,
        expectedOutput: 'Offline',
        hint: 'Check `if units > 0 and (total / units) > 0:` then `else: print("Offline")`.',
        hints: ['Test `units > 0` first on the left of `and`.', 'Never divide when `units == 0`.', 'Print `"Offline"` inside the `else:` branch.'],
      },
      {
        id: 'p2e-m01-code3',
        context: 'BRT Bus Boarding Gate Validator',
        title: 'match-case Transit Tier',
        prompt: 'Use `match zone:` to set `fare = 600` for `"zone-a"`, `900` for `"zone-b" | "zone-c"`, and `0` for `case _:`. Print `fare` for `zone = "zone-c"`.',
        starterCode: `zone = "zone-c"
# Use match zone: with | alternation
`,
        expectedOutput: '900',
        hint: 'Write `case "zone-b" | "zone-c": fare = 900`.',
        hints: ['Start with `match zone:`.', 'Combine `"zone-b" | "zone-c"` on one `case` line.', 'Finish with `print(fare)`.'],
      },
      {
        id: 'p2e-m01-code4',
        context: 'Poultry Incubator Humidity Rule',
        title: 'Ternary Warning Label',
        prompt: 'Use a single-line ternary conditional to assign `alert = "Optimal"` if `45 <= humidity <= 65` else `"Adjust"`, then print `alert` for `humidity = 58`.',
        starterCode: `humidity = 58
# Set alert in one ternary line and print it
`,
        expectedOutput: 'Optimal',
        hint: '`alert = "Optimal" if 45 <= humidity <= 65 else "Adjust"`.',
        hints: ['Put `"Optimal"` before `if`.', 'Use chained comparison `45 <= humidity <= 65`.', 'Print `alert` on the last line.'],
      },
      {
        id: 'p2e-m01-code5',
        context: 'Wedding Catering Headcount Check',
        title: 'Strict None vs Zero Check',
        prompt: 'Given `extra_plates = 0`, print `"Confirmed: 0"` if `extra_plates is not None` else `"Pending"`.',
        starterCode: `extra_plates = 0
# Distinguish None from 0 accurately
`,
        expectedOutput: 'Confirmed: 0',
        hint: 'Use `is not None`, never `if extra_plates:`.',
        hints: ['`0` is falsy so `if extra_plates:` would fail.', 'Write `if extra_plates is not None:`.', 'Use an f-string `f"Confirmed: {extra_plates}"`.'],
      },
      {
        id: 'p2e-m01-code6',
        context: 'Football Transfer Bid Eligibility',
        title: 'Compound And/Or Clearance',
        prompt: 'A player clears signing if `has_medical` is `True` AND (`fee <= budget` OR `is_free_agent` is `True`). Set booleans below so it prints `"Cleared"`.',
        starterCode: `has_medical = True
fee = 900000
budget = 750000
is_free_agent = True
# Print "Cleared" when cleared, else "Blocked"
`,
        expectedOutput: 'Cleared',
        hint: 'Parenthesise `(fee <= budget or is_free_agent)` so `and` binds properly.',
        hints: ['Check `has_medical and (fee <= budget or is_free_agent)`.', 'Without parentheses, `and` runs before `or`.', 'Print `"Cleared"` on true.'],
      },
    ],
    debugging: [
      {
        id: 'p2e-m01-dbg1',
        context: 'Grain Depot Bonus Discount Bug',
        title: 'Fix Wrong `elif` Threshold Order',
        prompt: 'Bags = 60 should earn `"Gold"`, not `"Silver"`. Reorder or tighten the conditions so `bags = 60` prints `"Gold"`.',
        buggyCode: `bags = 60
if bags >= 20:
    tier = "Silver"
elif bags >= 50:
    tier = "Gold"
else:
    tier = "Standard"
print(tier)`,
        expectedOutput: 'Gold',
        hint: 'Always check the highest threshold (`>= 50`) BEFORE `>= 20`.',
        hints: ['60 matches `>= 20` on the first `if`!', 'Swap the `>= 50` check to the top.', 'Verify `"Gold"` prints cleanly.'],
      },
      {
        id: 'p2e-m01-dbg2',
        context: 'Courier Drop-Off Zone Check',
        title: 'Fix Assignment `=` in Condition',
        prompt: 'Fix the comparison syntax error so `city == "Ibadan"` prints `"West Hub"`.',
        tracebackPreview: 'SyntaxError: invalid syntax on line 2 (`if city = "Ibadan":`)',
        buggyCode: `city = "Ibadan"
if city = "Ibadan":
    print("West Hub")`,
        expectedOutput: 'West Hub',
        hint: 'Use double equals `==` for comparison.',
        hints: ['Look closely at line 2.', '`=` assigns; `==` compares.', 'Replace `=` with `==`.'],
      },
      {
        id: 'p2e-m01-dbg3',
        context: 'Pharmacy Dosage Alert Fix',
        title: 'Fix `str` vs `int` TypeError',
        prompt: 'Convert `mg_text = "500"` to an integer before comparing `> 250` so it prints `"Adult dose"`.',
        tracebackPreview: "TypeError: '>' not supported between instances of 'str' and 'int'",
        buggyCode: `mg_text = "500"
if mg_text > 250:
    print("Adult dose")
else:
    print("Standard")`,
        expectedOutput: 'Adult dose',
        hint: 'Convert `mg_text` using `int(mg_text)` before comparing with `250`.',
        hints: ['`"500"` is a string.', 'Wrap `mg_text` with `int(...)`.', 'Check line 2 compares two ints.'],
      },
      {
        id: 'p2e-m01-dbg4',
        context: 'Battery Voltage Floating Comparison',
        title: 'Fix Floating-Point Precision Branch',
        prompt: 'Fix the float comparison `(1.1 + 2.2) == 3.3` using `round(..., 1)` so it prints `"Battery balanced"`.',
        buggyCode: `volt_sum = 1.1 + 2.2
if volt_sum == 3.3:
    print("Battery balanced")
else:
    print("Imbalance!")`,
        expectedOutput: 'Battery balanced',
        hint: 'Compare `round(volt_sum, 1) == 3.3`.',
        hints: ['`1.1 + 2.2` is `3.3000000000000003`.', 'Use `round(volt_sum, 1)`.', 'Re-run to confirm `"Battery balanced"`.'],
      },
    ],
  },

  // =========================================================================
  // M2: LOOPS (12 MCQ, 5 Theory, 6 Coding, 4 Debugging)
  // =========================================================================
  {
    moduleId: 'p2-m02-loops',
    mcq: [
      {
        id: 'p2e-m02-mcq1',
        context: 'Toll Gate Countdown Board',
        prompt: 'Which sequence does `list(range(10, 0, -3))` produce?',
        options: ['[10, 7, 4, 1]', '[10, 7, 4, 1, -2]', '[10, 8, 6, 4, 2]', '[10, 7, 4]'],
        correctIndex: 0,
        explanation: '`range(10, 0, -3)` starts at 10, steps by `-3` (10, 7, 4, 1), and stops BEFORE reaching `0` (next would be `-2`, past `0`).',
        hints: ['`stop` is exclusive.', 'Subtract 3 each step starting at 10.', 'Does `1` stay `> 0`? Does `-2`?'],
      },
      {
        id: 'p2e-m02-mcq2',
        context: 'Airline Security Scan Queue',
        prompt: 'What runs the `else:` block attached to a Python `for` loop?',
        code: `bags = ["safe", "safe", "safe"]
for b in bags:
    if b == "liquid":
        print("Flagged")
        break
else:
    print("All clear")`,
        options: [
          'The loop finishes all items naturally without hitting `break`',
          'The loop only runs `else:` when `bags` is empty AND `break` ran',
          'The `else:` runs after `break` executes on `"liquid"`',
          '`for-else` runs on every single iteration of `bags`',
        ],
        correctIndex: 0,
        explanation: 'A `for ... else:` block means "no break occurred": `else:` runs ONLY when the loop finishes naturally without `break`. Think of `else` as `nobreak`.',
        hints: ['Remember the rule: `for...else` = run `else` if no `break`.', 'Did any item equal `"liquid"`?', 'No `break` ran, so `"All clear"` runs once at the end.'],
      },
      {
        id: 'p2e-m02-mcq3',
        context: 'Poultry Egg Crate Sorter',
        prompt: 'Inside a loop, what is the difference between `continue` and `pass`?',
        options: [
          '`continue` jumps immediately to the next iteration; `pass` does nothing and continues down the current iteration',
          '`pass` exits the loop completely; `continue` restarts from item 0',
          'Both skip the rest of the loop body',
          '`continue` works only in `for` loops; `pass` works only in `while` loops',
        ],
        correctIndex: 0,
        explanation: '`continue` skips the rest of the current iteration and jumps back to the loop header. `pass` is an empty placeholder statement that moves straight to the very next line.',
        hints: ['Think of `continue` as "skip remaining lines this turn".', '`pass` is a no-op placeholder.', 'Does code below `pass` in the same block still run?'],
      },
      {
        id: 'p2e-m02-mcq4',
        context: 'Bookshop Catalogue Weed-Out',
        prompt: 'Why is removing items directly from `titles` inside `for t in titles:` buggy?',
        options: [
          'Shrinking the list shifts remaining elements left, causing the internal iterator index to skip the next item',
          'Python locks every list read-only during `for` loops and raises `RuntimeError`',
          '`remove()` deletes the whole list instead of one item',
          '`for` loops always iterate backwards after `.remove()`',
        ],
        correctIndex: 0,
        explanation: 'Lists do NOT raise `RuntimeError` (unlike dicts/sets), so they silently shift indices left when `.remove()` is called, skipping every item immediately following a removed element! Iterate over a copy `titles[:]` or use a comprehension instead.',
        hints: ['If index 1 is removed, old index 2 slides into index 1.', 'Next iteration reads index 2 — skipping the element that slid to index 1!', 'Loop over a copy `titles[:]` or build a new filtered list.'],
      },
      {
        id: 'p2e-m02-mcq5',
        context: 'Hospital Waiting Room Sentinel',
        prompt: 'When is a `while` loop strictly better than a `for` loop?',
        options: [
          'When repeating until an unknown sentinel condition happens (e.g. user types `"quit"` or tank reaches 100%)',
          'When iterating through a known list of 12 clinic months',
          'Whenever you need to count from 0 to 9 cleanly',
          '`while` loops automatically avoid off-by-one bugs',
        ],
        correctIndex: 0,
        explanation: 'Use `for` when iterating over a known collection/range, and `while` when repetitions depend on a changing condition or external event whose count isn’t known upfront.',
        hints: ['Known items vs unknown stopping time.', 'User typing `"quit"` can take 1 try or 20 tries.', '`while` matches indefinite sentinel repetition.'],
      },
      {
        id: 'p2e-m02-mcq6',
        context: 'Stadium Seating Row Matrix',
        prompt: 'How many total `"*"` stars print in this nested loop?',
        code: `count = 0
for r in range(1, 4):
    for c in range(r):
        count += 1
print(count)`,
        options: ['6', '9', '3', '4'],
        correctIndex: 0,
        explanation: '`r` takes `1, 2, 3`. Inner `range(r)` runs 1 time + 2 times + 3 times = 6 times total! (`range(1, 4)` excludes 4.)',
        hints: ['List `r` values from `range(1, 4)`: 1, 2, 3.', 'Inner iterations per row: 1, then 2, then 3.', 'Add 1 + 2 + 3.'],
      },
      {
        id: 'p2e-m02-mcq7',
        context: 'Water Tank Pump Controller',
        prompt: 'How do you fix a `while litres < 100:` loop that never stops because `litres` stays `20`?',
        options: [
          'Update the loop state (`litres += 10`) inside the loop body so the condition eventually turns `False`',
          'Add `continue` at the bottom of the `while` block',
          'Replace `while` with `if` so it only checks once',
          'Set `litres = 0` inside the loop body',
        ],
        correctIndex: 0,
        explanation: 'An infinite `while` loop happens when the variables tested in its header never progress toward making the condition `False`. Updating `litres += 10` advances toward exit.',
        hints: ['Look at why `litres < 100` stays `True` forever.', 'Does `litres` change inside the loop?', 'Update `litres` each iteration.'],
      },
      {
        id: 'p2e-m02-mcq8',
        context: 'Pharmacy Inventory Dict Scan',
        prompt: 'If `stock = {"paracetamol": 40, "zinc": 15}`, what does `for x in stock:` yield?',
        options: [
          'Only the keys (`"paracetamol"`, `"zinc"`)',
          'Tuples of `(key, value)` pairs',
          'Only the values (`40`, `15`)',
          'A TypeError unless `.keys()` is written explicitly',
        ],
        correctIndex: 0,
        explanation: 'Looping directly over a `dict` iterates over its keys. Use `for k, v in stock.items():` when you need both keys and quantities.',
        hints: ['What is yielded when iterating directly on `{k: v}`?', 'Keys, values, or tuples?', 'Only keys by default; `.items()` gives pairs.'],
      },
      {
        id: 'p2e-m02-mcq9',
        context: 'Exam Timetable Checker',
        prompt: 'How many times does `for day in range(1, 6):` execute?',
        options: ['5 times (days 1, 2, 3, 4, 5)', '6 times (days 1 to 6)', '4 times (days 1 to 4)', '5 times (days 0 to 4)'],
        correctIndex: 0,
        explanation: '`range(start, stop)` includes `start` (`1`) and stops BEFORE `stop` (`6`), giving 1, 2, 3, 4, 5 — 5 iterations.',
        hints: ['Stop value `6` is excluded.', 'Count 1, 2, 3, 4, 5.', 'Total count = 6 - 1 = 5.'],
      },
      {
        id: 'p2e-m02-mcq10',
        context: 'Tailor Measurement Accumulator',
        prompt: 'What does `total` equal after running this snippet?',
        code: `total = 0
for n in [12, 5, 8, 3]:
    if n % 2 == 0:
        total += n
print(total)`,
        options: ['20', '28', '8', '15'],
        correctIndex: 0,
        explanation: 'Only even numbers pass `n % 2 == 0`: `12 + 8 = 20`. Odds `5` and `3` are ignored.',
        hints: ['Which elements have remainder 0 when divided by 2?', '12 and 8 are even.', 'Sum only those filtered numbers.'],
      },
      {
        id: 'p2e-m02-mcq11',
        context: 'Ferry Boarding Manifest',
        prompt: 'What happens if `continue` executes inside a `for` loop before `break` on the last item?',
        options: [
          'Because `continue` skips `break`, the loop finishes naturally and `for...else` STILL runs',
          '`continue` counts as hitting `break` and suppresses `else:`',
          '`continue` raises `StopIteration` immediately',
          'The loop skips all remaining elements in the list',
        ],
        correctIndex: 0,
        explanation: 'Only an executed `break` suppresses a loop’s `else:` block. `continue` merely moves to the next iteration (or finishes the loop if it was the final item).',
        hints: ['Remember what `for...else` really checks: did `break` run?', 'Did `break` execute when `continue` jumped past it?', 'No `break` ran -> `else:` runs.'],
      },
      {
        id: 'p2e-m02-mcq12',
        context: 'Bakery Dough Batch Reverse Check',
        prompt: 'Which expression loops cleanly in reverse from `5` down to `1` inclusive?',
        options: ['`range(5, 0, -1)`', '`range(5, 1, -1)`', '`range(1, 5, -1)`', '`range(5, -1, -1)`'],
        correctIndex: 0,
        explanation: '`range(5, 0, -1)` stops before `0`, yielding `5, 4, 3, 2, 1`. `range(5, 1, -1)` misses `1` (off-by-one), and `range(1, 5, -1)` is empty.',
        hints: ['Remember `stop` is exclusive.', 'To include `1` while stepping `-1`, stop at `0`.', 'Check `list(range(5, 0, -1))`.'],
      },
    ],
    theory: [
      {
        id: 'p2e-m02-th1',
        context: 'Warehouse Stock Audit',
        prompt: 'Explain why modifying a list (`items.remove(x)`) inside `for x in items:` causes skipped elements, and give two safe fixes.',
        keyPoints: ['Removing an item shifts subsequent items one index left while Python advances its internal index forward by +1.', 'Safe fix 1: iterate over a shallow copy (`for x in items[:]:`).', 'Safe fix 2: build a new filtered list (`[x for x in items if keep(x)]`).'],
        modelAnswer: 'Removing an element inside `for x in items:` shifts every later element one index left while the iterator moves right by 1, skipping the next element. Fix it cleanly either by looping over a slice copy `for x in items[:]:` or creating a new filtered list.',
        hints: ['Picture indexes 0, 1, 2 when index 1 is removed.', 'What occupies index 1 next?', 'Name two safe alternatives.'],
      },
      {
        id: 'p2e-m02-th2',
        context: 'Rail Cargo Inspection Loop',
        prompt: 'Why is Python’s `for ... else:` clause easy to misread, and how can you paraphrase what `else:` means?',
        keyPoints: ['People assume `else:` runs if the loop body never ran (0 iterations).', 'In reality, `else:` means `no-break`: it executes whenever the loop terminates normally without hitting `break`.', 'Useful for search loops ("check every carriage; if none broken -> else all clear").'],
        modelAnswer: '`for ... else:` does NOT run when the iterable is empty—it means "if no `break` occurred". If every iteration finishes without breaking, the `else:` branch runs; if `break` exits early, `else:` is skipped.',
        hints: ['Think of the phrase "no break".', 'Does an empty list skip the loop and STILL run `else`?', 'Show a search example.'],
      },
      {
        id: 'p2e-m02-th3',
        context: 'Bus Ticket Validation Kiosk',
        prompt: 'Describe an off-by-one error in `range()` and show how to verify loop boundaries quickly.',
        keyPoints: ['Because `range(a, b)` excludes `b`, intending "1 through N" often mistakenly writes `range(1, N)` instead of `range(1, N + 1)`.', 'Verify both the first value and the last value on a tiny example like `N = 3`.', 'Remember `stop - start` gives iteration count for step 1.'],
        modelAnswer: 'An off-by-one error happens when a loop runs one time too few or too many—typically forgetting that `range(1, N)` stops at `N - 1` instead of `N`. Testing the boundary with a small number like `N = 3` (`range(1, 4)` -> `1, 2, 3`) catches it immediately.',
        hints: ['What does `range(1, 5)` stop at?', 'Compare inclusive start vs exclusive stop.', 'How do you check boundaries quickly?'],
      },
      {
        id: 'p2e-m02-th4',
        context: 'Water Treatment Chemical Doser',
        prompt: 'Compare `while` and `for` loops: when is each the idiomatic Python choice?',
        keyPoints: ['`for` iterates directly over known sequences, iterators, or fixed `range()` counts.', '`while` repeats based on a boolean condition until an unpredictable event/sentinel occurs.', 'Counting with manual `i = 0; while i < n:` is unpythonic when `for i in range(n):` works.'],
        modelAnswer: 'Choose `for` whenever you know the items or count ahead of time (lists, strings, dicts, `range`). Choose `while` when repeating until an external or unpredictable condition holds (user input retry, queue draining, threshold convergence).',
        hints: ['Compare definite vs indefinite iteration.', 'Think of validating retries vs looping a list.', 'Give one concrete scenario for each.'],
      },
      {
        id: 'p2e-m02-th5',
        context: 'Security Badge Scanner Terminal',
        prompt: 'Explain `break`, `continue`, and `pass` inside loops, noting their impact on loop execution.',
        keyPoints: ['`break` exits the innermost loop completely.', '`continue` aborts only the rest of the current iteration and jumps back to the loop header.', '`pass` executes nothing and continues down the same iteration block.'],
        modelAnswer: '`break` terminates the enclosing loop immediately. `continue` skips the rest of the current turn and starts the next iteration. `pass` is a silent structural placeholder that performs zero action and falls straight through to the line below.',
        hints: ['Contrast stopping the whole loop vs one turn.', 'Where does `pass` move execution?', 'Which one skips `for...else`?'],
      },
    ],
    coding: [
      {
        id: 'p2e-m02-code1',
        context: 'Clinic Patient Triage Skip',
        title: 'Skip Invalid Entries with `continue`',
        prompt: 'Loop through `temps = [36.5, -1, 38.2, -1, 37.0]`, skip negative readings with `continue`, and print the sum rounded to 1 decimal.',
        starterCode: `temps = [36.5, -1, 38.2, -1, 37.0]
total = 0.0
# Skip negatives and sum valid readings
`,
        expectedOutput: '111.7',
        hint: 'Add `if t < 0: continue` inside the loop, then print `round(total, 1)`.',
        hints: ['Start `for t in temps:`.', 'If `t < 0: continue`.', 'Add `t` to `total` and `print(round(total, 1))`.'],
      },
      {
        id: 'p2e-m02-code2',
        context: 'Fuel Tank Fill While-Accumulator',
        title: 'While Tank Cap',
        prompt: 'Start with `tank = 15`. While `tank < 50`, add `12` each step. Print final `tank` value.',
        starterCode: `tank = 15
# Add 12 until tank reaches or passes 50
`,
        expectedOutput: '51',
        hint: '15 -> 27 -> 39 -> 51 (then 51 < 50 is False).',
        hints: ['Write `while tank < 50:`.', 'Inside loop: `tank += 12`.', 'Print `tank` after the loop.'],
      },
      {
        id: 'p2e-m02-code3',
        context: 'Market Stall Price Search (`for...else`)',
        title: 'Search with `for ... else`',
        prompt: 'Search `items = ["rice", "beans", "yam"]` for `"cassava"`. Break and print `"Found"` if present; otherwise print `"Not stocked"` via `else:`.',
        starterCode: `items = ["rice", "beans", "yam"]
# Use for ... break ... else:
`,
        expectedOutput: 'Not stocked',
        hint: 'Attach `else:` at the exact same indentation as `for`.',
        hints: ['Loop `for item in items:`.', 'Inside `if item == "cassava": print("Found"); break`.', 'Dedented `else: print("Not stocked")`.'],
      },
      {
        id: 'p2e-m02-code4',
        context: 'Solar Streetlight Reverse Timer',
        title: 'Reverse Step Range Sum',
        prompt: 'Use `range(10, 0, -2)` to build a list and print it.',
        starterCode: `# Build list from range(10, 0, -2) and print
`,
        expectedOutput: '[10, 8, 6, 4, 2]',
        hint: 'Use `list(range(10, 0, -2))`.',
        hints: ['Call `range(10, 0, -2)`.', 'Wrap with `list(...)` or append in a loop.', 'Print the result.'],
      },
      {
        id: 'p2e-m02-code5',
        context: 'Bakery Box Packing Grid',
        title: 'Nested Grid Coordinates',
        prompt: 'Use nested loops for rows `[1, 2]` and cols `["A", "B"]` to print `"1A 1B 2A 2B"` using a list and `" ".join(...)`.',
        starterCode: `labels = []
# Nested loops over [1, 2] and ["A", "B"]
`,
        expectedOutput: '1A 1B 2A 2B',
        hint: 'Append `f"{r}{c}"` inside the inner loop, then `print(" ".join(labels))`.',
        hints: ['Outer: `for r in [1, 2]:`.', 'Inner: `for c in ["A", "B"]:`.', 'Print `" ".join(labels)`.'],
      },
      {
        id: 'p2e-m02-code6',
        context: 'Hospital Pharmacy Safe Filter',
        title: 'Filter Without Mutating In-Place',
        prompt: 'Keep only quantities `>= 10` from `counts = [4, 15, 8, 22, 3]` safely in a new list `ok`, and print `ok`.',
        starterCode: `counts = [4, 15, 8, 22, 3]
ok = []
# Build ok safely and print
`,
        expectedOutput: '[15, 22]',
        hint: 'Loop over `counts` and append elements `>= 10` to `ok`.',
        hints: ['Do not call `counts.remove(...)` while iterating `counts`.', 'Use `if c >= 10: ok.append(c)`.', 'Print `ok`.'],
      },
    ],
    debugging: [
      {
        id: 'p2e-m02-dbg1',
        context: 'Library Seat Off-by-One Counter',
        title: 'Fix Missing Last Chair in `range()`',
        prompt: 'Print total of chair numbers 1 through 5 inclusive (`15`), not 1 through 4 (`10`).',
        buggyCode: `total = 0
for seat in range(1, 5):
    total += seat
print(total)`,
        expectedOutput: '15',
        hint: '`range(1, 5)` stops at 4; use `range(1, 6)`.',
        hints: ['Recall `stop` is exclusive.', 'What should replace `5` to include seat 5?', 'Change `range(1, 5)` to `range(1, 6)`.'],
      },
      {
        id: 'p2e-m02-dbg2',
        context: 'Cassava Weighbridge Infinite Guard',
        title: 'Fix Infinite `while` Loop',
        prompt: 'Update `step` inside the loop so it counts up and prints `3` instead of spinning forever.',
        buggyCode: `step = 0
while step < 3:
    msg = "weighing"
print(step)`,
        expectedOutput: '3',
        hint: 'Increment `step += 1` inside the `while` block.',
        hints: ['Currently `step` stays `0` forever.', 'Add `step += 1` inside the loop body.', 'Verify `3` prints.'],
      },
      {
        id: 'p2e-m02-dbg3',
        context: 'Choir Attendance Inverted Filter Bug',
        title: 'Fix Inverted Loop Filter Condition',
        prompt: 'Keep everyone EXCEPT `"absent"` in `clean` so `["Ada", "Tunde"]` prints.',
        buggyCode: `log = ["Ada", "absent", "absent", "Tunde"]
clean = []
for name in log:
    if name == "absent":
        clean.append(name)
print(clean)`,
        expectedOutput: "['Ada', 'Tunde']",
        hint: 'Change `name == "absent"` to `name != "absent"` inside the safe `clean` builder loop.',
        hints: ['Notice the filter currently keeps `"absent"`!', 'Flip `==` to `!=`.', 'Re-run to confirm `[\'Ada\', \'Tunde\']`.'],
      },
      {
        id: 'p2e-m02-dbg4',
        context: 'Ferry Emergency Check Placement',
        title: 'Fix Misaligned `for...else` Indentation',
        prompt: 'Print `"Manifest safe"` ONCE after checking all crates without finding `"hazard"`.',
        buggyCode: `crates = ["food", "books"]
for c in crates:
    if c == "hazard":
        print("Alert")
        break
    else:
        print("Manifest safe")`,
        expectedOutput: 'Manifest safe',
        hint: 'Un-indent `else:` so it aligns with `for`, not `if`!',
        hints: ['Right now `else:` belongs to `if`, printing twice.', 'Dedent `else:` to column 0 (aligned with `for`).', 'It should print once.'],
      },
    ],
  },

  // =========================================================================
  // M3: FUNCTIONS & LAMBDA (12 MCQ, 5 Theory, 6 Coding, 4 Debugging)
  // =========================================================================
  {
    moduleId: 'p2-m03-functions',
    mcq: [
      {
        id: 'p2e-m03-mcq1',
        context: 'Mobile Money Fee Helper',
        prompt: 'What gets stored in `fee` when a function prints `50` instead of returning `50`?',
        code: `def calc_fee(amount):
    print(50)

fee = calc_fee(5000)`,
        options: ['None', '50', '5000', '"50"'],
        correctIndex: 0,
        explanation: 'Without a `return` statement, a Python function always returns `None`. Printing sends text to the console, NOT back to the caller variable.',
        hints: ['Check whether `calc_fee` uses `return`.', 'What does any function return by default?', 'Default return value in Python is `None`.'],
      },
      {
        id: 'p2e-m03-mcq2',
        context: 'School Bus Route Mutable-Default Bug',
        prompt: 'What prints on the SECOND call when a mutable list is used as a default parameter?',
        code: `def board_rider(name, bus=[]):
    bus.append(name)
    return bus

board_rider("Zainab")
print(board_rider("Chinedu"))`,
        options: ["['Zainab', 'Chinedu']", "['Chinedu']", "[]", 'TypeError'],
        correctIndex: 0,
        explanation: 'Default argument objects are created ONCE when `def` executes, not on each function call. Every call without `bus=` shares and mutates that exact same list! Use `bus=None` then `if bus is None: bus = []`.',
        hints: ['When is `bus=[]` evaluated?', 'It happens once at function definition time.', 'Both calls mutate the shared default list.'],
      },
      {
        id: 'p2e-m03-mcq3',
        context: 'Hospital Ward Nurse Lookup (LEGB)',
        prompt: 'Which order does Python search scopes for a variable name (`LEGB`)?',
        options: [
          'Local -> Enclosing -> Global -> Built-in',
          'Global -> Local -> Enclosing -> Built-in',
          'Local -> Global -> Built-in -> Enclosing',
          'Built-in -> Global -> Enclosing -> Local',
        ],
        correctIndex: 0,
        explanation: 'LEGB stands for Local (current function), Enclosing (outer nested functions), Global (module top level), Built-in (`len`, `print`, etc.).',
        hints: ['Start from the innermost function outward.', 'L = Local, E = Enclosing.', 'G = Global, B = Built-in.'],
      },
      {
        id: 'p2e-m03-mcq4',
        context: 'Livestock Feed Mixer Keyword Order',
        prompt: 'Which call is a `SyntaxError` in Python?',
        options: [
          '`mix_feed(rate=2, 50)` (keyword argument before positional)',
          '`mix_feed(50, rate=2)`',
          '`mix_feed(rate=2, bags=50)`',
          '`mix_feed(50, 2)`',
        ],
        correctIndex: 0,
        explanation: 'Positional arguments must always appear BEFORE keyword arguments in a function call.',
        hints: ['Check ordering of `50` vs `rate=2`.', 'Can a positional value follow `key=value`?', 'Python requires positional arguments first.'],
      },
      {
        id: 'p2e-m03-mcq5',
        context: 'Football League Points Lambda Sort',
        prompt: 'Which `sorted()` call sorts `teams = [("Enyimba", 48), ("Remo", 52), ("Rivers", 45)]` from HIGHEST points to LOWEST?',
        options: [
          '`sorted(teams, key=lambda t: t[1], reverse=True)`',
          '`sorted(teams, key=lambda t: t[0], reverse=True)`',
          '`sorted(teams, lambda t: t[1])`',
          '`teams.sort(t[1], desc=True)`',
        ],
        correctIndex: 0,
        explanation: '`key=lambda t: t[1]` extracts each team’s points tuple slot `[1]`, and `reverse=True` puts highest points first. `t[0]` would sort alphabetically by team name.',
        hints: ['Index `1` holds the points.', 'Sort descending using `reverse=True`.', 'Check keyword argument `key=`.'],
      },
      {
        id: 'p2e-m03-mcq6',
        context: 'Recursive Warehouse Crate Unpacker',
        prompt: 'What happens if a recursive function lacks a stopping base case?',
        options: [
          'Python hits the recursion limit and raises `RecursionError`',
          'Python silently converts the function into a `for` loop',
          'The function returns `None` after 10 calls',
          'Python automatically creates a `global` exit variable',
        ],
        correctIndex: 0,
        explanation: 'Every recursive call pushes a frame onto the call stack. Without a base case that returns without recursing, the stack hits Python’s recursion depth guard and raises `RecursionError`.',
        hints: ['Each call adds a frame on the call stack.', 'What error guards infinite recursion?', '`RecursionError`!'],
      },
      {
        id: 'p2e-m03-mcq7',
        context: 'Bakery Tax Multiplier Scope',
        prompt: 'What prints when `apply_tax` tries to modify `vat` without `global vat`?',
        code: `vat = 7.5
def reset_vat():
    vat = 0.0
reset_vat()
print(vat)`,
        options: ['7.5', '0.0', 'UnboundLocalError', 'None'],
        correctIndex: 0,
        explanation: 'Assigning `vat = 0.0` inside `reset_vat()` creates a brand-new LOCAL variable named `vat`; the global `vat = 7.5` stays untouched.',
        hints: ['Does `reset_vat` declare `global vat`?', 'Assignments inside `def` create local variables by default.', 'Global `vat` remains `7.5`.'],
      },
      {
        id: 'p2e-m03-mcq8',
        context: 'Airline Multiple Return Invoice',
        prompt: 'What type does `return base, tax` actually return from `def quote():`?',
        options: ['tuple', 'list', 'dict', 'It raises SyntaxError unless wrapped in brackets'],
        correctIndex: 0,
        explanation: 'Comma-separated values after `return` automatically pack into a `tuple`, which the caller can unpack like `b, t = quote()`.',
        hints: ['Parentheses are optional for tuples in Python.', 'What does `a, b` create?', 'A 2-element `tuple`.'],
      },
      {
        id: 'p2e-m03-mcq9',
        context: 'Power Station Alarm Pure Function Check',
        prompt: 'Which function below is a PURE function?',
        options: [
          '`def kwh_cost(units, rate): return units * rate`',
          '`def log_kwh(units): totals.append(units)`',
          '`def print_kwh(units): print(units)`',
          '`def bump_meter(): global kwh; kwh += 1`',
        ],
        correctIndex: 0,
        explanation: 'A pure function depends solely on its input parameters and causes zero external side effects (no global mutation, list mutation, or console I/O).',
        hints: ['Look for zero mutation and zero I/O.', 'Appending to a global list or printing is a side effect.', '`return units * rate` is clean and deterministic.'],
      },
      {
        id: 'p2e-m03-mcq10',
        context: 'Poultry Egg Price Lambda Limit',
        prompt: 'Which restriction applies to Python `lambda` expressions?',
        options: [
          'A `lambda` body may contain only a single expression (no multi-line `if/for/return` statements)',
          '`lambda` cannot take more than 1 argument',
          '`lambda` functions cannot have default parameter values',
          '`lambda` always runs 10x slower than `def`',
        ],
        correctIndex: 0,
        explanation: 'A `lambda` is restricted to one single expression whose value is implicitly returned. Multi-step logic, loops, or statements require `def`. Note that `lambda x, y=1: x + y` CAN take multiple and default args!',
        hints: ['Expression vs statement.', 'Can `lambda` contain a `for` loop statement or `return` keyword?', 'One expression only!'],
      },
      {
        id: 'p2e-m03-mcq11',
        context: 'Hospital Pharmacy Recursive Countdown',
        prompt: 'What does `fact(4)` return?',
        code: `def fact(n):
    if n <= 1:
        return 1
    return n * fact(n - 1)
print(fact(4))`,
        options: ['24', '12', '10', '4'],
        correctIndex: 0,
        explanation: '`fact(4) = 4 * fact(3) = 4 * 3 * 2 * 1 = 24`.',
        hints: ['Expand `4 * fact(3)`.', '`fact(2) = 2 * 1 = 2`.', 'Multiply `4 * 3 * 2 * 1`.'],
      },
      {
        id: 'p2e-m03-mcq12',
        context: 'Railway Cargo UnboundLocal Trap',
        prompt: 'Why does `def step(): count += 1` raise `UnboundLocalError` if `count = 0` is global?',
        options: [
          'Because `count += 1` assigns to `count`, Python marks `count` as local across the whole function before reading its initial value',
          '`+=` is illegal inside functions',
          'Integers are immutable and cannot be changed with `+=`',
          'Python deletes global variables whenever any function is defined',
        ],
        correctIndex: 0,
        explanation: 'At compile time, any variable assigned inside a function (`count = ...` or `count += 1`) is treated as local for that entire function unless `global count` or `nonlocal count` is declared.',
        hints: ['`count += 1` both reads AND assigns `count`.', 'Because of the assignment, Python treats `count` as local everywhere in `step()`.', 'Reading a local variable before assigning it raises `UnboundLocalError`.'],
      },
    ],
    theory: [
      {
        id: 'p2e-m03-th1',
        context: 'School Bursary Fee Receipts',
        prompt: 'Contrast `return` vs `print()` inside a function and explain why mixing them up breaks downstream calculations.',
        keyPoints: ['`print()` writes human text to stdout and evaluates to `None`.', '`return` sends an actual Python object back to the caller expression.', 'Calling `total = my_func() * 1.075` crashes with `TypeError` if `my_func` only printed.'],
        modelAnswer: '`print()` displays text on screen and leaves the function returning `None`, whereas `return` hands a reusable value back to the caller. If a bursary calculator prints the subtotal instead of returning it, downstream code like `total + tax` fails on `None + float`.',
        hints: ['What gets stored in `x = f()`?', 'Can you multiply `None` by tax?', 'Contrast display vs data flow.'],
      },
      {
        id: 'p2e-m03-th2',
        context: 'Clinic Patient Intake Form Defaults',
        prompt: 'Explain the mutable default argument trap (`def add(x, bag=[]):`) and write the idiomatic safe pattern.',
        keyPoints: ['Default values evaluate once when `def` executes, not per call.', 'Mutating `bag=[]` accumulates leftovers across calls.', 'Safe fix: `def add(x, bag=None):` followed by `if bag is None: bag = []`.'],
        modelAnswer: 'Default expressions are evaluated once when Python defines the function. If a mutable default like `[]` or `{}` is mutated, every later call shares that same object. Use `bag=None` as the default and create `bag = []` inside the function body.',
        hints: ['When is `[]` created?', 'What happens on the second call?', 'Show the `None` sentinel pattern.'],
      },
      {
        id: 'p2e-m03-th3',
        context: 'Ride-Hailing Surge Lookup Scopes',
        prompt: 'State what each letter of LEGB stands for and why overusing `global` hurts code reliability.',
        keyPoints: ['L: Local, E: Enclosing function scope, G: Global module scope, B: Built-in namespace.', 'Python searches L -> E -> G -> B on reads.', 'Overusing `global` creates hidden coupling so any function can unexpectedly break unrelated parts of the program.'],
        modelAnswer: 'LEGB stands for Local, Enclosing, Global, and Built-in lookup order. Relying heavily on `global` makes functions depend on hidden external state, making bugs harder to trace and tests harder to isolate compared to passing parameters and returning values.',
        hints: ['Expand L, E, G, B in order.', 'Where does Python look first vs last?', 'Compare parameters/returns vs `global`.'],
      },
      {
        id: 'p2e-m03-th4',
        context: 'Poultry Farm Egg Grading Sorter',
        prompt: 'When is a `lambda` expression appropriate versus a named `def` function?',
        keyPoints: ['Use `lambda` for short one-line callbacks inside `sorted(key=...)`, `min`, `max`, `map`, or `filter`.', 'Use `def` whenever logic needs multiple lines, statements, a descriptive name, or a docstring.', 'Assigning `f = lambda x: ...` instead of `def f(x):` hurts stack traces (`<lambda>`).'],
        modelAnswer: '`lambda` excels for concise inline single-expression callbacks like `sorted(orders, key=lambda o: o["total"])`. Any reusable or multi-step helper should use `def` so it gets a clear name, docstring, and readable traceback.',
        hints: ['Think about callbacks vs named helpers.', 'Can `lambda` hold docstrings or statements?', 'What shows up in error tracebacks?'],
      },
      {
        id: 'p2e-m03-th5',
        context: 'Folder Hierarchy Tree Counter',
        prompt: 'What two essential parts must every working recursive function contain?',
        keyPoints: ['A base case that returns directly without making another recursive call.', 'A recursive step that shrinks or moves the problem strictly toward the base case.', 'Missing either triggers infinite recursion (`RecursionError`).'],
        modelAnswer: 'Every working recursive function needs (1) a base case where it stops calling itself and returns directly, and (2) a recursive case that breaks the input into a strictly smaller step moving closer to the base case.',
        hints: ['How does recursion know when to stop?', 'How does each step avoid repeating forever?', 'Mention base case + smaller subproblem.'],
      },
    ],
    coding: [
      {
        id: 'p2e-m03-code1',
        context: 'Airline Baggage Surcharge Calculator',
        title: 'Default & Keyword Arguments',
        prompt: 'Define `bag_fee(kg, free_kg=23, rate=4000)` returning `(max(0, kg - free_kg)) * rate`. Print `bag_fee(28, rate=3500)`.',
        starterCode: `# Define bag_fee with defaults free_kg=23, rate=4000
`,
        expectedOutput: '17500',
        hint: '28 - 23 = 5 extra kg; 5 * 3500 = 17500.',
        hints: ['Use `def bag_fee(kg, free_kg=23, rate=4000):`.', 'Compute `max(0, kg - free_kg) * rate` and `return` it.', 'Call `print(bag_fee(28, rate=3500))`.'],
      },
      {
        id: 'p2e-m03-code2',
        context: 'Bakery Order Summary Multi-Return',
        title: 'Return Multiple Values Cleanly',
        prompt: 'Write `bill(price, qty)` returning `subtotal, vat` where `vat = round(subtotal * 0.075, 2)`. Print both for `(2000, 3)` as `"6000 / 450.0"`.',
        starterCode: `# Return subtotal, vat from bill(price, qty)
`,
        expectedOutput: '6000 / 450.0',
        hint: 'Unpack `sub, tax = bill(2000, 3)` then print with f-string.',
        hints: ['Inside `bill`: compute `subtotal = price * qty`, then `return subtotal, round(subtotal * 0.075, 2)`.', 'Unpack `sub, tax = bill(2000, 3)`.', 'Print `f"{sub} / {tax}"`.'],
      },
      {
        id: 'p2e-m03-code3',
        context: 'Choir Attendance Safe List Default',
        title: 'Safe `None` Default List',
        prompt: 'Fix the mutable default pattern so calling `add_member("Ada")` then `add_member("Musa")` prints `["Musa"]` on the second call.',
        starterCode: `def add_member(name, roster=None):
    # Initialize a fresh list when roster is None
    pass

add_member("Ada")
print(add_member("Musa"))`,
        expectedOutput: "['Musa']",
        hint: 'Add `if roster is None: roster = []` then `roster.append(name); return roster`.',
        hints: ['Check `if roster is None:`.', 'Assign `roster = []`.', 'Append `name` and return `roster`.'],
      },
      {
        id: 'p2e-m03-code4',
        context: 'Farm Harvest Ranking by Yield',
        title: 'Sort Dict List with `lambda`',
        prompt: 'Sort `crops = [{"name": "Yam", "kg": 180}, {"name": "Rice", "kg": 240}, {"name": "Maize", "kg": 120}]` descending by `"kg"` and print the top crop name.',
        starterCode: `crops = [{"name": "Yam", "kg": 180}, {"name": "Rice", "kg": 240}, {"name": "Maize", "kg": 120}]
# Use sorted(..., key=lambda c: ..., reverse=True)
`,
        expectedOutput: 'Rice',
        hint: '`best = sorted(crops, key=lambda c: c["kg"], reverse=True); print(best[0]["name"])`.',
        hints: ['Pass `key=lambda c: c["kg"]`.', 'Set `reverse=True`.', 'Access index `[0]["name"]`.'],
      },
      {
        id: 'p2e-m03-code5',
        context: 'Solar Battery Recursive Sum',
        title: 'Recursive List Sum',
        prompt: 'Write recursive `sum_cells(nums)` returning `0` when empty, else `nums[0] + sum_cells(nums[1:])`. Print `sum_cells([12, 18, 20])`.',
        starterCode: `def sum_cells(nums):
    # Base case + recursive step
    pass

print(sum_cells([12, 18, 20]))`,
        expectedOutput: '50',
        hint: '`if not nums: return 0`, then `return nums[0] + sum_cells(nums[1:])`.',
        hints: ['Base case checks `len(nums) == 0` or `if not nums:`.', 'Recursive step uses `nums[1:]`.', 'Ensure `return` is used on both paths.'],
      },
      {
        id: 'p2e-m03-code6',
        context: 'Hospital Pharmacy Pure Discount Helper',
        title: 'Inline `lambda` Helper',
        prompt: 'Define `net_price = lambda p, disc=0.1: round(p * (1 - disc))` and print `net_price(2500)` and `net_price(2500, 0.2)` separated by `"-"`.',
        starterCode: `# Create lambda with default disc=0.1 and print both calls
`,
        expectedOutput: '2250-2000',
        hint: '`print(f"{net_price(2500)}-{net_price(2500, 0.2)}")`.',
        hints: ['Defaults work in `lambda p, disc=0.1: ...`.', '2500 * 0.9 = 2250; 2500 * 0.8 = 2000.', 'Join with `-` in `print`.'],
      },
    ],
    debugging: [
      {
        id: 'p2e-m03-dbg1',
        context: 'Bus Ticket Fare Missing Return Bug',
        title: 'Fix `print()` Instead of `return`',
        prompt: 'Calling `calc(3) + 500` crashes with `TypeError` on `NoneType`. Return `qty * 400` so `1700` prints.',
        tracebackPreview: "TypeError: unsupported operand type(s) for +: 'NoneType' and 'int'",
        buggyCode: `def calc(qty):
    print(qty * 400)

total = calc(3) + 500
print(total)`,
        expectedOutput: '1700',
        hint: 'Replace `print(qty * 400)` with `return qty * 400`.',
        hints: ['`calc(3)` currently returns `None`.', 'Use `return` inside `calc`.', 'Check `1200 + 500 = 1700`.'],
      },
      {
        id: 'p2e-m03-dbg2',
        context: 'Pharmacy Receipt Mutable Default Bug',
        title: 'Fix Leaking Shared Default Cart',
        prompt: 'Fix `cart=[]` so the second shopper starts fresh and prints `["Zinc"]` instead of `["Vitamin C", "Zinc"]`.',
        buggyCode: `def pack(item, cart=[]):
    cart.append(item)
    return cart

pack("Vitamin C")
print(pack("Zinc"))`,
        expectedOutput: "['Zinc']",
        hint: 'Change `cart=[]` to `cart=None` and initialize `cart = []` inside `pack`.',
        hints: ['Shared list default persists between calls.', 'Check `if cart is None: cart = []`.', 'Verify second output is `["Zinc"]`.'],
      },
      {
        id: 'p2e-m03-dbg3',
        context: 'Power Meter `UnboundLocalError` Bug',
        title: 'Fix Missing `global` Declaration',
        prompt: 'Add `global pulses` inside `tick()` so calling `tick()` twice prints `2`.',
        tracebackPreview: "UnboundLocalError: cannot access local variable 'pulses'",
        buggyCode: `pulses = 0
def tick():
    pulses += 1

tick()
tick()
print(pulses)`,
        expectedOutput: '2',
        hint: 'Add `global pulses` as the first line inside `def tick():`.',
        hints: ['`pulses += 1` makes `pulses` local unless declared `global`.', 'Add `global pulses` at line 3.', 'Expect `2`.'],
      },
      {
        id: 'p2e-m03-dbg4',
        context: 'Factorial Recursive Base Case Missing',
        title: 'Fix Missing Base Case (`RecursionError`)',
        prompt: 'Add `if n == 0: return 1` inside `fact(n)` so `fact(5)` prints `120`.',
        tracebackPreview: 'RecursionError: maximum recursion depth exceeded',
        buggyCode: `def fact(n):
    return n * fact(n - 1)

print(fact(5))`,
        expectedOutput: '120',
        hint: 'Return `1` when `n <= 1` before calling `fact(n - 1)`.',
        hints: ['Currently `fact` calls `fact(-1), fact(-2)...` endlessly.', 'Put `if n <= 1: return 1` at the top.', '5! = 120.'],
      },
    ],
  },

  // =========================================================================
  // M4: PACKING AND UNPACKING (12 MCQ, 5 Theory, 6 Coding, 4 Debugging)
  // =========================================================================
  {
    moduleId: 'p2-m04-packing-unpacking',
    mcq: [
      {
        id: 'p2e-m04-mcq1',
        context: 'Airline Luggage Suitcase Transfer',
        prompt: 'What are `head` and `tail` after running `head, *middle, tail = [10, 20, 30, 40]`?',
        options: [
          '`head = 10`, `middle = [20, 30]`, `tail = 40`',
          '`head = 10`, `middle = (20, 30)`, `tail = 40`',
          '`ValueError` because `*middle` cannot sit between two variables',
          '`head = [10]`, `middle = 20`, `tail = [30, 40]`',
        ],
        correctIndex: 0,
        explanation: 'Starred unpacking (`*middle`) always collects zero or more leftover elements into a `list` (`[20, 30]`), even when unpacking a tuple!',
        hints: ['`*middle` absorbs everything left between first and last.', 'What collection type does `*target` ALWAYS produce?', 'A `list` (`[20, 30]`).'],
      },
      {
        id: 'p2e-m04-mcq2',
        context: 'Parcel Sorting Station Single-Value Target',
        prompt: 'What does `rest` equal in `first, *rest = ("Lagos",)`?',
        options: ['[] (an empty list)', 'None', '( ) (an empty tuple)', 'Raises ValueError'],
        correctIndex: 0,
        explanation: 'A starred target can match zero elements! When `"Lagos"` goes to `first`, `*rest` cleanly becomes `[]`.',
        hints: ['How many items remain after `first` takes `"Lagos"`?', 'Zero items remain.', 'Starred targets always collect remaining items as a `list`, so `[]`.'],
      },
      {
        id: 'p2e-m04-mcq3',
        context: 'Restaurant Bill Splitter (`*args`)',
        prompt: 'Inside `def order(table, *dishes):`, what type is `dishes` inside the function body?',
        options: ['tuple', 'list', 'dict', 'set'],
        correctIndex: 0,
        explanation: '`*args` collects extra positional arguments into a `tuple` (unlike starred assignment `a, *b = ...` which creates a `list`).',
        hints: ['Compare `def f(*args)` vs `a, *b = seq`.', 'Inside `def`, `*args` is immutable.', '`tuple`!'],
      },
      {
        id: 'p2e-m04-mcq4',
        context: 'Patient Record Builder (`**kwargs`)',
        prompt: 'Inside `def profile(name, **extra):`, what happens when called as `profile("Ngozi", blood="O+", ward="East")`?',
        options: [
          '`extra` is `{"blood": "O+", "ward": "East"}` (a `dict`)',
          '`extra` is `("O+", "East")`',
          '`TypeError` because `blood` and `ward` are not listed in `def`',
          '`extra` contains `"Ngozi"` as well',
        ],
        correctIndex: 0,
        explanation: '`**kwargs` packs all unmatched keyword arguments into a Python `dict` mapping argument names to values.',
        hints: ['`**` handles keyword arguments.', 'What type holds key-value mappings?', 'A `dict` with keys `"blood"` and `"ward"`.'],
      },
      {
        id: 'p2e-m04-mcq5',
        context: 'Wedding Guest Table Unpack Call',
        prompt: 'How do you pass list `pair = [450, 3]` as two separate positional arguments to `def cost(unit, qty):`?',
        options: [
          '`cost(*pair)`',
          '`cost(**pair)`',
          '`cost(pair)`',
          '`cost(&pair)`',
        ],
        correctIndex: 0,
        explanation: 'Prefixing an iterable with `*` inside a function call (`cost(*pair)`) unpacks its items into separate positional arguments `cost(450, 3)`.',
        hints: ['Single `*` unpacks iterables into positional arguments.', 'Double `**` unpacks dicts into keyword arguments.', 'Pass `*pair`.'],
      },
      {
        id: 'p2e-m04-mcq6',
        context: 'E-Commerce Config Dictionary Merge',
        prompt: 'What is `merged` after `a = {"tax": 5, "ship": 1000}; b = {"ship": 1500, "vip": True}; merged = {**a, **b}`?',
        options: [
          '`{"tax": 5, "ship": 1500, "vip": True}`',
          '`{"tax": 5, "ship": 1000, "vip": True}`',
          '`KeyError` because `"ship"` appears in both dicts',
          '`[{"tax": 5}, {"ship": 1500}]`',
        ],
        correctIndex: 0,
        explanation: 'When merging dictionaries `{**a, **b}`, later keys overwrite earlier identical keys cleanly, so `"ship"` updates from `1000` to `1500`.',
        hints: ['Read `{**a, **b}` left to right.', '`b` comes second.', 'So `b["ship"]` wins over `a["ship"]`.'],
      },
      {
        id: 'p2e-m04-mcq7',
        context: 'Football Swap Positions',
        prompt: 'What does `striker, keeper = keeper, striker` achieve in one Python line?',
        options: [
          'Swaps their values cleanly without a temporary third variable',
          'Sets both variables equal to `keeper`',
          'Raises `NameError` because right side executes after overwriting left side',
          'Converts both variables into a 2-tuple permanently',
        ],
        correctIndex: 0,
        explanation: 'Python evaluates the entire right-hand side tuple `(keeper, striker)` FIRST, then unpacks it into `striker` and `keeper`.',
        hints: ['Right side evaluates before left assignment starts.', 'Think of packing `(keeper, striker)` first.', 'Clean in-place swap!'],
      },
      {
        id: 'p2e-m04-mcq8',
        context: 'Nested GPS Landmark Unpack',
        prompt: 'What is `lat` after `city, (lat, lon) = ("Abuja", (9.07, 7.49))`?',
        options: ['9.07', '(9.07, 7.49)', 'Abuja', 'ValueError'],
        correctIndex: 0,
        explanation: 'Nested tuple unpacking mirrors the structure on both sides: `"Abuja"` -> `city`, `9.07` -> `lat`, and `7.49` -> `lon`.',
        hints: ['Match parentheses shape left vs right.', 'Inner tuple `(lat, lon)` unpacks `(9.07, 7.49)`.', '`lat` gets `9.07`.'],
      },
      {
        id: 'p2e-m04-mcq9',
        context: 'Ignoring Middle Fields with `_`',
        prompt: 'What is the idiomatic Python convention when unpacking `id_num, _, score = ("ST-09", "unused_tag", 88)`?',
        options: [
          '`_` signals to human readers that the middle value is intentionally ignored',
          '`_` instructs Python never to allocate memory for `"unused_tag"`',
          '`_` automatically deletes `"unused_tag"` from the tuple',
          'Only one `_` is allowed per Python file',
        ],
        correctIndex: 0,
        explanation: 'In Python, `_` is simply a conventional variable name telling readers "we do not need this value". Python still assigns it just like any variable.',
        hints: ['Is `_` a keyword or an ordinary identifier name?', 'It is a regular variable name used by convention.', 'Used to show intentional discard.'],
      },
      {
        id: 'p2e-m04-mcq10',
        context: 'Double Star Error Check',
        prompt: 'Why does `*a, *b = [1, 2, 3, 4]` raise a `SyntaxError`?',
        options: [
          'Python allows at most ONE starred expression per unpacking target level',
          'Lists with 4 items cannot use starred unpacking',
          '`*` only works on tuples, not lists',
          'Starred targets cannot appear at the start (`*a`)',
        ],
        correctIndex: 0,
        explanation: 'Having two starred targets (`*a, *b`) is ambiguous (should `a` take 2 items and `b` take 2, or 1 and 3?), so Python permits only ONE starred target per assignment level.',
        hints: ['Think: how many ways could `[1,2,3,4]` split between `*a` and `*b`?', 'Ambiguous split!', 'Only one `*target` is allowed per level.'],
      },
      {
        id: 'p2e-m04-mcq11',
        context: 'Unpack Mismatch ValueError',
        prompt: 'What error is raised by `a, b, c = [10, 20]`?',
        options: [
          '`ValueError: not enough values to unpack (expected 3, got 2)`',
          '`IndexError: list index out of range`',
          '`TypeError: cannot unpack int`',
          'Assigns `c = None` silently',
        ],
        correctIndex: 0,
        explanation: 'Unpacking expects the exact target count unless a `*rest` collector is present; missing values raise `ValueError`.',
        hints: ['Left side expects 3 items, right side gives 2.', 'This raises `ValueError`.', 'Exact count mismatch is a ValueError.'],
      },
      {
        id: 'p2e-m04-mcq12',
        context: 'Pharmacy Delivery Dict Items Unpack',
        prompt: 'In `for drug, boxes in stock.items():`, what feature unpacks each tuple automatically?',
        options: [
          'Tuple unpacking in the `for` loop header',
          'Dictionary key slicing',
          'Generator compression',
          'Keyword `*args` expansion',
        ],
        correctIndex: 0,
        explanation: '`stock.items()` yields `(key, value)` pairs; writing `for drug, boxes in ...:` unpacks each pair cleanly on every iteration.',
        hints: ['`.items()` yields 2-element tuples.', 'Loop header `for k, v in ...:` unpacks them.', 'No indexing like `item[0]` needed.'],
      },
    ],
    theory: [
      {
        id: 'p2e-m04-th1',
        context: 'Shipping Container Manifest Splitting',
        prompt: 'Compare `*rest` in `a, *rest = [1, 2, 3]` versus `*args` in `def fn(*args):` in terms of object type and behaviour.',
        keyPoints: ['Starred assignment `a, *rest = seq` always binds `rest` to a `list` (`[2, 3]` or `[]`).', 'Variadic parameter `def fn(*args)` always binds `args` to a `tuple`.', 'Only one starred assignment target is allowed per unpacking level.'],
        modelAnswer: 'In sequence unpacking (`a, *rest = (1, 2, 3)`), `*rest` always collects leftover items into a mutable `list`. In function definitions (`def f(*args)`), `*args` always packs incoming positional arguments into an immutable `tuple`.',
        hints: ['Check type of `rest` vs `args`.', 'One gives `list`, one gives `tuple`.', 'Test with empty leftovers (`a, *rest = [1]`).'],
      },
      {
        id: 'p2e-m04-th2',
        context: 'Poultry Feed Invoice Helper Call',
        prompt: 'Explain the difference between defining `*args / **kwargs` in `def` and calling with `f(*seq, **mapping)`.',
        keyPoints: ['In `def`, `*` and `**` PACK incoming arguments into tuple/dict containers.', 'In a call `f(*seq, **mapping)`, `*` and `**` UNPACK existing containers into individual arguments.', 'Think: `def` packs incoming values; a call unpacks outgoing containers.'],
        modelAnswer: 'In a function signature (`def log(*args, **kwargs):`), `*` and `**` pack many incoming arguments into a tuple and a dict. In a function call (`log(*items, **opts)`), they work in reverse by unpacking list/dict elements out into separate arguments.',
        hints: ['Which direction does data travel in `def` vs call?', 'Packing vs unpacking.', 'Both use `*` and `**`.'],
      },
      {
        id: 'p2e-m04-th3',
        context: 'Mobile Money Config Override',
        prompt: 'Explain how `{**defaults, **user_prefs}` merges dictionaries cleanly and why order matters.',
        keyPoints: ['Each `**dict` unpacks its key-value pairs into the new dictionary literal.', 'If the same key appears in both, the rightmost dictionary overwrites earlier ones.', 'Leaves original dictionaries unmutated (shallow copy of references).'],
        modelAnswer: 'Writing `{**defaults, **user_prefs}` unpacks keys from `defaults` first and then `user_prefs`, creating a brand-new merged dictionary without mutating either source. Any shared key gets the value from `user_prefs` because later unpacked keys overwrite earlier ones.',
        hints: ['Left-to-right insertion order.', 'Does it modify `defaults` in place?', 'Which dictionary wins on key collisions?'],
      },
      {
        id: 'p2e-m04-th4',
        context: 'School Bus Passenger Register Unpack',
        prompt: 'When do `ValueError: too many values to unpack` and `not enough values to unpack` happen, and how can `*` prevent them?',
        keyPoints: ['Occurs whenever an iterable’s length differs from the fixed number of target variables.', '`*extra` captures 0 to N leftover items without failing on extra elements.', 'Always check expected length or use `*` when trailing items vary.'],
        modelAnswer: 'Strict unpacking `a, b = seq` raises `ValueError` if `seq` has fewer or more than 2 items. Adding a starred target like `a, b, *extra = seq` absorbs variable trailing items safely (though at least 2 items are still required).',
        hints: ['Target variable count vs sequence length.', 'Compare strict `a, b` vs `a, b, *rest`.', 'Mention minimum required items.'],
      },
      {
        id: 'p2e-m04-th5',
        context: 'Airport Gate Nested Boarding Record',
        prompt: 'How does nested tuple unpacking work (`flight, (gate, seat) = record`), and why use `_` inside it?',
        keyPoints: ['Python matches nested brackets/parentheses structurally against nested sequences.', 'Cleanly names fields in one statement without clunky `record[1][0]` indexing.', '`_` documents intentionally skipped slots for clarity.'],
        modelAnswer: 'Nested unpacking matches left-hand tuple shapes directly against nested sequences (`record = ("QA21", ("B4", "12A"))`), binding inner variables directly and making code much clearer than `record[1][1]`. Naming unwanted fields `_` tells readers they are intentionally ignored.',
        hints: ['Compare `gate = record[1][0]` vs nested unpack.', 'What must match structurally?', 'Explain readability of `_`.'],
      },
    ],
    coding: [
      {
        id: 'p2e-m04-code1',
        context: 'Marathon Finish Line Splits',
        title: 'First, Middle, Last Unpacking',
        prompt: 'Unpack `times = [42, 44, 46, 49, 53]` into `winner, *pack, tail` and print `f"{winner}-{len(pack)}-{tail}"`.',
        starterCode: `times = [42, 44, 46, 49, 53]
# Unpack into winner, *pack, tail
`,
        expectedOutput: '42-3-53',
        hint: '`winner, *pack, tail = times`.',
        hints: ['`winner` gets `42`.', '`*pack` gets `[44, 46, 49]` (length 3).', '`tail` gets `53`.'],
      },
      {
        id: 'p2e-m04-code2',
        context: 'Cocoa Weighbridge Variadic Total',
        title: 'Sum Unknown Arguments via `*args`',
        prompt: 'Define `total_kg(*weights)` returning `sum(weights)`. Print `total_kg(45, 50, 48)`.',
        starterCode: `# Write def total_kg(*weights):
`,
        expectedOutput: '143',
        hint: '`def total_kg(*weights): return sum(weights)`.',
        hints: ['`*weights` gathers positional args into a tuple.', 'Pass `weights` straight to `sum()`.', 'Call with `(45, 50, 48)`.'],
      },
      {
        id: 'p2e-m04-code3',
        context: 'Poultry Cooperative Merge Tags',
        title: 'Merge Dicts & Override Setting',
        prompt: 'Merge `base = {"currency": "NGN", "vat": 7.5}` and `custom = {"vat": 5.0, "tier": "wholesale"}` into `cfg` with `{**base, **custom}` and print `cfg["vat"]`.',
        starterCode: `base = {"currency": "NGN", "vat": 7.5}
custom = {"vat": 5.0, "tier": "wholesale"}
# Merge with ** and print cfg["vat"]
`,
        expectedOutput: '5.0',
        hint: '`cfg = {**base, **custom}`.',
        hints: ['Place `base` first and `custom` second.', '`custom` overrides `"vat"` cleanly.', 'Print `cfg["vat"]`.'],
      },
      {
        id: 'p2e-m04-code4',
        context: 'Courier Van Dispatch Call Unpack',
        title: 'Unpack List & Dict into Function Call',
        prompt: 'Given `coords = [6.52, 3.37]` and `meta = {"city": "Lagos"}`, call `locate(*coords, **meta)` returning `f"{city}:{round(lat, 2)},{round(lon, 2)}"`.',
        starterCode: `def locate(lat, lon, city="Unknown"):
    return f"{city}:{round(lat, 2)},{round(lon, 2)}"

coords = [6.52, 3.37]
meta = {"city": "Lagos"}
# Call locate using *coords and **meta and print
`,
        expectedOutput: 'Lagos:6.52,3.37',
        hint: '`print(locate(*coords, **meta))`.',
        hints: ['`*coords` fills `lat` and `lon`.', '`**meta` fills keyword `city="Lagos"`.', 'Print returned string.'],
      },
      {
        id: 'p2e-m04-code5',
        context: 'Clinic Shift Swap Variables',
        title: 'One-Line Tuple Swap',
        prompt: 'Given `morning = "Dr Musa"` and `night = "Dr Ada"`, swap them in one line without a temp variable, then print `f"{morning} / {night}"`.',
        starterCode: `morning = "Dr Musa"
night = "Dr Ada"
# Swap in one line and print
`,
        expectedOutput: 'Dr Ada / Dr Musa',
        hint: '`morning, night = night, morning`.',
        hints: ['Write both targets on the left.', 'Write reversed values on the right.', 'Print with ` / ` separator.'],
      },
      {
        id: 'p2e-m04-code6',
        context: 'Wedding Banquet Nested Table Record',
        title: 'Nested Unpack Ignoring Unused Tag',
        prompt: 'Unpack `row = ("Hall A", ("Gold", 8), "archived")` into `hall, (tier, seats), _` and print `f"{hall}-{tier}-{seats}"`.',
        starterCode: `row = ("Hall A", ("Gold", 8), "archived")
# Nested unpack ignoring "archived"
`,
        expectedOutput: 'Hall A-Gold-8',
        hint: '`hall, (tier, seats), _ = row`.',
        hints: ['Match inner tuple `(tier, seats)`.', 'Use `_` for `"archived"`.', 'Print formatted string.'],
      },
    ],
    debugging: [
      {
        id: 'p2e-m04-dbg1',
        context: 'Exam Paper Unpacking Count Mismatch',
        title: 'Fix Too Many Values to Unpack',
        prompt: 'Use starred unpacking on `extra` so `a, b, *extra` runs cleanly and prints `"Math 80 [75, 90]"`.',
        tracebackPreview: 'ValueError: too many values to unpack (expected 3)',
        buggyCode: `record = ["Math", 80, 75, 90]
a, b, extra = record
print(a, b, extra)`,
        expectedOutput: 'Math 80 [75, 90]',
        hint: 'Add `*` before `extra`.',
        hints: ['`record` has 4 elements.', '`a, b, extra` expects 3 unless `extra` is starred.', 'Change `extra` to `*extra`.'],
      },
      {
        id: 'p2e-m04-dbg2',
        context: 'Solar Panel Specs Double-Star Typo',
        title: 'Fix Multiple Starred Expressions',
        prompt: 'Remove the duplicate `*` so `watt, *mid, volt` compiles and prints `"300 [12, 24] 48"`.',
        tracebackPreview: 'SyntaxError: multiple starred expressions in assignment',
        buggyCode: `spec = [300, 12, 24, 48]
watt, *mid, *volt = spec
print(watt, mid, volt)`,
        expectedOutput: '300 [12, 24] 48',
        hint: 'Keep `*` only on `mid`.',
        hints: ['Two `*` targets cannot share one unpacking line.', 'Change `*volt` to `volt`.', 'Check output.'],
      },
      {
        id: 'p2e-m04-dbg3',
        context: 'Ride-Hailing Option Pass Bug',
        title: 'Fix Passing Dict Without `**`',
        prompt: 'Add `**` in the call `book("Wuse", opts)` so `distance=12` overrides default `5` and prints `Wuse:12`.',
        buggyCode: `def book(zone, distance=5):
    return f"{zone}:{distance}"

opts = {"distance": 12}
print(book("Wuse", opts))`,
        expectedOutput: 'Wuse:12',
        hint: 'Unpack `opts` as `**opts`.',
        hints: ['Without `**`, `opts` passes as the dict value of `distance`!', 'Use `book("Wuse", **opts)`.', 'Verify `Wuse:12`.'],
      },
      {
        id: 'p2e-m04-dbg4',
        context: 'Pharmacy Price Merge Precedence Fix',
        title: 'Fix Merged Dictionary Order',
        prompt: 'Reorder `{**override, **defaults}` so `override` wins and `"paracetamol"` prints `650`.',
        buggyCode: `defaults = {"paracetamol": 500, "zinc": 300}
override = {"paracetamol": 650}
final = {**override, **defaults}
print(final["paracetamol"])`,
        expectedOutput: '650',
        hint: 'Put `**defaults` first and `**override` second.',
        hints: ['Rightmost dict wins in `{**a, **b}`.', 'Swap `**override` and `**defaults`.', 'Output should be `650`.'],
      },
    ],
  },

  // =========================================================================
  // M5: ENUMERATE AND ZIP (12 MCQ, 5 Theory, 6 Coding, 4 Debugging)
  // =========================================================================
  {
    moduleId: 'p2-m05-enumerate-zip',
    mcq: [
      {
        id: 'p2e-m05-mcq1',
        context: 'Football Tournament Standings Display',
        prompt: 'What does `list(enumerate(["Enyimba", "Remo"], start=1))` produce?',
        options: [
          '[(1, "Enyimba"), (2, "Remo")]',
          '[(0, "Enyimba"), (1, "Remo")]',
          '[{"Enyimba": 1}, {"Remo": 2}]',
          '[(1, 2), ("Enyimba", "Remo")]',
        ],
        correctIndex: 0,
        explanation: '`enumerate(iterable, start=1)` yields `(index, item)` tuples starting at `1` instead of `0`.',
        hints: ['`start=1` changes the counter start.', 'Each item becomes a `(num, val)` pair.', 'Index 1 goes with `"Enyimba"`.'],
      },
      {
        id: 'p2e-m05-mcq2',
        context: 'BRT Bus Schedule Unequal Pairings',
        prompt: 'What does `list(zip(["Stop A", "Stop B", "Stop C"], [10, 25]))` return by default?',
        options: [
          '[("Stop A", 10), ("Stop B", 25)]',
          '[("Stop A", 10), ("Stop B", 25), ("Stop C", None)]',
          'Raises `ValueError` immediately',
          '[("Stop A", 10), ("Stop B", 25), ("Stop C", 0)]',
        ],
        correctIndex: 0,
        explanation: 'Default `zip()` stops cleanly at the SHORTEST iterable, dropping `"Stop C"`. Use `zip(..., strict=True)` to raise `ValueError` on mismatch, or `itertools.zip_longest` to pad with `None`.',
        hints: ['Standard `zip()` matches shortest length.', 'The second list has length 2.', 'Only 2 pairs are produced.'],
      },
      {
        id: 'p2e-m05-mcq3',
        context: 'Hospital Lab Strict Sensor Pairing',
        prompt: 'What does `list(zip(["A", "B", "C"], [10, 20], strict=True))` do in Python 3.10+?',
        options: [
          'Raises `ValueError` because the iterables have unequal lengths',
          'Pads missing elements with `"MISSING"`',
          'Truncates silently to 2 pairs',
          'Repeats `10` for `"C"`',
        ],
        correctIndex: 0,
        explanation: '`strict=True` makes `zip()` loudly raise `ValueError` when inputs do not match in length—ideal for catching mismatched parallel tables before silent data loss.',
        hints: ['Why is `strict=True` useful in data pipelines?', 'It catches unequal input lengths early.', 'Raises `ValueError`.'],
      },
      {
        id: 'p2e-m05-mcq4',
        context: 'Bakery Ingredient Lazy Iterator Trap',
        prompt: 'What prints on line 3 after converting `pairs` once already on line 2?',
        code: `pairs = zip(["Flour", "Sugar"], [2, 1])
first = list(pairs)
second = list(pairs)
print(second)`,
        options: ['[]', '[("Flour", 2), ("Sugar", 1)]', 'TypeError', 'None'],
        correctIndex: 0,
        explanation: '`zip()` returns a LAZY single-pass iterator, NOT a list! After `first = list(pairs)` exhausts it, calling `list(pairs)` a second time yields an empty list `[]`.',
        hints: ['`zip()` returns an iterator that consumes as it runs.', 'Line 2 walks all items to the end.', 'What remains for line 3?'],
      },
      {
        id: 'p2e-m05-mcq5',
        context: 'Auction Catalogue Unzip with `zip(*pairs)`',
        prompt: 'How do you unzip `records = [("Yam", 2500), ("Garri", 1800)]` back into `items` and `prices` tuples?',
        options: [
          '`items, prices = zip(*records)`',
          '`items, prices = records.unzip()`',
          '`items, prices = zip(records)`',
          '`items, prices = enumerate(records)`',
        ],
        correctIndex: 0,
        explanation: '`*records` unpacks the list into separate tuple arguments `("Yam", 2500), ("Garri", 1800)` passed to `zip()`, which transposes column 0 into `items` and column 1 into `prices`.',
        hints: ['Think of `*` unpacking inside `zip(...)`.', 'Python does NOT have `.unzip()`.', '`zip(*records)` transposes rows into columns.'],
      },
      {
        id: 'p2e-m05-mcq6',
        context: 'Pharmacy Batch Code Dictionary Lookup',
        prompt: 'Which expression cleanly builds `{"M01": "Vitamin", "M02": "Zinc"}` from `codes = ["M01", "M02"]` and `names = ["Vitamin", "Zinc"]`?',
        options: [
          '`dict(zip(codes, names))`',
          '`zip(dict(codes, names))`',
          '`{codes: names}`',
          '`dict(enumerate(codes, names))`',
        ],
        correctIndex: 0,
        explanation: '`zip(codes, names)` emits `(code, name)` 2-tuples, which `dict(...)` converts straight into a key-value dictionary.',
        hints: ['`dict()` accepts an iterable of `(key, value)` pairs.', 'What produces `(code, name)` pairs?', '`dict(zip(codes, names))`.'],
      },
      {
        id: 'p2e-m05-mcq7',
        context: 'Choir Roster Combine Enumerate & Zip',
        prompt: 'Look at `for pos, (name, voice) in enumerate(zip(names, voices), start=1):`. Why MUST `(name, voice)` be parenthesised?',
        options: [
          '`enumerate(zip(...))` yields a nested `(pos, (name, voice))` tuple; omitting inner brackets would try to unpack 3 top-level items',
          'Python forbids strings without extra brackets inside `enumerate`',
          'Parentheses turn `name` and `voice` into a mutable list',
          'Without brackets `pos` becomes `0`',
        ],
        correctIndex: 0,
        explanation: 'Every element produced by `enumerate(zip(...))` is a 2-tuple `(index, (left, right))`, so the target must use matching nested unpacking `pos, (name, voice)`.',
        hints: ['Count top-level items emitted by `enumerate`.', 'Item 0 is `pos`; item 1 is the pair from `zip`.', 'Inner brackets unpack that pair.'],
      },
      {
        id: 'p2e-m05-mcq8',
        context: 'Poultry Coop Padded Report (`zip_longest`)',
        prompt: 'With `from itertools import zip_longest`, what does `list(zip_longest(["A", "B", "C"], [10], fillvalue=0))` produce?',
        options: [
          '[("A", 10), ("B", 0), ("C", 0)]',
          '[("A", 10)]',
          '[("A", 10), ("B", None), ("C", None)]',
          'Raises ValueError',
        ],
        correctIndex: 0,
        explanation: '`itertools.zip_longest` continues until the longest iterable finishes, substituting `fillvalue=0` for exhausted shorter inputs.',
        hints: ['Does `zip_longest` stop at shortest or longest?', 'Default padding is `None`, overridden here with `fillvalue=0`.', 'Check length 3 with zeros.'],
      },
      {
        id: 'p2e-m05-mcq9',
        context: 'Parallel Sort by Score Without Breaking Order',
        prompt: 'Given `athletes = ["Kemi", "Tobi", "Sadiq"]` and `times = [11.8, 10.9, 11.2]`, how do you sort athletes fastest-first?',
        options: [
          '`[a for _, a in sorted(zip(times, athletes))]`',
          '`sorted(athletes)`',
          '`sorted(zip(athletes, times))`',
          '`list(enumerate(athletes))`',
        ],
        correctIndex: 0,
        explanation: 'Putting `times` FIRST in `zip(times, athletes)` makes `sorted()` compare float times first, carrying each athlete alongside cleanly.',
        hints: ['Tuple sorting compares index 0 first!', 'Which iterable should go first inside `zip(...)`?', '`zip(times, athletes)` sorts by `times`.'],
      },
      {
        id: 'p2e-m05-mcq10',
        context: 'Manual Indexing Replacement',
        prompt: 'Why is `for i, val in enumerate(rows):` preferred over `for i in range(len(rows)): val = rows[i]`?',
        options: [
          'It works on any iterable (even generators without `len()`), avoids off-by-one indexing, and reads clearly',
          '`range(len(rows))` starts at 1 instead of 0',
          '`enumerate()` mutates `rows` faster',
          '`range(len(rows))` cannot be used with `for` in Python 3',
        ],
        correctIndex: 0,
        explanation: '`enumerate()` directly yields `(index, value)` cleanly, avoids repeated `rows[i]` indexing noise, and works even on single-pass iterators that lack `len()`.',
        hints: ['Does a generator support `len()` or `[i]`?', '`enumerate` avoids `[i]` lookups.', 'Cleaner and more general!'],
      },
      {
        id: 'p2e-m05-mcq11',
        context: 'Cinema Screenings Pair Check',
        prompt: 'What does `enumerate(items, 5)` set the first index to?',
        options: ['5', '4', '0', '5 * len(items)'],
        correctIndex: 0,
        explanation: 'The second positional argument to `enumerate(iterable, start=0)` sets `start`, so `enumerate(items, 5)` counts `5, 6, 7...`.',
        hints: ['Check signature `enumerate(iterable, start=0)`.', 'Positional `5` passes `start=5`.', 'Starts counting at `5`.'],
      },
      {
        id: 'p2e-m05-mcq12',
        context: 'Column Transposition with `zip`',
        prompt: 'What does `list(zip(*[[1, 2], [3, 4]]))` return?',
        options: ['[(1, 3), (2, 4)]', '[(1, 2), (3, 4)]', '[1, 2, 3, 4]', '[(1, 4), (2, 3)]'],
        correctIndex: 0,
        explanation: '`*` passes `[1, 2]` and `[3, 4]` as two separate rows into `zip()`, pairing column 0 (`1, 3`) and column 1 (`2, 4`).',
        hints: ['Transposes 2 rows into 2 columns.', 'Column 0 holds 1 and 3.', 'Result contains `(1, 3)` and `(2, 4)`.'],
      },
    ],
    theory: [
      {
        id: 'p2e-m05-th1',
        context: 'School Bus Route Numbering Audit',
        prompt: 'Explain why `enumerate(stops, start=1)` is considered more Pythonic than `for i in range(len(stops)):`.',
        keyPoints: ['Eliminates noisy `stops[i]` index lookups and manual `+ 1` arithmetic.', 'Works with all iterables (including sets, files, and generators that have no `len()`).', 'Self-documenting `(number, item)` variable unpacking.'],
        modelAnswer: '`enumerate(stops, start=1)` gives both the human-readable position and the element in one clean unpacking, removes error-prone `stops[i]` lookups, and still works on files or generators that do not support `len()` or indexing.',
        hints: ['Think about iterables without `len()`.', 'Compare readability of `i, stop` vs `stops[i]`.', 'Mention `start=1` convenience.'],
      },
      {
        id: 'p2e-m05-th2',
        context: 'Weather Station Parallel Sensor Lengths',
        prompt: 'Contrast default `zip(a, b)`, `zip(a, b, strict=True)`, and `itertools.zip_longest(a, b, fillvalue=...)`.',
        keyPoints: ['Default `zip` silently stops at the shortest iterable.', '`strict=True` raises `ValueError` if lengths do not match.', '`zip_longest` runs to the longest iterable and fills missing slots with `fillvalue`.'],
        modelAnswer: 'Default `zip()` stops when the shortest input runs out, `zip(..., strict=True)` enforces equal lengths by raising `ValueError` on mismatch, and `itertools.zip_longest` processes up to the longest input by inserting a configurable `fillvalue` (default `None`) for shorter inputs.',
        hints: ['Three strategies for unequal lengths.', 'Truncate vs crash vs pad.', 'Name `strict=True` and `zip_longest`.'],
      },
      {
        id: 'p2e-m05-th3',
        context: 'Solar Inverter Reading Pipeline Reuse',
        prompt: 'Explain what "lazy iterator" means for `zip()` and `enumerate()`, and why saving `list(z)` prevents silent empty loops.',
        keyPoints: ['`zip` and `enumerate` generate pairs on demand one at a time without copying all inputs in memory.', 'Once iterated once, the iterator is exhausted and yields nothing more.', 'Assign `cached = list(zip(a, b))` if multiple passes or `len()` are needed.'],
        modelAnswer: '`zip()` and `enumerate()` return lazy iterators that compute pairs only as requested, saving memory on huge datasets. Because an iterator can only be consumed once, converting it with `list(z)` once exhausts it; store `cached = list(z)` if you need to inspect or loop over it multiple times.',
        hints: ['Memory efficiency vs one-shot consumption.', 'What happens on the 2nd pass over `zip(...)`?', 'When should you wrap with `list()`?'],
      },
      {
        id: 'p2e-m05-th4',
        context: 'Farm Ledger Matrix Transposition',
        prompt: 'Explain step by step how `cols = list(zip(*matrix))` transposes rows into columns.',
        keyPoints: ['`*matrix` unpacks each row list as a separate argument to `zip()`.', '`zip()` then steps across all row arguments simultaneously.', 'Tuple `i` collects element `i` from every row, forming column `i`.'],
        modelAnswer: 'The `*` operator unpacks `matrix` so each row becomes a separate positional argument to `zip(row0, row1, row2)`. `zip` then groups the 0th elements from each row into column 0, the 1st elements into column 1, and so on.',
        hints: ['Write out `zip(row0, row1)` after `*`.', 'What does `zip` pair first?', 'Rows flip cleanly into columns.'],
      },
      {
        id: 'p2e-m05-th5',
        context: 'Airline Flight Boarding Rank Sort',
        prompt: 'Show how combining `zip()` and `sorted()` sorts one list using keys from a second parallel list.',
        keyPoints: ['`zip(keys, values)` puts the sort criterion first in each tuple.', '`sorted(...)` compares tuples starting at index 0 (`keys`).', 'Unpack or comprehend `[v for _, v in sorted(zip(keys, values))]` to extract reordered values.'],
        modelAnswer: 'Pair the sort values first via `zip(priorities, names)` so `sorted()` orders pairs by priority while keeping each name attached. A comprehension `[n for _, n in sorted(zip(priorities, names))]` then extracts the reordered names cleanly.',
        hints: ['Which list must go first in `zip(...)`?', 'Why does tuple comparison work here?', 'How do you drop keys afterward?'],
      },
    ],
    coding: [
      {
        id: 'p2e-m05-code1',
        context: 'Choir Soloist Lineup Numbering',
        title: '1-Based Numbered Labels via `enumerate`',
        prompt: 'Use `enumerate(singers, start=1)` to build `["1. Bimbo", "2. Kola", "3. Zuri"]` and print the list.',
        starterCode: `singers = ["Bimbo", "Kola", "Zuri"]
# Build numbered list using enumerate(..., start=1)
`,
        expectedOutput: "['1. Bimbo', '2. Kola', '3. Zuri']",
        hint: '`out = [f"{i}. {s}" for i, s in enumerate(singers, start=1)]; print(out)`.',
        hints: ['Pass `start=1` to `enumerate`.', 'Format with `f"{i}. {s}"`.', 'Print resulting list.'],
      },
      {
        id: 'p2e-m05-code2',
        context: 'Pharmacy Price & Stock Lookup Dict',
        title: 'Build Dictionary with `dict(zip(...))`',
        prompt: 'Combine `drugs = ["ORS", "Zinc"]` and `prices = [250, 400]` using `dict(zip(...))` and print the dict.',
        starterCode: `drugs = ["ORS", "Zinc"]
prices = [250, 400]
# Create dict using zip and print it
`,
        expectedOutput: "{'ORS': 250, 'Zinc': 400}",
        hint: '`print(dict(zip(drugs, prices)))`.',
        hints: ['Call `zip(drugs, prices)`.', 'Wrap with `dict(...)`.', 'Print directly.'],
      },
      {
        id: 'p2e-m05-code3',
        context: 'Logistics Manifest Unzip',
        title: 'Unzip Pairs with `zip(*pairs)`',
        prompt: 'Unzip `pairs = [("Kano", 3), ("Enugu", 5)]` into `cities, loads` and print `f"{list(cities)}|{sum(loads)}"`.',
        starterCode: `pairs = [("Kano", 3), ("Enugu", 5)]
# Unzip using zip(*pairs)
`,
        expectedOutput: "['Kano', 'Enugu']|8",
        hint: '`cities, loads = zip(*pairs)`.',
        hints: ['Pass `*pairs` into `zip(...)`.', 'Unpack into `cities, loads`.', 'Convert `cities` to list and sum `loads`.'],
      },
      {
        id: 'p2e-m05-code4',
        context: 'Parallel Race Times Sort',
        title: 'Sort Names by Parallel Scores',
        prompt: 'Given `names = ["Tolu", "Ife", "Daro"]` and `pts = [72, 95, 81]`, print names ranked highest score first.',
        starterCode: `names = ["Tolu", "Ife", "Daro"]
pts = [72, 95, 81]
# Pair (pts, names), sort reverse=True, and print ordered names
`,
        expectedOutput: "['Ife', 'Daro', 'Tolu']",
        hint: '`ranked = [n for _, n in sorted(zip(pts, names), reverse=True)]`.',
        hints: ['Put `pts` first in `zip(pts, names)`.', 'Pass `reverse=True` to `sorted(...)`.', 'Keep only `n`.'],
      },
      {
        id: 'p2e-m05-code5',
        context: 'Poultry Coop Padded Feeding Sheet',
        title: 'Pad Unequal Lists with `zip_longest`',
        prompt: 'Import `zip_longest` from `itertools` and pair `["Pen1", "Pen2", "Pen3"]` with `[14, 18]` using `fillvalue=0`, then print the list.',
        starterCode: `from itertools import zip_longest
pens = ["Pen1", "Pen2", "Pen3"]
eggs = [14, 18]
# Use zip_longest with fillvalue=0 and print list
`,
        expectedOutput: "[('Pen1', 14), ('Pen2', 18), ('Pen3', 0)]",
        hint: '`print(list(zip_longest(pens, eggs, fillvalue=0)))`.',
        hints: ['Call `zip_longest(pens, eggs, fillvalue=0)`.', 'Wrap with `list(...)`.', 'Print result.'],
      },
      {
        id: 'p2e-m05-code6',
        context: 'Cinema Podium Enumerate + Zip',
        title: 'Combine `enumerate` & `zip` Together',
        prompt: 'Loop `for rank, (film, votes) in enumerate(zip(["Koto", "Rise"], [92, 85]), start=1):` and join lines `f"#{rank} {film}:{votes}"` with `"; "`.',
        starterCode: `films = ["Koto", "Rise"]
votes = [92, 85]
lines = []
# Combine enumerate + zip neatly
`,
        expectedOutput: '#1 Koto:92; #2 Rise:85',
        hint: '`for rank, (film, v) in enumerate(zip(films, votes), start=1):`.',
        hints: ['Remember inner brackets around `(film, v)`.', 'Append `f"#{rank} {film}:{v}"`.', 'Print `"; ".join(lines)`.'],
      },
    ],
    debugging: [
      {
        id: 'p2e-m05-dbg1',
        context: 'Solar Output Second-Read Empty Bug',
        title: 'Fix Exhausted Lazy `zip` Iterator',
        prompt: 'Store `rows = list(zip(days, kwh))` so both `len(rows)` and `rows[0]` work cleanly and print `"2 Mon:14"`.',
        buggyCode: `days = ["Mon", "Tue"]
kwh = [14, 18]
rows = zip(days, kwh)
n = len(list(rows))
first = list(rows)
print(n, f"{first[0][0]}:{first[0][1]}")`,
        expectedOutput: '2 Mon:14',
        hint: 'Materialise `rows = list(zip(days, kwh))` once on line 3.',
        hints: ['`list(rows)` on line 4 emptied `rows`.', 'Line 5 became `[]`, crashing `first[0]`.', 'Wrap `zip(...)` in `list(...)` upfront.'],
      },
      {
        id: 'p2e-m05-dbg2',
        context: 'Hospital Ward Strict Length Trap',
        title: 'Fix Truncated `zip` Silently Dropping Patient',
        prompt: 'Add `"Ward C"` to `wards` so `zip(..., strict=True)` succeeds and prints `3`.',
        tracebackPreview: 'ValueError: zip() argument 2 is shorter than argument 1',
        buggyCode: `patients = ["Amaka", "Sadiq", "Bola"]
wards = ["Ward A", "Ward B"]
paired = list(zip(patients, wards, strict=True))
print(len(paired))`,
        expectedOutput: '3',
        hint: 'Add `"Ward C"` to `wards`.',
        hints: ['`strict=True` caught the missing 3rd ward!', 'Add a 3rd entry `"Ward C"` to `wards`.', 'Verify length prints `3`.'],
      },
      {
        id: 'p2e-m05-dbg3',
        context: 'Unzipping Missing Star Bug',
        title: 'Fix Missing `*` in `zip(pairs)`',
        prompt: 'Add `*` inside `zip(*pairs)` so unzipping prints `"2 (\'Rice\', \'Beans\')"`.',
        buggyCode: `pairs = [("Rice", 1200), ("Beans", 900)]
items = list(zip(pairs))
print(len(items), items[0])`,
        expectedOutput: "2 ('Rice', 'Beans')",
        hint: 'Change `zip(pairs)` to `zip(*pairs)`.',
        hints: ['Without `*`, `zip` wraps each tuple as a 1-tuple.', 'Add `*` before `pairs`.', 'Element 0 is now `("Rice", "Beans")`.'],
      },
      {
        id: 'p2e-m05-dbg4',
        context: 'Broadcast Roster Nesting Syntax Bug',
        title: 'Fix Unpacking `enumerate(zip(...))`',
        prompt: 'Add parentheses around `(host, slot)` in the `for` header so `"1-Tobi@AM 2-Efe@PM"` prints.',
        tracebackPreview: 'ValueError: not enough values to unpack (expected 3, got 2)',
        buggyCode: `hosts = ["Tobi", "Efe"]
slots = ["AM", "PM"]
out = []
for i, host, slot in enumerate(zip(hosts, slots), start=1):
    out.append(f"{i}-{host}@{slot}")
print(" ".join(out))`,
        expectedOutput: '1-Tobi@AM 2-Efe@PM',
        hint: 'Change `i, host, slot` to `i, (host, slot)`.',
        hints: ['`enumerate` yields 2 items: `i` and `(host, slot)`.', 'Group `(host, slot)` with parentheses.', 'Run and verify output.'],
      },
    ],
  },
];
