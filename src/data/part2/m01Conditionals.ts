import { LessonDefinition } from '../../types/lab';

export const P2_M01_LESSONS: LessonDefinition[] = [
  {
    id: 'p2-m01-1',
    moduleId: 'p2-m01-conditionals',
    number: '2.1a',
    title: 'if, if-else, if-elif-else & Nested Decisions',
    subtitle: 'WAEC grade thresholds, mutually exclusive elif ladders & indentation blocks',
    scenarioTitle: 'WAEC Result & School-Fees Tier Calculator',
    sceneType: 'p2-waec-grader',
    refresherLinks: [
      { label: 'Booleans & Logic Gates', lessonId: 'd4-booleans-truthiness' },
      { label: 'Variables', lessonId: 'a1-what-is-a-variable' },
    ],
    starterCode: `# WAEC Grade Calculator + Nested Distinction Check
score = 78
continuous_assessment = 18

if score >= 75:
    grade = "A1"
    if continuous_assessment >= 15:
        remark = "Distinction (Honours List)"
    else:
        remark = "Excellent"
elif score >= 65:
    grade = "B2"
    remark = "Very Good"
elif score >= 50:
    grade = "C4"
    remark = "Credit"
else:
    grade = "F9"
    remark = "Needs Resit Support"

print(f"Score {score} -> Grade {grade}: {remark}")`,
    predict: {
      prompt: 'Why does Python stop checking the rest of an if-elif-else ladder as soon as one branch matches?',
      options: [
        'Each elif only runs when EVERY branch above it was False — only one branch can win',
        'Python runs every branch that is True and keeps the last answer',
        'Because else is required before every elif',
        'Indentation pauses the loop',
      ],
      correctIndex: 0,
      explanation:
        'An if / elif / else chain is mutually exclusive: the first condition that evaluates to True runs its indented block and skips all remaining elif and else branches.',
    },
    realLifeUses: [
      {
        context: 'Examination Portals (WAEC / NECO)',
        title: 'Automatic grade bands (A1 down to F9)',
        description:
          'Checking highest thresholds first (>= 75, then >= 65, then >= 50) ensures a score of 82 receives A1 rather than matching >= 50.',
      },
      {
        context: 'School Bursary Office',
        title: 'Multi-child school-fees discount tiers',
        description:
          'Families paying early or enrolling three or more children qualify for 10% or 15% fee reductions automatically.',
      },
      {
        context: 'Hospital Reception',
        title: 'Triage priority routing',
        description:
          'High-fever or emergency patients are routed straight to urgent care before routine check-ups.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m01-m1',
        title: 'Using = (assignment) instead of == (comparison)',
        badCode: `status = "paid"\nif status = "paid":\n    print("Receipt issued")`,
        errorLabel: 'SyntaxError',
        explanation:
          'A single = puts a value into a variable. Inside an if condition you must compare two values with ==.',
        fixedCode: `status = "paid"\nif status == "paid":\n    print("Receipt issued")`,
      },
      {
        id: 'p2-m01-m2',
        title: 'Checking the smallest threshold first in an elif chain',
        badCode: `score = 88\nif score >= 50:\n    grade = "C4"\nelif score >= 75:\n    grade = "A1"\nprint(grade)`,
        errorLabel: 'Logic Bug',
        explanation:
          '88 >= 50 is True immediately, so Python takes the C4 branch and skips elif score >= 75. Always test highest boundaries first or use tight ranges.',
        fixedCode: `score = 88\nif score >= 75:\n    grade = "A1"\nelif score >= 50:\n    grade = "C4"\nprint(grade)`,
      },
      {
        id: 'p2-m01-m3',
        title: 'Forgetting consistent 4-space indentation inside if',
        badCode: `fee = 25000\nif fee > 20000:\nprint("Instalment plan allowed")`,
        errorLabel: 'IndentationError',
        explanation:
          'Every line inside an if or else block must be indented by the same number of spaces (standard is 4 spaces).',
        fixedCode: `fee = 25000\nif fee > 20000:\n    print("Instalment plan allowed")`,
      },
    ],
    conceptsCounted: ['if-elif-else', 'nested-if', 'condition-order'],
  },
  {
    id: 'p2-m01-2',
    moduleId: 'p2-m01-conditionals',
    number: '2.1b',
    title: 'Chained Comparisons, Logical Operators & Short-Circuiting',
    subtitle: '0 <= score <= 100, and / or / not, and skipped right-hand checks',
    scenarioTitle: 'Microfinance Loan Eligibility Gate',
    sceneType: 'p2-logic-gates',
    refresherLinks: [
      { label: 'Float Precision', lessonId: 'd2-floats-and-precision' },
      { label: 'input() Conversion', lessonId: 'c2-converting-input' },
    ],
    starterCode: `# Microfinance Loan Gate + Chained Comparison + Short-Circuiting
age = 24
balance = 15_000
has_guarantor = True
speed_kmh = 52

# Chained comparison reads just like mathematics!
valid_age = 18 <= age <= 65
safe_speed = 0 <= speed_kmh < 60

# Short-circuit: if balance < 10_000, Python skips the right-hand check
if valid_age and balance >= 10_000 and (has_guarantor or balance >= 50_000):
    print("Loan pre-approved!")
else:
    print("Not eligible yet.")

print("Safe highway speed:", safe_speed)`,
    predict: {
      prompt: 'In (age >= 18) and (10 / 0 > 1), if age is 15, does Python raise a ZeroDivisionError?',
      options: [
        'No — Python short-circuits because age >= 18 is already False, so it never evaluates 10 / 0',
        'Yes — Python always runs every condition on the line first',
        'Yes — ZeroDivisionError happens during parsing',
        'It returns None',
      ],
      correctIndex: 0,
      explanation:
        'Python evaluates and/or left to right and stops as soon as the outcome is guaranteed. With False and ..., the overall result can only be False, so the right side is skipped completely!',
    },
    realLifeUses: [
      {
        context: 'Microfinance & Coop Societies',
        title: 'Combining age, savings & guarantor rules',
        description:
          'Chained checks like 18 <= age <= 65 let loan systems guard minimum and maximum bounds on one readable line.',
      },
      {
        context: 'Defensive Programming',
        title: 'Zero-guard before dividing with short-circuiting',
        description:
          'Writing count > 0 and total / count >= 50 safely prevents division by zero because the division never runs when count is 0.',
      },
      {
        context: 'Highway Speed Cameras',
        title: 'Normal vs warning speed bands',
        description:
          '0 <= speed < 60 distinguishes safe city driving from speeding without repeating speed twice.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m01-m4',
        title: 'Comparing a string from input() directly with an integer',
        badCode: `age_text = "22"\nif age_text >= 18:\n    print("Adult")`,
        errorLabel: 'TypeError',
        explanation:
          'input() returns str. Comparing str and int with >= raises a TypeError — convert with int() first.',
        fixedCode: `age_text = "22"\nage = int(age_text)\nif age >= 18:\n    print("Adult")`,
      },
      {
        id: 'p2-m01-m5',
        title: 'Using == on binary floats instead of math.isclose()',
        badCode: `tax = 0.1 + 0.2\nif tax == 0.3:\n    print("Exact!")\nelse:\n    print("0.1 + 0.2 is", repr(tax))`,
        errorLabel: 'Precision Trap',
        explanation:
          'Floating-point numbers can carry tiny binary tails like 0.30000000000000004. Use math.isclose(tax, 0.3).',
        fixedCode: `import math\ntax = 0.1 + 0.2\nif math.isclose(tax, 0.3):\n    print("Matched safely!")`,
      },
      {
        id: 'p2-m01-m6',
        title: 'Writing day == "Sat" or "Sun" instead of day == "Sat" or day == "Sun"',
        badCode: `day = "Mon"\nif day == "Sat" or "Sun":\n    print("Weekend!")`,
        errorLabel: 'Truthy String Bug',
        explanation:
          'Non-empty string "Sun" is always truthy, so Python reads (day == "Sat") or True! Use day in ("Sat", "Sun").',
        fixedCode: `day = "Mon"\nif day in ("Sat", "Sun"):\n    print("Weekend!")\nelse:\n    print("School day")`,
      },
    ],
    conceptsCounted: ['chained-comparison', 'short-circuit', 'logical-operators'],
  },
  {
    id: 'p2-m01-3',
    moduleId: 'p2-m01-conditionals',
    number: '2.1c',
    title: 'Truthy / Falsy Values, in, is None & Ternary Expressions',
    subtitle: 'Checking emptiness vs None cleanly and single-line conditional expressions',
    scenarioTitle: 'School Fees Waiver & Registration Check',
    sceneType: 'p2-truthy-check',
    refresherLinks: [
      { label: 'NoneType Locker', lessonId: 'd5-none-type' },
      { label: 'Booleans & Truthiness', lessonId: 'd4-booleans-truthiness' },
    ],
    starterCode: `# School Fees Discount & Optional Notes Checker
student_name = "Amaka"
score = 0                 # 0 is a real exam score, NOT missing!
scholarship_note = None   # None means "not filled yet"
fee_tags = ["early_bird", "jss3"]

# Use 'is None' (identity) to check for missing data, NOT falsiness
if scholarship_note is None:
    print("No special bursary note recorded.")

if score is not None:
    print(f"{student_name} sat the paper (score = {score}).")

# Membership check with 'in' + one-line ternary expression
has_early_discount = "early_bird" in fee_tags
fee_label = "10% Discounted Fee" if has_early_discount else "Standard Fee"
print("Plan:", fee_label)`,
    predict: {
      prompt: 'If test_score = 0, what does "if test_score is not None:" evaluate to compared to "if test_score:"?',
      options: [
        'test_score is not None is True (0 is a valid number), while if test_score: is False because 0 is falsy',
        'Both are False because 0 is always None',
        'Both are True because 0 is an integer',
        'Python raises ValueError',
      ],
      correctIndex: 0,
      explanation:
        'Using "if score:" accidentally treats a real score of 0 as missing! Always use "is None" / "is not None" to check whether a value was supplied.',
    },
    realLifeUses: [
      {
        context: 'E-Commerce Checkout',
        title: 'Checking if promo_code string is non-empty',
        description:
          'if promo_code.strip(): skips empty text boxes cleanly before looking up a discount code.',
      },
      {
        context: 'School Marks & Sensors',
        title: 'Distinguishing 0°C / 0 marks from None (missing)',
        description:
          'Weather stations and grade books check "if reading is None" so genuine 0 readings are never discarded.',
      },
      {
        context: 'Compact Status Labels',
        title: 'Ternary display formatting',
        description:
          '"Passed" if score >= 50 else "Resit" makes crisp one-line report labels.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m01-m7',
        title: 'Using if score: when 0 is a valid score',
        badCode: `score = 0\nif not score:\n    print("Student absent!")`,
        errorLabel: 'Falsy Zero Bug',
        explanation:
          '0 is falsy in Python, so "if not score:" wrongly marks someone who scored 0 as absent. Check "if score is None:".',
        fixedCode: `score = 0\nif score is None:\n    print("Student absent!")\nelse:\n    print("Recorded score:", score)`,
      },
      {
        id: 'p2-m01-m8',
        title: 'Using "is" to compare two numbers or strings instead of ==',
        badCode: `price = int("2500")\nif price is 2500:\n    print("Exact match")`,
        errorLabel: 'Identity Trap',
        explanation:
          '"is" checks if two tags point to the exact same object in memory, not whether values are equal. Use == for values and "is" only for None.',
        fixedCode: `price = int("2500")\nif price == 2500:\n    print("Value matches!")`,
      },
    ],
    conceptsCounted: ['truthy-falsy', 'is-none', 'in-operator', 'ternary'],
  },
  {
    id: 'p2-m01-4',
    moduleId: 'p2-m01-conditionals',
    number: '2.1d',
    title: 'Pattern Matching with match / case',
    subtitle: 'Structural matching, OR patterns (|), guards & wildcard case _',
    scenarioTitle: 'Smart Traffic Signal & USSD Menu Router',
    sceneType: 'p2-match-case',
    refresherLinks: [{ label: 'String Cleaning', lessonId: 'd7-str-cleaning' }],
    starterCode: `# Smart Traffic Light & Action Router (Python 3.10+)
signal = "amber"
emergency_vehicle = False

match signal:
    case "red":
        action = "STOP behind white line"
    case "amber" if emergency_vehicle:
        action = "CLEAR LANE for ambulance"
    case "amber" | "flashing_yellow":
        action = "PREPARE to stop safely"
    case "green":
        action = "PROCEED safely"
    case _:
        action = "UNKNOWN signal — proceed with caution"

print(f"Light [{signal}] -> {action}")`,
    predict: {
      prompt: 'What happens if you put "case _:" at the TOP of a match block above other cases?',
      options: [
        'case _: matches everything first, so none of the specific cases below it will ever run',
        'Python jumps to the exact text match automatically anyway',
        'Python skips case _: until last',
        'It prints every case in order',
      ],
      correctIndex: 0,
      explanation:
        'Python tests cases top to bottom and stops at the first match. Wildcard "case _:" matches anything, so it belongs at the very bottom as the default fallback.',
    },
    realLifeUses: [
      {
        context: 'Mobile Banking (*737# USSD Menus)',
        title: 'Routing numbered user choices cleanly',
        description:
          'match choice: makes command dispatch far cleaner to read than long chains of elif choice == ...',
      },
      {
        context: 'Traffic & Hardware Controllers',
        title: 'State machines with safety guards',
        description:
          'Using guards like case "amber" if emergency_vehicle: handles special overrides cleanly.',
      },
      {
        context: 'Web Servers & APIs',
        title: 'Handling HTTP status groups with |',
        description:
          'case 200 | 201: groups success statuses into one branch.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m01-m9',
        title: 'Writing "or" instead of "|" inside a case pattern',
        badCode: `cmd = "exit"\nmatch cmd:\n    case "quit" or "exit":\n        print("Bye!")`,
        errorLabel: 'SyntaxError',
        explanation:
          'Inside match/case patterns, alternatives use the vertical bar | (case "quit" | "exit":), not the keyword "or".',
        fixedCode: `cmd = "exit"\nmatch cmd:\n    case "quit" | "exit":\n        print("Bye!")`,
      },
    ],
    conceptsCounted: ['match-case', 'case-guard', 'wildcard'],
  },
];
