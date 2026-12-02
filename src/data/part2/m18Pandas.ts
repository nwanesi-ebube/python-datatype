import { LessonDefinition } from '../../types/lab';

export const P2_M18_LESSONS: LessonDefinition[] = [
  {
    id: 'p2-m18-1',
    moduleId: 'p2-m18-pandas',
    number: 'P2·M18·1',
    title: 'Series, DataFrames & Virtual CSV Round-Trips',
    subtitle: 'Build Series and DataFrames, save/load with to_csv & read_csv, and inspect head/info/describe',
    scenarioTitle: 'School Results Register: Loading & Inspecting Term Scores',
    sceneType: 'p2-pandas-table',
    starterCode: `import pandas as pd

term_scores = pd.DataFrame({
    "student": ["Adaeze", "Tunde", "Chidi", "Zainab", "Emeka"],
    "class_arm": ["SS2A", "SS2A", "SS2B", "SS2B", "SS2A"],
    "maths": [88, 72, 91, 84, 67],
    "english": [82, 79, 85, 90, 74],
})

# Save to the Virtual File System and read straight back!
term_scores.to_csv("/term_results.csv")
df = pd.read_csv("/term_results.csv")

print("Top 3 rows (head):", df.head(3))
print("Shape:", df.shape, "| Columns:", df.columns)
print("Column dtypes:", df.dtypes)
df.info()
print("Summary stats (describe):", df.describe())`,
    predict: {
      prompt: 'What is the difference between `df["maths"]` (single bracket) and `df[["maths", "english"]]` (double bracket)?',
      options: [
        '`df["maths"]` returns a 1D Series; `df[["maths", "english"]]` returns a 2D DataFrame',
        'Both return plain Python lists',
        '`df[["maths", "english"]]` deletes those two columns',
        'Single bracket returns a DataFrame and double returns a Series',
      ],
      correctIndex: 0,
      explanation:
        'Passing one string label extracts a single column as a 1D `Series`; passing a Python `list` of column names selects a sub-table as a 2D `DataFrame`.',
    },
    realLifeUses: [
      {
        context: 'School Admin Portal',
        title: 'Reading & Writing CSV Broadsheets',
        description:
          '`pd.read_csv()` turns raw `.csv` sheets into queryable tables, and `.to_csv()` exports cleaned broadsheets for printing or sharing.',
      },
      {
        context: 'First-Look Audit',
        title: '`head()`, `shape`, `info()`, `describe()`',
        description:
          'Running these 4 checks in the first 30 seconds reveals row counts, missing cells, numeric types, and min/mean/max ranges immediately.',
      },
      {
        context: 'Building From APIs',
        title: 'List-of-Dicts -> DataFrame',
        description:
          '`pd.DataFrame([{"name": "Kemi", "score": 90}, ...])` converts JSON API records directly into a spreadsheet.',
      },
    ],
    commonMistakes: [
      {
        id: 'm18-read-missing-csv',
        title: 'Calling `read_csv()` on a File That Has Not Been Saved',
        badCode: `import pandas as pd
df = pd.read_csv("/does_not_exist.csv")`,
        errorLabel: 'FileNotFoundError',
        explanation:
          'Always check the exact filename and folder (`os.listdir("/")` or `virtualFs`) or write the CSV file first.',
        fixedCode: `import pandas as pd
sample = pd.DataFrame({"item": ["Garri", "Yam"], "price": [2400, 2200]})
sample.to_csv("/market_sample.csv")
print(pd.read_csv("/market_sample.csv"))`,
      },
      {
        id: 'm18-single-brackets-list',
        title: 'Passing Two Column Names Without Inner Brackets',
        badCode: `import pandas as pd
df = pd.DataFrame({"maths": [80, 90], "english": [75, 85]})
# df["maths", "english"] passes a tuple key instead of a list of columns!
print(df["maths", "english"])`,
        errorLabel: 'KeyError / Syntax Trap',
        explanation:
          'Inside `df[...]`, selecting multiple columns requires a list `["maths", "english"]`, hence double brackets `df[["maths", "english"]]`.',
        fixedCode: `import pandas as pd
df = pd.DataFrame({"maths": [80, 90], "english": [75, 85]})
print(df[["maths", "english"]])`,
      },
    ],
    conceptsCounted: ['series-dataframe', 'read-to-csv', 'head-info-describe', 'dtypes-shape'],
    refresherLinks: [{ label: 'M13: CSV & File Handling', moduleId: 'p2-m13-file-handling' }],
  },
  {
    id: 'p2-m18-2',
    moduleId: 'p2-m18-pandas',
    number: 'P2·M18·2',
    title: 'Selecting (`loc`/`iloc`), Filtering, `apply` & Sorting',
    subtitle: 'Slice with loc and iloc, filter via masks or query(), compute new columns, drop & rename',
    scenarioTitle: 'Ranking Honour-Roll Students & Adding Average Columns',
    sceneType: 'p2-pandas-table',
    starterCode: `import pandas as pd

df = pd.DataFrame({
    "student": ["Adaeze", "Tunde", "Chidi", "Zainab", "Emeka"],
    "maths": [88, 72, 91, 84, 67],
    "computer": [92, 68, 95, 87, 74],
})

# Add computed & transformed columns using Series arithmetic + apply
df["avg"] = (df["maths"] + df["computer"]) / 2
df["status"] = df["avg"].apply(lambda m: "Honours" if m >= 85 else "Pass")

# Filter & sort cleanly
top = df[df["avg"] >= 80].sort_values(by="avg", ascending=False)
print("Honour shortlist:", top)

# query(), loc, iloc, rename & drop
print("Query maths > 80:", df.query("maths > 80"))
print("iloc[0, 0] cell:", df.iloc[0, 0], "| loc[1:3, ['student', 'avg']]:", df.loc[1:3, ["student", "avg"]])
renamed = df.rename(columns={"avg": "average"}).drop(columns=["status"])
print("Renamed columns:", renamed.columns)`,
    predict: {
      prompt: 'When selecting rows in pandas, how do `df.iloc[...]` and `df.loc[...]` differ?',
      options: [
        '`iloc` uses integer positions (`0, 1`), while `loc` uses label names (`"maths"`, row labels, or boolean masks)',
        '`iloc` deletes rows permanently while `loc` sorts them',
        '`loc` works only on numbers while `iloc` works only on strings',
        'There is no difference at all',
      ],
      correctIndex: 0,
      explanation:
        'Remember **i** = integer position (`df.iloc[0, 1]`) vs **l** = label lookup (`df.loc[df["avg"] >= 85, ["student", "avg"]]`).',
    },
    realLifeUses: [
      {
        context: 'Scholarship Filtering',
        title: 'Boolean Masks & `query()` Expressions',
        description:
          '`df[df["avg"] >= 85]` filters honour candidates cleanly without mutating the original DataFrame.',
      },
      {
        context: 'Derived Metrics',
        title: 'Adding Calculated Columns with `.apply(lambda ...)`',
        description:
          'Turn numeric totals directly into WAEC grade bands or profit flags row by row using `.apply()`.',
      },
      {
        context: 'Clean Schema Handover',
        title: 'Renaming Messy Spreadsheet Headers',
        description:
          '`df.rename(columns={...}).drop(columns=[...])` prepares clean column names before exporting to reports or charts.',
      },
    ],
    commonMistakes: [
      {
        id: 'm18-keyerror-column',
        title: 'Misspelling a Column Name (`KeyError`)',
        badCode: `import pandas as pd
df = pd.DataFrame({"maths": [88, 72]})
print(df["Maths"])  # Capital 'M' does not match 'maths'!`,
        errorLabel: 'KeyError',
        explanation:
          'Column names are case-sensitive strings (`"maths"` != `"Maths"`). Inspect `df.columns` whenever a `KeyError` appears.',
        fixedCode: `import pandas as pd
df = pd.DataFrame({"maths": [88, 72]})
print("Columns:", df.columns, "->", df["maths"])`,
      },
      {
        id: 'm18-and-keyword-mask',
        title: 'Calling `.iloc` With a String Column Name',
        badCode: `import pandas as pd
df = pd.DataFrame({"student": ["Adaeze", "Tunde"], "maths": [88, 72]})
print(df.iloc[0, "maths"])  # Wait: iloc expects integer column position, NOT string label!`,
        errorLabel: 'TypeError / Index Trap',
        explanation:
          '`iloc` stands for integer location—use `df.iloc[0, 1]` for positions or `df.loc[0, "maths"]` for column names.',
        fixedCode: `import pandas as pd
df = pd.DataFrame({"student": ["Adaeze", "Tunde"], "maths": [88, 72]})
print("loc ->", df.loc[0, "maths"], "| iloc ->", df.iloc[0, 1])`,
      },
    ],
    conceptsCounted: ['loc-iloc', 'boolean-filtering-query', 'sort-rename-drop', 'series-apply'],
  },
  {
    id: 'p2-m18-3',
    moduleId: 'p2-m18-pandas',
    number: 'P2·M18·3',
    title: 'Cleaning Dirty Data (`isna`, `fillna`, `.str`, `.dt`)',
    subtitle: 'Spot missing entries, remove duplicates, tidy messy strings with .str, and extract .dt dates',
    scenarioTitle: 'Attendance Log Repair: Trimming Spaces & Filling Blank Entries',
    sceneType: 'p2-pandas-clean',
    starterCode: `import pandas as pd

dirty = pd.DataFrame({
    "student": ["  adaeze ", "TUNDE", "chidi", "  adaeze ", "Zainab"],
    "date": ["2026-10-12", "2026-10-12", "2026-10-13", "2026-10-12", "2026-10-14"],
    "score": [88, None, 91, 88, 79],
})

print("Missing cell check (isna):", dirty.isna())

# Clean strings with .str accessor
dirty["student"] = dirty["student"].str.strip().str.upper()

# Remove duplicate rows, then fill missing score with column mean
deduped = dirty.drop_duplicates(subset=["student", "date"])
avg_score = round(deduped["score"].dropna().mean(), 1)
cleaned = deduped.fillna(avg_score)

# Parse dates & extract month via .dt accessor
dates = pd.to_datetime(cleaned["date"])
cleaned["month"] = dates.dt.month
print("Cleaned attendance sheet:", cleaned)`,
    predict: {
      prompt: 'When does `df.fillna(0)` make more sense than `df.dropna()`?',
      options: [
        'When missing scores mean zero (or you want to keep other valid columns on that row)',
        'Never — `dropna()` always recovers deleted rows automatically',
        'Only when all columns in the table are strings',
        'Only after exporting to JSON',
      ],
      correctIndex: 0,
      explanation:
        '`dropna()` discards the entire row if even one column is blank. If the rest of the row holds valuable records, `fillna(...)` preserves the row safely.',
    },
    realLifeUses: [
      {
        context: 'Classroom Register',
        title: 'Standardising Names Typed on Phones',
        description:
          '`.str.strip().str.upper()` turns `"  adaeze "` and `"ADAEZE"` into a single consistent key before counting attendance.',
      },
      {
        context: 'Duplicate Transactions',
        title: 'Deduplicating Double Form Submissions',
        description:
          '`drop_duplicates(subset=["student", "date"])` catches double-clicked entries cleanly.',
      },
      {
        context: 'Monthly Sales Reports',
        title: 'Grouping Dates by Month with `.dt`',
        description:
          '`pd.to_datetime(df["date"]).dt.month` extracts calendar parts for term or monthly rollups.',
      },
    ],
    commonMistakes: [
      {
        id: 'm18-str-without-accessor',
        title: 'Calling `.strip()` Directly on a Series Instead of `.str.strip()`',
        badCode: `import pandas as pd
names = pd.Series([" adaeze ", " tunde "])
print(names.strip())  # Series has no direct .strip() — use .str.strip()!`,
        errorLabel: 'AttributeError',
        explanation:
          'String methods live under the `.str` namespace on pandas Series (`names.str.strip().str.lower()`).',
        fixedCode: `import pandas as pd
names = pd.Series([" adaeze ", " tunde "])
print(names.str.strip().str.upper())`,
      },
      {
        id: 'm18-ignoring-return-df',
        title: 'Ignoring the Returned DataFrame From `fillna()` / `dropna()`',
        badCode: `import pandas as pd
df = pd.DataFrame({"score": [80, None]})
df.fillna(0)  # Returns a NEW DataFrame — original df still has None!
if df["score"].isna().tolist()[1]:
    raise ValueError("df was NOT updated in place! Assign cleaned = df.fillna(0)")`,
        errorLabel: 'Unassigned Return Trap',
        explanation:
          'Most pandas cleaning methods return a fresh cleaned DataFrame instead of mutating in place—assign `df = df.fillna(0)`.',
        fixedCode: `import pandas as pd
df = pd.DataFrame({"score": [80, None]})
cleaned = df.fillna(0)
print(cleaned)`,
      },
    ],
    conceptsCounted: ['isna-fillna-dropna', 'drop-duplicates', 'series-str-accessor', 'series-dt-accessor'],
  },
  {
    id: 'p2-m18-4',
    moduleId: 'p2-m18-pandas',
    number: 'P2·M18·4',
    title: '`groupby`, `pivot_table`, `merge` & DataFrame Charts',
    subtitle: 'Summarise groups with agg/value_counts, combine tables with merge/concat, and plot charts',
    scenarioTitle: 'Joining Student Profiles With Weekly Stall Revenue & Plotting Totals',
    sceneType: 'p2-pandas-group',
    starterCode: `import pandas as pd

sales = pd.DataFrame({
    "stall": ["Mile 12", "Wuse II", "Mile 12", "Onitsha", "Wuse II"],
    "item": ["Garri", "Yam", "Rice", "Oil", "Garri"],
    "revenue": [24000, 18500, 31000, 16000, 12000],
})

managers = pd.DataFrame({
    "stall": ["Mile 12", "Wuse II", "Onitsha"],
    "lead": ["Mrs Obi", "Mallam Bello", "Chukwu"],
})

print("Stall counts (value_counts):", sales["stall"].value_counts())

by_stall = sales.groupby("stall").agg({"revenue": "sum"})
print("Total revenue per stall (groupby.agg):", by_stall)

joined = pd.merge(sales, managers, on="stall", how="left")
print("Merged with managers:", joined.head(3))

# Pivot summary & draw bar chart right in the stage!
summary = sales.pivot_table(index="stall", values="revenue", aggfunc="sum")
print("Pivot summary:", summary)
summary.plot(kind="bar", x="stall", y="revenue", title="Total Revenue by Market (NGN)")`,
    predict: {
      prompt: 'When combining `sales` (has `stall`) with `managers` (has `stall` and `lead`), which function matches rows by `stall`?',
      options: [
        'pd.merge(sales, managers, on="stall")',
        'pd.concat([sales, managers]) with no key',
        'sales.dropna()',
        'sales.rename(columns={"stall": "lead"})',
      ],
      correctIndex: 0,
      explanation:
        '`pd.merge()` acts like a SQL JOIN—matching rows on shared key `"stall"` (`on="stall"`), whereas `pd.concat()` merely stacks tables vertically or side by side.',
    },
    realLifeUses: [
      {
        context: 'School Term Broadsheets',
        title: 'Per-Class Averages via `groupby("class").agg(...)`',
        description:
          'Split 300 student rows by class arm, aggregate mean/max scores per subject, and plot bar comparisons in two lines.',
      },
      {
        context: 'Relational Student Records',
        title: 'Combining Attendance + Bio Tables with `pd.merge`',
        description:
          'Keep student bio details separate from daily test logs, then `pd.merge(..., on="student_id")` when printing report cards.',
      },
      {
        context: 'Multi-Term Archives',
        title: 'Stacking Term 1 + Term 2 Sheets via `pd.concat`',
        description:
          '`pd.concat([term1_df, term2_df])` stacks similarly structured tables cleanly into one annual dataset.',
      },
    ],
    commonMistakes: [
      {
        id: 'm18-merge-missing-key',
        title: 'Merging on a Key Column Missing From One Table',
        badCode: `import pandas as pd
a = pd.DataFrame({"stall": ["Mile 12"], "rev": [24000]})
b = pd.DataFrame({"market": ["Mile 12"], "lead": ["Mrs Obi"]})
print(pd.merge(a, b))  # No matching column name! Rename 'market' -> 'stall' first.`,
        errorLabel: 'KeyError (No Common Key)',
        explanation:
          '`pd.merge` needs the same column name on both sides unless renamed beforehand (`b.rename(columns={"market": "stall"})`).',
        fixedCode: `import pandas as pd
a = pd.DataFrame({"stall": ["Mile 12"], "rev": [24000]})
b = pd.DataFrame({"market": ["Mile 12"], "lead": ["Mrs Obi"]}).rename(columns={"market": "stall"})
print(pd.merge(a, b, on="stall"))`,
      },
      {
        id: 'm18-groupby-missing-col',
        title: 'Grouping by a Misnamed Column',
        badCode: `import pandas as pd
df = pd.DataFrame({"stall": ["Mile 12"], "revenue": [100]})
print(df.groupby("branch").sum())`,
        errorLabel: 'KeyError',
        explanation:
          'Check `df.columns` first so the grouping key matches an existing column exactly.',
        fixedCode: `import pandas as pd
df = pd.DataFrame({"stall": ["Mile 12"], "revenue": [100]})
print(df.groupby("stall").sum())`,
      },
    ],
    conceptsCounted: ['value-counts', 'groupby-agg', 'pivot-table', 'merge-concat-plot'],
  },
];
