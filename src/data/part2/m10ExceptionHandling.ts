import { LessonDefinition } from '../../types/lab';

export const P2_M10_LESSONS: LessonDefinition[] = [
  {
    id: 'p2-m10-1',
    moduleId: 'p2-m10-exception-handling',
    number: '2.10a',
    title: 'try / except / else / finally — The Safety Net Performer',
    subtitle: 'Catching specific exceptions cleanly with as e, running else only on success, and always cleaning up in finally',
    scenarioTitle: 'School Charter Fare Splitter Safety Net',
    sceneType: 'p2-safety-net',
    refresherLinks: [
      { label: 'Conversion Errors', moduleId: 'module-c' },
      { label: 'Conditionals & Guards', lessonId: 'p2-m01-1' },
    ],
    starterCode: `def split_bus_fare(total_naira, raw_passengers):
    print("--- Calculating Bus Share ---")
    try:
        count = int(raw_passengers)
        per_person = total_naira / count
    except ValueError as err:
        print(f"[Caught ValueError] '{raw_passengers}' is not a whole number ({err})")
    except ZeroDivisionError:
        print("[Caught ZeroDivisionError] Need at least 1 passenger!")
    else:
        print(f"Success! Each passenger pays ₦{round(per_person, 2)}")
    finally:
        print("Closed trip ledger safely.")

split_bus_fare(12000, "abc")
split_bus_fare(12000, "0")
split_bus_fare(12000, "6")`,
    predict: {
      prompt: 'When does the `else:` block attached to a `try / except / else / finally` statement run?',
      options: [
        'ONLY when the `try` block finishes with zero exceptions, right before `finally` runs',
        'ONLY when an `except` block catches an error',
        'Every time, even if an exception occurred',
        'Never — `else` is only valid after `if` or `for`',
      ],
      correctIndex: 0,
      explanation:
        'Putting success-only follow-up code inside `else:` keeps your `try:` block small and avoids accidentally catching unrelated errors from later lines. `finally:` ALWAYS executes whether an error occurred or not!',
    },
    realLifeUses: [
      {
        context: 'School-Fees Payment Portals',
        title: 'Distinguishing invalid text from zero denominators',
        description:
          'Separate `except ValueError` and `except ZeroDivisionError` (or group with `except (ValueError, TypeError) as e:`) so users get exact, helpful guidance.',
      },
      {
        context: 'Resource & Ledger Cleanup',
        title: 'Using finally to release locks or save audit status',
        description:
          'Closing database cursors, resetting temporary buttons, or printing audit footers in `finally` ensures cleanup never gets skipped.',
      },
      {
        context: 'Keeping try Blocks Minimal',
        title: 'Using else for post-conversion work',
        description:
          'Keep only the risky conversion inside `try:` and move formatting or display inside `else:`.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m10-m1',
        title: 'Putting a broad except Exception BEFORE specific exceptions',
        badCode: `try:\n    x = 10 / 0\nexcept Exception:\n    print("Generic catch")\nexcept ZeroDivisionError:\n    print("Never reached!")`,
        errorLabel: 'Shadowed Handler (Dead except)',
        explanation:
          'Python checks `except` clauses top-to-bottom and picks the FIRST match. Put the most specific child exception (`ZeroDivisionError`) above general ones (`Exception`).',
        fixedCode: `try:\n    x = 10 / 0\nexcept ZeroDivisionError:\n    print("Specific: division by zero!")\nexcept Exception as e:\n    print("Other error:", e)`,
      },
    ],
    conceptsCounted: ['try-except-else-finally', 'specific-except', 'except-as-e'],
  },
  {
    id: 'p2-m10-2',
    moduleId: 'p2-m10-exception-handling',
    number: '2.10b',
    title: 'Exception Hierarchy Tree, raise, Re-raise & Custom Exceptions',
    subtitle: 'Understanding BaseException inheritance and raising domain-clear custom errors like LowFundsError',
    scenarioTitle: 'ATM Withdrawal Custom Exception Guard',
    sceneType: 'p2-exception-hierarchy',
    refresherLinks: [
      { label: 'ATM Validation Loops', lessonId: 'p2-m02-1' },
    ],
    starterCode: `class LowFundsError(Exception):
    pass

def withdraw(balance, amount):
    if amount <= 0:
        raise ValueError("Withdrawal must be positive")
    if amount > balance:
        raise LowFundsError(f"Short by ₦{amount - balance}")
    return balance - amount

wallet = 15000
for request in [5000, 20000, -100]:
    try:
        wallet = withdraw(wallet, request)
        print(f"Withdrew ₦{request} -> Balance: ₦{wallet}")
    except LowFundsError as e:
        print("ATM Alert (Custom):", e)
    except ValueError as e:
        print("Input Alert:", e)`,
    predict: {
      prompt: 'If `try` raises `ZeroDivisionError` and you write `except ArithmeticError:`, what happens?',
      options: [
        'It catches it! Because ZeroDivisionError inherits from ArithmeticError in Python’s exception hierarchy',
        'It crashes, because the names are not identical text',
        'It jumps to `else:` instead',
        'ZeroDivisionError inherits from LookupError',
      ],
      correctIndex: 0,
      explanation:
        'Exceptions form an inheritance tree: `ZeroDivisionError -> ArithmeticError -> Exception -> BaseException`, and `IndexError` / `KeyError -> LookupError`. Catching a parent catches all its children.',
    },
    realLifeUses: [
      {
        context: 'Banking & Mobile Money Apps',
        title: 'Domain-specific exceptions like LowFundsError',
        description:
          'Custom classes inheriting from `Exception` let callers catch business failures separately from Python TypeErrors.',
      },
      {
        context: 'Audit Logging + Re-raising (`raise`)',
        title: 'Recording a fault before letting higher code handle it',
        description:
          'Calling bare `raise` inside `except` logs the event locally and forwards the original traceback upward intact.',
      },
      {
        context: 'Lookup Safety',
        title: 'Catching LookupError for both lists and dicts',
        description:
          '`except LookupError:` catches both `IndexError` (lists) and `KeyError` (dicts) cleanly in one clause.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m10-m2',
        title: 'Inheriting a custom exception from nothing instead of Exception',
        badCode: `class BadFee:\n    pass\n\ntry:\n    raise BadFee()\nexcept TypeError as e:\n    print("Python rejected non-Exception:", e)`,
        errorLabel: 'TypeError on raise',
        explanation:
          'Every custom exception class MUST inherit from `Exception` (or a subclass of it) so Python allows `raise` and `except`.',
        fixedCode: `class BadFeeError(Exception):\n    pass\n\ntry:\n    raise BadFeeError("Fee cannot be negative")\nexcept BadFeeError as e:\n    print("Caught cleanly:", e)`,
      },
    ],
    conceptsCounted: ['exception-hierarchy', 'raise-custom-exception', 'reraise'],
  },
  {
    id: 'p2-m10-3',
    moduleId: 'p2-m10-exception-handling',
    number: '2.10c',
    title: 'Assertions (assert), with Cleanup & logging Basics',
    subtitle: 'Checking developer invariants with assert, guaranteeing safe cleanup with "with", and logging events cleanly',
    scenarioTitle: 'Safe Student Record Reader & Diagnostic Log',
    sceneType: 'p2-safe-patterns',
    refresherLinks: [
      { label: 'Functions & Pure Logic', lessonId: 'p2-m03-1' },
    ],
    starterCode: `import logging

logging.basicConfig(level=logging.INFO)

def average_score(scores):
    assert len(scores) > 0, "scores list must not be empty"
    return round(sum(scores) / len(scores), 1)

logging.info("Starting term audit for JSS3")
print("Class mean:", average_score([68, 82, 91]))

try:
    average_score([])
except AssertionError as e:
    logging.warning(f"Audit check stopped cleanly -> {e}")`,
    predict: {
      prompt: 'Should you use `assert` to validate untrusted student or customer input in a live production app?',
      options: [
        'No — `assert` is for developer sanity checks and can be turned off with `python -O`; use `if` + `raise ValueError` or `try/except` for user input',
        'Yes — `assert` automatically retries user input in a loop',
        'No — `assert` raises KeyError instead of AssertionError',
        'Yes — `with` cannot work unless an assert runs first',
      ],
      correctIndex: 0,
      explanation:
        'Use `assert` to catch impossible programmer assumptions during testing, and use `if ... raise ValueError(...)` or `try/except` for user input. Pair `with open(...) as f:` (covered deeply in M13) to ensure files close even if an error hits.',
    },
    realLifeUses: [
      {
        context: 'Safe File Closing with `with`',
        title: 'Automatic cleanup even when parsing crashes',
        description:
          '`with open("records.txt") as f:` acts like a built-in `try/finally` that closes the file immediately when you leave the block.',
      },
      {
        context: 'Severity-Filtered Application Logs',
        title: 'INFO, WARNING, ERROR & CRITICAL via logging',
        description:
          'Unlike print(), `logging` tags severity levels so developers can hide INFO chatter in production while keeping ERROR alerts.',
      },
      {
        context: 'Invariant Testing',
        title: 'Verifying assumptions before calculations run',
        description:
          'Writing `assert price >= 0` catches upstream calculation bugs early in development.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m10-m3',
        title: 'Adding parentheses after assert: assert (cond, "msg")',
        badCode: `x = -5\nassert (x > 0, "x must be positive")\nprint("Notice Python NEVER raised AssertionError!")`,
        errorLabel: 'Logic Trap (Tuple is Truthy!)',
        explanation:
          'Wrapping the test and message inside parentheses creates a 2-item non-empty tuple `(False, "msg")`, which is ALWAYS truthy! Omit outer parentheses: `assert x > 0, "msg"`.',
        fixedCode: `x = -5\ntry:\n    assert x > 0, "x must be positive"\nexcept AssertionError as e:\n    print("Caught properly:", e)`,
      },
    ],
    conceptsCounted: ['assert-statement', 'with-cleanup', 'logging-basics'],
  },
  {
    id: 'p2-m10-4',
    moduleId: 'p2-m10-exception-handling',
    number: '2.10d',
    title: 'Validation Loops, Retry with Limits & Never Swallowing Errors',
    subtitle: 'Building resilient retry & validation workflows without falling into bare `except: pass` traps',
    scenarioTitle: 'School-Fees Payment Retry & Safe Division Patterns',
    sceneType: 'p2-retry-pattern',
    refresherLinks: [
      { label: 'While Retry Loops', lessonId: 'p2-m02-1' },
    ],
    starterCode: `def safe_divide(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return None

# Bounded retry pattern (never infinite!)
simulated_attempts = ["bad", "0", "4500"]
max_tries = 3

for attempt_no in range(1, max_tries + 1):
    raw = simulated_attempts[attempt_no - 1]
    try:
        fee = int(raw)
        if fee <= 0:
            raise ValueError("Fee must be greater than ₦0")
        print(f"Attempt {attempt_no}: Paid ₦{fee} cleanly!")
        break
    except ValueError as e:
        print(f"Attempt {attempt_no} failed: {e}")

print("Safe divide check:", safe_divide(100, 0))`,
    predict: {
      prompt: 'Why is writing `except: pass` (bare except + pass) dangerous in Python?',
      options: [
        'It silently hides bugs — including typos like NameError and user cancellations — making failures invisible',
        'It forces the loop to run twice per iteration',
        'Python forbids `pass` inside any `except` block',
        'It converts every exception into a string automatically',
      ],
      correctIndex: 0,
      explanation:
        'A bare `except:` catches EVERYTHING (even `KeyboardInterrupt` or typos!) and `pass` throws the clue away. Catch specific exceptions and log or report what went wrong.',
    },
    realLifeUses: [
      {
        context: 'School Portal / Payment Gateways',
        title: 'Retrying transient blips up to max_tries',
        description:
          'Limit retries to 3 attempts with a counter so flaky inputs fail loudly with a clear message instead of hanging forever.',
      },
      {
        context: 'Safe Helper Functions',
        title: 'Returning explicit None or fallback on known bad cases',
        description:
          'safe_divide(a, b) catches ZeroDivisionError specifically rather than hiding unexpected TypeErrors.',
      },
      {
        context: 'Input Validation Loops',
        title: 'Keeping while-loops friendly when users mistype',
        description:
          'Wrapping `int(input(...))` in `try/except ValueError` keeps programs running politely until valid digits arrive.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m10-m4',
        title: 'Swallowing unexpected bugs with bare except: pass',
        badCode: `items = [10, 20]\ntry:\n    # Typo 'itmes' is swallowed silently!\n    print(itmes[0])\nexcept:\n    pass\nprint("Finished... wait, nothing printed!")`,
        errorLabel: 'Silent Bug (Bare except)',
        explanation:
          'Catching everything blindly hid a `NameError` typo on `itmes`! Always name the exact expected error like `except IndexError as e:`.',
        fixedCode: `items = [10, 20]\ntry:\n    print(items[5])\nexcept IndexError as e:\n    print("Missing item handled safely:", e)`,
      },
    ],
    conceptsCounted: ['retry-with-limit', 'validation-pattern', 'bare-except-anti-pattern'],
  },
];
