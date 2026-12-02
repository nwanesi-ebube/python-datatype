import { LessonDefinition } from '../../types/lab';

export const P2_M05_LESSONS: LessonDefinition[] = [
  {
    id: 'p2-m05-1',
    moduleId: 'p2-m05-enumerate-zip',
    number: '2.5a',
    title: 'enumerate(items, start=) vs Manual range(len()) Counters',
    subtitle: 'Numbering class registers, leaderboard ranks, and cleaner index-value loops',
    scenarioTitle: 'JSS3 Class Register Numbering',
    sceneType: 'p2-enumerate-register',
    refresherLinks: [
      { label: 'range(), enumerate & zip Intro', lessonId: 'd3-4-range-enumerate-zip' },
      { label: 'For Loops Over Lists', lessonId: 'p2-m02-2' },
    ],
    starterCode: `# enumerate() gives both the position AND the item cleanly
runners = ["Amina", "Chidi", "Ngozi", "Tunde"]

print("--- Using enumerate(start=1) ---")
for rank, name in enumerate(runners, start=1):
    medal = "Gold" if rank == 1 else ("Silver" if rank == 2 else "Runner")
    print(f"#{rank}: {name} ({medal})")

# Convert to a numbered list when inspecting at a glance
numbered = list(enumerate(runners, start=1))
print("Pairs:", numbered)`,
    predict: {
      prompt: 'What does list(enumerate(["Yam", "Rice"], start=1)) return?',
      options: [
        '[(1, "Yam"), (2, "Rice")]',
        '[(0, "Yam"), (1, "Rice")]',
        '["Yam", "Rice"]',
        '{1: "Yam", 2: "Rice"}',
      ],
      correctIndex: 0,
      explanation:
        'enumerate(iterable, start=1) yields (index, item) tuples starting from 1 instead of 0.',
    },
    realLifeUses: [
      {
        context: 'School Attendance & Seat Maps',
        title: '1-based human numbering for printed registers',
        description:
          'Passing start=1 numbers students 1, 2, 3 instead of awkwardly starting a class roll call at #0.',
      },
      {
        context: 'Sports Podiums & Leaderboards',
        title: 'Pairing rank positions with sorted athlete names',
        description:
          'After sorting runners by fastest time, enumerate(..., start=1) attaches 1st, 2nd, and 3rd places directly.',
      },
      {
        context: 'Error Reporting & File Lines',
        title: 'Tracking exact line numbers while scanning text',
        description:
          'for line_no, text in enumerate(lines, start=1): makes debugging messages point straight to the matching line.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m05-m1',
        title: 'Unpacking enumerate in the wrong order (item, idx instead of idx, item)',
        badCode: `snacks = ["Pie", "Buns"]\nfor snack, num in enumerate(snacks, 1):\n    print(num, snack)`,
        errorLabel: 'Logic Bug',
        explanation:
          'enumerate always puts the NUMBER first and the VALUE second: for num, snack in enumerate(...).',
        fixedCode: `snacks = ["Pie", "Buns"]\nfor num, snack in enumerate(snacks, 1):\n    print(num, snack)`,
      },
      {
        id: 'p2-m05-m2',
        title: 'Writing verbose range(len(items)) when you want both index and item',
        badCode: `items = ["Pen", "Book"]\nfor i in range(len(items)):\n    print(i + 1, items[i])`,
        errorLabel: 'Non-Pythonic Style',
        explanation:
          'Manual indexing with items[i] is harder to read and breaks on sets or generators. Use enumerate(items, start=1) instead.',
        fixedCode: `items = ["Pen", "Book"]\nfor pos, item in enumerate(items, start=1):\n    print(pos, item)`,
      },
    ],
    conceptsCounted: ['enumerate-start', 'enumerate-vs-range-len'],
  },
  {
    id: 'p2-m05-2',
    moduleId: 'p2-m05-enumerate-zip',
    number: '2.5b',
    title: 'zip(), Unequal Lengths, strict=True, zip_longest & dict(zip())',
    subtitle: 'Locking parallel lists together like a zipper and combining enumerate(zip(...))',
    scenarioTitle: 'Learner Name + Score Zipper Joiner',
    sceneType: 'p2-zipper-pairs',
    refresherLinks: [
      { label: 'Dictionaries & Key-Value Pairs', lessonId: 'd4-1-dict-records' },
    ],
    starterCode: `from itertools import zip_longest

students = ["Ada", "Bola", "Chidi", "Damilola"]
scores = [88, 94, 79]  # Notice: only 3 scores!

# Default zip() stops at the shortest list (Damilola is left out)
print("Default zip:", list(zip(students, scores)))

# zip_longest fills missing slots cleanly
full_register = list(zip_longest(students, scores, fillvalue="Absent"))
print("With zip_longest:", full_register)

# Build a lookup dictionary cleanly from equal lists
grades = dict(zip(["Ada", "Bola", "Chidi"], scores))
print("Dict from zip:", grades)

# Combine enumerate and zip with nested unpacking
for seat, (name, mark) in enumerate(zip(["Ada", "Bola", "Chidi"], scores), start=1):
    print(f"Seat {seat}: {name} -> {mark}%")`,
    predict: {
      prompt: 'What happens when you call list(zip(["Ada", "Bola", "Chidi"], [88, 94], strict=True))?',
      options: [
        'Python raises a ValueError because the two lists have different lengths',
        'Python silently drops "Chidi" and returns 2 pairs',
        'Python pads the second list with None',
        'Python raises an IndexError on the third step',
      ],
      correctIndex: 0,
      explanation:
        'Without strict=True, zip() silently stops at the shortest input. Adding strict=True tells Python to raise ValueError if any input ends earlier than the others.',
    },
    realLifeUses: [
      {
        context: 'School Marks & Spreadsheets',
        title: 'Combining separate columns into rows',
        description:
          'zip(names, maths, english) stitches parallel spreadsheet columns into per-student rows without manual index lookups.',
      },
      {
        context: 'CSV Header Mapping',
        title: 'Converting headers + row values with dict(zip())',
        description:
          'dict(zip(columns, row)) turns CSV headers ["name", "price"] and row ["Yam", 1200] into {"name": "Yam", "price": 1200}.',
      },
      {
        context: 'Data Validation Pipelines',
        title: 'Catching dropped rows early with strict=True',
        description:
          'Passing strict=True prevents subtle silent bugs if a student list has 31 names but the marks list only has 30.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m05-m3',
        title: 'Forgetting parentheses around (name, score) in enumerate(zip(...))',
        badCode: `names = ["Ada", "Bola"]\nmarks = [90, 85]\nfor pos, name, mark in enumerate(zip(names, marks), 1):\n    print(pos, name, mark)`,
        errorLabel: 'ValueError',
        explanation:
          'enumerate(zip(...)) yields a 2-tuple: (pos, (name, mark)). Add parentheses to unpack the inner tuple cleanly: for pos, (name, mark) in ...',
        fixedCode: `names = ["Ada", "Bola"]\nmarks = [90, 85]\nfor pos, (name, mark) in enumerate(zip(names, marks), 1):\n    print(pos, name, mark)`,
      },
      {
        id: 'p2-m05-m4',
        title: 'Overlooking unequal lengths when strict=True is needed',
        badCode: `names = ["Ada", "Bola", "Tunde"]\nfees = [50000, 50000]\nprint(dict(zip(names, fees)))`,
        errorLabel: 'Silent Data Drop',
        explanation:
          'Tunde was silently dropped because fees only had 2 entries! Pass strict=True whenever lists must stay the exact same length.',
        fixedCode: `names = ["Ada", "Bola", "Tunde"]\nfees = [50000, 50000, 45000]\nprint(dict(zip(names, fees, strict=True)))`,
      },
    ],
    conceptsCounted: ['zip-parallel', 'zip-strict', 'zip-longest', 'dict-zip', 'enumerate-zip-combo'],
  },
  {
    id: 'p2-m05-3',
    moduleId: 'p2-m05-enumerate-zip',
    number: '2.5c',
    title: 'Unzipping with zip(*pairs), Parallel Sorting & One-Shot Lazy Iterators',
    subtitle: 'Reversing zip with *, sorting names by scores, and why zip() / enumerate() exhaust after one loop',
    scenarioTitle: 'Unzipping Pairs & One-Shot Iterator Exhaustion',
    sceneType: 'p2-zip-advanced',
    refresherLinks: [
      { label: 'Packing with *args', lessonId: 'p2-m04-2' },
      { label: 'lambda Key Sorting', lessonId: 'p2-m03-4' },
    ],
    starterCode: `# 1. Sort one list by another using zip + sorted
names = ["Ada", "Bola", "Chidi"]
scores = [74, 95, 86]

ranked_pairs = sorted(zip(scores, names), reverse=True)
print("Ranked (score, name):", ranked_pairs)

# 2. Unzip pairs back into two separate tuples with zip(*pairs)
sorted_scores, sorted_names = zip(*ranked_pairs)
print("Top names:", list(sorted_names))

# 3. Lazy iterator exhaustion: zip() runs out after ONE pass!
zipper = zip(names, scores)
print("Pass 1:", list(zipper))
print("Pass 2 (exhausted!):", list(zipper))`,
    predict: {
      prompt: 'After running z = zip(["a", "b"], [1, 2]) and calling list(z) once, what does a SECOND list(z) return?',
      options: [
        '[] (empty list) — z is a lazy one-shot iterator and already drained all items on Pass 1',
        '[("a", 1), ("b", 2)] again',
        'ValueError: iterator already consumed',
        'None',
      ],
      correctIndex: 0,
      explanation:
        'Both zip() and enumerate() return lazy one-shot iterators. Once you consume them (with list(), dict(), or a for loop), there are no items left — save list(zip(...)) if you need multiple passes.',
    },
    realLifeUses: [
      {
        context: 'Exam Results Ranking',
        title: 'Sorting student names by their marks',
        description:
          'Zipping (score, name) puts scores first so sorted(..., reverse=True) ranks highest marks at the top, then zip(*...) separates the columns again.',
      },
      {
        context: 'Memory-Friendly Streaming',
        title: 'Avoiding giant intermediate lists on large files',
        description:
          'Because zip() and enumerate() yield one pair at a time instead of pre-building a list, they use tiny constant memory.',
      },
      {
        context: 'Chart Data Preparation',
        title: 'Unzipping (x, y) coordinates into x_vals and y_vals',
        description:
          'xs, ys = zip(*points) splits plotted coordinate tuples cleanly into X and Y series for charts.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m05-m5',
        title: 'Re-using a zip() or enumerate() object twice expecting the same data',
        badCode: `z = zip(["A", "B"], [10, 20])\nfirst_pass = dict(z)\nsecond_pass = list(z)\nprint("First:", first_pass, "| Second:", second_pass)`,
        errorLabel: 'Exhausted Iterator Bug',
        explanation:
          'dict(z) drains every item out of z, leaving second_pass empty []! Convert to a tuple/list once with pairs = list(zip(...)) if you need it twice.',
        fixedCode: `pairs = list(zip(["A", "B"], [10, 20]))\nfirst_pass = dict(pairs)\nsecond_pass = list(pairs)\nprint("First:", first_pass, "| Second:", second_pass)`,
      },
      {
        id: 'p2-m05-m6',
        title: 'Calling zip(pairs) without the * unpack operator when unzipping',
        badCode: `pairs = [("Ada", 90), ("Bola", 85)]\nprint(list(zip(pairs)))`,
        errorLabel: 'Missing * Unpack',
        explanation:
          'Without *, zip(pairs) treats pairs as ONE sequence of 2 items instead of unpacking each tuple as separate arguments. Use zip(*pairs).',
        fixedCode: `pairs = [("Ada", 90), ("Bola", 85)]\nnames, scores = zip(*pairs)\nprint(list(names), list(scores))`,
      },
    ],
    conceptsCounted: ['unzip-star', 'sort-parallel-lists', 'lazy-iterator-exhaustion'],
  },
];
