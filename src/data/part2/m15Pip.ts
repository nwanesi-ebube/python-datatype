import { LessonDefinition } from '../../types/lab';

export const P2_M15_LESSONS: LessonDefinition[] = [
  {
    id: 'p2-m15-1',
    moduleId: 'p2-m15-pip',
    number: 'P2·M15·1',
    title: 'PyPI & the pip Toolbox (Modules vs Packages)',
    subtitle: 'Tell standard library apart from third-party PyPI packages and run core pip commands',
    scenarioTitle: 'Pip Shop: Stocking Your Results Analyser Toolbox',
    sceneType: 'p2-pip-shop',
    starterCode: `# Compare Python's built-in Standard Library with third-party PyPI packages!
# Try the real commands in the Terminal tab at the bottom: pip install pandas

stdlib_modules = {"math", "datetime", "json", "csv", "re", "pathlib", "statistics"}
pypi_catalogue = {
    "pandas": {"version": "2.2.3", "size_kb": 13200, "deps": ["numpy", "python-dateutil", "pytz"]},
    "openpyxl": {"version": "3.1.5", "size_kb": 265, "deps": []},
    "matplotlib": {"version": "3.9.2", "size_kb": 8900, "deps": ["numpy", "pillow"]},
}

toolbox = ["pip", "setuptools"]

def simulate_pip_install(pkg_name):
    if pkg_name in stdlib_modules:
        print(pkg_name, "is already built into Python! No pip install needed.")
        return
    if pkg_name not in pypi_catalogue:
        print("ERROR:", pkg_name, "was not found in PyPI.")
        return
    info = pypi_catalogue[pkg_name]
    for dep in info["deps"]:
        if dep not in toolbox:
            toolbox.append(dep)
    if pkg_name not in toolbox:
        toolbox.append(pkg_name)
    print(f"Installed {pkg_name}=={info['version']} ({info['size_kb']} kB)")

simulate_pip_install("csv")
simulate_pip_install("pandas")
simulate_pip_install("openpyxl")
print("pip list ->", toolbox)`,
    predict: {
      prompt: 'Which tool should you import without ever needing `pip install`?',
      options: [
        'csv and statistics (both ship in Python’s standard library)',
        'pandas (ships inside every Python installer)',
        'requests (must never be installed with pip)',
        'flask (part of math module)',
      ],
      correctIndex: 0,
      explanation:
        'Standard library modules (math, csv, json, re, datetime, statistics) arrive built into Python. Third-party packages (pandas, openpyxl, requests, flask) live on PyPI and are installed with pip.',
    },
    realLifeUses: [
      {
        context: 'School Term Broadsheet',
        title: 'Analysing Exam Excel & CSV Sheets',
        description:
          'A single script combines built-in csv/statistics with third-party openpyxl and pandas installed via `python -m pip install pandas openpyxl`.',
      },
      {
        context: 'Modular Building Blocks',
        title: 'Module -> Package -> Library',
        description:
          'One `.py` file is a module, a folder of modules is a package, and a collection of packages solving a domain (like pandas or requests) is a library hosted on PyPI.',
      },
      {
        context: 'Team Handover',
        title: 'Sharing `requirements.txt`',
        description:
          '`pip freeze > requirements.txt` captures exact package versions so another classmate or server runs `pip install -r requirements.txt` cleanly.',
      },
    ],
    commonMistakes: [
      {
        id: 'm15-pip-inside-repl',
        title: 'Typing `pip install` inside a `.py` Python file',
        badCode: `# pip install requests   <-- running 'pip install requests' in Python code fails!
pip_cmd = "pip install"
pip install requests`,
        errorLabel: 'SyntaxError',
        explanation:
          '`pip` is a shell/terminal command (PowerShell, CMD, or bash), not Python syntax. Open the Terminal tab at the bottom to run `pip install`.',
        fixedCode: `import sys
print("Run shell commands in the Terminal tab, e.g.:")
print(sys.executable, "-m pip install requests")`,
      },
      {
        id: 'm15-pip-missing-r',
        title: 'Forgetting `-r` with `requirements.txt`',
        badCode: `bad_cmd = "pip install requirements.txt"
# pip looks on PyPI for a package literally named 'requirements.txt'!
raise ValueError("Use -r flag: pip install -r requirements.txt")`,
        errorLabel: 'Missing -r Flag',
        explanation:
          'Without `-r`, pip thinks `requirements.txt` is a package name on PyPI. Always pass `pip install -r requirements.txt`.',
        fixedCode: `good_cmd = "pip install -r requirements.txt"
lines = ["pandas==2.2.3", "openpyxl==3.1.5"]
print("Command:", good_cmd)
print("Packages read:", [item.split("==")[0] for item in lines])`,
      },
    ],
    conceptsCounted: ['pypi', 'pip-install', 'stdlib-vs-third-party', 'pip-list-freeze'],
    refresherLinks: [{ label: 'Part 1: Modules & Imports', moduleId: 'module-a' }],
  },
  {
    id: 'p2-m15-2',
    moduleId: 'p2-m15-pip',
    number: 'P2·M15·2',
    title: 'Version Pins, Dependency Trees & Conflicts',
    subtitle: 'Use ==, >=, ~= pins, trace transitive dependencies, and resolve version clashes',
    scenarioTitle: 'Matching SemVer Rules Across Packages',
    sceneType: 'p2-pip-pins',
    starterCode: `# Semantic Versioning (MAJOR.MINOR.PATCH) & pin checks:
# == exact pin, >= minimum version, ~= compatible release (same MAJOR.MINOR)

def parse_ver(v):
    return tuple(int(part) for part in v.split("."))

def satisfies(installed_ver, spec):
    pkg, op, target = spec
    cur = parse_ver(installed_ver)
    req = parse_ver(target)
    if op == "==":
        return cur == req
    if op == ">=":
        return cur >= req
    if op == "~=":
        return cur >= req and cur[:2] == req[:2]
    return False

installed = {"pandas": "2.2.3", "numpy": "2.1.3", "requests": "2.32.3"}
requirements = [
    ("pandas", "==", "2.2.3"),
    ("numpy", ">=", "2.0.0"),
    ("requests", "~=", "2.32.0"),
]

for pkg, op, ver in requirements:
    ok = satisfies(installed[pkg], (pkg, op, ver))
    print(f"{pkg}{op}{ver} -> installed {installed[pkg]} -> OK={ok}")`,
    predict: {
      prompt: 'What versions are allowed by the compatible-release pin `requests~=2.32.0`?',
      options: [
        '2.32.0 and higher patch fixes in 2.32.x, stopping before 2.33.0',
        'Only 2.32.0 and nothing newer ever',
        'Any major version including 3.0.0 or 4.1.0',
        'Only versions older than 2.32.0',
      ],
      correctIndex: 0,
      explanation:
        'For a 3-part version `~=X.Y.Z`, pip accepts bug-fix upgrades within the same `X.Y` minor series (`>=2.32.0, <2.33.0`) so security patches arrive without breaking changes.',
    },
    realLifeUses: [
      {
        context: 'School Marks App',
        title: 'Transitive Dependency Trees',
        description:
          'Installing `pandas` automatically pulls `numpy`, `python-dateutil`, `pytz`, and `tzdata` into `site-packages`—so `pip list` shows more packages than you asked for.',
      },
      {
        context: 'Reproducible Grading Scripts',
        title: 'Pinning Exact Versions with `==`',
        description:
          'Pinning `pandas==2.2.3` guarantees last term’s report script produces identical results even months later after 3.0 comes out.',
      },
      {
        context: 'Keeping Tools Safe & Fresh',
        title: 'Upgrading With `python -m pip install -U`',
        description:
          'Running `--upgrade` (`-U`) updates an outdated wheel safely, provided no other package pin forbids the newer version.',
      },
    ],
    commonMistakes: [
      {
        id: 'm15-version-conflict',
        title: 'Incompatible Pins in One Environment',
        badCode: `app_a_needs = ("pandas", "==", "1.5.3")
app_b_needs = ("pandas", "==", "2.2.3")
if app_a_needs[2] != app_b_needs[2]:
    raise ValueError("ResolutionImpossible: cannot install both 1.5.3 and 2.2.3 in one room!")`,
        errorLabel: 'Version Conflict',
        explanation:
          'One Python environment can hold only one version of a package at a time. When two projects disagree on versions, give each project its own virtual environment (M16).',
        fixedCode: `room_a = {"pandas": "1.5.3"}
room_b = {"pandas": "2.2.3"}
print("Separate rooms solve the conflict ->", room_a, "|", room_b)`,
      },
      {
        id: 'm15-string-version-sort',
        title: 'Comparing Version Strings Without Splitting Numbers',
        badCode: `print("2.10.0" > "2.2.0")  # False alphabetically because '1' < '2'!
raise ValueError("Do not compare version strings lexically")`,
        errorLabel: 'SemVer Comparison Bug',
        explanation:
          'In plain string order `"2.10.0"` appears smaller than `"2.2.0"` because character `"1"` comes before `"2"`. Split on `.` and convert parts to integers first.',
        fixedCode: `v_new = tuple(int(x) for x in "2.10.0".split("."))
v_old = tuple(int(x) for x in "2.2.0".split("."))
print("2.10.0 > 2.2.0:", v_new > v_old)`,
      },
    ],
    conceptsCounted: ['version-pins', 'semver', 'dependency-tree', 'pip-upgrade'],
  },
  {
    id: 'p2-m15-3',
    moduleId: 'p2-m15-pip',
    number: 'P2·M15·3',
    title: 'Package Safety, Errors & Modern Tools (uv, conda, poetry)',
    subtitle: 'Fix "pip is not recognised", spot typosquatting traps, and compare modern package managers',
    scenarioTitle: 'Security Check Before Downloading From PyPI',
    sceneType: 'p2-pip-shop',
    starterCode: `# Typosquatting guard: always verify exact package names before pip install!
import sys

trusted_pypi = {"requests", "numpy", "pandas", "beautifulsoup4", "flask", "fastapi", "pytest"}

def edit_distance_1(a, b):
    if a == b:
        return 0
    if abs(len(a) - len(b)) > 2:
        return 3
    diffs = sum(1 for x, y in zip(a, b) if x != y) + abs(len(a) - len(b))
    return diffs

candidates = ["requests", "reqeusts", "numppy", "pandas"]
for name in candidates:
    if name in trusted_pypi:
        print(f"SAFE: '{name}' matches official PyPI package -> {sys.executable} -m pip install {name}")
    else:
        near = [t for t in trusted_pypi if edit_distance_1(name, t) <= 2]
        print(f"STOP! '{name}' looks like a typosquatting trap. Did you mean {near}?")`,
    predict: {
      prompt: 'Windows says `\'pip\' is not recognized as an internal or external command`. What is the cleanest immediate command to run?',
      options: [
        'python -m pip install <package> (runs pip directly through Python)',
        'Rename your Python file to pip.py',
        'Download random zip files into System32',
        'Install Python three times in the same folder',
      ],
      correctIndex: 0,
      explanation:
        '`python -m pip ...` avoids PATH issues cleanly because it asks the active Python interpreter directly to run its bundled `pip` module—and ensures installs go into the right environment.',
    },
    realLifeUses: [
      {
        context: 'Windows PATH Fix',
        title: '`python -m pip` Over Bare `pip`',
        description:
          'When `Scripts/` is missing from Windows PATH or multiple Python versions are installed, `python -m pip install pandas` targets the exact Python executable.',
      },
      {
        context: 'Supply-Chain Security',
        title: 'Avoiding Typosquatting Traps',
        description:
          'Attackers upload fake look-alikes such as `reqeusts` or `python-nmap2`. Always double-check spelling, maintainer downloads, and official docs before installing.',
      },
      {
        context: 'Modern Ecosystem',
        title: 'Knowing `uv`, `poetry`, and `conda`',
        description:
          '`pip` ships with Python; `uv` installs wheels up to 10–100x faster; `poetry` manages lockfiles and publishing; `conda` handles non-Python scientific libraries cleanly.',
      },
    ],
    commonMistakes: [
      {
        id: 'm15-sudo-pip',
        title: 'Forcing System Installs Instead of a Venv',
        badCode: `# Using admin/sudo or ignoring externally-managed-environment errors breaks OS tools!
install_target = "system-wide root Python"
if install_target.startswith("system"):
    raise PermissionError("Avoid modifying system Python; use a venv or --user instead")`,
        errorLabel: 'Permission / Env Trap',
        explanation:
          'Modern Linux/macOS blocks global `pip install` (`externally-managed-environment`), and Windows requires admin rights globally. Always activate a virtual environment first.',
        fixedCode: `recommended = ["python -m venv .venv", ".venv/Scripts/activate", "python -m pip install pandas"]
print("Safe workflow ->", " -> ".join(recommended))`,
      },
      {
        id: 'm15-import-vs-pip-name',
        title: 'Assuming Package Name Always Equals Import Name',
        badCode: `import beautifulsoup4  # PyPI name is beautifulsoup4, NOT the import name!`,
        errorLabel: 'ModuleNotFoundError',
        explanation:
          'Some packages have a different distribution name on PyPI than their Python import name: install `beautifulsoup4` -> import `bs4`; install `pillow` -> import `PIL`.',
        fixedCode: `package_map = {"beautifulsoup4": "bs4", "pillow": "PIL", "scikit-learn": "sklearn"}
for pip_name, import_name in package_map.items():
    print(f"pip install {pip_name}  -->  import {import_name}")`,
      },
    ],
    conceptsCounted: ['python-m-pip', 'typosquatting', 'uv-poetry-conda'],
  },
];
