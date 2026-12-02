import { LessonDefinition } from '../../types/lab';

export const P2_M12_LESSONS: LessonDefinition[] = [
  {
    id: 'p2-m12-1',
    moduleId: 'p2-m12-regex',
    number: '2.12a',
    title: 'The re Module, Raw Strings & search vs match vs fullmatch',
    subtitle: 'Validating Nigerian phone numbers, emails, and exam codes with raw strings r"..." and compiled patterns',
    scenarioTitle: 'JAMB & Nigerian Phone Validator',
    sceneType: 'p2-regex-scanner',
    refresherLinks: [
      { label: 'String Cleaning Methods', moduleId: 'module-d2' },
    ],
    starterCode: `import re

# Always use raw strings r"..." so \\d and \\b reach regex unchanged!
phone_pat = re.compile(r"^(?:\\+234|0)[789][01]\\d{8}$")

candidates = ["08031234567", "+2348129876543", "06012345678", "0803-CALL"]
for phone in candidates:
    ok = phone_pat.fullmatch(phone) is not None
    print(f"{phone:15} -> {'VALID' if ok else 'INVALID'}")

notice = "JAMB seat code: NG-2026-4812 assigned"
print("search finds anywhere:", re.search(r"NG-\\d{4}-\\d{4}", notice).group())
print("match checks start only:", re.match(r"NG-\\d{4}-\\d{4}", notice))`,
    predict: {
      prompt: 'What is the difference between `re.search(pat, text)`, `re.match(pat, text)`, and `re.fullmatch(pat, text)`?',
      options: [
        'search checks anywhere in text; match checks only the beginning; fullmatch requires the ENTIRE string to match',
        'match checks anywhere; search checks only the first character',
        'fullmatch searches inside lists instead of strings',
        'All three return a list of every match in the text',
      ],
      correctIndex: 0,
      explanation:
        'Use `fullmatch()` for form validation (like phone numbers or emails) so trailing junk like `"08031234567abc"` does NOT slip past `match()`!',
    },
    realLifeUses: [
      {
        context: 'School Admission & Fintech Forms',
        title: 'Validating +234 / 080 / 081 / 090 / 070 numbers',
        description:
          'A single `re.fullmatch()` pattern enforces exact prefix and digit length before saving a parent contact.',
      },
      {
        context: 'Noticeboard & SMS Parsers',
        title: 'Picking out JAMB / WAEC registration codes from paragraphs',
        description:
          '`re.findall()` and `re.finditer()` scan long announcements to pull every reference ID with its span.',
      },
      {
        context: 'Performance & Readability',
        title: 'Pre-compiling patterns with re.compile()',
        description:
          'Compiling once (`pat = re.compile(...)`) keeps flags like `re.IGNORECASE` or `re.VERBOSE` neat and reusable.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m12-m1',
        title: 'Using re.match() instead of re.fullmatch() for validation',
        badCode: `import re\nphone = "08031234567EXTRA"\n# match() stops checking after the 11th digit!\nprint("Accepted?", re.match(r"0[789][01]\\d{8}", phone) is not None)`,
        errorLabel: 'Validation Bypass Bug',
        explanation:
          '`re.match()` only anchors at the start, so `"08031234567EXTRA"` matches! Use `re.fullmatch()` (or `^...$`) for whole-string validation.',
        fixedCode: `import re\nphone = "08031234567EXTRA"\nprint("Accepted?", re.fullmatch(r"0[789][01]\\d{8}", phone) is not None)`,
      },
      {
        id: 'p2-m12-m2',
        title: 'Forgetting the raw string prefix r"..."',
        badCode: `import re\n# Without r"...", \\b means ASCII backspace in a normal Python string!\nhit = re.search("\\bcat\\b", "The cat sat")\nprint("Found?", hit is not None)`,
        errorLabel: 'Escaped Backslash Trap',
        explanation:
          'In normal strings `"\\b"` is backspace (`\\x08`), not a word boundary! Always prefix regex patterns with `r"..."`.',
        fixedCode: `import re\nhit = re.search(r"\\bcat\\b", "The cat sat")\nprint("Found?", hit.group() if hit else None)`,
      },
    ],
    conceptsCounted: ['re-raw-strings', 'search-match-fullmatch', 're-compile-flags'],
  },
  {
    id: 'p2-m12-2',
    moduleId: 'p2-m12-regex',
    number: '2.12b',
    title: 'Classes, Anchors, Quantifiers, Greedy vs Lazy & Lookarounds',
    subtitle: 'Extracting Naira prices and dates accurately with \\d \\w \\s, {n,m}, non-greedy *?, alternation |, and lookbehinds',
    scenarioTitle: 'Mile 12 Price & Date Extractor',
    sceneType: 'p2-regex-quantifiers',
    refresherLinks: [
      { label: 'String Indexing & Slicing', lessonId: 'd2-1-index-slice' },
    ],
    starterCode: `import re

ad = "Yam ₦1200, Plantain ₦1850, Delivery ₦500 on 29/11/2026."

# Positive lookbehind (?<=₦) grabs digits preceded by ₦ without including ₦
prices = re.findall(r"(?<=₦)\\d+", ad)
print("Naira amounts:", prices)

# Anchors & word boundaries + alternation
dates = re.findall(r"\\b\\d{2}/\\d{2}/\\d{4}\\b", ad)
print("Dates found:", dates)

# Greedy (.+) vs Lazy (.+?) on HTML-style tags
tag_text = "<b>Yam</b> and <b>Rice</b>"
print("Greedy:", re.findall(r"<b>(.+)</b>", tag_text))
print("Lazy:  ", re.findall(r"<b>(.+?)</b>", tag_text))`,
    predict: {
      prompt: 'On `"<b>Yam</b> and <b>Rice</b>"`, what does the GREEDY pattern `re.findall(r"<b>(.+)</b>", text)` return?',
      options: [
        'One giant match: `["Yam</b> and <b>Rice"]` because `+` grabs as much as possible up to the last `</b>`',
        'Two separate matches: `["Yam", "Rice"]`',
        'An empty list `[]`',
        'A SyntaxError because `+` is invalid inside parentheses',
      ],
      correctIndex: 0,
      explanation:
        '`*` and `+` are greedy by default. Adding `?` (`+?` or `*?`) makes them lazy so they stop at the VERY FIRST `</b>`!',
    },
    realLifeUses: [
      {
        context: 'Invoice & Receipt Scanning',
        title: 'Pulling amounts right after currency symbols',
        description:
          '`(?<=₦)\\d+` uses positive lookbehind to extract numeric amounts cleanly for `int()` totals.',
      },
      {
        context: 'Web & Markup Cleaning',
        title: 'Using lazy quantifiers (.+?) to avoid over-matching',
        description:
          'When matching paired tags or quoted fields, lazy `*?` / `+?` stops at the nearest closing delimiter instead of swallowing the rest of the line.',
      },
      {
        context: 'Safe Performance',
        title: 'Avoiding catastrophic backtracking',
        description:
          'Avoid nested ambiguous quantifiers like `(a+)+b` on untrusted text — keep character classes specific (e.g. `[^"]+`) so matching runs linearly.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m12-m3',
        title: 'Forgetting that "." matches ANY character unless escaped "\\."',
        badCode: `import re\n# Unescaped . matches "₦15X00" too!\nprint(bool(re.fullmatch(r"\\d+.\\d{2}", "15X00")))`,
        errorLabel: 'Unescaped Dot Wildcard',
        explanation:
          'In regex, `.` means "almost any character", NOT a literal full stop! Escape special characters with `\\.` or `re.escape()`.',
        fixedCode: `import re\nprint("15.00 ok?", bool(re.fullmatch(r"\\d+\\.\\d{2}", "15.00")))\nprint("15X00 ok?", bool(re.fullmatch(r"\\d+\\.\\d{2}", "15X00")))`,
      },
    ],
    conceptsCounted: ['regex-classes-quantifiers', 'greedy-vs-lazy', 'lookaround-escaping'],
  },
  {
    id: 'p2-m12-3',
    moduleId: 'p2-m12-regex',
    number: '2.12c',
    title: 'Named Groups (?P<name>), Backreferences, re.sub & re.split',
    subtitle: 'Inspecting match span/groupdict, finding repeated words with \\1 / (?P=name), and transforming messy text via functions',
    scenarioTitle: 'Messy Student Register & Receipt Cleaner',
    sceneType: 'p2-regex-groups',
    refresherLinks: [
      { label: 'Lambda & Functions', lessonId: 'p2-m03-3' },
    ],
    starterCode: `import re

# Named groups (?P<name>...) make extracted fields self-documenting
entry = "Student:   amina   okafor  | Email: amina.o@school.edu.ng"
m = re.search(r"Student:\\s+(?P<first>[A-Za-z]+)\\s+(?P<last>[A-Za-z]+)", entry)
if m:
    print("Named dict:", m.groupdict())
    print("Span:", m.span(), "First:", m.group("first").title())

# Backreference (?P=word) spots accidental doubled words
draft = "The market market opens at at 7am"
cleaned = re.sub(r"\\b(?P<word>\\w+)\\s+(?P=word)\\b", lambda x: x.group("word"), draft, flags=re.IGNORECASE)
print("No duplicates:", cleaned)

# re.sub with a callback function + re.split on mixed delimiters
messy_items = "yam,  garri; palm oil | beans"
print("Items:", re.split(r"\\s*[,;|]\\s*", messy_items))`,
    predict: {
      prompt: 'What does `m.groupdict()` return when a regex uses `(?P<first>\\w+) (?P<last>\\w+)` on `"Ada Obi"`?',
      options: [
        'A dictionary mapping group names to matched text: `{"first": "Ada", "last": "Obi"}`',
        'A list of character indices `[0, 3, 4, 7]`',
        'Only the whole string `"Ada Obi"`',
        'A TypeError because regex only supports numbered groups',
      ],
      correctIndex: 0,
      explanation:
        'Python named capture groups `(?P<name>...)` populate `m.group("name")` and `m.groupdict()`, making complex data parsers crystal clear.',
    },
    realLifeUses: [
      {
        context: 'Messy Name & CSV Normalization',
        title: 'Splitting on inconsistent separators with re.split()',
        description:
          '`re.split(r"\\s*[,;|]\\s*", row)` turns comma/semicolon/pipe mixtures into a single clean list in one step.',
      },
      {
        context: 'Automated Proofreading & Masking',
        title: 'Transforming matches dynamically with re.sub(pat, fn, text)',
        description:
          'Passing a function to `re.sub()` lets you double prices, redact phone digits, or convert dates from `DD/MM/YYYY` to ISO `YYYY-MM-DD`.',
      },
      {
        context: 'Duplicate Detection',
        title: 'Matching repeated words via backreferences',
        description:
          '`\\b(\\w+)\\s+\\1\\b` (or `(?P=word)`) asks the regex engine to match the exact substring captured earlier.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m12-m4',
        title: 'Accessing .group() without checking if re.search() returned None',
        badCode: `import re\nm = re.search(r"\\d+", "No numbers here")\nprint(m.group())`,
        errorLabel: 'AttributeError (NoneType has no group)',
        explanation:
          'When a pattern does not match, `re.search()` and `re.match()` return `None`. Always check `if m:` before calling `m.group()`.',
        fixedCode: `import re\nm = re.search(r"\\d+", "No numbers here")\nprint(m.group() if m else "No match found")`,
      },
    ],
    conceptsCounted: ['named-groups', 'backreferences', 're-sub-split'],
  },
];
