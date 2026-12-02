import { LessonDefinition } from '../../types/lab';

export const P2_M02_LESSONS: LessonDefinition[] = [
  {
    id: 'p2-m02-1',
    moduleId: 'p2-m02-loops',
    number: '2.2a',
    title: 'while Loops: Counters, Validation & Safety Guards',
    subtitle: 'Repeating until a condition flips, ATM 3-try counters & avoiding infinite loops',
    scenarioTitle: 'Borehole Water Tank & ATM 3-Try PIN Guard',
    sceneType: 'p2-water-tank',
    refresherLinks: [
      { label: 'ATM PIN Validation', lessonId: 'c3-input-validation' },
      { label: 'Reassignment Counter', lessonId: 'a5-reassignment-memory' },
    ],
    starterCode: `# Borehole Water Tank filling in 250-litre steps + retry counter
tank_litres = 0
capacity = 1000
pumps = 0

while tank_litres < capacity:
    pumps = pumps + 1
    tank_litres += 250
    print(f"Pump {pumps}: tank now {tank_litres}L / {capacity}L")

print("Tank full — float switch turned pump OFF!")

# Preview: ATM PIN tries remaining (countdown while loop)
tries_left = 3
while tries_left > 0:
    print("ATM waiting... tries left:", tries_left)
    tries_left -= 1`,
    predict: {
      prompt: 'When tank_litres starts at 0 and rises by 250 each time inside "while tank_litres < 1000:", what is tank_litres right after the loop ends?',
      options: [
        '1000 — on the 4th pump it hits 1000, making 1000 < 1000 False',
        '750 — it stops one step before 1000',
        '1250 — it runs one extra time',
        'It loops forever',
      ],
      correctIndex: 0,
      explanation:
        'At 750, 750 < 1000 is True, so pump #4 runs and updates tank_litres to 1000. On the next check, 1000 < 1000 is False and the loop exits cleanly.',
    },
    realLifeUses: [
      {
        context: 'ATM & Banking Apps',
        title: 'Limiting PIN retries with tries_left > 0',
        description:
          'A counter stops after 3 failed attempts so nobody can guess PINs endlessly.',
      },
      {
        context: 'Pumps & Sensors',
        title: 'Threshold control loops',
        description:
          'Pumping water while tank_litres < capacity (or cooling while temp > 25) runs only as long as needed.',
      },
      {
        context: 'Till Menus (Sentinel Loop)',
        title: 'Repeating until the user enters "quit"',
        description:
          'When you do not know ahead of time how many items a customer will buy, while choice != "quit": handles any length.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m02-m1',
        title: 'Forgetting to update the counter inside while (Infinite Loop!)',
        badCode: `step = 1\nwhile step <= 3:\n    print("Step", step)\n# Missing step += 1 freezes the program!`,
        errorLabel: 'Infinite Loop',
        explanation:
          'If nothing inside the while body brings the condition closer to False, it loops forever. Our lab safely stops infinite loops and highlights the Stop button.',
        fixedCode: `step = 1\nwhile step <= 3:\n    print("Step", step)\n    step += 1`,
      },
      {
        id: 'p2-m02-m2',
        title: 'Off-by-one confusion between < and <=',
        badCode: `n = 1\nwhile n < 5:\n    print(n)\n    n += 1\n# Prints 1, 2, 3, 4 — misses 5!`,
        errorLabel: 'Off-by-one',
        explanation:
          'Using < 5 stops before reaching 5. Use <= 5 whenever the stop number itself should be included.',
        fixedCode: `n = 1\nwhile n <= 5:\n    print(n)\n    n += 1`,
      },
    ],
    conceptsCounted: ['while-loop', 'loop-accumulator', 'infinite-loop-safety'],
  },
  {
    id: 'p2-m02-2',
    moduleId: 'p2-m02-loops',
    number: '2.2b',
    title: 'for Loops over Sequences, Dictionaries & range()',
    subtitle: 'Iterating lists, strings, dict.items(), step sizes & reverse countdowns',
    scenarioTitle: 'JSS2 Morning Roll Call & Score Ledger',
    sceneType: 'p2-roll-call',
    refresherLinks: [
      { label: 'range() Sequence', lessonId: 'd11-range-sequences' },
      { label: 'Dictionaries', lessonId: 'd12-dict-records' },
    ],
    starterCode: `# JSS2 Roll Call over a list, range(step) & dict.items()
students = ["Chidi", "Amina", "Tunde", "Ngozi"]
for name in students:
    print("Present:", name)

# Reverse countdown with negative step in range(start, stop, step)
for sec in range(6, 0, -2):
    print("Countdown:", sec)

# Looping through keys and values of a dictionary
scores = {"Maths": 84, "English": 79, "Computing": 92}
total = 0
for subject, mark in scores.items():
    total += mark
    print(f"  {subject}: {mark}")
print("Total score:", total)`,
    predict: {
      prompt: 'What numbers does list(range(2, 10, 3)) produce?',
      options: [
        '[2, 5, 8] — starts at 2, steps by 3, and stops BEFORE 10',
        '[2, 5, 8, 11]',
        '[3, 6, 9]',
        '[2, 10, 3]',
      ],
      correctIndex: 0,
      explanation:
        'range(start, stop, step) always includes start (2), adds step (2 -> 5 -> 8), and stops strictly before reaching stop (10).',
    },
    realLifeUses: [
      {
        context: 'Classroom Registers',
        title: 'Calling every student in order',
        description:
          'for student in roster: visits every item without managing manual index numbers.',
      },
      {
        context: 'Timetables & Pricing Tables',
        title: 'Dictionary iteration with .items()',
        description:
          'for item, price in prices.items(): unpacks both label and amount together on every line.',
      },
      {
        context: 'Exam Timers',
        title: 'Backwards stepping with range(10, 0, -1)',
        description:
          'Negative steps count downwards cleanly for countdown displays.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m02-m3',
        title: 'Modifying a list while looping directly over it',
        badCode: `nums = [2, 4, 6, 8]\nfor x in nums:\n    if x < 6:\n        nums.remove(x)\nprint("Skipped 4! Left:", nums)`,
        errorLabel: 'Mutation Trap',
        explanation:
          'Removing an element shifts remaining items left while the loop index advances, silently skipping "4"! Loop over a copy nums[:] or build a new list instead.',
        fixedCode: `nums = [2, 4, 6, 8]\nkept = [x for x in nums if x >= 6]\nprint("Safe result:", kept)`,
      },
    ],
    conceptsCounted: ['for-sequence', 'range-step', 'dict-items-loop'],
  },
  {
    id: 'p2-m02-3',
    moduleId: 'p2-m02-loops',
    number: '2.2c',
    title: 'break, continue, pass & Loop else',
    subtitle: 'Exiting early, skipping an item cleanly & handling "no match found" with else',
    scenarioTitle: 'Market Stall Inspection & Search Loop',
    sceneType: 'p2-loop-control',
    refresherLinks: [{ label: 'List Methods', lessonId: 'd9-list-methods' }],
    starterCode: `# Market stall search: continue skips, break stops early, else runs ONLY if no break!
stalls = ["empty", "Garri", "Tomatoes", "Yams"]
target = "Plantain"

for stall in stalls:
    if stall == "empty":
        continue       # Skip empty stall and check next one
    if stall == "Draft":
        pass           # Placeholder branch
    print("Checking:", stall)
    if stall == target:
        print(f"Found {target}!")
        break
else:
    print(f"Walked every stall — no {target} today.")`,
    predict: {
      prompt: 'When does the "else:" block attached to a "for" or "while" loop run?',
      options: [
        'ONLY when the loop finishes naturally WITHOUT hitting a break statement',
        'Whenever break runs',
        'When the loop list is empty ONLY',
        'It raises SyntaxError because else belongs only to if',
      ],
      correctIndex: 0,
      explanation:
        'Python\'s loop-else means "if no break happened". It is ideal for searches: if you break when found, else runs only when nothing matched!',
    },
    realLifeUses: [
      {
        context: 'Inventory & Record Search',
        title: 'Searching without extra "found = False" flags',
        description:
          'break exits as soon as the item appears; else handles the "not found" fallback message automatically.',
      },
      {
        context: 'Cleaning Messy Form Rows',
        title: 'Skipping blank lines with continue',
        description:
          'if not row.strip(): continue jumps cleanly to the next record.',
      },
      {
        context: 'Work-in-Progress Code',
        title: 'Temporary stubs using pass',
        description:
          'pass keeps an unfinished branch syntactically valid until you fill in its logic.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m02-m4',
        title: 'Expecting loop-else to run even after break',
        badCode: `for num in [3, 7, 9]:\n    if num == 7:\n        print("Hit 7!")\n        break\nelse:\n    print("This will NOT print because break ran.")`,
        errorLabel: 'Loop-Else Trap',
        explanation:
          'Because break jumped out of the loop at 7, Python skips the else block completely.',
        fixedCode: `for num in [3, 7, 9]:\n    if num == 7:\n        print("Hit 7!")\n        break\nprint("Runs after the loop regardless!")`,
      },
    ],
    conceptsCounted: ['break-continue-pass', 'loop-else'],
  },
  {
    id: 'p2-m02-4',
    moduleId: 'p2-m02-loops',
    number: '2.2d',
    title: 'Nested Loops: Grids, Tables & Row-by-Row Order',
    subtitle: 'Outer rows × inner columns multiplication grids and tracking independent loop counters',
    scenarioTitle: '3×4 Classroom Multiplication Grid Builder',
    sceneType: 'p2-nested-grid',
    refresherLinks: [{ label: 'print() end= & sep=', lessonId: 'b2-sep-and-end' }],
    starterCode: `# Nested loop: outer controls ROW, inner controls COLUMN
rows = 3
cols = 4

for r in range(1, rows + 1):
    row_text = ""
    for c in range(1, cols + 1):
        product = r * c
        row_text += f"{product:>3} "
    print(f"Row {r}: {row_text}")`,
    predict: {
      prompt: 'If the outer loop runs 3 times and the inner loop runs 4 times each round, how many times does product = r * c execute?',
      options: [
        '12 times (3 × 4)',
        '7 times (3 + 4)',
        '4 times',
        '3 times',
      ],
      correctIndex: 0,
      explanation:
        'For EVERY 1 step of the outer loop (Row 1, Row 2, Row 3), the inner loop runs all 4 columns from start to finish: 3 × 4 = 12 total executions.',
    },
    realLifeUses: [
      {
        context: 'Exam Hall Seating Plans',
        title: 'Assigning seats by row and column',
        description:
          'Outer loop walks row A..D while inner loop assigns desk numbers 1..8.',
      },
      {
        context: 'Timetables & Multiplication Charts',
        title: '2D grid generation',
        description:
          'Nested loops compute every intersection cell and print one clean formatted line per row.',
      },
      {
        context: 'Image & Pixel Filters',
        title: 'Visiting (y, x) coordinates',
        description:
          'Every photo filter visits rows top-to-bottom and pixels left-to-right.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m02-m5',
        title: 'Reusing the same variable name i for both loops',
        badCode: `for i in range(2):\n    for i in range(3):\n        pass\n    print("Outer i got overwritten to:", i)`,
        errorLabel: 'Shadowed Counter',
        explanation:
          'The inner loop overwrites the name "i". Always give outer and inner loops clear distinct names like r and c, or row and col.',
        fixedCode: `for r in range(2):\n    for c in range(3):\n        pass\n    print("Clean outer row r =", r)`,
      },
    ],
    conceptsCounted: ['nested-loops', 'grid-iteration'],
  },
];
