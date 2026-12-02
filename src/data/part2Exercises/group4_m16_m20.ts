import { ModuleExerciseBank } from '../../types/lab';

export const PART2_GROUP4_BANKS: ModuleExerciseBank[] = [
  // =========================================================================
  // M16: VIRTUAL ENVIRONMENTS (12 MCQ, 5 Theory, 6 Terminal/Python, 4 Debugging)
  // =========================================================================
  {
    moduleId: 'p2-m16-venv',
    mcq: [
      {
        id: 'p2e-m16-mcq1',
        context: 'School Workstation Dependency Clash',
        prompt: 'Why use `.venv` when Project A requires `pandas==1.5` and Project B requires `pandas==2.2` on the same computer?',
        options: [
          'Each `.venv` creates an isolated folder with its own package directory so projects never overwrite one another',
          'Virtual environments automatically upgrade Project A to `2.2`',
          '`.venv` merges two versions of `pandas` inside the global Python folder',
          'Python forbids installing two versions of any library anywhere on disk',
        ],
        correctIndex: 0,
        explanation: 'A virtual environment (`.venv`) gives each project an isolated `site-packages` sandbox, preventing dependency conflicts across projects.',
        hints: ['Global install has only ONE `pandas` slot.', 'Isolation per project folder.', 'Each `.venv` holds its own package versions!'],
      },
      {
        id: 'p2e-m16-mcq2',
        context: 'Creation Command Standard Library Check',
        prompt: 'Which built-in command creates a fresh virtual environment folder named `.venv` without needing third-party tools?',
        options: [
          '`python -m venv .venv`',
          '`pip create .venv`',
          '`python -venv install`',
          '`mkdir .venv && pip freeze`',
        ],
        correctIndex: 0,
        explanation: '`venv` is bundled directly in Python 3’s standard library (`python -m venv .venv`).',
        hints: ['Uses stdlib `-m venv`.', 'Conventionally names the folder `.venv`.', '`python -m venv .venv`!'],
      },
      {
        id: 'p2e-m16-mcq3',
        context: 'Git Ignore Repository Bloat Rule',
        prompt: 'Why should `.venv/` ALWAYS be listed inside `.gitignore` while `requirements.txt` IS committed to Git?',
        options: [
          '`.venv/` contains thousands of OS-specific megabytes of binary wheels, whereas `requirements.txt` cleanly recreates it anywhere',
          'Git crashes if a folder name starts with a dot `.`',
          '`.venv/` stores user passwords inside `activate`',
          '`requirements.txt` contains the compiled bytecode of `.venv/`',
        ],
        correctIndex: 0,
        explanation: 'Committing `.venv/` pushes 100+ MB of platform-specific binaries (`Scripts/` vs `bin/`). Commit small text `requirements.txt` instead so teammates rebuild `.venv` natively on their OS.',
        hints: ['Check folder size and Windows-vs-Linux differences.', 'Small recipe file (`requirements.txt`) vs heavy binaries (`.venv/`).', 'Always ignore `.venv/` in Git!'],
      },
      {
        id: 'p2e-m16-mcq4',
        context: 'Shell Prompt Activation Indicator',
        prompt: 'What visual cue normally appears at the start of your terminal prompt once you activate `.venv`?',
        options: [
          '`(.venv)` before your username/directory path',
          '`[ROOT]` in red capital letters',
          'A spinning Python icon',
          'No prompt change occurs until Python starts',
        ],
        correctIndex: 0,
        explanation: 'Running the activate script prepends `(.venv)` to your shell prompt and puts `.venv/bin` (or `.venv\\Scripts`) first on `PATH`.',
        hints: ['Think about your terminal PS1 prefix.', 'Shows the environment folder name in parentheses.', '`(.venv)`!'],
      },
      {
        id: 'p2e-m16-mcq5',
        context: 'Windows vs macOS/Linux Activate Path Difference',
        prompt: 'Where does the `activate` script live inside `.venv` on Linux/macOS versus Windows PowerShell?',
        options: [
          '`source .venv/bin/activate` on Linux/macOS vs `.venv\\Scripts\\Activate.ps1` on Windows',
          '`.venv/run.sh` on Linux vs `.venv/bin/activate` on Windows',
          'Both operating systems use `.venv/bin/activate.exe`',
          '`pip activate .venv` works identically everywhere',
        ],
        correctIndex: 0,
        explanation: 'POSIX systems (Linux/macOS/Git Bash) place executables inside `.venv/bin/activate`, while Windows uses `.venv\\Scripts\\activate` (or `Activate.ps1`).',
        hints: ['`bin/` on Unix vs `Scripts\\` on Windows.', 'Recall `source` in bash/zsh.', 'POSIX `bin/activate` vs Windows `Scripts\\Activate.ps1`!'],
      },
      {
        id: 'p2e-m16-mcq6',
        context: 'Deactivate Session Exit Command',
        prompt: 'How do you leave an active virtual environment cleanly and return to the system shell?',
        options: [`deactivate`, `exit .venv`, `pip deactivate`, `python -m venv --stop`],
        correctIndex: 0,
        explanation: 'Typing `deactivate` restores your original `PATH` and removes the `(.venv)` shell prefix without closing your terminal.',
        hints: ['Single built-in shell function.', 'Opposite of `activate`.', '`deactivate`!'],
      },
      {
        id: 'p2e-m16-mcq7',
        context: 'Deleting Broken Virtual Env Safety',
        prompt: 'If a project’s `.venv/` gets corrupted with conflicting packages, how risky is deleting the `.venv/` folder (`rm -rf .venv`)?',
        options: [
          'Completely safe — your `.py` files stay untouched, and `python -m venv .venv` + `pip install -r requirements.txt` rebuilds it in seconds',
          'Dangerous — deleting `.venv/` also deletes your `.py` project code',
          'It breaks the computer’s system Python installation',
          'You can never create another `.venv` in that folder again',
        ],
        correctIndex: 0,
        explanation: 'Virtual environments are disposable caches of installed dependencies—never store your own source code inside `.venv/`!',
        hints: ['Disposable vs source code.', 'Where do `.py` files belong? Outside `.venv/`.', 'Delete and recreate freely from `requirements.txt`!'],
      },
      {
        id: 'p2e-m16-mcq8',
        context: 'Direct Venv Binary Invocation Trick',
        prompt: 'If an automated cron script cannot run `source .venv/bin/activate`, how can it STILL run inside that `.venv` cleanly?',
        options: [
          'Invoke `.venv/bin/python script.py` directly using the venv’s Python executable path',
          'Copy the system Python into `.venv` every morning',
          'Rename `script.py` to `.venv.py`',
          'It is impossible without interactive activation',
        ],
        correctIndex: 0,
        explanation: 'Executing `.venv/bin/python` directly automatically configures `sys.prefix` and `sys.path` to use that environment’s packages even without activating the shell.',
        hints: ['Check how IDEs like VS Code run scripts.', 'Call the venv’s `python` binary directly.', '`.venv/bin/python script.py`!'],
      },
      {
        id: 'p2e-m16-mcq9',
        context: 'System Package Pollution Prevention',
        prompt: 'What happens if a developer runs `pip install flask` BEFORE activating `.venv`?',
        options: [
          '`flask` installs into the global/system Python packages instead of the project `.venv`',
          '`pip` refuses unless `.venv` is active everywhere',
          '`pip` activates `.venv` automatically',
          'Nothing installs anywhere',
        ],
        correctIndex: 0,
        explanation: 'Forgetting to activate pollutes global Python (or hits `externally-managed-environment` PEP 668 protection on modern Linux) and leaves `.venv` still missing `flask`!',
        hints: ['Always verify `(.venv)` in prompt or `sys.prefix`.', 'Global site-packages gets updated instead.', 'Missing from `.venv` when tested cleanly!'],
      },
      {
        id: 'p2e-m16-mcq10',
        context: 'IDE Interpreter Alignment Verification',
        prompt: 'In Python code, how can you print which environment directory the running Python process actually belongs to?',
        options: [`print(sys.prefix)`, `print(os.getcwd())`, `print(__name__)`, `print(pip.__version__)`],
        correctIndex: 0,
        explanation: '`sys.prefix` prints the active root environment directory (e.g. `.../project/.venv`), differing from `sys.base_prefix` whenever running inside a virtual env!',
        hints: ['Module `sys` tracks interpreter paths.', 'Inside a venv, `sys.prefix != sys.base_prefix`.', '`sys.prefix`!'],
      },
      {
        id: 'p2e-m16-mcq11',
        context: 'Offline Pre-Built Wheelhouse Cache',
        prompt: 'When school computer labs lack reliable internet, how can a teacher distribute packages inside `.venv` setup?',
        options: [
          'Download `.whl` files once (`pip download -r requirements.txt -d wheels/`) and install offline with `--no-index --find-links=wheels/`',
          'Rename `.py` files to `.txt`',
          'Run `pip upgrade --offline` with empty cache',
          'Email Python installers to every monitor',
        ],
        correctIndex: 0,
        explanation: '`pip download` collects portable `.whl` archives into a USB folder so learners can populate fresh `.venv`s offline via `--find-links`.',
        hints: ['Pre-download wheels once.', 'Install with `--no-index --find-links`.', 'Enables 100% offline lab installation!'],
      },
      {
        id: 'p2e-m16-mcq12',
        context: 'Secrets Separation Via `.env` Guard',
        prompt: 'Where should local API keys like `WEATHER_KEY` be kept alongside `.venv` rather than hardcoding in `.py` files?',
        options: [
          'In an untracked `.env` file loaded via `os.getenv(...)` (with `.env` listed in `.gitignore`)',
          'Inside `requirements.txt` comments',
          'Inside `.venv/bin/activate` pushed to GitHub',
          'Hardcoded inside `README.md`',
        ],
        correctIndex: 0,
        explanation: 'Store secrets outside source files in `.env` (gitignored), reading them safely via `os.getenv()` so tokens never leak to Git commits.',
        hints: ['Keep keys out of Git history.', 'Use environment variables (`os.getenv`).', '`.env` in `.gitignore`!'],
      },
    ],
    theory: [
      {
        id: 'p2e-m16-th1',
        context: 'Multi-Project Version Conflict Prevention',
        prompt: 'Explain the exact problem virtual environments solve when working on two Python projects on one machine.',
        keyPoints: ['Global Python stores only ONE copy/version of any third-party package in global `site-packages`.', 'Upgrading a library for a new assignment can break an older app expecting the previous API.', 'Creating one `.venv` per project isolates package versions cleanly so both apps run reliably side by side.'],
        modelAnswer: 'Without virtual environments, all projects share one global `site-packages` folder, so installing `pandas 2.2` for a new project overwrites `pandas 1.5` needed by an older app. A `.venv` gives each project its own private interpreter link and package folder, eliminating version clashes.',
        hints: ['Explain single global `site-packages` bottleneck.', 'Give a concrete version conflict example.', 'Explain project-level isolation.'],
      },
      {
        id: 'p2e-m16-th2',
        context: 'Git Repository `.gitignore` Policy',
        prompt: 'Why do professional teams commit `requirements.txt` and `.gitignore` containing `.venv/`, rather than committing `.venv/` itself?',
        keyPoints: ['`.venv/` is massive (often 100+ MB of compiled files) and specific to Windows vs macOS/Linux CPU architectures.', '`requirements.txt` is a tiny portable plain-text recipe listing exact package pins.', 'Any teammate clones the repo, runs `python -m venv .venv` + `pip install -r requirements.txt`, and matches dependencies cleanly.'],
        modelAnswer: '`.venv/` contains large, OS-specific binaries (Windows `.exe`/`.dll` vs Linux ELF) that bloat Git history and break across platforms. Instead, commit the lightweight `requirements.txt` recipe and exclude `.venv/` in `.gitignore` so every developer recreates a clean native environment in seconds.',
        hints: ['OS portability + repo size.', 'Compare `.venv/` binary tree vs `requirements.txt` text.', 'State exact setup steps for teammate.'],
      },
      {
        id: 'p2e-m16-th3',
        context: 'Activation Internals & `PATH` Mechanics',
        prompt: 'Describe what activating `.venv` actually changes in your terminal session behind the scenes.',
        keyPoints: ['Prepends `.venv/bin` (or `.venv\\Scripts`) to the front of the shell `PATH` environment variable.', 'Sets `VIRTUAL_ENV` and shows `(.venv)` in the prompt.', 'Because `.venv/bin` sits first on `PATH`, running `python` and `pip` resolves inside `.venv` instead of global system directories.'],
        modelAnswer: 'Activating `.venv` is not a sandbox lock—it primarily edits your shell’s `PATH` variable to put `.venv/bin` (or `Scripts`) first and sets `VIRTUAL_ENV`. As a result, typing `python` or `pip` launches the virtual environment’s copies until you run `deactivate`.',
        hints: ['Focus on the `PATH` variable order.', 'Mention `VIRTUAL_ENV` and prompt prefix.', 'Explain what `deactivate` reverses.'],
      },
      {
        id: 'p2e-m16-th4',
        context: 'Clean Teardown & Rebuild Checklist',
        prompt: 'Write the 4-step workflow to cleanly share, verify, and rebuild an environment when moving a project from Windows to Ubuntu.',
        keyPoints: ['1. Generate clean manifest: `pip freeze > requirements.txt` (with `.venv` active).', '2. Exclude `.venv/` in `.gitignore` before pushing code.', '3. On Ubuntu, create fresh `.venv`: `python3 -m venv .venv && source .venv/bin/activate`.', '4. Install cleanly: `python -m pip install -r requirements.txt`.'],
        modelAnswer: 'On the source PC, activate `.venv` and run `pip freeze > requirements.txt` while ignoring `.venv/` in `.gitignore`. On Ubuntu, clone the repo, run `python3 -m venv .venv`, `source .venv/bin/activate`, and `python -m pip install -r requirements.txt`.',
        hints: ['Step 1: export pinned dependencies.', 'Step 2: ignore `.venv/`.', 'Steps 3–4: recreate & restore on Ubuntu.'],
      },
      {
        id: 'p2e-m16-th5',
        context: 'PEP 668 Externally-Managed Guard Explanation',
        prompt: 'Modern Ubuntu/Debian systems stop global `pip install` with `externally-managed-environment`. Explain why that safety guard exists.',
        keyPoints: ['Linux distributions rely heavily on Python for OS system utilities (`apt`, desktop tools).', 'Running global `pip install` or `sudo pip` can overwrite OS package versions and break system tools.', 'The warning gently nudges developers into creating an isolated `.venv` per project instead.'],
        modelAnswer: 'Modern Linux distros protect the OS’s own system Python (`apt`-managed packages) by blocking global `pip install` updates that could break OS tools. Using `python3 -m venv .venv` keeps all project libraries safely isolated inside your user directory.',
        hints: ['OS package manager (`apt`) vs `pip`.', 'Risk of breaking system Python scripts.', 'Use `.venv` instead!'],
      },
    ],
    coding: [
      {
        id: 'p2e-m16-code1',
        context: 'Terminal Drill: Create `.venv` Environment',
        title: 'Terminal Command: Create Standard `.venv`',
        prompt: 'Type the standard command to create a new virtual environment folder named `.venv`.',
        practiceKind: 'terminal',
        starterCode: 'python -m venv .venv',
        expectedOutput: 'TERMINAL_MATCH',
        hint: 'Use Python’s built-in `venv` module: `python -m venv .venv`.',
        hints: ['Start with `python -m venv` (or `python3 -m venv`).', 'Pass `.venv` as folder name.', 'Run command cleanly.'],
        terminalSpec: {
          acceptedPrefixes: ['python -m venv', 'python3 -m venv'],
          requiredTokens: ['.venv'],
          sampleCommand: 'python -m venv .venv',
        },
      },
      {
        id: 'p2e-m16-code2',
        context: 'Terminal Drill: Linux Activate Command',
        title: 'Terminal Command: Activate `.venv` on Linux/macOS',
        prompt: 'Type the bash/zsh command to activate the `.venv` folder on Linux or macOS (`source ...`).',
        practiceKind: 'terminal',
        starterCode: 'source .venv/bin/activate',
        expectedOutput: 'TERMINAL_MATCH',
        hint: 'Use `source .venv/bin/activate`.',
        hints: ['Use `source`.', 'Path inside POSIX venv is `.venv/bin/activate`.', 'Full command: `source .venv/bin/activate`.'],
        terminalSpec: {
          acceptedPrefixes: ['source .venv/bin/activate', '. .venv/bin/activate'],
          requiredTokens: ['.venv/bin/activate'],
          sampleCommand: 'source .venv/bin/activate',
        },
      },
      {
        id: 'p2e-m16-code3',
        context: 'Terminal Drill: Freeze Dependencies Snapshot',
        title: 'Terminal Command: Export `requirements.txt`',
        prompt: 'Type the command to snapshot currently installed `.venv` package versions into `requirements.txt`.',
        practiceKind: 'terminal',
        starterCode: 'pip freeze > requirements.txt',
        expectedOutput: 'TERMINAL_MATCH',
        hint: 'Redirect `pip freeze` output into `requirements.txt`.',
        hints: ['Use `pip freeze` (or `python -m pip freeze`).', 'Redirect with `>`.', 'Target file `requirements.txt`.'],
        terminalSpec: {
          acceptedPrefixes: ['pip freeze', 'python -m pip freeze', 'python3 -m pip freeze'],
          requiredTokens: ['>', 'requirements.txt'],
          sampleCommand: 'pip freeze > requirements.txt',
        },
      },
      {
        id: 'p2e-m16-code4',
        context: 'Terminal Drill: Exit Active Session',
        title: 'Terminal Command: Leave Active Venv',
        prompt: 'Type the command that exits the currently active `.venv` and restores your system `PATH`.',
        practiceKind: 'terminal',
        starterCode: 'deactivate',
        expectedOutput: 'TERMINAL_MATCH',
        hint: 'One word command: `deactivate`.',
        hints: ['Reverse of activate.', 'No arguments needed.', 'Type `deactivate`.'],
        terminalSpec: {
          acceptedPrefixes: ['deactivate'],
          requiredTokens: ['deactivate'],
          sampleCommand: 'deactivate',
        },
      },
      {
        id: 'p2e-m16-code5',
        context: 'Virtual Env OS Environment Probe',
        title: 'Read `VIRTUAL_ENV` & `SCHOOL_ENV` Variables',
        prompt: 'Import `os` and print `f"{os.getenv(\'SCHOOL_ENV\')} | {os.getenv(\'VIRTUAL_ENV\')}"` safely.',
        starterCode: `import os

# Read SCHOOL_ENV and VIRTUAL_ENV with os.getenv() and print joined by " | "
`,
        expectedOutput: 'development | /project/.venv',
        hint: '`print(f"{os.getenv(\'SCHOOL_ENV\')} | {os.getenv(\'VIRTUAL_ENV\')}")`.',
        hints: ['Remember `os.getenv("KEY")`.', 'Do NOT hardcode secret strings.', 'Outputs `development | /project/.venv`.'],
      },
      {
        id: 'p2e-m16-code6',
        context: 'Gitignore Safety Policy Validator',
        title: 'Check `.gitignore` Protects Secrets & `.venv`',
        prompt: 'Write `is_safe_ignore(lines)` checking BOTH `".venv/"` and `".env"` appear in `lines`, printing `True`.',
        starterCode: `rules = [".venv/", "__pycache__/", ".env"]
# Print True if both ".venv/" and ".env" are present in rules
`,
        expectedOutput: 'True',
        hint: '`print(".venv/" in rules and ".env" in rules)`.',
        hints: ['Check membership of `".venv/"`.', 'Check membership of `".env"`.', 'Combine with `and`.'],
      },
    ],
    debugging: [
      {
        id: 'p2e-m16-dbg1',
        context: 'Missing Environment Fallback Bug',
        title: 'Provide Safe Default in `os.getenv`',
        prompt: 'Fix `AttributeError: \'NoneType\' object has no attribute \'upper\'` when `"APP_MODE"` is unset by supplying fallback `"local"` to `os.getenv`.',
        tracebackPreview: `AttributeError: 'NoneType' object has no attribute 'upper'`,
        buggyCode: `import os
mode = os.getenv("APP_MODE").upper()
print(mode)`,
        expectedOutput: 'LOCAL',
        hint: 'Pass second default argument: `os.getenv("APP_MODE", "local").upper()`.',
        hints: ['Missing env vars make `os.getenv(...)` return `None`.', 'Pass fallback `"local"`.', 'Expect `LOCAL`.'],
      },
      {
        id: 'p2e-m16-dbg2',
        context: 'Venv Detection Prefix Mismatch Fix',
        title: 'Compare Prefix Correctly for Isolated Check',
        prompt: 'Fix the boolean check `in_venv = sys.prefix == "/project"` (which prints `False`!) by checking `venv_path != base_prefix` cleanly and printing `True`.',
        buggyCode: `base_prefix = "/usr"
venv_prefix = "/project/.venv"
in_venv = venv_prefix == base_prefix
print(in_venv)`,
        expectedOutput: 'True',
        hint: 'Python detects active venvs when `prefix != base_prefix` (`!=`, not `==`).',
        hints: ['In a virtual env, prefix differs from base installation!', 'Swap `==` to `!=`.', 'Prints `True`.'],
      },
      {
        id: 'p2e-m16-dbg3',
        context: 'Gitignore Pattern Prefix Filtering Bug',
        title: 'Exclude `.venv/` From Project File Walk',
        prompt: 'Skip any path containing `".venv/"` in the list comprehension so only source `.py` files remain (`[\'app.py\', \'tests.py\']`).',
        buggyCode: `files = ["app.py", ".venv/lib/site.py", "tests.py"]
src = [f for f in files if f.endswith(".py")]
print(src)`,
        expectedOutput: "['app.py', 'tests.py']",
        hint: 'Add `and not f.startswith(".venv/")` to the comprehension filter.',
        hints: ['Filter out `.venv/` paths.', 'Check `not f.startswith(".venv/")`.', "Outputs `['app.py', 'tests.py']`."],
      },
      {
        id: 'p2e-m16-dbg4',
        context: 'Cross-Platform Activate Path Builder Bug',
        title: 'Select `Scripts` on Windows vs `bin` on POSIX',
        prompt: 'Fix the condition `folder = "bin" if os_name == "win32" else "Scripts"` (it has Windows & Linux backwards!) so `"win32"` produces `".venv/Scripts/python"`.',
        buggyCode: `os_name = "win32"
folder = "bin" if os_name == "win32" else "Scripts"
print(f".venv/{folder}/python")`,
        expectedOutput: '.venv/Scripts/python',
        hint: 'Swap `"bin"` and `"Scripts"` so `"win32"` uses `"Scripts"`.',
        hints: ['Windows venv places binaries in `Scripts`.', 'Linux/macOS places binaries in `bin`.', 'Expect `.venv/Scripts/python`.'],
      },
    ],
  },

  // =========================================================================
  // M17: STATISTICS & NUMPY (12 MCQ incl. NumPy prediction, 5 Theory, 6 Coding, 4 Debugging)
  // =========================================================================
  {
    moduleId: 'p2-m17-statistics-numpy',
    mcq: [
      {
        id: 'p2e-m17-mcq1',
        kindTag: 'numpy-pandas',
        context: '2D NumPy Axis=0 Column Mean Prediction',
        prompt: 'What does `np.array([[10, 20], [30, 40]]).mean(axis=0)` return?',
        code: `import numpy as np
grid = np.array([[10, 20], [30, 40]])
print(grid.mean(axis=0))`,
        options: ['`[20.0, 30.0]` (column-wise vertical mean)', '`[15.0, 35.0]` (row-wise mean)', '`25.0` (scalar)', '`[40, 60]`'],
        correctIndex: 0,
        explanation: '`axis=0` collapses ROWS vertically down each column: column 0 mean `(10+30)/2 = 20.0`, column 1 mean `(20+40)/2 = 30.0`.',
        hints: ['Think `axis=0` goes DOWN across rows per column.', 'Col 0: `(10+30)/2`. Col 1: `(20+40)/2`.', 'Returns `[20., 30.]`!'],
      },
      {
        id: 'p2e-m17-mcq2',
        kindTag: 'numpy-pandas',
        context: 'Python List Multiply vs NumPy Broadcast Prediction',
        prompt: 'Compare `scores * 2` when `scores` is a Python `list` `[10, 20]` versus `np.array([10, 20])`:',
        options: [
          'Python list repeats `[10, 20, 10, 20]`, whereas NumPy multiplies element-wise `[20, 40]`',
          'Both return `[20, 40]`',
          'NumPy raises `TypeError` without a `for` loop',
          'Python list raises `ValueError`',
        ],
        correctIndex: 0,
        explanation: 'NumPy `ndarray` supports vectorized broadcasting (`* 2` multiplies every number), whereas Python lists interpret `* 2` as sequence repetition!',
        hints: ['What does `[1, 2] * 2` do in Part 1 Python?', 'Vectorized broadcasting in NumPy.', 'List repeats vs ndarray scales!'],
      },
      {
        id: 'p2e-m17-mcq3',
        context: 'Mean vs Median Outlier Skew Analysis',
        prompt: 'Estate salaries in Naira are `[120_000, 130_000, 125_000, 135_000, 5_000_000]`. Which average best represents the TYPICAL staff pay?',
        options: [
          '`statistics.median` (~₦130,000), because one `5,000,000` outlier heavily skews `mean`',
          '`statistics.mean` (~₦1,102,000)',
          '`np.sum`',
          '`np.std`',
        ],
        correctIndex: 0,
        explanation: 'Mean absorbs extreme outliers (`5,000,000`), inflating average pay to ₦1.1M despite 4/5 staff earning ~₦130k. Median stays robust at the middle value.',
        hints: ['One CEO salary skews the average.', 'Which metric ignores extreme tails?', '`median`!'],
      },
      {
        id: 'p2e-m17-mcq4',
        kindTag: 'numpy-pandas',
        context: 'ndarray Homogeneous Type Coercion Prediction',
        prompt: 'What happens if you pass mixed ints and a string `np.array([10, 20, "30"])` in NumPy?',
        options: [
          'All elements upcast to homogeneous strings `["10", "20", "30"]` because an `ndarray` holds ONE uniform `dtype`',
          'The array stores mixed `int` and `str` seamlessly like a Python `list`',
          '`"30"` automatically casts to integer `30`',
          'Raises `SyntaxError` immediately',
        ],
        correctIndex: 0,
        explanation: 'Unlike Python lists of pointers, NumPy stores raw typed bytes contiguously with a SINGLE `dtype` per array—mixing strings turns the whole array into string type.',
        hints: ['Why is NumPy fast? Uniform contiguous memory!', 'Common `dtype` across all slots.', 'Upcasts `10` and `20` to strings!'],
      },
      {
        id: 'p2e-m17-mcq5',
        kindTag: 'numpy-pandas',
        context: 'Boolean Mask Filtering Output Prediction',
        prompt: 'Given `temps = np.array([28, 36, 31, 40])`, what does `temps[temps >= 35]` return?',
        options: [`array([36, 40])`, `[False, True, False, True]`, `36`, `[35, 40]`],
        correctIndex: 0,
        explanation: '`temps >= 35` builds a boolean mask `[False, True, False, True]`, and indexing `temps[mask]` extracts only values where the mask is `True`!',
        hints: ['First evaluate `temps >= 35` element-wise.', 'Keep elements at `True` positions.', 'Returns `[36, 40]`!'],
      },
      {
        id: 'p2e-m17-mcq6',
        kindTag: 'numpy-pandas',
        context: 'Reshape (-1) Auto-Dimension Prediction',
        prompt: 'What is the resulting `.shape` of `np.arange(12).reshape(3, -1)`?',
        options: [`(3, 4)`, `(3, 12)`, `(4, 3)`, `ValueError`],
        correctIndex: 0,
        explanation: 'Passing `-1` tells NumPy to calculate that dimension automatically: `12 / 3 = 4`, producing shape `(3, 4)`.',
        hints: ['Total elements stay constant (`12`).', '`3 * ? == 12`.', 'Shape `(3, 4)`!'],
      },
      {
        id: 'p2e-m17-mcq7',
        context: 'Standard Deviation Spread Interpretation',
        prompt: 'Class A has scores `[70, 70, 70, 70]` (`std=0.0`), while Class B has `[40, 70, 70, 100]`. What does a higher `std` tell the teacher?',
        options: [
          'Class B’s scores are much more spread out from the mean despite having the exact same mean of `70`',
          'Class B has a higher median score',
          'Class B has more total students',
          'Class A failed the exam',
        ],
        correctIndex: 0,
        explanation: 'Standard deviation (`std`) measures typical spread/dispersion around the mean (`0` means everyone scored identically).',
        hints: ['Both classes have mean = 70!', 'Compare spread from 70.', '`std` measures dispersion around mean!'],
      },
      {
        id: 'p2e-m17-mcq8',
        context: 'NumPy View Slicing Memory Warning',
        prompt: 'In real NumPy, how does slicing `sub = arr[1:3]` differ from slicing a Python `list` (`lst[1:3]`)?',
        options: [
          'A NumPy slice returns a memory VIEW sharing data with `arr` (so `sub[0] = 99` edits `arr` too unless `.copy()` is called)',
          'NumPy slices always reverse element order',
          'NumPy slices always make an independent deep copy',
          'Python lists return memory views while NumPy copies',
        ],
        correctIndex: 0,
        explanation: 'Python list slicing always allocates a new list copy, whereas NumPy slices return zero-copy memory views for speed. Call `.copy()` when mutating safely.',
        hints: ['Speed vs unintended shared mutation!', 'View vs copy.', 'Call `arr[1:3].copy()` if modifying independently!'],
      },
      {
        id: 'p2e-m17-mcq9',
        context: 'np.arange vs np.linspace Step Endpoint',
        prompt: 'Which NumPy function guarantees generating EXACTLY `5` evenly spaced numbers including BOTH `0.0` and `1.0`?',
        options: [`np.linspace(0, 1, 5)`, `np.arange(0, 1, 5)`, `np.zeros(5)`, `np.eye(5)`],
        correctIndex: 0,
        explanation: '`np.linspace(start, stop, count)` takes the number of points (`5`) and includes `stop` (`[0.0, 0.25, 0.5, 0.75, 1.0]`), whereas `arange(0, 1, 5)` uses step=5 giving only `[0]`.',
        hints: ['Third argument = step size (`arange`) vs sample count (`linspace`).', 'Notice `1.0` endpoint inclusion.', '`np.linspace(0, 1, 5)`!'],
      },
      {
        id: 'p2e-m17-mcq10',
        context: 'Reproducible Simulation Random Seed',
        prompt: 'Why place `np.random.seed(42)` at the top of a lab notebook before sampling random test data?',
        options: [
          'So every run (and every student/grader) generates the exact same repeatable sequence of "random" numbers',
          'To force `randint` to return `42` every time',
          'To encrypt the generated array',
          'To round floats to `42` decimals',
        ],
        correctIndex: 0,
        explanation: 'Fixing a PRNG seed (`42`) makes random simulations reproducible for debugging, science, and automated marking.',
        hints: ['Reproducibility in experiments!', 'Same seed -> identical stream.', 'Enables reproducible tests!'],
      },
      {
        id: 'p2e-m17-mcq11',
        context: '2D Axis=1 Row Sum Check',
        prompt: 'For 2D matrix `m` representing `(3 learners x 4 subjects)`, which call computes each learner’s TOTAL score across all 4 subjects?',
        options: [`m.sum(axis=1)`, `m.sum(axis=0)`, `m.sum()`, `m.mean(axis=0)`],
        correctIndex: 0,
        explanation: '`axis=1` collapses across columns horizontally per row—producing 3 totals (one per learner)!',
        hints: ['Rows = learners (shape 3), Columns = subjects (shape 4).', 'To keep 3 learners, collapse axis 1 (subjects).', '`m.sum(axis=1)`!'],
      },
      {
        id: 'p2e-m17-mcq12',
        context: 'Vectorized `np.where` Conditional Array',
        prompt: 'What does `np.where(np.array([45, 78, 50]) >= 50, 1, 0)` produce?',
        options: [`array([0, 1, 1])`, `array([1, 2])`, `2`, `array([45, 1, 1])`],
        correctIndex: 0,
        explanation: 'Three-argument `np.where(cond, x, y)` evaluates element-wise: `45>=50` is False (`0`), while `78` and `50` are True (`1`), yielding `[0, 1, 1]`.',
        hints: ['Vectorized ternary: if `True` pick 1 else 0.', 'Check `50 >= 50` (True!).', 'Returns `[0, 1, 1]`.'],
      },
    ],
    theory: [
      {
        id: 'p2e-m17-th1',
        context: 'WAEC Cohort Mean vs Median Choice',
        prompt: 'Explain when `statistics.median()` is more honest than `statistics.mean()`, giving an everyday financial example.',
        keyPoints: ['Mean adds all values and divides by `n`, making it highly sensitive to extreme high or low outliers.', 'Median picks the middle sorted value (`50th percentile`), resisting skew from one huge number.', 'Example: Estate household income where one billionaire lives alongside 20 modest families.'],
        modelAnswer: 'Use `median` whenever data is heavily skewed by outliers—such as house prices, medical wait times, or incomes where one billionaire drags the arithmetic `mean` far above what 90% of people actually earn.',
        hints: ['Sensitivity to extreme values.', 'Symmetric vs skewed distributions.', 'Cite income/house price example.'],
      },
      {
        id: 'p2e-m17-th2',
        context: 'NumPy Memory Layout vs Python List Performance',
        prompt: 'Why are NumPy `ndarray` vector operations dramatically faster than looping over a standard Python `list` for millions of numbers?',
        keyPoints: ['Python `list` stores scattered pointers to boxed Python `int`/`float` objects and interprets dynamic type checks inside Python loops.', 'NumPy `ndarray` packs uniform raw numbers contiguously in RAM (`dtype=float64`).', 'Vectorized ops (`arr * 1.1`) delegate straight to compiled C/SIMD loops without per-item Python interpreter overhead.'],
        modelAnswer: 'A Python list stores boxed object pointers scattered across memory and runs dynamic type checks on every `for` iteration. A NumPy `ndarray` stores homogeneous numbers in one contiguous C buffer, allowing vectorized operations like `arr * 2` to run in tight compiled machine loops.',
        hints: ['Scattered boxed pointers vs contiguous homogeneous buffer.', 'Dynamic Python loop overhead vs compiled C loops.', 'Role of single `dtype`.'],
      },
      {
        id: 'p2e-m17-th3',
        context: 'Matrix Axis 0 vs Axis 1 Mental Model',
        prompt: 'Describe a rock-solid mental rule for predicting `axis=0` vs `axis=1` on a 2D matrix `(rows, cols)`.',
        keyPoints: ['Think: "The specified axis is the dimension that COLLAPSES away."', '`axis=0` collapses rows vertically (so you get 1 result per COLUMN).', '`axis=1` collapses columns horizontally (so you get 1 result per ROW).'],
        modelAnswer: 'Ask which axis disappears! For a `(4, 3)` array, `axis=0` collapses axis 0 (4 rows) down each column leaving shape `(3,)`. `axis=1` collapses axis 1 (3 columns) across each row leaving shape `(4,)`.',
        hints: ['"Which axis collapses?"', 'Trace `(4, 3)` output shape for `axis=0` and `axis=1`.', 'State direction: down columns vs across rows.'],
      },
      {
        id: 'p2e-m17-th4',
        context: 'Broadcasting Shape Alignment Rules',
        prompt: 'Explain NumPy broadcasting when evaluating `matrix_3x4 + array_of_4` vs why `matrix_3x4 + array_of_3` fails.',
        keyPoints: ['Broadcasting aligns shapes from the trailing (rightmost) dimension backwards.', 'Dimensions match if equal OR if one of them is `1` (stretched virtually without copying RAM).', '`(3, 4)` aligns rightmost `4` with `(4,)`, whereas `(3, 4)` vs `(3,)` mismatches `4 != 3` and raises `ValueError`.'],
        modelAnswer: 'NumPy aligns shapes from right to left. Adding shape `(4,)` to `(3, 4)` matches the trailing `4` column width and stretches across all 3 rows efficiently. Adding shape `(3,)` fails (`4 != 3`) unless reshaped to `(3, 1)`.',
        hints: ['Compare rightmost dimensions first.', 'Explain `(3, 4)` + `(4,)` vs `(3,)`.', 'Reshape `(3, 1)` stretches columns!'],
      },
      {
        id: 'p2e-m17-th5',
        context: 'Stdlib `statistics` vs Third-Party `numpy` Selection',
        prompt: 'When is Python’s built-in `statistics` module plenty, and when should you install `numpy`?',
        keyPoints: ['Use stdlib `statistics` for small/medium pure Python lists (`mean`, `median`, `mode`, `stdev`) with zero external dependencies.', 'Use `numpy` for multi-dimensional matrices, heavy vector math, boolean array masking, linear algebra (`linalg`), or datasets with thousands/millions of numbers.'],
        modelAnswer: 'Keep things lightweight with built-in `statistics` for small classroom lists or scripts avoiding external packages (`median`, `mode`, `mean`). Reach for `numpy` when working with 2D matrices, boolean filtering, fast large-scale numerical arrays, or `pandas`.',
        hints: ['Small dependency-free lists vs matrices/scale.', 'Features unique to `numpy` (axes, reshaping, masking).', 'Clear practical rule.'],
      },
    ],
    coding: [
      {
        id: 'p2e-m17-code1',
        context: 'NumPy Axis-1 Classroom Totals',
        title: 'Row Sums on 2D Marks Matrix',
        prompt: 'Given `marks = np.array([[80, 90], [70, 60], [95, 85]])`, print `marks.sum(axis=1).tolist()`.',
        starterCode: `import numpy as np

marks = np.array([[80, 90], [70, 60], [95, 85]])
# Print row sums as a list using .tolist()
`,
        expectedOutput: '[170, 130, 180]',
        hint: '`print(marks.sum(axis=1).tolist())`.',
        hints: ['Use `axis=1` to sum across each student row.', 'Call `.tolist()` for clean list print.', 'Expect `[170, 130, 180]`.'],
      },
      {
        id: 'p2e-m17-code2',
        context: 'Boolean Mask High-Score Extraction',
        title: 'Filter Vector With Mask (`>= 75`)',
        prompt: 'Using NumPy boolean masking on `scores = np.array([62, 78, 91, 74, 85])`, print `scores[scores >= 75].tolist()`.',
        starterCode: `import numpy as np

scores = np.array([62, 78, 91, 74, 85])
# Filter scores >= 75 and print .tolist()
`,
        expectedOutput: '[78, 91, 85]',
        hint: '`print(scores[scores >= 75].tolist())`.',
        hints: ['Build mask `scores >= 75`.', 'Index `scores[mask]`.', 'Convert via `.tolist()`.'],
      },
      {
        id: 'p2e-m17-code3',
        context: 'Electricity Bill Stats Median vs Mean',
        title: 'Compare `statistics.median` & `mean`',
        prompt: 'Using `statistics`, compute `median` and `mean` on `bills = [4000, 4200, 4100, 3900, 50000]` and print `f"{int(med)}|{int(avg)}"`.',
        starterCode: `import statistics

bills = [4000, 4200, 4100, 3900, 50000]
# Compute statistics.median(bills) and statistics.mean(bills)
`,
        expectedOutput: '4100|13240',
        hint: '`med = statistics.median(bills); avg = statistics.mean(bills); print(f"{int(med)}|{int(avg)}")`.',
        hints: ['Notice how `50000` pulls `mean` to `13240` while `median` stays `4100`!', 'Cast with `int(...)`.', 'Outputs `4100|13240`.'],
      },
      {
        id: 'p2e-m17-code4',
        context: 'Matrix Reshape & Flatten Pipeline',
        title: 'Build 2x3 Grid With `arange` + `reshape`',
        prompt: 'Create `grid = np.arange(1, 7).reshape(2, 3)` and print `grid.shape` followed by `grid.sum(axis=0).tolist()` separated by a space.',
        starterCode: `import numpy as np

# Build grid of 1..6 shaped (2, 3) and print shape and column sums
`,
        expectedOutput: '(2, 3) [5, 7, 9]',
        hint: '`grid = np.arange(1, 7).reshape(2, 3); print(grid.shape, grid.sum(axis=0).tolist())`.',
        hints: ['`np.arange(1, 7)` creates `[1, 2, 3, 4, 5, 6]`.', 'Column sums: `1+4=5`, `2+5=7`, `3+6=9`.', 'Expect `(2, 3) [5, 7, 9]`.'],
      },
      {
        id: 'p2e-m17-code5',
        context: 'Vectorized `np.where` Pass Grading',
        title: 'Label Array Values With `np.where`',
        prompt: 'Use `np.where(arr >= 50, 1, 0)` on `arr = np.array([40, 50, 88, 39])` and print `.tolist()`.',
        starterCode: `import numpy as np

arr = np.array([40, 50, 88, 39])
# Apply np.where(arr >= 50, 1, 0) and print .tolist()
`,
        expectedOutput: '[0, 1, 1, 0]',
        hint: '`print(np.where(arr >= 50, 1, 0).tolist())`.',
        hints: ['Pass condition `arr >= 50`, true value `1`, false value `0`.', 'Call `.tolist()`.', 'Expect `[0, 1, 1, 0]`.'],
      },
      {
        id: 'p2e-m17-code6',
        context: 'Broadcasting Linear Tax Multiplier',
        title: 'Scale Array Elements Without Loops',
        prompt: 'Multiply `prices = np.array([1000, 2000, 4000])` by `1.1` (10% VAT) and print `[int(x) for x in (prices * 1.1).tolist()]`.',
        starterCode: `import numpy as np

prices = np.array([1000, 2000, 4000])
# Multiply by 1.1 and print integer list
`,
        expectedOutput: '[1100, 2200, 4400]',
        hint: '`res = prices * 1.1; print([int(round(x)) for x in res.tolist()])`.',
        hints: ['Vectorized multiplication scales every item.', 'Round cleanly before `int(...)` if float `4400.0000001`.', 'Expect `[1100, 2200, 4400]`.'],
      },
    ],
    debugging: [
      {
        id: 'p2e-m17-dbg1',
        context: 'Python List Multiplication Instead of NumPy Bug',
        title: 'Convert List to `np.array` Before `* 3`',
        prompt: 'Wrap `fares = [100, 200]` inside `np.array(...)` so multiplying by `3` outputs `[300, 600]` instead of repeating `[100, 200, 100, 200, 100, 200]`.',
        buggyCode: `import numpy as np
fares = [100, 200]
tripled = fares * 3
print(tripled)`,
        expectedOutput: '[300, 600]',
        hint: 'Use `fares = np.array([100, 200])` and `print(tripled.tolist())`.',
        hints: ['Plain Python `list * 3` repeats items.', 'Use `np.array([100, 200])`.', 'Expect `[300, 600]`.'],
      },
      {
        id: 'p2e-m17-dbg2',
        context: 'Axis 0 vs Axis 1 Swapped Column Summary Bug',
        title: 'Fix Wrong Axis Parameter in Matrix Sum',
        prompt: 'Change `axis=1` to `axis=0` so `m.sum(...)` returns sums per COLUMN (`[40, 60]`) instead of per row.',
        buggyCode: `import numpy as np
m = np.array([[10, 20], [30, 40]])
print(m.sum(axis=1).tolist())`,
        expectedOutput: '[40, 60]',
        hint: 'Column sums collapse rows (`axis=0`).',
        hints: ['`10+30=40` and `20+40=60` are column totals.', 'Use `axis=0`.', 'Expect `[40, 60]`.'],
      },
      {
        id: 'p2e-m17-dbg3',
        context: 'Reshape Size Mismatch ValueError Fix',
        title: 'Fix Incompatible `reshape(3, 3)` on 8 Elements',
        prompt: 'Change `reshape(3, 3)` to `reshape(2, 4)` (or `(2, -1)`) to match 8 elements cleanly and print `mat.shape`.',
        tracebackPreview: `ValueError: cannot reshape array of size 8 into shape (3,3)`,
        buggyCode: `import numpy as np
arr = np.arange(8)
mat = arr.reshape(3, 3)
print(mat.shape)`,
        expectedOutput: '(2, 4)',
        hint: '`arr` has 8 elements; `3 * 3 = 9` fails, while `arr.reshape(2, 4)` equals 8.',
        hints: ['Total size must stay `8`.', 'Change `(3, 3)` to `(2, 4)`.', 'Prints `(2, 4)`.'],
      },
      {
        id: 'p2e-m17-dbg4',
        context: 'Precedence Missing Parens in Compound NumPy Mask',
        title: 'Compare Each Bound Explicitly (`&`)',
        prompt: 'Compute values between `20` and `40` inclusive by using `[(20 <= x <= 40)]` style via `(arr >= 20) & (arr <= 40)` or sequential filtering so `[25, 35]` prints.',
        buggyCode: `import numpy as np
arr = np.array([10, 25, 35, 50])
# Fix filter to keep values >= 20 and <= 40
mid = arr[arr >= 20]
print(mid.tolist())`,
        expectedOutput: '[25, 35]',
        hint: 'Add second filter step `mid = mid[mid <= 40]`.',
        hints: ['Line 4 only filtered `>= 20`, leaving `50` in!', 'Also filter `<= 40`.', 'Expect `[25, 35]`.'],
      },
    ],
  },

  // =========================================================================
  // M18: PANDAS DATAFRAMES (12 MCQ incl. DataFrame prediction, 5 Theory, 6 Coding, 4 Debugging)
  // =========================================================================
  {
    moduleId: 'p2-m18-pandas',
    mcq: [
      {
        id: 'p2e-m18-mcq1',
        kindTag: 'numpy-pandas',
        context: 'DataFrame vs Series Type Selection Prediction',
        prompt: 'Given `df = pd.DataFrame({"name": ["Ada", "Chidi"], "score": [90, 82]})`, what types do `df["score"]` vs `df[["name", "score"]]` return?',
        options: [
          '`df["score"]` returns a 1D `Series`, while `df[["name", "score"]]` returns a 2D `DataFrame`',
          'Both return Python lists',
          'Both return 2D `DataFrame`s',
          '`df[["score"]]` raises `KeyError`',
        ],
        correctIndex: 0,
        explanation: 'Single brackets with one column name (`df["col"]`) extract a 1D `Series`, whereas double brackets with a column list (`df[["col"]]`) keep a 2D `DataFrame`.',
        hints: ['Notice single `"score"` vs list `["name", "score"]`.', 'One column = `Series`; column list = `DataFrame`.', 'Distinction matters for chained `.shape` and methods!'],
      },
      {
        id: 'p2e-m18-mcq2',
        kindTag: 'numpy-pandas',
        context: 'Groupby Mean Aggregation Shape Prediction',
        prompt: 'Given 5 rows across 2 towns (`"Lagos"`, `"Abuja"`) in column `"city"` and column `"sales"`, how many rows does `df.groupby("city")["sales"].mean()` have?',
        code: `df.groupby("city")["sales"].mean()`,
        options: ['2 (one per unique city group)', '5 (one per input row)', '1 (overall grand mean)', '0'],
        correctIndex: 0,
        explanation: '`groupby("city")` collapses all rows sharing the same `"city"` into one summary group per unique value (`Lagos` and `Abuja`).',
        hints: ['How many unique cities exist?', 'Aggregation shrinks rows to unique group keys.', '2 rows!'],
      },
      {
        id: 'p2e-m18-mcq3',
        kindTag: 'numpy-pandas',
        context: 'Python `and` vs pandas `&` Filter Precedence Trap',
        prompt: 'Why does `df[df["age"] >= 18 and df["paid"] == True]` raise `ValueError: The truth value of a Series is ambiguous`?',
        options: [
          'Python’s `and`/`or` only accept single booleans; element-wise Series conditions must use bitwise `&` / `|` with parentheses `(cond1) & (cond2)`',
          'pandas forbids filtering on two columns at once',
          '`df["paid"]` must be converted to string `"True"`',
          'Parentheses are not allowed inside `df[...]`',
        ],
        correctIndex: 0,
        explanation: 'Python evaluates `Series and Series` as a single yes/no truth value (`ValueError`). Wrap each condition in `(...)` and combine with `&` (AND), `|` (OR), and `~` (NOT).',
        hints: ['Python `and` vs bitwise `&`.', 'Why are parentheses mandatory around `(df["a"] > 0) & (df["b"] > 0)`?', 'Use `(c1) & (c2)`!'],
      },
      {
        id: 'p2e-m18-mcq4',
        context: 'Missing Values Audit (`isna` vs `fillna` vs `dropna`)',
        prompt: 'When cleaning survey data where 30% of rows left `"optional_phone"` empty (`None`/`NaN`), why check before calling `df.dropna()` blindly?',
        options: [
          '`df.dropna()` drops ANY row containing missing values across ANY column, potentially throwing away 30% of valid core responses',
          '`df.dropna()` replaces missing values with `0` automatically',
          '`df.dropna()` only checks column 0',
          '`df.dropna()` deletes the entire CSV file from disk',
        ],
        correctIndex: 0,
        explanation: 'Use `.fillna(...)` or target specific columns (`subset=`) rather than blindly dropping every row with one empty optional cell.',
        hints: ['Default `dropna()` discards entire row if ANY cell is null.', 'Impact on non-critical optional columns.', 'Inspect `.isna()` and fill or subset thoughtfully!'],
      },
      {
        id: 'p2e-m18-mcq5',
        kindTag: 'numpy-pandas',
        context: 'loc Label vs iloc Position Slicing Difference',
        prompt: 'In pandas, how do `df.loc[0]` and `df.iloc[0]` differ if a table was filtered and now has row index labels `[10, 12, 15]`?',
        options: [
          '`df.iloc[0]` returns the first row at position 0 (label `10`), while `df.loc[0]` raises `KeyError: 0` because label `0` is gone!',
          'Both return the row with label `10`',
          '`df.loc[0]` always means integer position 0',
          '`df.iloc[0]` reads column 0 instead of row 0',
        ],
        correctIndex: 0,
        explanation: '`iloc` = integer position (`0`th row in table); `loc` = index label (`df.index` key lookup). Notice how `.loc[10]` looks up label `10`!',
        hints: ['**i**loc = integer position; **loc** = label name.', 'Row label `0` was filtered out!', '`iloc[0]` gets first position; `loc[0]` looks for label `0`!'],
      },
      {
        id: 'p2e-m18-mcq6',
        context: 'pd.merge vs pd.concat Use Case Choice',
        prompt: 'You have `students_df` (with `student_id`, `name`) and `payments_df` (with `student_id`, `amount`). Which pandas function joins them by matching `student_id`?',
        options: [
          '`pd.merge(students_df, payments_df, on="student_id")`',
          '`pd.concat([students_df, payments_df])`',
          '`students_df.dropna(payments_df)`',
          '`students_df.sort_values("student_id")`',
        ],
        correctIndex: 0,
        explanation: '`pd.merge(..., on="student_id")` performs SQL-style relational joins by key column, whereas `pd.concat` simply stacks tables top-to-bottom or side-by-side.',
        hints: ['Relational key join vs table stacking.', 'SQL JOIN equivalent in pandas.', '`pd.merge`!'],
      },
      {
        id: 'p2e-m18-mcq7',
        context: 'Duplicate Rows Deduplication Action',
        prompt: 'Which method cleans accidental double-submitted rows based on matching `"receipt_id"`?',
        options: [
          '`df.drop_duplicates(subset=["receipt_id"])`',
          '`df.dropna()`',
          '`df.rename()`',
          '`df.describe()`',
        ],
        correctIndex: 0,
        explanation: '`drop_duplicates(subset=[...])` removes repeated entries sharing the same unique identifier.',
        hints: ['Removes repeated records.', 'Pass `subset=[...]` to target key columns.', '`df.drop_duplicates(...)`!'],
      },
      {
        id: 'p2e-m18-mcq8',
        context: 'Vectorized `.str` Series Text Cleaning',
        prompt: 'On a column `df["city"] = pd.Series(["  lagos ", "ABUJA"])`, how do you uppercase and trim every row cleanly?',
        options: [
          '`df["city"].str.strip().str.upper()`',
          '`df["city"].strip().upper()`',
          '`df["city"].upper()`',
          '`str(df["city"]).upper()`',
        ],
        correctIndex: 0,
        explanation: 'A pandas `Series` exposes vectorized string helpers under the `.str` accessor (`s.str.strip().str.upper()`).',
        hints: ['Needs the `.str` namespace on Series!', 'Chain `.str.strip()` then `.str.upper()`.', 'Works across every row cleanly!'],
      },
      {
        id: 'p2e-m18-mcq9',
        context: 'Derived Column Arithmetic Rule',
        prompt: 'In `df`, how do you add a new `"total"` column multiplying `"price"` by `"qty"` row-by-row?',
        options: [
          '`df["total"] = df["price"] * df["qty"]`',
          '`df.total = "price * qty"`',
          '`df.add_col("total")`',
          '`for i in df: df["total"] = price * qty`',
        ],
        correctIndex: 0,
        explanation: 'Assigning to a new column key (`df["total"] = ...`) using vectorized Series arithmetic creates/replaces the column cleanly across all rows.',
        hints: ['Vectorized column-to-column multiplication.', 'Assign directly into `df["new_col"]`.', '`df["total"] = df["price"] * df["qty"]`!'],
      },
      {
        id: 'p2e-m18-mcq10',
        context: 'Immutability Chain `inplace` Clarity',
        prompt: 'Why do modern pandas guides advise writing `df = df.sort_values("score", ascending=False)` instead of calling `df.sort_values("score")` without assigning it?',
        options: [
          '`sort_values()` returns a NEW sorted DataFrame leaving `df` unchanged unless assigned or copied',
          '`sort_values()` prints directly to screen',
          'Because `sort_values()` always modifies `df` in place anyway',
          'Assigning creates duplicate columns',
        ],
        correctIndex: 0,
        explanation: 'Like most pandas transforms (`fillna`, `dropna`, `rename`, `sort_values`), calling without reassignment leaves the original `df` untouched!',
        hints: ['Similar to `"lagos".upper()` returning a new value.', 'Assign result back cleanly.', '`df = df.sort_values(...)`!'],
      },
      {
        id: 'p2e-m18-mcq11',
        context: 'Quick Exploratory Summary Methods',
        prompt: 'Which pair of DataFrame methods quickly reveals column non-null counts/dtypes AND summary stats (`count, mean, min, max`) on numeric columns?',
        options: [
          '`df.info()` and `df.describe()`',
          '`df.to_csv()` and `df.merge()`',
          '`df.drop()` and `df.fillna()`',
          '`df.tail()` and `df.columns()`',
        ],
        correctIndex: 0,
        explanation: '`.info()` inspects schema, row counts, and non-null counts, while `.describe()` summarizes numeric distributions at a glance.',
        hints: ['Schema inspection + statistical summary.', 'Two classic first-look EDA calls.', '`info()` and `describe()`!'],
      },
      {
        id: 'p2e-m18-mcq12',
        context: 'Tidy Export Without Synthetic Index Column',
        prompt: 'When exporting a DataFrame in real Python via `df.to_csv("out.csv")`, why add `index=False` if the row index is just `0, 1, 2...`?',
        options: [
          'Prevents writing an unnecessary extra `Unnamed: 0` column `0, 1, 2...` into the CSV',
          'Skips writing column headers',
          'Converts commas to tabs automatically',
          'Compresses the file into ZIP',
        ],
        correctIndex: 0,
        explanation: '`index=False` drops meaningless default integer indices so re-reading the CSV later doesn’t accumulate extra `Unnamed: 0` columns.',
        hints: ['Avoids `Unnamed: 0` junk column on reload.', 'Keeps CSV clean matching actual data headers.', 'Pass `index=False`!'],
      },
    ],
    theory: [
      {
        id: 'p2e-m18-th1',
        context: 'School Data Hub DataFrame vs CSV Design',
        prompt: 'Explain three advantages `pandas` offers over standard `csv.DictReader` + plain Python loops for data analysis.',
        keyPoints: ['Vectorized column math (`df["maths"] + 5`) and `.str` cleaning without boilerplate `for` loops.', 'Built-in schema inspection (`info()`, `describe()`), missing-value handling (`isna()`, `fillna()`), and deduplication.', 'One-line aggregations (`groupby().agg()`), relational joins (`merge()`), and automatic numeric type inference (`read_csv()`).'],
        modelAnswer: '`csv.DictReader` reads everything as raw strings and requires manual loops for sums, grouping, and joins. `pandas` infers numeric types on load, gives vectorized column math and `.isna()`/`.fillna()` cleaning tools, and summarizes/merges tables in single readable calls like `df.groupby(...).mean()`.',
        hints: ['Type inference (`csv` reads strings).', 'Vectorization vs manual loops.', '`groupby`, `fillna`, `merge`.'],
      },
      {
        id: 'p2e-m18-th2',
        context: 'Groupby Split-Apply-Combine Pipeline',
        prompt: 'Walk through the three phases ("Split -> Apply -> Combine") of `df.groupby("class")["maths"].mean()`.',
        keyPoints: ['Split: divides `df` into sub-tables keyed by each unique `"class"` value (e.g. `SS1`, `SS2`, `SS3`).', 'Apply: computes `.mean()` independently inside each sub-table’s `"maths"` column.', 'Combine: stitches those per-class results back together into a clean summary Series/DataFrame.'],
        modelAnswer: 'Split groups rows sharing the same `"class"` label into separate buckets; Apply runs `.mean()` on `"maths"` inside each bucket; Combine assembles each class’s label and computed average into one tidy result table.',
        hints: ['Define Split, Apply, Combine step by step.', 'Use `"class"` and `"maths"` in your trace.', 'State the final output shape.'],
      },
      {
        id: 'p2e-m18-th3',
        context: 'Data Cleaning Strategy Before Plotting',
        prompt: 'Outline a safe 4-step cleaning checklist after loading a messy CSV via `pd.read_csv()`.',
        keyPoints: ['1. Inspect with `df.head()`, `df.info()`, and `df.isna()` to spot nulls, wrong types, and typos.', '2. Normalise dirty text columns via `.str.strip().str.lower()`.', '3. Remove true duplicates (`drop_duplicates()`) and handle missing cells intentionally (`fillna()` or targeted `dropna()`).', '4. Verify summary ranges with `df.describe()` before computing KPIs or charts.'],
        modelAnswer: 'First inspect schema/nulls with `head()` and `info()`; second normalise inconsistent casing/spacing via `.str`; third deduplicate (`drop_duplicates()`) and handle nulls intentionally (`fillna` vs `dropna`); fourth sanity-check min/max/mean with `describe()` before trusting charts.',
        hints: ['Inspect -> Clean text -> Handle nulls/dups -> Sanity check.', 'Name exact pandas methods.', 'Why check `describe()` at the end?'],
      },
      {
        id: 'p2e-m18-th4',
        context: 'Merge Join Strategy Risk (`inner` vs `left`)',
        prompt: 'Contrast `how="inner"` vs `how="left"` in `pd.merge(students, scores, on="id")` when one student missed the test.',
        keyPoints: ['`how="inner"` (default): drops rows whose `id` is missing from EITHER table—hiding the absent student silently!', '`how="left"`: preserves ALL rows from the left `students` table, filling missing test columns with `NaN`/`None`.', 'Use `how="left"` when auditing missing submissions or incomplete matches.'],
        modelAnswer: 'An `inner` merge only keeps IDs present in both tables, quietly hiding a student absent from `scores`. A `left` merge keeps every row from `students` and fills missing scores with null/`NaN`, letting teachers see exactly who needs a catch-up exam.',
        hints: ['What happens to unmatched rows?', 'Trace an absent student.', 'Audit visibility!'],
      },
      {
        id: 'p2e-m18-th5',
        context: 'Row Indexing `loc` vs `iloc` Disambiguation',
        prompt: 'Why does pandas maintain BOTH `.loc[...]` and `.iloc[...]` instead of plain `df[0]`?',
        keyPoints: ['`df["col"]` indexes COLUMNS by name, creating ambiguity for integer labels vs row positions.', '`.iloc[pos]` strictly selects by 0-based positional row/col integer.', '`.loc[label]` strictly selects by index labels (strings, dates, or original preserved integer IDs after filtering).'],
        modelAnswer: 'Because `df[x]` reads columns first, pandas uses `.loc` for explicit label lookup (e.g. student ID or date index) and `.iloc` for strict 0-based integer positions—removing ambiguity even when row labels skip numbers after filtering or sorting.',
        hints: ['Column vs row ambiguity in `df[...]`.', 'Label vs integer position.', 'After sorting/filtering, `loc[0]` vs `iloc[0]` diverge!'],
      },
    ],
    coding: [
      {
        id: 'p2e-m18-code1',
        context: 'VirtualFS CSV Load & High-Achiever Query',
        title: 'Filter `students.csv` With `df.query`',
        prompt: 'Load `"/data/students.csv"` with `pd.read_csv`, filter `computer >= 90` with `.query("computer >= 90")`, and print `res["name"].tolist()`.',
        starterCode: `import pandas as pd

df = pd.read_csv("/data/students.csv")
# Filter computer >= 90 and print res["name"].tolist()
`,
        expectedOutput: "['Amaka', 'Bola']",
        hint: '`res = df.query("computer >= 90"); print(res["name"].tolist())`.',
        hints: ['Pass `"computer >= 90"` to `df.query(...)`.', 'Select column `res["name"]`.', 'Call `.tolist()`.'],
      },
      {
        id: 'p2e-m18-code2',
        context: 'Messy Inventory Fillna & Mean Check',
        title: 'Clean Missing Cells via `.fillna(0)`',
        prompt: 'Given `df = pd.DataFrame({"qty": [10, None, 20]})`, fill missing values with `0` (`df.fillna(0)`), and print `int(clean["qty"].sum())`.',
        starterCode: `import pandas as pd

df = pd.DataFrame({"qty": [10, None, 20]})
# Fill missing values with 0 and print sum of "qty" as int
`,
        expectedOutput: '30',
        hint: '`clean = df.fillna(0); print(int(clean["qty"].sum()))`.',
        hints: ['Call `df.fillna(0)`.', 'Sum `"qty"` column.', 'Expect `30`.'],
      },
      {
        id: 'p2e-m18-code3',
        context: 'Groupby Region Revenue Rollup',
        title: 'Group & Sum Market Sales',
        prompt: 'Group `df` by `"hub"`, sum `"sales"`, and print `grouped.tolist()` (`[1000, 300]`).',
        starterCode: `import pandas as pd

df = pd.DataFrame({"hub": ["North", "South", "North"], "sales": [400, 300, 600]})
# Group by "hub", sum "sales", and print grouped.tolist()
`,
        expectedOutput: '[1000, 300]',
        hint: '`grouped = df.groupby("hub")["sales"].sum(); print(grouped.tolist())`.',
        hints: ['Call `df.groupby("hub")["sales"].sum()`.', 'Call `.tolist()` inside `print(...)`.', 'Verify `[1000, 300]`.'],
      },
      {
        id: 'p2e-m18-code4',
        context: 'Duplicates Cleanup Pipeline',
        title: 'Deduplicate Submitted Attendance Rows',
        prompt: 'Remove duplicate `"id"` entries using `df.drop_duplicates(subset=["id"])` and print `clean["id"].tolist()`.',
        starterCode: `import pandas as pd

df = pd.DataFrame({"id": [1, 2, 1, 3], "name": ["Ada", "Bola", "Ada", "Kemi"]})
# Drop duplicates on subset=["id"] and print clean["id"].tolist()
`,
        expectedOutput: '[1, 2, 3]',
        hint: '`clean = df.drop_duplicates(subset=["id"]); print(clean["id"].tolist())`.',
        hints: ['Remember `drop_duplicates` returns a NEW DataFrame.', 'Pass `subset=["id"]`.', 'Prints `[1, 2, 3]`.'],
      },
      {
        id: 'p2e-m18-code5',
        context: 'Series String Accessor Text Clean',
        title: 'Normalise Town Names With `.str`',
        prompt: 'Trim whitespace and title-case `"city"` via `df["city"].str.strip().str.upper()` and print `.tolist()`.',
        starterCode: `import pandas as pd

df = pd.DataFrame({"city": ["  aba ", "kano  "]})
# Strip & uppercase using .str accessor and print .tolist()
`,
        expectedOutput: "['ABA', 'KANO']",
        hint: '`print(df["city"].str.strip().str.upper().tolist())`.',
        hints: ['Chain `.str.strip()` then `.str.upper()`.', 'Convert Series with `.tolist()`.', "Expect `['ABA', 'KANO']`."],
      },
      {
        id: 'p2e-m18-code6',
        context: 'Left Merge Audit Preservation',
        title: 'Left Join Two Tables With `pd.merge`',
        prompt: 'Left-merge `users` and `fees` on `"id"` (`how="left"`), fill missing `"amt"` with `0` (`fillna(0)`), and print `merged["amt"].tolist()`.',
        starterCode: `import pandas as pd

users = pd.DataFrame({"id": [1, 2], "name": ["Ada", "Musa"]})
fees = pd.DataFrame({"id": [1], "amt": [5000]})
# Merge with how="left", fillna(0), and print merged["amt"].tolist()
`,
        expectedOutput: '[5000, 0]',
        hint: '`merged = pd.merge(users, fees, on="id", how="left").fillna(0); print(merged["amt"].tolist())`.',
        hints: ['Use `pd.merge(users, fees, on="id", how="left")`.', 'Chain `.fillna(0)` so Musa’s missing fee becomes `0`.', 'Prints `[5000, 0]`.'],
      },
    ],
    debugging: [
      {
        id: 'p2e-m18-dbg1',
        context: 'Unassigned Sort Returning Original Order Bug',
        title: 'Assign Sorted DataFrame Return Value',
        prompt: 'Reassign `df = df.sort_values("score", ascending=False)` so the highest score `95` prints first in `df["name"].tolist()`.',
        buggyCode: `import pandas as pd
df = pd.DataFrame({"name": ["Tobi", "Ngozi"], "score": [70, 95]})
df.sort_values("score", ascending=False)
print(df["name"].tolist())`,
        expectedOutput: "['Ngozi', 'Tobi']",
        hint: 'Save the returned DataFrame on line 3: `df = df.sort_values("score", ascending=False)`.',
        hints: ['`df.sort_values(...)` returns a new DataFrame instead of mutating in place.', 'Assign `df = ...`.', "Prints `['Ngozi', 'Tobi']`."],
      },
      {
        id: 'p2e-m18-dbg2',
        context: 'Single Bracket vs List Column KeyError',
        title: 'Pass Column Names as a Python List `[["a", "b"]]`',
        prompt: 'Fix `KeyError` when selecting two columns `"name"` and `"maths"` by using double square brackets `df[["name", "maths"]]` and printing `len(sub.columns)`.',
        tracebackPreview: `KeyError: 'Column ("name", "maths") not found'`,
        buggyCode: `import pandas as pd
df = pd.read_csv("/data/students.csv")
sub = df["name", "maths"]
print(len(sub.columns))`,
        expectedOutput: '2',
        hint: 'Change `df["name", "maths"]` to `df[["name", "maths"]]`.',
        hints: ['Multiple columns require passing a list `["name", "maths"]` inside `df[...]`.', 'Add extra square brackets.', 'Prints `2`.'],
      },
      {
        id: 'p2e-m18-dbg3',
        context: 'Missing `.str` Accessor Series Method Crash',
        title: 'Add `.str` Namespace Before `.strip()`',
        prompt: 'Fix `AttributeError: \'Series\' object has no attribute \'strip\'` by writing `.str.strip()` cleanly.',
        tracebackPreview: `AttributeError: 'Series' object has no attribute 'strip'`,
        buggyCode: `import pandas as pd
df = pd.DataFrame({"tag": ["  rice ", " beans "]})
print(df["tag"].strip().tolist())`,
        expectedOutput: "['rice', 'beans']",
        hint: 'Insert `.str` before `.strip()` -> `df["tag"].str.strip().tolist()`.',
        hints: ['`Series` requires `.str` to vectorize string methods.', 'Use `.str.strip()`.', "Expect `['rice', 'beans']`."],
      },
      {
        id: 'p2e-m18-dbg4',
        context: 'Wrong Merge Join Dropping Unpaid Student',
        title: 'Switch `how="inner"` to `how="left"`',
        prompt: 'Keep BOTH students (`len(m) == 2`) even though student 2 has no payment row yet by passing `how="left"`.',
        buggyCode: `import pandas as pd
a = pd.DataFrame({"id": [1, 2], "name": ["Uche", "Binta"]})
b = pd.DataFrame({"id": [1], "paid": [True]})
m = pd.merge(a, b, on="id", how="inner")
print(len(m))`,
        expectedOutput: '2',
        hint: 'Change `how="inner"` to `how="left"`.',
        hints: ['Inner join discards `Binta` (`id=2`).', 'Left join retains all rows from `a`.', 'Prints `2`.'],
      },
    ],
  },

  // =========================================================================
  // M19: WEB SCRAPING (12 MCQ, 5 Theory, 6 Coding, 4 Debugging)
  // =========================================================================
  {
    moduleId: 'p2-m19-web-scraping',
    mcq: [
      {
        id: 'p2e-m19-mcq1',
        context: 'Polite Bot Etiquette Robots Exclusion',
        prompt: 'What file should a responsible scraper inspect FIRST at `https://example.org/robots.txt` before crawling pages?',
        options: [
          '`robots.txt` to check disallowed paths (`/admin/`) and `Crawl-delay` instructions',
          '`passwords.txt` to log in automatically',
          '`index.css` to download page fonts',
          '`styles.json` to bypass rate limits',
        ],
        correctIndex: 0,
        explanation: 'Checking `/robots.txt` (plus site Terms of Service and using `time.sleep(...)`) ensures scrapers respect disallowed paths and avoid overloading community servers.',
        hints: ['Look at the `/robots.txt` path.', 'Lists `Allow`, `Disallow`, and `Crawl-delay`.', 'Always check ethics & public APIs first!'],
      },
      {
        id: 'p2e-m19-mcq2',
        context: 'find vs find_all Return Type Trap',
        prompt: 'What is the key difference between `soup.find("li")` and `soup.find_all("li")` if zero `<li>` elements match?',
        options: [
          '`find()` returns `None` (which crashes `.text` if unchecked), while `find_all()` returns an empty list `[]`',
          'Both return `[]`',
          '`find_all()` returns `None`',
          '`find()` raises `KeyError`',
        ],
        correctIndex: 0,
        explanation: '`find()` returns ONLY the first matching `Tag` or `None`; `find_all()` always returns a `list` of matches (`[]` if empty). Guard `if tag:` before reading `tag.text`!',
        hints: ['Single item or `None` vs list.', 'What triggers `AttributeError: NoneType has no attribute text`?', 'Guard `.find()` before accessing `.text`!'],
      },
      {
        id: 'p2e-m19-mcq3',
        context: 'BS4 Reserved Keyword Class Filter',
        prompt: 'Why does BeautifulSoup use `soup.find_all("span", class_="price")` with a trailing underscore on `class_`?',
        options: [
          'Because `class` is a reserved Python keyword (`class Foo:`) and cannot be used as a function keyword argument name',
          'To convert the CSS class into uppercase',
          'To select only the last matching span',
          'Because HTML spells it `class_`',
        ],
        correctIndex: 0,
        explanation: 'Writing `class="price"` inside a Python call is a `SyntaxError` because `class` starts class definitions. `class_` (or `select(".price")`) sidesteps the keyword cleanly.',
        hints: ['Reserved keywords in Python.', 'You cannot write `foo(class="x")`.', 'Add trailing `_` or use CSS `select(".price")`!'],
      },
      {
        id: 'p2e-m19-mcq4',
        context: 'CSS Selector Specificity Advantage',
        prompt: 'Which CSS selector passed to `soup.select(...)` specifically targets ONLY `<td class="price">` elements INSIDE `<table id="price-table">`?',
        options: [
          '`"#price-table td.price"`',
          '`"table"`',
          '`".price-table #td"`',
          '`"td > #price-table"`',
        ],
        correctIndex: 0,
        explanation: '`#` matches an `id`, `.` matches a CSS class, and space means descendant: `#price-table td.price` narrows right down to price cells inside that exact table.',
        hints: ['`#` = ID selector, `.` = class selector.', 'Parent then space then child selector.', '`"#price-table td.price"`!'],
      },
      {
        id: 'p2e-m19-mcq5',
        context: 'Scraped Anchor Attribute Extraction',
        prompt: 'Given `<a class="next-page" href="/page/2">Next</a>` stored in `link`, how do you extract `"/page/2"` rather than `"Next"`?',
        options: ['`link["href"]` (or `link.get("href")`)', '`link.text`', '`link.string`', '`link.tag`'],
        correctIndex: 0,
        explanation: '`.text` returns visible text (`"Next"`), while dictionary indexing `tag["href"]` or safe `.get("href")` reads HTML attributes!',
        hints: ['Visible inner text vs tag attribute.', 'Use square brackets or `.get()`.', '`link["href"]` / `link.get("href")`!'],
      },
      {
        id: 'p2e-m19-mcq6',
        context: 'Messy Currency Text Normalization',
        prompt: 'You scrape `raw = "  ₦ 7,500.00 !!  "`. Which pipeline cleanly extracts integer `7500`?',
        options: [
          'Strip spaces/symbols with regex `re.search(r"[\\d,]+", raw)` -> remove `,` -> `int(...)`',
          'Call `int(raw)` directly',
          'Call `raw.split()[0]`',
          'Call `float(raw.strip())` directly',
        ],
        correctIndex: 0,
        explanation: '`int("₦ 7,500.00 !!")` fails with `ValueError`. Clean formatting/commas first before casting to `int` or `float`.',
        hints: ['Watch out for `₦`, commas, `.00`, and `!!`.', 'Extract digits cleanly first.', 'Remove commas before `int(...)`!'],
      },
      {
        id: 'p2e-m19-mcq7',
        context: 'API First vs Fragile Scraping Priority',
        prompt: 'Why check whether a website already offers an official public JSON API BEFORE writing an HTML scraper?',
        options: [
          'APIs return stable structured JSON with clear terms & lower server load, whereas HTML layouts break anytime a designer tweaks CSS classes',
          'Web scrapers cannot read numbers above 1,000',
          'HTML files never use UTF-8',
          'APIs do not use HTTP',
        ],
        correctIndex: 0,
        explanation: 'A single CSS redesign breaks scrapers, whereas documented JSON APIs provide stable contracts, less bandwidth waste, and explicit permission.',
        hints: ['HTML changes whenever UI changes.', 'JSON gives structured data directly.', 'Always prefer official APIs when available!'],
      },
      {
        id: 'p2e-m19-mcq8',
        context: 'Polite Crawl Rate Limiting',
        prompt: 'Why include `time.sleep(2)` between consecutive `requests.get()` calls across 50 paginated school news pages?',
        options: [
          'Respects `Crawl-delay` and avoids hammering the server like a denial-of-service attack or getting your IP blocked',
          '`requests.get()` crashes without `time.sleep`',
          '`time.sleep(2)` refreshes expired HTML tags',
          'To triple your own script speed',
        ],
        correctIndex: 0,
        explanation: 'Rapid loops fire hundreds of requests per second, risking server overload and HTTP 429/IP bans. Polite delays protect community infrastructure.',
        hints: ['Think about server bandwidth & HTTP 429.', 'Matches `Crawl-delay: 2` in `robots.txt`.', 'Polite scraping!'],
      },
      {
        id: 'p2e-m19-mcq9',
        context: 'Explicit Request Timeout Defensive Habit',
        prompt: 'Why pass `requests.get(url, timeout=10)` instead of leaving `timeout` omitted?',
        options: [
          'So a stalled server does not freeze your Python script hanging indefinitely forever',
          'It cancels pages with fewer than 10 `<p>` tags',
          'It downloads CSS animations faster',
          'It repeats the GET request 10 times',
        ],
        correctIndex: 0,
        explanation: 'By default in real Python `requests`, omitting `timeout` can hang forever if a remote server stalls silently. Always set a sensible `timeout`.',
        hints: ['Prevents hanging scripts forever!', 'Fail cleanly after N seconds.', 'Pass `timeout=10`!'],
      },
      {
        id: 'p2e-m19-mcq10',
        context: 'HTML Parser Missing Attribute Guard',
        prompt: 'When inspecting `<a href="...">` inside uncertain markup, why is `link.get("href")` safer than `link["href"]`?',
        options: [
          '`link.get("href")` returns `None` cleanly if an `<a>` tag lacks an `href` attribute, whereas `link["href"]` raises `KeyError`',
          '`link.get()` repairs broken HTML URLs automatically',
          '`link["href"]` returns the inner text instead',
          '`link.get()` opens the URL in Chrome',
        ],
        correctIndex: 0,
        explanation: 'Just like Python `dict.get()`, `tag.get(attr)` avoids `KeyError` crashes on incomplete anchor tags.',
        hints: ['Compare `d["k"]` vs `d.get("k")`.', 'Not every `<a>` tag has an `href`.', 'Returns `None` instead of crashing!'],
      },
      {
        id: 'p2e-m19-mcq11',
        context: 'Whitespace Collapse After `tag.text`',
        prompt: 'Given `title = "\\n   Solar   Lamp  \\t"`, which idiom turns it into single-spaced `"Solar Lamp"`?',
        options: [`" ".join(title.split())`, `title.lower()`, `title.replace("  ", "")`, `title.rstrip()`],
        correctIndex: 0,
        explanation: '`.split()` with no arguments splits on ANY run of spaces, tabs, and newlines, and `" ".join(...)` reassembles clean single-spaced words!',
        hints: ['`"a\\n\\t  b".split()` -> `["a", "b"]`.', 'Join back with one space `" "`.', '`" ".join(title.split())`!'],
      },
      {
        id: 'p2e-m19-mcq12',
        context: 'Ethical Scope & Personal Data Caution',
        prompt: 'If a page does NOT forbid crawling in `robots.txt` yet displays private phone numbers behind a student login portal, should you scrape and republish them?',
        options: [
          'No — respect authentication boundaries, Terms of Service, and personal data privacy regardless of `robots.txt`',
          'Yes — anything rendered in HTML is free to republish publicly',
          'Yes — as long as you add `time.sleep(1)`',
          'Only if you convert it to JSON',
        ],
        correctIndex: 0,
        explanation: 'Responsible data work respects privacy laws, behind-login consent, copyright, and Terms of Service—never scrape or expose private personal data.',
        hints: ['Ethics go beyond technical possibility.', 'Private personal data & login walls.', 'No — protect user privacy!'],
      },
    ],
    theory: [
      {
        id: 'p2e-m19-th1',
        context: 'Offline Scraper Ethics & Legal Checklist',
        prompt: 'List 4 ethical and technical rules every developer should check before scraping a live public website.',
        keyPoints: ['1. Prefer an official public API if one exists.', '2. Read `/robots.txt` and Terms of Service; honour `Disallow` and `Crawl-delay`.', '3. Rate-limit requests politely (`time.sleep`) and set `timeout` + honest `User-Agent`.', '4. Never scrape private data behind logins or republish copyrighted/personal records.'],
        modelAnswer: 'Before scraping: check if an official API exists, read `/robots.txt` and Terms of Service for disallowed paths, rate-limit requests politely (`time.sleep` + `timeout`) to avoid overloading servers, and strictly avoid private or login-gated personal data.',
        hints: ['API check, `robots.txt`, rate limiting, privacy.', '4 concrete points.', 'Mention server safety.'],
      },
      {
        id: 'p2e-m19-th2',
        context: 'BeautifulSoup DOM Navigation vs String Slicing',
        prompt: 'Why is parsing HTML into a BeautifulSoup DOM tree superior to searching raw HTML with `html.find("<td")`, `.split()`, or brittle regex?',
        keyPoints: ['HTML nests tags unpredictably with varying whitespace, line breaks, and attribute order (`class="price" id="x"` vs `id="x" class="price"`).', 'BeautifulSoup constructs a structured parent/child tree queryable cleanly via `.find()`, `.find_all()`, and CSS `.select()`.', 'Resists formatting shifts and extracts clean inner text across nested spans automatically.'],
        modelAnswer: 'Raw HTML varies in indentation, attribute order, and nested child tags—breaking brittle `.split()` or regex searches. BeautifulSoup parses HTML into a clean DOM tree so CSS selectors like `#price-table td.price` extract exact values cleanly.',
        hints: ['Reordered attributes & whitespace shifts.', 'Nested tags.', 'Structured tree queries.'],
      },
      {
        id: 'p2e-m19-th3',
        context: 'Null Guard Around `soup.find()` Calls',
        prompt: 'Trace why `soup.find("span", class_="missing").text` crashes and show the safe Python guard pattern.',
        keyPoints: ['When no element matches, `soup.find(...)` returns `None`.', 'Chaining `.text` directly on `None` raises `AttributeError: \'NoneType\' object has no attribute \'text\'.', 'Safe pattern: `el = soup.find(...); label = el.text.strip() if el else "N/A"`.'],
        modelAnswer: 'Because `.find()` returns `None` when a tag is absent (often after a site layout update), writing `.find(...).text` raises `AttributeError`. Store the result first (`tag = soup.find(...)`) and check `if tag:` before reading `tag.text`.',
        hints: ['Return value of `.find()` on miss.', 'Exact error raised by `.text`.', 'Defensive `if tag:` pattern.'],
      },
      {
        id: 'p2e-m19-th4',
        context: 'CSS `select()` vs Keyword `find_all()` Comparison',
        prompt: 'Compare `soup.find_all("a", class_="read-more")` and `soup.select("article.post a.read-more")`—when does `.select()` shine?',
        keyPoints: ['`find_all` filters one tag layer at a time with keyword arguments like `class_` or `attrs`.', '`.select()` accepts full CSS selectors expressing hierarchy (descendant `article.post a`, direct child `>`, multiple classes, or `a[href]`).', '`.select()` mirrors standard browser DevTools selector syntax cleanly.'],
        modelAnswer: '`find_all` works simply for flat queries (`tag`, `class_`), whereas `.select()` handles nested hierarchy (`section#articles article.post a.read-more`) and attribute rules (`[data-remote="true"]`) concisely in one familiar CSS string.',
        hints: ['Nested ancestor-descendant relationships.', 'Browser DevTools CSS alignment.', 'Compare clarity on deeper markup.'],
      },
      {
        id: 'p2e-m19-th5',
        context: 'Scraper Output Sanitisation Workflow',
        prompt: 'Explain why freshly scraped HTML text (`"\\n ₦ 7,500.00 !! "`) always needs a cleaning step before saving to CSV or pandas.',
        keyPoints: ['HTML markup often mixes formatting tabs, repeated spaces, currency symbols (`₦`, `NGN`), and punctuation.', 'Saving dirty strings breaks numeric sorting (`"7,500"` sorts alphabetically or fails `.mean()`).', 'Collapsing whitespace (`" ".join(s.split())`) and extracting numeric values before saving keeps datasets analysis-ready.'],
        modelAnswer: 'Raw scraped `.text` preserves HTML tabs, newlines, currency marks, and stray punctuation that break numeric calculations or sorting in pandas. Always collapse whitespace with `" ".join(t.split())` and strip currency symbols before converting prices to numbers.',
        hints: ['Whitespace, symbols, commas.', 'Impact on downstream math/sorting.', 'Clean before saving!'],
      },
    ],
    coding: [
      {
        id: 'p2e-m19-code1',
        context: 'Mock Market HTML Table Price Scraper',
        title: 'Scrape First Produce Item From `naijamarket.mock`',
        prompt: 'Fetch `"https://naijamarket.mock/"` with `requests.get`, parse with `BeautifulSoup`, and print the number of `.item-row` rows plus the first `.price` text (`"4 | 2400"`).',
        starterCode: `import requests
from bs4 import BeautifulSoup

resp = requests.get("https://naijamarket.mock/")
soup = BeautifulSoup(resp.text)
# Count tr.item-row and find first td.price text
`,
        expectedOutput: '4 | 2400',
        hint: '`rows = soup.select("tr.item-row"); first = soup.find("td", class_="price"); print(f"{len(rows)} | {first.text.strip()}")`.',
        hints: ['Use `soup.select("tr.item-row")` or `find_all("tr", class_="item-row")`.', 'Read `.find("td", class_="price").text.strip()`.', 'Prints `4 | 2400`.'],
      },
      {
        id: 'p2e-m19-code2',
        context: 'School News CSS Selector Headlines',
        title: 'Extract Campus Headlines via `soup.select`',
        prompt: 'Fetch `"https://schoolnews.mock/"`, select `"h2.headline"`, and print `[h.text.strip() for h in soup.select("h2.headline")][0]`.',
        starterCode: `import requests
from bs4 import BeautifulSoup

resp = requests.get("https://schoolnews.mock/")
soup = BeautifulSoup(resp.text)
# Print first h2.headline text
`,
        expectedOutput: 'JETS Club Wins Regional Coding Cup',
        hint: '`print(soup.select("h2.headline")[0].text.strip())`.',
        hints: ['Target `h2.headline` via `.select(...)`.', 'Pick index `[0]`.', 'Read `.text.strip()`.'],
      },
      {
        id: 'p2e-m19-code3',
        context: 'Pagination Link Attribute Extraction',
        title: 'Read `.next-page` `href` From News Site',
        prompt: 'Fetch `"https://schoolnews.mock/"`, find `a.next-page`, and print its `href` URL attribute.',
        starterCode: `import requests
from bs4 import BeautifulSoup

resp = requests.get("https://schoolnews.mock/")
soup = BeautifulSoup(resp.text)
# Find a.next-page and print its "href" attribute
`,
        expectedOutput: 'https://schoolnews.mock/page/2',
        hint: '`nxt = soup.find("a", class_="next-page"); print(nxt.get("href"))`.',
        hints: ['Find tag with class `"next-page"`.', 'Use `.get("href")` or `["href"]`.', 'Prints `https://schoolnews.mock/page/2`.'],
      },
      {
        id: 'p2e-m19-code4',
        context: 'Messy Storefront Text & Currency Cleaner',
        title: 'Clean Messy Spacing & Currency Price',
        prompt: 'Fetch `"https://messypage.mock/"`, clean the first `.title` using `" ".join(title.split())`, and extract digits `7500` from the first `.cost` (without `.00`) printing `"Solar Reading Lamp | 7500"`.',
        starterCode: `import re, requests
from bs4 import BeautifulSoup

soup = BeautifulSoup(requests.get("https://messypage.mock/").text)
# Clean first .title and extract integer Naira price from .cost
`,
        expectedOutput: 'Solar Reading Lamp | 7500',
        hint: '`t = " ".join(soup.find("span", class_="title").text.split())`; `c = re.search(r"([\\d,]+)", soup.find("span", class_="cost").text).group(1).replace(",", "")`.',
        hints: ['Collapse spacing with `" ".join(raw.split())`.', 'Find first `[\\d,]+` inside `.cost` before the dot `.00`.', 'Outputs `Solar Reading Lamp | 7500`.'],
      },
      {
        id: 'p2e-m19-code5',
        context: 'NPFL Football Fixture Card Scraper',
        title: 'Scrape All 3 Match Venues From `npflresults.mock`',
        prompt: 'Fetch `"https://npflresults.mock/"`, extract every `<span class="venue">` text into a list, and print `",".join(venues)`.',
        starterCode: `import requests
from bs4 import BeautifulSoup

soup = BeautifulSoup(requests.get("https://npflresults.mock/").text)
# Collect all span.venue texts and print comma-joined
`,
        expectedOutput: 'Aba,Kano,Port Harcourt',
        hint: '`print(",".join([v.text.strip() for v in soup.select("span.venue")]))`.',
        hints: ['Use `soup.select("span.venue")`.', 'Extract `.text.strip()` from each.', 'Join with `","`.'],
      },
      {
        id: 'p2e-m19-code6',
        context: 'RobotsTxt Crawl-Delay Inspector',
        title: 'Parse `robots.txt` Rules Before Crawling',
        prompt: 'Fetch `"https://naijamarket.mock/robots.txt"`, find the `"Crawl-delay:"` line, and print its integer delay.',
        starterCode: `import requests

robots = requests.get("https://naijamarket.mock/robots.txt").text
# Extract Crawl-delay integer from robots.txt lines
`,
        expectedOutput: '2',
        hint: 'Check `for line in robots.splitlines(): if line.startswith("Crawl-delay:"): print(line.split(":")[1].strip())`.',
        hints: ['Split response `.text.splitlines()`.', 'Match `"Crawl-delay:"`.', 'Prints `2`.'],
      },
    ],
    debugging: [
      {
        id: 'p2e-m19-dbg1',
        context: 'Unchecked `soup.find()` Returning None Crash',
        title: 'Guard Missing Tag Before `.text` Access',
        prompt: 'Guard `el = soup.find("span", class_="missing")` so reading missing text prints `"NotFound"` instead of crashing with `AttributeError`.',
        tracebackPreview: `AttributeError: 'NoneType' object has no attribute 'text'`,
        buggyCode: `from bs4 import BeautifulSoup
soup = BeautifulSoup("<div><p>Hello</p></div>")
print(soup.find("span", class_="missing").text)`,
        expectedOutput: 'NotFound',
        hint: 'Store `el = soup.find("span", class_="missing"); print(el.text if el else "NotFound")`.',
        hints: ['`.find()` returns `None` when absent.', 'Add `if el` ternary check.', 'Expect `NotFound`.'],
      },
      {
        id: 'p2e-m19-dbg2',
        context: 'Scraper Passed List Instead of Tag Attribute Fix',
        title: 'Fix `.text` Called Directly on `find_all` List',
        prompt: 'Fix `AttributeError: \'list\' object has no attribute \'text\'` by indexing `cells[4]` (first produce name on row 2) so `"Ofada Rice"` prints.',
        tracebackPreview: `AttributeError: 'list' object has no attribute 'text'`,
        buggyCode: `import requests
from bs4 import BeautifulSoup
soup = BeautifulSoup(requests.get("https://naijamarket.mock/").text)
cells = soup.find_all("td")
print(cells.text)`,
        expectedOutput: 'Ofada Rice',
        hint: 'Replace `cells.text` with `cells[4].text.strip()` (row 0 uses indices 0–3, row 1 starts at 4).',
        hints: ['`find_all` returns a Python `list` of Tag objects, never a single Tag.', 'Index into the list (`cells[4]`) before calling `.text`.', 'Expect `Ofada Rice`.'],
      },
      {
        id: 'p2e-m19-dbg3',
        context: 'Anchor Text vs Href Confusion Bug',
        title: 'Extract `href` Attribute Instead of Inner Link Text',
        prompt: 'Replace `tag.text` with `tag.get("href")` so `/article/jets-cup` prints instead of `"Read story"`.',
        buggyCode: `import requests
from bs4 import BeautifulSoup
soup = BeautifulSoup(requests.get("https://schoolnews.mock/").text)
tag = soup.find("a", class_="read-more")
print(tag.text)`,
        expectedOutput: '/article/jets-cup',
        hint: 'Change `tag.text` to `tag.get("href")` (or `tag["href"]`).',
        hints: ['`.text` returns `"Read story"`.', 'URL lives inside the `"href"` attribute.', 'Expect `/article/jets-cup`.'],
      },
      {
        id: 'p2e-m19-dbg4',
        context: 'Dirty Currency Prefix `int()` Crash on Scraped Cost',
        title: 'Clean Currency Text Before Calling `int()`',
        prompt: 'Extract digits from `"NGN 12,200"` on the second `.cost` element (`costs[1].text`) so `12200` prints cleanly without `ValueError`.',
        tracebackPreview: "ValueError: invalid literal for int() with base 10: 'NGN 12,200'",
        buggyCode: `import re
import requests
from bs4 import BeautifulSoup
soup = BeautifulSoup(requests.get("https://messypage.mock/").text)
costs = soup.select(".cost")
amount = int(costs[1].text)
print(amount)`,
        expectedOutput: '12200',
        hint: 'Strip `"NGN"`, spaces, and `","` (or extract via `re.search(r"[\\d,]+", costs[1].text).group().replace(",", "")`) before `int(...)`.',
        hints: ['`costs[1].text` is `"NGN 12,200"`.', 'Commas and currency letters fail `int()`.', 'Clean `"NGN "` and `","` before `int(...)` -> `12200`.'],
      },
    ],
  },

  // =========================================================================
  // M20: APIs USE & BUILD (12 MCQ, 5 Theory, 6 API Composer/Python, 4 Debugging)
  // =========================================================================
  {
    moduleId: 'p2-m20-apis',
    mcq: [
      {
        id: 'p2e-m20-mcq1',
        context: 'Created vs OK REST Response Code',
        prompt: 'After a `POST /students` request successfully inserts a brand-new student record, which HTTP status code best signals resource creation?',
        options: ['201 Created', '404 Not Found', '429 Too Many Requests', '500 Internal Server Error'],
        correctIndex: 0,
        explanation: '`200 OK` means general success (e.g. `GET`), while `201 Created` specifically confirms a new resource was created by `POST`.',
        hints: ['2xx indicates success.', 'Specific creation code above 200.', '`201 Created`!'],
      },
      {
        id: 'p2e-m20-mcq2',
        context: '401 Unauthenticated vs 403 Forbidden Split',
        prompt: 'Contrast HTTP `401 Unauthorized` against HTTP `403 Forbidden`:',
        options: [
          '`401` means missing/invalid identity credentials ("Who are you?"), while `403` means you are logged in yet lack permission ("Not allowed here")',
          '`401` means server crash, `403` means rate limit',
          'Both mean the URL path does not exist',
          '`403` always prompts the user for a valid JSON body',
        ],
        correctIndex: 0,
        explanation: 'Example: visiting `/admin` without logging in returns `401`; visiting `/admin` logged in as a student returns `403` (authenticated, but insufficient role).',
        hints: ['Identity missing vs permission denied.', '401 = unauthenticated; 403 = forbidden.', 'Distinguish login vs role check!'],
      },
      {
        id: 'p2e-m20-mcq3',
        context: '4xx Client Mistake vs 5xx Server Fault Split',
        prompt: 'If a client sends malformed JSON (`400`) or hits a missing route (`404`), vs hitting a crashed database (`500`), what does the first digit tell you?',
        options: [
          '`4xx` = Client request mistake (check URL, JSON, auth); `5xx` = Server-side bug or overload (retry carefully / alert backend)',
          '`4xx` = Temporary speed boost; `5xx` = Permanent redirect',
          '`4xx` means Python syntax error; `5xx` means valid JSON',
          'Clients should keep retrying `400` Bad Request every millisecond',
        ],
        correctIndex: 0,
        explanation: 'Never blindly retry `400`/`404` without fixing your request! Exponential backoff retries make sense for transient `429` (rate limit) or `500`/`503` server errors.',
        hints: ['4xx = caller responsibility; 5xx = server issue.', 'Only retry transient failures like 429/503.', 'Clean debugging compass!'],
      },
      {
        id: 'p2e-m20-mcq4',
        context: 'Query Params Dictionary Encoding Safety',
        prompt: 'Why pass `requests.get(url, params={"city": "Port Harcourt"})` instead of concatenating `url + "?city=Port Harcourt"` by hand?',
        options: [
          '`params=` automatically URL-encodes spaces (`%20`), `&`, and `?` cleanly without breaking the query string',
          '`params=` encrypts the whole URL with AES',
          'Manual concatenation raises `SyntaxError` in Python',
          '`params=` converts `GET` into `POST`',
        ],
        correctIndex: 0,
        explanation: '`params={...}` percent-encodes spaces and special symbols safely so values containing `&` or `?` never corrupt query parsing.',
        hints: ['What happens if a search term has spaces or `&`?', '`requests` escapes parameters cleanly.', 'Use `params=`!'],
      },
      {
        id: 'p2e-m20-mcq5',
        context: 'REST Verb Idempotency Choice',
        prompt: 'Which HTTP method typically CREATES a new resource cleanly vs REMOVES an existing resource by ID?',
        options: [
          '`POST` creates; `DELETE` removes',
          '`GET` creates; `POST` removes',
          '`DELETE` updates; `GET` removes',
          '`PUT` scrapes HTML',
        ],
        correctIndex: 0,
        explanation: 'Standard CRUD mapping: `POST` = Create, `GET` = Read (safe, no mutation), `PUT`/`PATCH` = Update, `DELETE` = Delete.',
        hints: ['CRUD: Create Read Update Delete.', 'POST = Create, DELETE = Delete.', 'GET never mutates data!'],
      },
      {
        id: 'p2e-m20-mcq6',
        context: 'JSON Serialization Dictionary vs String Trap',
        prompt: 'What is `resp.json()` in Python `requests` compared to `resp.text`?',
        options: [
          '`resp.json()` parses the JSON response string into native Python `dict`/`list` objects, whereas `resp.text` is a raw `str`',
          '`resp.json()` writes a `.json` file to your Desktop',
          '`resp.text` returns a `dict` directly',
          '`resp.json()` returns raw `bytes`',
        ],
        correctIndex: 0,
        explanation: 'Writing `resp.text["temp_c"]` crashes with `TypeError: string indices must be integers`! Call `data = resp.json()` first to access keys cleanly.',
        hints: ['Raw `str` vs parsed Python `dict`/`list`.', 'Fix `"string indices must be integers"`.', 'Call `resp.json()`!'],
      },
      {
        id: 'p2e-m20-mcq7',
        context: 'Bearer Token Authorization Header Hygiene',
        prompt: 'How should private API tokens be sent in production HTTPS requests rather than putting them inside the URL?',
        options: [
          'In an `Authorization: Bearer <token>` HTTP header loaded from an environment variable',
          'Appended as `?secret=1234` in the URL query string',
          'Inside the HTML `<title>` tag',
          'Committed directly inside `main.py` on GitHub',
        ],
        correctIndex: 0,
        explanation: 'URL query strings get saved in browser history, server access logs, and referer headers! Send credentials inside HTTPS request headers and read keys from `os.getenv()`.',
        hints: ['Why avoid `?key=...` in URLs?', 'Server URL logs capture query strings in plain text!', 'Use HTTPS headers + env vars!'],
      },
      {
        id: 'p2e-m20-mcq8',
        context: '429 Rate-Limit Backoff Discipline',
        prompt: 'Your client receives HTTP `429 Too Many Requests` with header `Retry-After: 2`. What is the right client behaviour?',
        options: [
          'Pause for the requested interval (`Retry-After` or exponential backoff) before sending the next request',
          'Switch immediately from `GET` to `DELETE`',
          'Send 20 faster parallel requests to break through',
          'Convert the response status to `200` manually',
        ],
        correctIndex: 0,
        explanation: 'HTTP `429` warns that you exceeded rate quotas. Honour `Retry-After` and add bounded backoff retries.',
        hints: ['Read the `Retry-After` header.', 'Hammering harder triggers IP bans.', 'Wait cleanly before retrying!'],
      },
      {
        id: 'p2e-m20-mcq9',
        context: 'FastAPI Dynamic Path Parameter Syntax',
        prompt: 'In FastAPI, how do you declare an endpoint receiving a dynamic integer student ID like `/students/12`?',
        options: [
          '`@app.get("/students/{student_id}")` with `def read_student(student_id: int):`',
          '`@app.get("/students/$student_id")`',
          '`@app.post("/students/*")`',
          '`def get_students():` without decorator',
        ],
        correctIndex: 0,
        explanation: 'Curly braces `{student_id}` capture path segments automatically, and type hints (`student_id: int`) let FastAPI validate types cleanly (returning `422` on `"abc"`).',
        hints: ['Braces `{name}` capture path variables.', 'Type hints validate inputs automatically.', '`@app.get("/students/{student_id}")`!'],
      },
      {
        id: 'p2e-m20-mcq10',
        context: 'FastAPI HTTPException Clean 404 Error',
        prompt: 'Inside a FastAPI endpoint, if `student_id` is NOT found in memory, how should the server respond?',
        options: [
          '`raise HTTPException(status_code=404, detail="Student not found")`',
          'Return `"Error 404"` with default status `200 OK`',
          'Call `print("404")` and return `None`',
          'Crash the whole server with `sys.exit(1)`',
        ],
        correctIndex: 0,
        explanation: 'Returning `"Error"` with HTTP `200 OK` tricks clients (`resp.ok == True`!) into thinking the call succeeded. Raise `HTTPException(status_code=404, ...)` cleanly.',
        hints: ['Never disguise an error inside HTTP 200!', 'Use `fastapi.HTTPException`.', 'Status `404` informs callers accurately!'],
      },
      {
        id: 'p2e-m20-mcq11',
        context: 'Content-Type Header JSON Contract',
        prompt: 'When calling `requests.post(url, json=payload)`, what two things does passing `json=payload` handle automatically?',
        options: [
          'Serializes the Python dict to a JSON string AND sets the `Content-Type: application/json` header',
          'Hashes passwords and disables SSL',
          'Converts `POST` into `GET` with query parameters',
          'Saves a copy to `/notes.txt`',
        ],
        correctIndex: 0,
        explanation: 'Passing `data=str` manually misses the `Content-Type: application/json` header; `json=dict` both encodes JSON and sets the right header.',
        hints: ['JSON body serialization + MIME header.', 'Saves `json.dumps` + manual headers.', '`json=payload` handles both!'],
      },
      {
        id: 'p2e-m20-mcq12',
        context: 'Silent Failure `resp.raise_for_status()` Guard',
        prompt: 'In `requests`, `requests.get(bad_url)` returns a `Response` with `.status_code == 404` WITHOUT throwing an exception! How do you turn `4xx/5xx` responses into an exception cleanly?',
        options: [
          'Check `if not resp.ok:` or call `resp.raise_for_status()` before calling `resp.json()`',
          '`requests.get()` always throws on `404` anyway',
          'Pass `errors=True` to `open()`',
          'Call `resp.status_code.close()`',
        ],
        correctIndex: 0,
        explanation: 'An HTTP `404` or `500` is still a valid HTTP response! Either verify `resp.ok` (`200..299`) or call `resp.raise_for_status()` before unpacking data.',
        hints: ['A server replying `500` did NOT lose network connection.', 'Method name literally raises on error statuses.', '`resp.raise_for_status()`!'],
      },
    ],
    theory: [
      {
        id: 'p2e-m20-th1',
        context: 'HTTP Status Code Reference Diagnostic Guide',
        prompt: 'Explain what HTTP status codes `200`, `201`, `400`, `401`, `403`, `404`, `429`, and `500` signal between client and server.',
        keyPoints: ['`200 OK`: request succeeded. `201 Created`: new resource stored via POST.', '`400 Bad Request`: invalid JSON/fields. `401 Unauthorized`: missing/bad authentication. `403 Forbidden`: authenticated without permission.', '`404 Not Found`: unknown route/ID. `429 Too Many Requests`: rate limit hit. `500 Internal Server Error`: server bug/crash.'],
        modelAnswer: '`200` (OK) and `201` (Created) indicate success. `4xx` signals client issues: `400` bad input, `401` missing login/token, `403` insufficient permission, `404` missing endpoint/ID, and `429` rate limit exceeded. `500` warns the backend crashed internally.',
        hints: ['Group cleanly: `2xx` success, `4xx` client/auth/rate, `5xx` server.', 'Cover all 8 listed codes.', 'Highlight `401` vs `403`.'],
      },
      {
        id: 'p2e-m20-th2',
        context: 'Request/Response Anatomy & Headers Design',
        prompt: 'Break down the four parts of an HTTP API request (method, URL + params, headers, JSON body) using `POST /students` as your example.',
        keyPoints: ['Method (`POST`): states action intent (create vs `GET` read).', 'URL (`https://api.naija.mock/students`): identifies target endpoint (+ optional `?query=` filter params).', 'Headers (`Authorization`, `Content-Type: application/json`): carry auth tokens and format metadata.', 'Body (`{"name": "Zainab", ...}`): JSON payload sent to create or update resources.'],
        modelAnswer: 'A `POST https://api.naija.mock/students` call combines Method (`POST`), URL endpoint (plus any `?` query params), Headers (`Content-Type: application/json`, `Authorization: Bearer ...`), and a JSON Body (`{"name": "Zainab", "score": 91}`) parsed by the server.',
        hints: ['Method, URL/params, Headers, Body.', 'Never send bodies with standard `GET`.', 'Apply to `/students`.'],
      },
      {
        id: 'p2e-m20-th3',
        context: 'Backend Status vs HTTP 200 Anti-Pattern',
        prompt: 'Why is returning `{"ok": false, "error": "Not found"}` with HTTP status `200` an API anti-pattern?',
        keyPoints: ['Every HTTP tool (`resp.ok`, `raise_for_status()`, monitoring dashboards, caches) treats `200` as success.', 'Callers must invent custom body checks instead of handling standard HTTP `404` / `400` statuses.', 'FastAPI’s `HTTPException(status_code=404, detail=...)` communicates failures cleanly over HTTP semantics.'],
        modelAnswer: 'HTTP clients, `resp.ok`, caches, and monitoring tools inspect the HTTP status code first. Returning HTTP `200 OK` on failures breaks `raise_for_status()` and disguises bugs as healthy traffic—raise `HTTPException(status_code=404, ...)` so protocol status matches actual outcome.',
        hints: ['Check how `resp.ok` and caches treat `200`.', 'Compare returning `{"error": ...}` as 200 vs `404`.', 'Mention FastAPI `HTTPException`.'],
      },
      {
        id: 'p2e-m20-th4',
        context: 'API Security Keys & Environment Variables',
        prompt: 'Trace what goes wrong when students hardcode `API_KEY = "sk_live_..."` inside client-side JS or public GitHub repos, and explain the safe architecture.',
        keyPoints: ['Anyone viewing page source or cloning the public repo steals the key within minutes, risking quota theft or data breaches.', 'Keep secrets strictly on the server (or `.env` in `.gitignore`) loaded via `os.getenv(...)`.', 'Client frontends call your backend proxy `/api/...`, never holding private keys directly in browser code.'],
        modelAnswer: 'Hardcoded keys in frontend bundles or Git commits leak immediately to attackers and bots. Keep secrets in server-side environment variables loaded with `os.getenv()` (never committed to Git), and have browser apps call your own backend proxy endpoint instead.',
        hints: ['Public exposure in Git/browser source.', 'Use `.env` + `os.getenv()`.', 'Server-side proxy pattern.'],
      },
      {
        id: 'p2e-m20-th5',
        context: 'Transient Retry With Exponential Backoff',
        prompt: 'Explain which HTTP failures deserve bounded retries with exponential backoff, and which ones should fail fast without retrying.',
        keyPoints: ['Fail fast on `400`, `401`, `403`, `404`: retrying identical bad JSON or a typoed URL never fixes the request.', 'Retry cautiously on `429` (honouring `Retry-After`) and transient `500`/`502`/`503` timeouts using bounded attempts + growing wait (`1s, 2s, 4s`).', 'Always enforce a `max_retries` cap so clients never loop forever.'],
        modelAnswer: 'Client errors (`400`, `401`, `403`, `404`) represent bugs in your input, credentials, or route and should fail fast so you fix them. Transient faults (`429`, `502`, `503`, timeouts) benefit from 2–3 bounded retries with increasing delays (`sleep(1)`, `sleep(2)`).',
        hints: ['4xx (except 429) vs 429/5xx.', 'Exponential backoff (`1s -> 2s -> 4s`).', 'Must include a retry cap!'],
      },
    ],
    coding: [
      {
        id: 'p2e-m20-code1',
        context: 'API Composer Drill: GET Weather Query',
        title: 'API Composer: Fetch Abuja Weather',
        prompt: 'Compose a `GET` request to `https://api.naija.mock/weather?city=Abuja` and verify the live simulated response returns `200 OK` for `"Abuja"`.',
        practiceKind: 'api',
        starterCode: '',
        expectedOutput: 'HTTP_200',
        hint: 'Method `GET`, URL `https://api.naija.mock/weather?city=Abuja`.',
        hints: ['Keep Method on `GET`.', 'Enter URL `https://api.naija.mock/weather?city=Abuja`.', 'Send request cleanly!'],
        apiSpec: {
          expectedMethod: 'GET',
          expectedUrlContains: '/weather?city=Abuja',
        },
      },
      {
        id: 'p2e-m20-code2',
        context: 'API Composer Drill: POST New Student',
        title: 'API Composer: Create Student Record (`201`)',
        prompt: 'Compose a `POST` request to `https://api.naija.mock/students` with a valid JSON body containing `"name"` (e.g. `{"name": "Zainab", "class": "SS2", "score": 91}`) to create a record (`201 Created`).',
        practiceKind: 'api',
        starterCode: '{\n  "name": "Zainab",\n  "class": "SS2",\n  "score": 91\n}',
        expectedOutput: 'HTTP_201',
        hint: 'Set Method `POST`, URL `https://api.naija.mock/students`, and include `"name"` in JSON body.',
        hints: ['Switch Method to `POST`.', 'URL: `https://api.naija.mock/students`.', 'Keep valid JSON body with `"name"`.'],
        apiSpec: {
          expectedMethod: 'POST',
          expectedUrlContains: '/students',
          sampleBody: '{\n  "name": "Zainab",\n  "class": "SS2",\n  "score": 91\n}',
          requireJsonField: 'name',
        },
      },
      {
        id: 'p2e-m20-code3',
        context: 'Python Weather API JSON Extractor',
        title: 'Call `requests.get` & Read `.json()` Key',
        prompt: 'Fetch `"https://api.naija.mock/weather"` passing `params={"city": "Abuja"}`, parse `.json()`, and print `f"{data[\'city\']}:{data[\'temp_c\']}"`.',
        starterCode: `import requests

# Fetch /weather with params={"city": "Abuja"} and print City:Temp
`,
        expectedOutput: 'Abuja:32',
        hint: '`r = requests.get("https://api.naija.mock/weather", params={"city": "Abuja"}); d = r.json(); print(f"{d[\'city\']}:{d[\'temp_c\']}")`.',
        hints: ['Pass `params={"city": "Abuja"}`.', 'Call `r.json()` to parse the response dictionary.', 'Expect `Abuja:32`.'],
      },
      {
        id: 'p2e-m20-code4',
        context: 'Python Naira Exchange Rate Converter',
        title: 'Convert USD Amount via `/rates` API',
        prompt: 'Call `requests.get("https://api.naija.mock/rates", params={"base": "USD"})`, read `rates["NGN"]`, and print `int(10 * data["rates"]["NGN"])`.',
        starterCode: `import requests

resp = requests.get("https://api.naija.mock/rates", params={"base": "USD"})
# Extract data["rates"]["NGN"] and print integer Naira value of $10
`,
        expectedOutput: '16100',
        hint: '`data = resp.json(); print(int(10 * data["rates"]["NGN"]))`.',
        hints: ['Call `resp.json()`.', 'Access nested `data["rates"]["NGN"]` (`1610.0`).', 'Outputs `16100`.'],
      },
      {
        id: 'p2e-m20-code5',
        context: 'Simulated FastAPI Server Endpoint Builder',
        title: 'Build FastAPI `@app.get` Route & Call Locally',
        prompt: 'Register `@app.get("/greet/{name}")` returning `{"hello": name}` and test it via `requests.get("https://api.naija.mock/greet/Chidi").json()["hello"]`.',
        starterCode: `import requests
from fastapi import FastAPI

app = FastAPI()

@app.get("/greet/{name}")
def greet_user(name):
    return {"hello": name}

# Call GET https://api.naija.mock/greet/Chidi and print res.json()["hello"]
`,
        expectedOutput: 'Chidi',
        hint: '`res = requests.get("https://api.naija.mock/greet/Chidi"); print(res.json()["hello"])`.',
        hints: ['Your `@app.get` decorator registers the route live in memory!', 'Call `requests.get("https://api.naija.mock/greet/Chidi")`.', 'Outputs `Chidi`.'],
      },
      {
        id: 'p2e-m20-code6',
        context: 'Defensive API Error Status Catcher',
        title: 'Guard Missing Record With `raise_for_status()`',
        prompt: 'Request `"https://api.naija.mock/students/999"`, call `resp.raise_for_status()` inside `try / except Exception:`, and print `"Handled:" + str(resp.status_code)`.',
        starterCode: `import requests

resp = requests.get("https://api.naija.mock/students/999")
# Call resp.raise_for_status() inside try/except and print f"Handled:{resp.status_code}"
`,
        expectedOutput: 'Handled:404',
        hint: '`try: resp.raise_for_status()` -> `except Exception: print(f"Handled:{resp.status_code}")`.',
        hints: ['Student `999` returns `404`.', '`raise_for_status()` turns `404` into a catchable exception.', 'Prints `Handled:404`.'],
      },
    ],
    debugging: [
      {
        id: 'p2e-m20-dbg1',
        context: 'Missing `.json()` Indexing Raw String Crash',
        title: 'Fix `resp.text["temp_c"]` String Index Error',
        prompt: 'Replace `resp.text["temp_c"]` with `resp.json()["temp_c"]` so Lagos temperature `30` prints cleanly.',
        tracebackPreview: `TypeError: string indices must be integers, not 'str'`,
        buggyCode: `import requests
resp = requests.get("https://api.naija.mock/weather?city=Lagos")
print(resp.text["temp_c"])`,
        expectedOutput: '30',
        hint: 'Call `resp.json()["temp_c"]` instead of indexing raw text.',
        hints: ['`resp.text` is a raw JSON `str`, not a `dict`.', 'Parse JSON via `resp.json()`.', 'Prints `30`.'],
      },
      {
        id: 'p2e-m20-dbg2',
        context: 'Wrong Method 405 Method Not Allowed Fix',
        title: 'Switch `requests.post` to `requests.get` on `/weather`',
        prompt: 'Fix the HTTP `405 Method Not Allowed` error by using `requests.get` instead of `requests.post` on `/weather`, printing status `200`.',
        buggyCode: `import requests
resp = requests.post("https://api.naija.mock/weather?city=Kano")
print(resp.status_code)`,
        expectedOutput: '200',
        hint: 'Reading `/weather` requires `requests.get(...)`.',
        hints: ['Check allowed HTTP verb for reading weather.', 'Replace `post` with `get`.', 'Prints `200`.'],
      },
      {
        id: 'p2e-m20-dbg3',
        context: 'POST Student Missing Required Name Field',
        title: 'Supply Missing `"name"` Field to Fix `400` Error',
        prompt: 'Add `"name": "Nnamdi"` into the `json=` payload sent to `POST /students` so status `201` (Created) prints cleanly.',
        buggyCode: `import requests
resp = requests.post("https://api.naija.mock/students", json={"class": "SS2", "score": 88})
print(resp.status_code)`,
        expectedOutput: '201',
        hint: 'Add `"name": "Nnamdi"` inside the dictionary passed to `json=`.',
        hints: ['`POST /students` currently returns `400` (`Field "name" is required`).', 'Include `"name"` key in `json={...}`.', 'Prints `201`.'],
      },
      {
        id: 'p2e-m20-dbg4',
        context: 'Missing `resp.ok` Guard Before Unpacking',
        title: 'Verify `resp.ok` Before Reading Payload Key',
        prompt: 'Check `if resp.ok:` before accessing `resp.json()["name"]` so requesting missing student `999` prints `"MissingRecord"` instead of crashing with `KeyError: \'name\'`.',
        tracebackPreview: `KeyError: 'name' (API returned {"error": "Not Found"} on 404!)`,
        buggyCode: `import requests
resp = requests.get("https://api.naija.mock/students/999")
data = resp.json()
print(data["name"])`,
        expectedOutput: 'MissingRecord',
        hint: 'Guard with `if resp.ok: print(resp.json()["name"]) else: print("MissingRecord")`.',
        hints: ['Never read success keys before checking `resp.ok` (`status < 300`).', 'Print `"MissingRecord"` on `404`.', 'Expect `MissingRecord`.'],
      },
    ],
  },
];
