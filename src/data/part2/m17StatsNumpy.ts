import { LessonDefinition } from '../../types/lab';

export const P2_M17_LESSONS: LessonDefinition[] = [
  {
    id: 'p2-m17-1',
    moduleId: 'p2-m17-statistics-numpy',
    number: 'P2·M17·1',
    title: 'Descriptive Statistics & Linear Regression',
    subtitle: 'Compute mean, median, multimode, quartiles, stdev, correlation & regression line',
    scenarioTitle: 'Stats Lab: Class Scores & Weekly Rainfall Relationship',
    sceneType: 'p2-stats-summary',
    starterCode: `import statistics
import matplotlib.pyplot as plt

scores = [58, 72, 84, 72, 91, 65, 84, 78]
print("Sorted:", sorted(scores))
print("Mean:", round(statistics.mean(scores), 2), "| Median:", statistics.median(scores))
print("Multimode (ties):", statistics.multimode(scores))
print("Quartiles [Q1, Q2, Q3]:", statistics.quantiles(scores, n=4))
print("Sample stdev:", round(statistics.stdev(scores), 2), "| Population pstdev:", round(statistics.pstdev(scores), 2))
print("Sample variance:", round(statistics.variance(scores), 2), "| pvariance:", round(statistics.pvariance(scores), 2))

hours_studied = [2, 3, 4, 5, 6, 7]
exam_marks = [52, 59, 68, 74, 83, 89]
r = statistics.correlation(hours_studied, exam_marks)
fit = statistics.linear_regression(hours_studied, exam_marks)
print(f"Correlation r={round(r, 3)} | Slope={round(fit.slope, 2)}, Intercept={round(fit.intercept, 2)}")

plt.scatter(hours_studied, exam_marks)
plt.title("Study Hours vs Exam Marks")
plt.ylabel("Score")
plt.show()`,
    predict: {
      prompt: 'Why is `statistics.median([50, 55, 60, 62, 100])` often more helpful than `mean` when one score is far higher than the rest?',
      options: [
        'Median picks the middle sorted value (60), ignoring the extreme outlier 100',
        'Median always returns the smallest item in the list',
        'Mean throws a ValueError whenever numbers exceed 99',
        'Median multiplies every value by the sample size',
      ],
      correctIndex: 0,
      explanation:
        'An extreme outlier pulls the arithmetic mean upwards, whereas sorting and taking the middle value (median) stays anchored to the typical middle observation.',
    },
    realLifeUses: [
      {
        context: 'School Term Analysis',
        title: 'Quartiles & Spread Across Classes',
        description:
          '`quantiles(scores, n=4)` marks the 25%, 50%, and 75% boundaries, while `stdev` measures how tightly learners cluster around the class average.',
      },
      {
        context: 'Weather & Agriculture',
        title: 'Rainfall vs Maize Yield Correlation',
        description:
          '`statistics.correlation(x, y)` checks whether two quantities move together (`+1` strong positive, `-1` negative), and `linear_regression` fits `y = slope * x + intercept`.',
      },
      {
        context: 'Retail Stocking',
        title: 'Finding Tied Best-Sellers with `multimode`',
        description:
          '`mode()` returns just one winner, whereas `multimode()` lists every size or item tied for top frequency.',
      },
    ],
    commonMistakes: [
      {
        id: 'm17-stdev-single-item',
        title: 'Calling Sample `stdev()` on Fewer Than 2 Values',
        badCode: `import statistics
single_score = [85]
print(statistics.stdev(single_score))  # N - 1 becomes 0!`,
        errorLabel: 'ValueError (Sample Size)',
        explanation:
          'Sample `stdev` and `variance` divide by `(n - 1)`, so fewer than 2 points raises `ValueError`. Use `pstdev` or check `len(data) >= 2` first.',
        fixedCode: `import statistics
single_score = [85]
print("pstdev works cleanly ->", statistics.pstdev(single_score))`,
      },
      {
        id: 'm17-correlation-mismatch',
        title: 'Different Sequence Lengths in `correlation()`',
        badCode: `import statistics
days = [1, 2, 3, 4]
sales = [100, 120, 140]  # missing Day 4!
print(statistics.correlation(days, sales))`,
        errorLabel: 'ValueError (Length Mismatch)',
        explanation:
          'Paired statistics (`correlation`, `linear_regression`) require equal-length X and Y sequences so every point pairs up.',
        fixedCode: `import statistics
days = [1, 2, 3]
sales = [100, 120, 140]
print("r =", round(statistics.correlation(days, sales), 3))`,
      },
    ],
    conceptsCounted: ['statistics-mean-median', 'multimode-quantiles', 'stdev-pvariance', 'correlation-regression'],
    refresherLinks: [{ label: 'Part 1: Ints, Floats & Arithmetic', moduleId: 'module-d1' }],
  },
  {
    id: 'p2-m17-2',
    moduleId: 'p2-m17-statistics-numpy',
    number: 'P2·M17·2',
    title: 'NumPy `ndarray`: Creation, Shapes & Boolean Masks',
    subtitle: 'Build 1D/2D grids with array, arange, random, reshape, flatten, slicing & masks',
    scenarioTitle: '3×4 Class Test Grid: Reshaping, Slicing & High-Score Mask',
    sceneType: 'p2-numpy-grid',
    starterCode: `import numpy as np

np.random.seed(42)
raw = np.random.randint(45, 98, size=12)
grid = raw.reshape(3, 4)
print("Grid (3 students x 4 tests):", grid)
print("shape:", grid.shape, "| ndim:", grid.ndim, "| size:", grid.size, "| dtype:", grid.dtype)

print("Row 1, Col 2 cell:", grid[1, 2])
print("All rows, Test Col 0:", grid[:, 0])
print("Equally spaced curve:", np.linspace(0, 100, 5))
print("Identity 2x2:", np.eye(2))

high_mask = raw >= 75
print("Boolean mask:", high_mask)
print("Distinction scores (>= 75):", raw[high_mask])
print("Sorted flattened scores:", np.sort(grid.flatten()))`,
    predict: {
      prompt: 'If `raw` has `12` elements (`size == 12`), which `reshape(...)` call is valid?',
      options: [
        'raw.reshape(3, 4) or raw.reshape(2, -1) (both multiply to 12)',
        'raw.reshape(3, 5) (3 * 5 = 15 fits because NumPy pads zeros)',
        'raw.reshape(2, 2) (drops remaining 8 elements silently)',
        'raw.reshape(5, 5)',
      ],
      correctIndex: 0,
      explanation:
        '`reshape` never adds or drops elements—the product of the dimensions must equal `.size` (`3 * 4 = 12`, and `-1` lets NumPy compute `12 / 2 = 6` automatically).',
    },
    realLifeUses: [
      {
        context: 'Exam Markbooks',
        title: 'Fast Vectorised Threshold Filtering',
        description:
          '`scores[scores >= 70]` filters thousands of marks without writing a single Python `for` loop.',
      },
      {
        context: 'Reproducible Simulations',
        title: '`np.random.seed()` for Fair Practice Sets',
        description:
          'Seeding the generator produces identical random datasets every run so learners and teachers verify the exact same outputs.',
      },
      {
        context: 'Grid Initialisation',
        title: '`zeros`, `ones`, `full`, `arange`, `linspace`',
        description:
          'Pre-allocate grids cleanly in C-backed memory instead of building nested Python lists piece by piece.',
      },
    ],
    commonMistakes: [
      {
        id: 'm17-reshape-size-mismatch',
        title: 'Reshaping Into an Incompatible Element Count',
        badCode: `import numpy as np
arr = np.arange(1, 10)  # 9 elements
print(arr.reshape(2, 4))  # 2 * 4 = 8 != 9`,
        errorLabel: 'ValueError (Reshape)',
        explanation:
          'A 9-element array can be reshaped to `(3, 3)` or `(1, 9)`, never `(2, 4)` because `2 * 4 = 8 != 9`.',
        fixedCode: `import numpy as np
arr = np.arange(1, 10)
print(arr.reshape(3, 3))`,
      },
      {
        id: 'm17-python-list-plus',
        title: 'Adding a Bonus Number Directly to a Plain List',
        badCode: `scores_list = [65, 72, 81]
# Works on np.array, FAILS on Python list!
print(scores_list + 5)`,
        errorLabel: 'TypeError (List vs ndarray)',
        explanation:
          'Python `list + int` raises `TypeError`. Convert to `np.array(scores_list)` first for vectorised element-wise arithmetic.',
        fixedCode: `import numpy as np
scores_arr = np.array([65, 72, 81])
print(scores_arr + 5)`,
      },
    ],
    conceptsCounted: ['numpy-array-creation', 'shape-ndim-reshape', '2d-slicing', 'boolean-masks'],
  },
  {
    id: 'p2-m17-3',
    moduleId: 'p2-m17-statistics-numpy',
    number: 'P2·M17·3',
    title: 'Broadcasting, `axis=0/1`, `where` & Joining Arrays',
    subtitle: 'Stretch smaller arrays cleanly, collapse rows vs columns, and apply conditional transforms',
    scenarioTitle: 'Market Stall Grid: Applying Transport Fee & Collapsing Axes',
    sceneType: 'p2-numpy-ops',
    starterCode: `import numpy as np

# 3 stalls (rows) x 3 produce prices in Naira [Garri, Rice, Yam]
prices = np.array([[2200, 1800, 2100],
                   [2400, 1950, 2250],
                   [2150, 1850, 2000]])

# Row broadcast: shape (3, 3) + shape (3,) transport surcharge per item
surcharge = np.array([100, 150, 50])
updated = prices + surcharge
print("Broadcasted (prices + surcharge):", updated)

print("Column averages (axis=0, down rows):", np.mean(updated, axis=0))
print("Stall totals (axis=1, across columns):", np.sum(updated, axis=1))
print("Running cumulative total for Stall 0:", np.cumsum(updated[0]))

# Conditional grading with np.where(condition, if_true, if_false)
tagged = np.where(updated > 2200, 1, 0)
print("Premium price flags (>2200):", tagged)

extra_stall = np.array([[2300, 1900, 2100]])
combined = np.concatenate([updated, extra_stall], axis=0)
print("After vstack/concatenate shape:", combined.shape)`,
    predict: {
      prompt: 'For a 2D array `grid` with shape `(3 rows, 4 columns)`, what shape does `np.mean(grid, axis=0)` return?',
      options: [
        'Shape `(4,)` — one mean per column because axis=0 collapses down the rows',
        'Shape `(3,)` — one mean per row',
        'Shape `(3, 4)` — unchanged shape',
        'Shape `(12,)` — flattens first',
      ],
      correctIndex: 0,
      explanation:
        'Remember: `axis=0` travels vertically across rows, so collapsing axis 0 leaves one result per column (`(4,)`). `axis=1` travels across columns, leaving `(3,)`.',
    },
    realLifeUses: [
      {
        context: 'Market & Retail Tables',
        title: 'Broadcasting Taxes or Discounts Once',
        description:
          'Adding a per-column fee vector `(3,)` to a `(100, 3)` price matrix stretches the vector across all 100 rows cleanly with zero loops.',
      },
      {
        context: 'League Standings',
        title: 'Cumulative Points Over Weeks (`cumsum`)',
        description:
          '`np.cumsum(weekly_points)` computes the running league points week after week for plotting season momentum.',
      },
      {
        context: 'Pass / Distinction Rules',
        title: 'Vectorised Decisions via `np.where()`',
        description:
          '`np.where(cond, a, b)` works like a vectorised `a if cond else b` across every cell of a grid at once.',
      },
    ],
    commonMistakes: [
      {
        id: 'm17-broadcast-mismatch',
        title: 'Broadcasting Incompatible Dimensions',
        badCode: `import numpy as np
grid = np.ones((2, 3))
bad_vec = np.array([10, 20])  # length 2 cannot stretch along length 3 columns!
print(grid + bad_vec)`,
        errorLabel: 'ValueError (Shape Mismatch)',
        explanation:
          'NumPy compares trailing dimensions from right to left (`3` vs `2`): they must match or one must be `1`. Pass a length-3 row `(3,)` or `(2, 1)` column.',
        fixedCode: `import numpy as np
grid = np.ones((2, 3))
col_vec = np.array([[10], [20]])  # shape (2, 1) stretches cleanly!
print(grid + col_vec)`,
      },
      {
        id: 'm17-axis-mixup',
        title: 'Confusing `axis=0` and `axis=1`',
        badCode: `import numpy as np
# 2 learners x 3 subjects: if you want each learner's total, axis=0 is wrong (only 3 numbers -> sums subjects!)
scores = np.array([[80, 90, 70], [60, 75, 85]])
wrong = scores.sum(axis=0)
if len(wrong) != 2:
    raise ValueError("axis=0 summed columns (length 3), use axis=1 for learner totals (length 2)!")`,
        errorLabel: 'Wrong Aggregation Axis',
        explanation:
          '`axis=0` collapses rows into per-column totals. To collapse columns into one total per learner row, pass `axis=1`.',
        fixedCode: `import numpy as np
scores = np.array([[80, 90, 70], [60, 75, 85]])
print("Per-learner totals (axis=1):", scores.sum(axis=1))`,
      },
    ],
    conceptsCounted: ['numpy-broadcasting', 'axis-aggregation', 'numpy-where', 'concatenate-stack'],
  },
  {
    id: 'p2-m17-4',
    moduleId: 'p2-m17-statistics-numpy',
    number: 'P2·M17·4',
    title: 'Transpose, Matrix Multiplication (`@`) & Linear Algebra',
    subtitle: 'Use .T, dot/@ products, np.linalg.det/inv, and plot league & rainfall trends',
    scenarioTitle: 'Weighted Subject Scores & 2×2 Matrix Inverse',
    sceneType: 'p2-numpy-ops',
    starterCode: `import numpy as np
import matplotlib.pyplot as plt

# 2 learners x 3 papers; paper weights = [20%, 30%, 50%]
papers = np.array([[70, 80, 90],
                   [60, 75, 85]])
weights = np.array([[0.2], [0.3], [0.5]])
final_grades = papers @ weights
print("Transposed papers (.T):", papers.T)
print("Weighted grades (2x3 @ 3x1):", final_grades)

mat = np.array([[4, 7],
                [2, 6]])
print("Determinant det(mat):", np.linalg.det(mat))
print("Inverse inv(mat):", np.linalg.inv(mat))

months = ["May", "Jun", "Jul", "Aug", "Sep"]
lagos_rain_mm = np.array([185, 315, 240, 145, 210])
plt.bar(months, lagos_rain_mm)
plt.title("Monthly Lagos Rainfall (mm)")
plt.ylabel("mm")
plt.show()`,
    predict: {
      prompt: 'If `A` has shape `(2, 3)` and `B` has shape `(3, 4)`, what shape does `A @ B` produce?',
      options: [
        '(2, 4) — inner dimensions (3 == 3) align and disappear',
        '(3, 3) — inner dimensions stay',
        '(2, 3) — keeps left shape',
        'ValueError — matrices must be square to multiply',
      ],
      correctIndex: 0,
      explanation:
        'Matrix multiplication `(M, K) @ (K, N)` requires the middle dimension `K` to match and yields outer shape `(M, N)` -> `(2, 4)`.',
    },
    realLifeUses: [
      {
        context: 'Exam Weighting Pipelines',
        title: 'Computing Weighted Totals in One `@` Call',
        description:
          'Multiplying an `(N learners × 3 components)` matrix by a `(3 × 1)` weight vector computes all term averages cleanly at once.',
      },
      {
        context: 'Physics & Engineering Systems',
        title: 'Solving 2×2 Linear Equations with `linalg.inv`',
        description:
          'Provided `det(A) != 0`, `np.linalg.inv(A) @ b` solves simultaneous equations without manual substitution.',
      },
      {
        context: 'Football & Weather Reports',
        title: 'Turning Arrays Into Visual Charts',
        description:
          'Passing 1D `ndarray` columns straight into `plt.bar()` or `plt.plot()` visualises league goals or monthly rainfall cleanly.',
      },
    ],
    commonMistakes: [
      {
        id: 'm17-matmul-shape',
        title: 'Inner Dimension Mismatch in `A @ B`',
        badCode: `import numpy as np
A = np.ones((2, 3))
B = np.ones((2, 3))
print(A @ B)  # 3 != 2! Use B.T to align shapes (2,3) @ (3,2)`,
        errorLabel: 'ValueError (Matmul Mismatch)',
        explanation:
          'Unlike `*` (element-wise), `@` requires `A.shape[1] == B.shape[0]`. Transpose `B` with `B.T` so `(2, 3) @ (3, 2)` aligns.',
        fixedCode: `import numpy as np
A = np.ones((2, 3))
B = np.ones((2, 3))
print("A @ B.T -> shape", (A @ B.T).shape)`,
      },
      {
        id: 'm17-singular-matrix',
        title: 'Inverting a Singular Matrix (`det == 0`)',
        badCode: `import numpy as np
singular = np.array([[2, 4], [1, 2]])  # row 1 is double row 2
print(np.linalg.inv(singular))`,
        errorLabel: 'LinAlgError (Singular Matrix)',
        explanation:
          'When `det(A) == 0`, the matrix flattens space and has no inverse. Check `np.linalg.det(A) != 0` first.',
        fixedCode: `import numpy as np
invertible = np.array([[4, 7], [2, 6]])
print("det =", np.linalg.det(invertible))`,
      },
    ],
    conceptsCounted: ['transpose', 'matmul-dot', 'numpy-linalg', 'chart-plotting'],
  },
];
