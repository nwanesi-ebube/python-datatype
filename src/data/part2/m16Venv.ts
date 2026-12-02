import { LessonDefinition } from '../../types/lab';

export const P2_M16_LESSONS: LessonDefinition[] = [
  {
    id: 'p2-m16-1',
    moduleId: 'p2-m16-venv',
    number: 'P2·M16·1',
    title: 'Separate Rooms: Why Virtual Environments Exist',
    subtitle: 'Prevent version clashes across projects using isolated python -m venv folders',
    scenarioTitle: 'Two School Projects Needing Different Versions of pandas',
    sceneType: 'p2-venv-rooms',
    starterCode: `# Imagine two projects on the same laptop:
# - Project A (School Exam Analyser) needs pandas==2.2.3
# - Project B (Legacy Fee Archive) needs pandas==1.5.3

import sys

rooms = {
    "exam_analyser/.venv": {"python": "3.12", "packages": {"pandas": "2.2.3", "openpyxl": "3.1.5"}},
    "fee_archive/.venv": {"python": "3.12", "packages": {"pandas": "1.5.3", "requests": "2.28.0"}},
}

def inspect_room(env_name):
    room = rooms[env_name]
    print(f"Active room: {env_name} | packages -> {room['packages']}")

inspect_room("exam_analyser/.venv")
inspect_room("fee_archive/.venv")
print("Active lab interpreter prefix:", sys.prefix)`,
    predict: {
      prompt: 'If you create `.venv` inside Project A and run `pip install openpyxl` while `(venv)` is active, where is `openpyxl` visible?',
      options: [
        'Inside Project A’s `.venv/site-packages` only — Project B cannot see it',
        'Inside every Python project on your computer automatically',
        'Inside Python’s built-in standard library forever',
        'On GitHub automatically without committing anything',
      ],
      correctIndex: 0,
      explanation:
        'Each virtual environment is a self-contained room with its own `site-packages/` folder. Packages installed inside Project A stay invisible to Project B and global Python.',
    },
    realLifeUses: [
      {
        context: 'Multi-Project Laptop',
        title: 'Stopping "It Broke My Old App" Bugs',
        description:
          'Upgrading `pandas` for a new data project will never break last year’s school attendance script when each folder keeps its own `.venv`.',
      },
      {
        context: 'Inside the Folder',
        title: 'How `.venv/` Is Built',
        description:
          '`python -m venv .venv` creates `pyvenv.cfg` (points back to base Python), `Lib/site-packages` (or `lib/python3.12/site-packages`), and `Scripts/` or `bin/`.',
      },
      {
        context: 'Zero Bloat Anywhere Else',
        title: 'Easy Cleanup',
        description:
          'Deleting a `.venv` folder resets that project completely—simply rebuild it anytime from `requirements.txt`.',
      },
    ],
    commonMistakes: [
      {
        id: 'm16-install-before-activate',
        title: 'Installing Packages Before Activating `.venv`',
        badCode: `prompt = "C:\\Users\\Student\\project>"  # No (.venv) prefix!
if not prompt.startswith("(.venv)"):
    raise RuntimeError("No (.venv) prompt prefix — pip install would land in GLOBAL Python!")`,
        errorLabel: 'Wrong Room Installed',
        explanation:
          'Creating `.venv` only builds the room; you still have to step inside with `activate`. Always verify the `(.venv)` prefix before running `pip install`.',
        fixedCode: `prompt = "(.venv) C:\\Users\\Student\\project>"
print("Prefix verified:", prompt.startswith("(.venv)"), "-> safe to pip install!")`,
      },
      {
        id: 'm16-import-from-other-room',
        title: 'Expecting Packages From Another Project’s Venv',
        badCode: `room_a = {"pandas": "2.2.3", "openpyxl": "3.1.5"}
room_b = {"requests": "2.32.3"}
# Inside Room B: trying to read openpyxl!
print(room_b["openpyxl"])`,
        errorLabel: 'KeyError / ModuleNotFoundError',
        explanation:
          'Rooms are isolated by design. If Project B also needs `openpyxl`, activate Project B’s `.venv` and install it there.',
        fixedCode: `room_b = {"requests": "2.32.3", "openpyxl": "3.1.5"}
print("Room B now has openpyxl:", room_b["openpyxl"])`,
      },
    ],
    conceptsCounted: ['venv-isolation', 'venv-folder-structure', 'sys-prefix'],
    refresherLinks: [{ label: 'M13: File Paths & pathlib', moduleId: 'p2-m13-file-handling' }],
  },
  {
    id: 'p2-m16-2',
    moduleId: 'p2-m16-venv',
    number: 'P2·M16·2',
    title: 'Activating Across Windows, PowerShell & macOS/Linux',
    subtitle: 'Master Scripts\\activate vs bin/activate, fix the PowerShell execution-policy error, and deactivate',
    scenarioTitle: 'Stepping In & Out Across Operating Systems',
    sceneType: 'p2-venv-rooms',
    starterCode: `# Activation command depends on OS & shell — try the Terminal tab below!

commands = {
    "Windows CMD": r".\\.venv\\Scripts\\activate.bat",
    "Windows PowerShell": r".\\.venv\\Scripts\\Activate.ps1",
    "macOS / Linux bash": "source .venv/bin/activate",
}

for os_name, cmd in commands.items():
    print(f"{os_name:20} -> {cmd}")

ps_fix = "Set-ExecutionPolicy -Scope CurrentUser RemoteSigned"
print("If PowerShell blocks Activate.ps1 (PSSecurityException), run:")
print(" ", ps_fix)
print("To step back out to global Python from any room: deactivate")`,
    predict: {
      prompt: 'Windows PowerShell blocks `.\\.venv\\Scripts\\Activate.ps1` with "running scripts is disabled on this system". What is the safe per-user fix?',
      options: [
        'Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once in PowerShell',
        'Delete `Activate.ps1` inside `.venv`',
        'Reinstall Windows',
        'Add your password into `pyvenv.cfg`',
      ],
      correctIndex: 0,
      explanation:
        '`Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` allows locally created scripts (like your `.venv\\Scripts\\Activate.ps1`) for your user account only without needing Administrator rights.',
    },
    realLifeUses: [
      {
        context: 'Windows Labs & Laptops',
        title: 'Fixing PowerShell Execution Policy',
        description:
          'Default Windows PowerShell blocks `.ps1` scripts. Test this exact error and fix inside the bottom Terminal tab (`Activate.ps1` -> `Set-ExecutionPolicy`).',
      },
      {
        context: 'Cloud & Mac Classrooms',
        title: 'Unix `bin/activate` Layout',
        description:
          'On macOS, Ubuntu, or GitHub Codespaces, virtual environments put binaries in `.venv/bin/` instead of `.venv/Scripts/`, activated with `source .venv/bin/activate`.',
      },
      {
        context: 'Leaving Cleanly',
        title: 'Prompt Prefix & `deactivate`',
        description:
          'The `(.venv)` label at the start of your prompt proves you are inside the room; typing `deactivate` restores your default prompt.',
      },
    ],
    commonMistakes: [
      {
        id: 'm16-ps-execution-policy',
        title: 'Using `bin/activate` on Windows (or `Scripts\\` on Linux)',
        badCode: `os_name = "Windows"
wrong_cmd = ".venv/bin/activate"
if os_name == "Windows" and "bin/" in wrong_cmd:
    raise FileNotFoundError("Windows puts activators in .venv\\\\Scripts\\\\, not bin/")`,
        errorLabel: 'Path Mismatch Error',
        explanation:
          'Windows venvs create `.venv\\Scripts\\activate` while macOS/Linux venvs create `.venv/bin/activate`. Match the folder name to your OS.',
        fixedCode: `os_name = "Windows"
right_cmd = r".\\.venv\\Scripts\\activate" if os_name == "Windows" else "source .venv/bin/activate"
print("Run on", os_name, "->", right_cmd)`,
      },
      {
        id: 'm16-cd-into-venv',
        title: 'Writing Project `.py` Code Inside `.venv/`',
        badCode: `file_location = ".venv/Lib/site-packages/my_app.py"
if ".venv/" in file_location:
    raise ValueError("Keep your .py files outside .venv/ because .venv is disposable!")`,
        errorLabel: 'Disposable Folder Trap',
        explanation:
          'Never store your own source code inside `.venv/`. Keep `main.py` beside `.venv/` in the project root so `.venv/` can be deleted and recreated anytime.',
        fixedCode: `project_files = [".venv/", ".gitignore", ".env", "requirements.txt", "main.py"]
print("Clean project layout:", project_files)`,
      },
    ],
    conceptsCounted: ['activate-windows', 'activate-unix', 'powershell-policy', 'deactivate'],
  },
  {
    id: 'p2-m16-3',
    moduleId: 'p2-m16-venv',
    number: 'P2·M16·3',
    title: 'Sharing Cleanly: requirements.txt, .gitignore, .env & conda',
    subtitle: 'Export pins, keep .venv/ and API keys out of Git, load env vars safely, and meet conda',
    scenarioTitle: 'Shipping Your Project Folder Without Leaks or Bloat',
    sceneType: 'p2-venv-project',
    starterCode: `# Safe project checklist before pushing code to GitHub!
import os

gitignore_rules = [".venv/", "venv/", "__pycache__/", ".env"]
files_in_repo = ["main.py", "requirements.txt", ".gitignore", ".env.example", ".venv/", ".env"]

safe_to_commit = [
    f for f in files_in_repo
    if not (f in gitignore_rules or f.startswith(".venv"))
]
print("Commit to GitHub:", safe_to_commit)

# Read secret configuration via environment variables, never hard-code keys!
school_mode = os.getenv("SCHOOL_ENV", "production")
api_key = os.getenv("PAYSTACK_SECRET_KEY", "not-set (load from .env locally)")
print("SCHOOL_ENV ->", school_mode)
print("PAYSTACK_SECRET_KEY ->", api_key)`,
    predict: {
      prompt: 'Which two items MUST appear in `.gitignore` so you neither bloat Git with thousands of library files nor leak passwords?',
      options: [
        '`.venv/` and `.env` (commit `.env.example` and `requirements.txt` instead)',
        '`requirements.txt` and `main.py`',
        'Only `README.md`',
        'All `.py` files',
      ],
      correctIndex: 0,
      explanation:
        '`.venv/` can exceed 100 MB and is OS-specific—others rebuild it using `requirements.txt`. `.env` stores secret API keys/passwords and must stay private on your machine.',
    },
    realLifeUses: [
      {
        context: 'Payment & API Keys',
        title: '`.env` vs `.env.example`',
        description:
          'Store real keys (like Paystack or database tokens) in `.env` (ignored by Git), and commit `.env.example` with blank placeholder names so teammates know what to set.',
      },
      {
        context: 'Cross-Machine Setup',
        title: 'The 4-Command Recreate Recipe',
        description:
          'Teammates clone your repo -> `python -m venv .venv` -> activate `.venv` -> `pip install -r requirements.txt` -> copy `.env.example` to `.env`.',
      },
      {
        context: 'Data Science Track',
        title: 'Brief Look at `conda` Environments',
        description:
          'Unlike `venv` (Python packages only), `conda create -n school python=3.12 numpy` can even switch Python versions and manage compiled C/CUDA libraries.',
      },
    ],
    commonMistakes: [
      {
        id: 'm16-hardcoded-secret',
        title: 'Hard-Coding Secret API Keys Inside `main.py`',
        badCode: `# Dangerous! Committing secrets to Git exposes them publicly within minutes.
PAYSTACK_KEY = "sk_live_never_write_real_keys_here"
if PAYSTACK_KEY.startswith("sk_live_"):
    raise ValueError("Secret leaked in code! Move secrets into .env and call os.getenv()")`,
        errorLabel: 'Secret Exposure Risk',
        explanation:
          'Public GitHub bots scan commits within seconds for leaked keys. Read secrets from environment variables (`os.getenv(...)`) populated from an untracked `.env` file.',
        fixedCode: `import os
paystack_key = os.getenv("PAYSTACK_SECRET_KEY", "set_in_local_.env")
print("Loaded safely via os.getenv ->", paystack_key)`,
      },
      {
        id: 'm16-commit-venv',
        title: 'Forgetting `.venv/` in `.gitignore`',
        badCode: `tracked_files = [".venv/Lib/site-packages/numpy/core.pyd", "main.py"]
if any(".venv/" in f for f in tracked_files):
    raise RuntimeError("Never commit .venv/ — commit requirements.txt instead!")`,
        errorLabel: 'Bloated Repository',
        explanation:
          '`.venv/` contains OS-specific executables and thousands of third-party files. Add `.venv/` to `.gitignore` and export dependencies with `pip freeze > requirements.txt`.',
        fixedCode: `gitignore = [".venv/", ".env", "__pycache__/"]
print(".gitignore blocks:", gitignore, "| Commit: requirements.txt")`,
      },
    ],
    conceptsCounted: ['requirements-txt', 'gitignore-venv', 'dotenv-secrets', 'conda-brief'],
  },
];
