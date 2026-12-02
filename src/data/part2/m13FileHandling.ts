import { LessonDefinition } from '../../types/lab';

export const P2_M13_LESSONS: LessonDefinition[] = [
  {
    id: 'p2-m13-1',
    moduleId: 'p2-m13-file-handling',
    number: '2.13a',
    title: 'open(), File Modes, with Context Manager & Reading Lines',
    subtitle: 'Safely opening sandboxed files with encoding="utf-8", read(), readline(), readlines(), and iterating lines',
    scenarioTitle: 'Reading School Notes in the Virtual File Cabinet',
    sceneType: 'p2-file-cabinet',
    refresherLinks: [
      { label: 'with Safety Pattern', lessonId: 'p2-m10-3' },
    ],
    starterCode: `# Files live inside your browser Virtual File System (open the Files tab to inspect!)
with open("/notes.txt", "r", encoding="utf-8") as f:
    first_line = f.readline().strip()
    rest = f.read().strip()

print("Line 1:", first_line)
print("Rest:  ", rest)

# Looping line-by-line is memory friendly even for huge logs
with open("/data/students.csv", "r", encoding="utf-8") as f:
    for row_num, line in enumerate(f, start=1):
        if row_num <= 3:
            print(f"Row {row_num}: {line.strip()}")`,
    predict: {
      prompt: 'Why is `with open("/notes.txt", "r") as f:` preferred over calling `f = open(...)` without `with`?',
      options: [
        '`with` automatically calls `f.close()` when leaving the block — even if an error occurs inside',
        '`with` makes the file run twice as fast by deleting old lines',
        '`open()` without `with` cannot read text files',
        '`with` disables UTF-8 encoding automatically',
      ],
      correctIndex: 0,
      explanation:
        'A context manager (`with`) guarantees the file handle is flushed and closed cleanly as soon as the indented block finishes.',
    },
    realLifeUses: [
      {
        context: 'Term Reports & Notice Readers',
        title: 'Streaming big files line by line instead of read()',
        description:
          '`for line in f:` reads one line at a time rather than loading a 2 GB server log into RAM all at once.',
      },
      {
        context: 'International Characters (₦, Yorùbá, Igbo)',
        title: 'Specifying encoding="utf-8" explicitly',
        description:
          'Windows defaults to older codepages on some machines; passing `encoding="utf-8"` ensures `₦` and accented names never raise `UnicodeDecodeError`.',
      },
      {
        context: 'Mode Selection Safety',
        title: 'Choosing r, w, a, or x intentionally',
        description:
          '`"r"` reads, `"w"` creates OR wipes existing contents, `"a"` appends at the end, and `"x"` safely fails with `FileExistsError` if a file already exists.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m13-m1',
        title: 'Reading from a file AFTER the with block closed it',
        badCode: `with open("/notes.txt", "r") as f:\n    pass\nprint(f.read())`,
        errorLabel: 'ValueError (I/O operation on closed file)',
        explanation:
          'Once execution exits the `with` block, Python closes `f` automatically. Perform all `.read()` / `.write()` calls inside the indented block.',
        fixedCode: `with open("/notes.txt", "r") as f:\n    text = f.read().strip()\nprint(text)`,
      },
    ],
    conceptsCounted: ['open-with-modes', 'read-readline-readlines', 'utf8-encoding'],
  },
  {
    id: 'p2-m13-2',
    moduleId: 'p2-m13-file-handling',
    number: '2.13b',
    title: 'Writing, Appending & Animating the File Pointer (seek / tell)',
    subtitle: 'Understanding why "w" wipes vs "a" appends, writelines(), and bookmarking byte positions with tell() & seek()',
    scenarioTitle: 'Attendance Log & Bookmark File Pointer',
    sceneType: 'p2-file-pointer',
    refresherLinks: [
      { label: 'Loops over Files', lessonId: 'p2-m02-2' },
    ],
    starterCode: `# "w" creates or wipes /logs/attendance.log fresh
with open("/logs/attendance.log", "w", encoding="utf-8") as f:
    f.writelines(["08:00 Amaka present\\n", "08:04 Chidi present\\n"])

# "a" appends without deleting earlier entries!
with open("/logs/attendance.log", "a", encoding="utf-8") as f:
    f.write("08:12 Bola present\\n")

# File pointer bookmark: tell() reports offset, seek(0) rewinds to start
with open("/logs/attendance.log", "r", encoding="utf-8") as f:
    print("Start offset tell():", f.tell())
    first = f.readline().strip()
    print("After 1st line, tell():", f.tell(), "| read:", first)
    f.seek(0)
    print("After seek(0), tell():", f.tell(), "| lines:", len(f.readlines()))`,
    predict: {
      prompt: 'If `/logs/attendance.log` already has 10 lines and you run `open("/logs/attendance.log", "w")`, what happens to those 10 lines?',
      options: [
        'They are immediately wiped (truncated to 0 bytes)! Use `"a"` if you want to keep old lines',
        'Python automatically backs them up to `.bak`',
        'Python raises `FileExistsError`',
        'New writes go to the top while old lines stay below',
      ],
      correctIndex: 0,
      explanation:
        'Write mode `"w"` truncates existing files right when opened. Use `"a"` to append at the end, or `"x"` to avoid overwriting an existing file.',
    },
    realLifeUses: [
      {
        context: 'Audit & Attendance Logs',
        title: 'Adding events safely with append mode ("a")',
        description:
          'Server logs and daily attendance sheets open in `"a"` mode so previous records stay intact.',
      },
      {
        context: 'Multi-Pass File Scanners',
        title: 'Rewinding a file stream using seek(0)',
        description:
          'Calling `f.read()` moves the cursor to the end so a second `f.read()` returns `""`. Calling `f.seek(0)` rewinds the bookmark cleanly.',
      },
      {
        context: 'Safe New-File Exports',
        title: 'Preventing accidental overwrites with mode "x"',
        description:
          '`open(path, "x")` guarantees a brand-new report never silently erases yesterday’s saved data.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m13-m2',
        title: 'Calling f.read() twice and getting an empty string on the second call',
        badCode: `with open("/notes.txt", "r") as f:\n    first = f.read()\n    second = f.read()  # cursor is already at the end!\nprint("Second length:", len(second))`,
        errorLabel: 'Exhausted File Cursor (EOF)',
        explanation:
          'Reading advances the file pointer to the end of the file. Call `f.seek(0)` to rewind before reading again.',
        fixedCode: `with open("/notes.txt", "r") as f:\n    first = f.read()\n    f.seek(0)\n    second = f.read()\nprint("Rewound length:", len(second))`,
      },
    ],
    conceptsCounted: ['write-vs-append-x', 'seek-tell-pointer', 'writelines'],
  },
  {
    id: 'p2-m13-3',
    moduleId: 'p2-m13-file-handling',
    number: '2.13c',
    title: 'os, os.path, pathlib.Path & File Exception Handling',
    subtitle: 'Listing folders, inspecting .name/.stem/.suffix/.parent, joining paths safely, and catching FileNotFoundError',
    scenarioTitle: 'Workspace Drawer Inspector with Path & os',
    sceneType: 'p2-file-cabinet',
    refresherLinks: [
      { label: 'Exception Handling', lessonId: 'p2-m10-1' },
    ],
    starterCode: `import os
from pathlib import Path

print("Root folder items:", os.listdir("/"))
joined = os.path.join("/data", "students.csv")
print("os.path.join:", joined, "| exists?", os.path.exists(joined))

csv_path = Path("/data") / "students.csv"
print("Path parts -> name:", csv_path.name, "| stem:", csv_path.stem, "| suffix:", csv_path.suffix)
print("Parent folder:", csv_path.parent)

# Safe missing-file & directory guards
for target in ["/missing_report.txt", "/data"]:
    try:
        with open(target, "r") as f:
            print(f.read())
    except FileNotFoundError:
        print(f"Handled FileNotFoundError for {target}")
    except IsADirectoryError:
        print(f"Handled IsADirectoryError: {target} is a folder!")`,
    predict: {
      prompt: 'For `p = Path("/data/students.csv")`, what are `p.stem` and `p.suffix`?',
      options: [
        '`p.stem == "students"` and `p.suffix == ".csv"`',
        '`p.stem == "/data"` and `p.suffix == "students.csv"`',
        '`p.stem == "students.csv"` and `p.suffix == ""`',
        'A TypeError because `/` cannot join Path objects',
      ],
      correctIndex: 0,
      explanation:
        '`pathlib.Path` treats `/` as path-joining and splits any filename into `.name` (`students.csv`), `.stem` (`students`), `.suffix` (`.csv`), and `.parent` (`/data`).',
    },
    realLifeUses: [
      {
        context: 'Cross-Platform Scripts (Windows vs Linux/macOS)',
        title: 'Using pathlib / and os.path.join() instead of hardcoded slashes',
        description:
          'Windows uses `\\` while macOS/Linux use `/`. `Path("data") / "students.csv"` works cleanly on every OS.',
      },
      {
        context: 'Batch Report Organizers',
        title: 'Renaming files cleanly with .stem and .suffix',
        description:
          'Building `f"{p.stem}_graded{p.suffix}"` turns `students.csv` into `students_graded.csv` without brittle string slicing.',
      },
      {
        context: 'Graceful CLI Tools',
        title: 'Catching FileNotFoundError, FileExistsError & IsADirectoryError',
        description:
          'All three inherit from `OSError`, letting you offer friendly guidance instead of crashing.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m13-m3',
        title: 'Using open("x") on an existing file without catching FileExistsError',
        badCode: `with open("/notes.txt", "x") as f:\n    f.write("Oops")`,
        errorLabel: 'FileExistsError',
        explanation:
          'Exclusive creation mode `"x"` fails intentionally if `/notes.txt` already exists. Catch `FileExistsError` or check `Path(p).exists()`.',
        fixedCode: `try:\n    with open("/notes.txt", "x") as f:\n        f.write("Brand new")\nexcept FileExistsError:\n    print("Kept existing /notes.txt safe!")`,
      },
    ],
    conceptsCounted: ['os-path-listdir', 'pathlib-path', 'file-errors'],
  },
  {
    id: 'p2-m13-4',
    moduleId: 'p2-m13-file-handling',
    number: '2.13d',
    title: 'Structured Data: csv (reader, DictReader, DictWriter) & json',
    subtitle: 'Analysing /data/students.csv and saving/loading nested dictionaries cleanly with JSON',
    scenarioTitle: 'School Results CSV & Market Game Save JSON',
    sceneType: 'p2-file-csv-json',
    refresherLinks: [
      { label: 'Dictionaries & Keys', moduleId: 'module-d4' },
    ],
    starterCode: `import csv
import json

# 1. Read structured student marks with csv.DictReader
with open("/data/students.csv", "r", encoding="utf-8") as f:
    rows = list(csv.DictReader(f))

top_student = max(rows, key=lambda r: int(r["computer"]))
print(f"Top Computer mark: {top_student['name']} ({top_student['computer']}%)")

# 2. Write a new CSV summary using csv.DictWriter
with open("/data/honours.csv", "w", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=["name", "computer"])
    writer.writeheader()
    writer.writerows([{"name": r["name"], "computer": r["computer"]} for r in rows if int(r["computer"]) >= 88])

# 3. Save and reload game state as JSON (dict <-> JSON file)
save_state = {"player": "Ada", "naira": 24500, "day": 3, "stall": ["Yam", "Garri"]}
with open("/data/savegame.json", "w", encoding="utf-8") as f:
    json.dump(save_state, f, indent=2)

with open("/data/savegame.json", "r", encoding="utf-8") as f:
    loaded = json.load(f)
print("Reloaded save:", loaded["player"], "-> ₦" + str(loaded["naira"]))`,
    predict: {
      prompt: 'When `csv.DictReader` reads `"Amaka,SS2,88,82,94"` from `students.csv`, what Python type is `row["maths"]`?',
      options: [
        'A string `"88"` — CSV files store plain text, so convert numeric columns with `int(row["maths"])` before doing math',
        'Automatically an integer `88`',
        'A boolean `True`',
        'A float `88.0`',
      ],
      correctIndex: 0,
      explanation:
        'Unlike JSON (which preserves numbers, booleans, lists, and dicts), every cell read from a CSV file is a `str` until you convert it.',
    },
    realLifeUses: [
      {
        context: 'School Markbooks & Spreadsheets',
        title: 'Using DictReader/DictWriter by column name',
        description:
          'Accessing `row["computer"]` instead of `row[4]` keeps code working even if a teacher inserts a new column later.',
      },
      {
        context: 'Market Trader 2.0 Game Saves',
        title: 'Serializing nested state with json.dump() / json.load()',
        description:
          '`json.dump()` saves wallets, days, and inventory dictionaries cleanly so players resume right where they left off.',
      },
      {
        context: 'API Payloads in Memory',
        title: 'json.dumps() & json.loads() with "s" for string',
        description:
          'Remember: `dump`/`load` work on open file objects; `dumps`/`loads` (`s` = string) convert dicts ↔ JSON strings.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m13-m4',
        title: 'Confusing json.load(f) with json.loads(text)',
        badCode: `import json\njson_text = '{"yam": 1200}'\n# json.load expects an open file object, NOT a string!\nprint(json.load(json_text))`,
        errorLabel: 'TypeError (json.load expects file)',
        explanation:
          'Use `json.loads(text)` (`s` = string) when parsing a JSON string, and `json.load(f)` when reading an open file handle.',
        fixedCode: `import json\njson_text = '{"yam": 1200}'\ndata = json.loads(json_text)\nprint("Yam price:", data["yam"])`,
      },
    ],
    conceptsCounted: ['csv-dictreader-dictwriter', 'json-dump-load', 'json-dumps-loads'],
  },
];
