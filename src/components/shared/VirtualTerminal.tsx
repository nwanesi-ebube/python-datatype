import React, { useEffect, useRef, useState } from 'react';
import { Monitor, Terminal as TerminalIcon, Trash2 } from 'lucide-react';
import { PIP_PACKAGE_CATALOGUE } from '../../data/mockSandboxData';
import { virtualFs } from '../../utils/virtualFs';
import { SimulatedBadge } from './SimulatedBadge';

type OsKind = 'windows' | 'unix';

interface TerminalLine {
  id: number;
  kind: 'cmd' | 'out' | 'err' | 'hint';
  text: string;
}

const DEFAULT_INSTALLED: Record<string, string> = {
  pip: '24.3.1',
  setuptools: '75.3.0',
};

const TYPOSQUAT_SUGGESTIONS: Record<string, string> = {
  reqeusts: 'requests',
  requets: 'requests',
  'python-request': 'requests',
  numppy: 'numpy',
  nmpy: 'numpy',
  pandass: 'pandas',
  pandsa: 'pandas',
  flsak: 'flask',
  beautifullsoup4: 'beautifulsoup4',
  bs4: 'beautifulsoup4',
};

export const VirtualTerminal: React.FC = () => {
  const [osKind, setOsKind] = useState<OsKind>('windows');
  const [venvName, setVenvName] = useState<string | null>(null);
  const [psPolicySigned, setPsPolicySigned] = useState(false);
  const [rooms, setRooms] = useState<Record<string, Record<string, string>>>({
    __global__: { ...DEFAULT_INSTALLED },
  });
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState<number>(-1);
  const [input, setInput] = useState('');
  const [lines, setLines] = useState<TerminalLine[]>([
    {
      id: 1,
      kind: 'hint',
      text: 'Welcome! Try: python -m venv .venv · .venv\\Scripts\\activate · pip install pandas · pip freeze > requirements.txt',
    },
  ]);

  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  const activeRoomKey = venvName ?? '__global__';
  const installed = rooms[activeRoomKey] ?? DEFAULT_INSTALLED;

  const promptLabel =
    osKind === 'windows'
      ? `${venvName ? `(${venvName}) ` : ''}PS C:\\Users\\Student\\project>`
      : `${venvName ? `(${venvName}) ` : ''}student@lab:~/project$`;

  const append = (entries: Array<Omit<TerminalLine, 'id'>>) => {
    setLines((prev) => {
      let nextId = (prev[prev.length - 1]?.id ?? 0) + 1;
      return [...prev, ...entries.map((e) => ({ ...e, id: nextId++ }))];
    });
  };

  const runCommand = (rawCmd: string) => {
    const cmd = rawCmd.trim();
    if (!cmd) return;
    setHistory((h) => [cmd, ...h]);
    setHistIdx(-1);

    const outEntries: Array<Omit<TerminalLine, 'id'>> = [{ kind: 'cmd', text: `${promptLabel} ${cmd}` }];
    const parts = cmd.split(/\s+/);
    const head = parts[0].toLowerCase();

    if (cmd === 'clear' || cmd === 'cls') {
      setLines([]);
      return;
    }

    if (cmd === 'help') {
      outEntries.push({
        kind: 'out',
        text: [
          'Supported commands:',
          '  python --version | python -m venv <name>',
          osKind === 'windows'
            ? '  .venv\\Scripts\\activate | Set-ExecutionPolicy -Scope CurrentUser RemoteSigned | deactivate'
            : '  source .venv/bin/activate | deactivate',
          '  pip install <pkg> | pip install <pkg>==<ver> | pip install --upgrade <pkg>',
          '  pip uninstall <pkg> | pip list | pip freeze | pip freeze > requirements.txt',
          '  pip show <pkg> | pip install -r requirements.txt | ls / dir | tree | clear',
        ].join('\n'),
      });
      append(outEntries);
      return;
    }

    if (head === 'ls' || head === 'dir') {
      const createdEnvs = Object.keys(rooms).filter((k) => k !== '__global__');
      const fsItems = virtualFs.listDir('/');
      outEntries.push({
        kind: 'out',
        text: [...createdEnvs.map((e) => `${e}/`), ...fsItems, '.gitignore', '.env'].join('  '),
      });
      append(outEntries);
      return;
    }

    if (head === 'tree') {
      const envTarget = parts[1] || venvName || '.venv';
      const treeOut =
        osKind === 'windows'
          ? `${envTarget}/\n├── Include/\n├── Lib/\n│   └── site-packages/\n├── Scripts/\n│   ├── python.exe\n│   ├── pip.exe\n│   └── activate.bat / Activate.ps1\n└── pyvenv.cfg`
          : `${envTarget}/\n├── bin/\n│   ├── python\n│   ├── pip\n│   └── activate\n├── include/\n├── lib/\n│   └── python3.12/site-packages/\n└── pyvenv.cfg`;
      outEntries.push({ kind: 'out', text: treeOut });
      append(outEntries);
      return;
    }

    if (head === 'cat' && parts[1]) {
      const target = parts[1];
      if (target === '.gitignore') {
        outEntries.push({ kind: 'out', text: '.venv/\nvenv/\n__pycache__/\n.env\n*.pyc' });
      } else if (target === '.env') {
        outEntries.push({ kind: 'hint', text: 'PAYSTACK_SECRET_KEY=sk_test_example_keep_out_of_git\nSCHOOL_ENV=development' });
      } else if (virtualFs.exists(`/${target.replace(/^\/+/, '')}`)) {
        outEntries.push({ kind: 'out', text: virtualFs.readFile(`/${target.replace(/^\/+/, '')}`) });
      } else {
        outEntries.push({ kind: 'err', text: `cat: ${target}: No such file` });
      }
      append(outEntries);
      return;
    }

    if (/^Set-ExecutionPolicy/i.test(cmd)) {
      setPsPolicySigned(true);
      outEntries.push({
        kind: 'out',
        text: 'PowerShell execution policy updated to RemoteSigned for CurrentUser.',
      });
      append(outEntries);
      return;
    }

    if (head === 'python' || head === 'python3' || head === 'py') {
      if (parts[1] === '--version' || parts[1] === '-V') {
        outEntries.push({ kind: 'out', text: `Python 3.12.7 (${venvName ? `env: ${venvName}` : 'global'})` });
      } else if (parts[1] === '-m' && parts[2] === 'venv') {
        const target = parts[3] || '.venv';
        setRooms((prev) => (prev[target] ? prev : { ...prev, [target]: { ...DEFAULT_INSTALLED } }));
        outEntries.push({
          kind: 'out',
          text: `Created isolated room '${target}'. Activate it next:\n  ${
            osKind === 'windows' ? `${target}\\Scripts\\activate` : `source ${target}/bin/activate`
          }`,
        });
      } else if (parts[1] === '-m' && parts[2] === 'pip') {
        runCommand(parts.slice(2).join(' '));
        return;
      } else {
        outEntries.push({ kind: 'hint', text: 'Tip: Use the Code Editor above to write and step through Python scripts!' });
      }
      append(outEntries);
      return;
    }

    if (/Scripts[\\/]+activate/i.test(cmd) || /bin\/activate/.test(cmd)) {
      if (/Activate\.ps1/i.test(cmd) && osKind === 'windows' && !psPolicySigned) {
        outEntries.push({
          kind: 'err',
          text: `${cmd} : File cannot be loaded because running scripts is disabled on this system (PSSecurityException).\nFix: Run 'Set-ExecutionPolicy -Scope CurrentUser RemoteSigned' or use activate.bat in CMD.`,
        });
        append(outEntries);
        return;
      }
      const cleanToken = cmd.replace(/^source\s+/i, '').replace(/^\.[\\/]/, '');
      const m = cleanToken.match(/^([^\s\\/]+)[\\/]/);
      const envTitle = m ? m[1] : '.venv';
      setRooms((prev) => (prev[envTitle] ? prev : { ...prev, [envTitle]: { ...DEFAULT_INSTALLED } }));
      setVenvName(envTitle);
      outEntries.push({
        kind: 'out',
        text: `Entered virtual environment room '${envTitle}'. Packages installed here stay isolated from global Python.`,
      });
      append(outEntries);
      return;
    }

    if (cmd === 'deactivate') {
      if (!venvName) {
        outEntries.push({ kind: 'hint', text: 'No virtual environment is currently active.' });
      } else {
        outEntries.push({ kind: 'out', text: `Left room '${venvName}' and returned to global Python.` });
        setVenvName(null);
      }
      append(outEntries);
      return;
    }

    if (head === 'pip' || head === 'pip3') {
      const sub = parts[1];
      if (sub === 'list') {
        const rows = [
          `Environment: ${venvName ? `(${venvName})` : 'global'}`,
          'Package              Version',
          '-------------------- --------',
        ];
        Object.entries(installed).forEach(([pkg, ver]) => rows.push(`${pkg.padEnd(20)} ${ver}`));
        outEntries.push({ kind: 'out', text: rows.join('\n') });
      } else if (sub === 'freeze') {
        const frozen: string[] = [];
        Object.entries(installed).forEach(([pkg, ver]) => {
          if (pkg !== 'pip' && pkg !== 'setuptools') frozen.push(`${pkg}==${ver}`);
        });
        const content = frozen.join('\n');
        if (parts[2] === '>' && parts[3]) {
          const filePath = `/${parts[3].replace(/^\/+/, '')}`;
          virtualFs.writeFile(filePath, content ? `${content}\n` : '');
          outEntries.push({
            kind: 'out',
            text: `Saved ${frozen.length} pinned package(s) to ${parts[3]} (visible in File System tab).`,
          });
        } else {
          outEntries.push({ kind: 'out', text: content || '(no third-party packages installed in this environment)' });
        }
      } else if (sub === 'show' && parts[2]) {
        const info = PIP_PACKAGE_CATALOGUE.find((p) => p.name.toLowerCase() === parts[2].toLowerCase());
        if (!info) {
          outEntries.push({ kind: 'err', text: `WARNING: Package(s) not found: ${parts[2]}` });
        } else {
          outEntries.push({
            kind: 'out',
            text: `Name: ${info.name}\nVersion: ${info.version}\nSummary: ${info.summary}\nRequires: ${info.dependencies.join(', ') || 'None'}\nLocation: ${venvName ? `./${venvName}/lib/site-packages` : '/usr/lib/python3.12/site-packages'}`,
          });
        }
      } else if (sub === 'install') {
        const filtered = parts.slice(2).filter((tok) => tok !== '--upgrade' && tok !== '-U' && tok !== '--user');
        const isUpgrade = parts.includes('--upgrade') || parts.includes('-U');

        if (filtered[0] === '-r' && filtered[1]) {
          const reqPath = `/${filtered[1].replace(/^\/+/, '')}`;
          let pkgsToInstall = ['requests', 'beautifulsoup4', 'pandas'];
          if (virtualFs.exists(reqPath)) {
            const parsed = virtualFs
              .readFile(reqPath)
              .split(/\r?\n/)
              .map((l) => l.trim().split(/[=<>~]/)[0].toLowerCase())
              .filter(Boolean);
            if (parsed.length > 0) pkgsToInstall = parsed;
          }
          const installedNow: string[] = [];
          setRooms((prev) => {
            const roomCopy = { ...(prev[activeRoomKey] ?? DEFAULT_INSTALLED) };
            for (const name of pkgsToInstall) {
              const info = PIP_PACKAGE_CATALOGUE.find((p) => p.name.toLowerCase() === name);
              if (info) {
                roomCopy[info.name] = info.version;
                installedNow.push(`${info.name}==${info.version}`);
                for (const d of info.dependencies) {
                  const dep = PIP_PACKAGE_CATALOGUE.find((p) => p.name === d);
                  if (dep) roomCopy[dep.name] = dep.version;
                }
              }
            }
            return { ...prev, [activeRoomKey]: roomCopy };
          });
          outEntries.push({
            kind: 'out',
            text: `Collecting requirements from ${filtered[1]}...\nSuccessfully installed ${installedNow.join(', ') || 'requirements'}.`,
          });
        } else if (filtered[0]) {
          const spec = filtered[0];
          const pinMatch = spec.match(/^([A-Za-z0-9._-]+)(==|>=|~=)(.+)$/);
          const reqName = (pinMatch ? pinMatch[1] : spec).toLowerCase();

          if (TYPOSQUAT_SUGGESTIONS[reqName]) {
            outEntries.push({
              kind: 'err',
              text: `SECURITY WARNING: '${reqName}' looks like a typosquatting trap! Always check spelling carefully — did you mean '${TYPOSQUAT_SUGGESTIONS[reqName]}'?`,
            });
            append(outEntries);
            return;
          }

          const info = PIP_PACKAGE_CATALOGUE.find((p) => p.name.toLowerCase() === reqName);
          if (!info) {
            outEntries.push({
              kind: 'err',
              text: `ERROR: Could not find a version matching '${spec}' in offline PyPI catalogue. Try: numpy, pandas, requests, beautifulsoup4, flask, fastapi, pytest`,
            });
          } else if (pinMatch && pinMatch[2] === '==' && pinMatch[3] !== info.version) {
            outEntries.push({
              kind: 'err',
              text: `ERROR: Version conflict! Offline PyPI bundles ${info.name}==${info.version} (requested ==${pinMatch[3]}). Hint: use ${info.name}==${info.version} or ${info.name}~=${info.version.split('.').slice(0, 2).join('.')}`,
            });
          } else {
            const depsToAdd: string[] = [];
            setRooms((prev) => {
              const roomCopy = { ...(prev[activeRoomKey] ?? DEFAULT_INSTALLED) };
              roomCopy[info.name] = info.version;
              for (const depName of info.dependencies) {
                const depInfo = PIP_PACKAGE_CATALOGUE.find((p) => p.name === depName);
                if (depInfo && !roomCopy[depInfo.name]) {
                  roomCopy[depInfo.name] = depInfo.version;
                  depsToAdd.push(`${depInfo.name}-${depInfo.version}`);
                }
              }
              return { ...prev, [activeRoomKey]: roomCopy };
            });
            outEntries.push({
              kind: 'out',
              text: [
                isUpgrade ? `Requirement already satisfied -> upgrading ${info.name}` : `Collecting ${spec}`,
                `  Downloading ${info.name}-${info.version}-py3-none-any.whl (${info.sizeKB} kB)`,
                depsToAdd.length ? `  Resolving dependencies: ${depsToAdd.join(', ')}` : '',
                `Successfully installed ${info.name}-${info.version} into ${venvName ? `room '${venvName}'` : 'global Python'}`,
              ]
                .filter(Boolean)
                .join('\n'),
            });
          }
        }
      } else if (sub === 'uninstall' && parts[2]) {
        const target = parts[2].toLowerCase();
        if (!installed[target]) {
          outEntries.push({ kind: 'err', text: `WARNING: Skipping ${parts[2]} as it is not installed in this room.` });
        } else {
          setRooms((prev) => {
            const roomCopy = { ...(prev[activeRoomKey] ?? DEFAULT_INSTALLED) };
            delete roomCopy[target];
            return { ...prev, [activeRoomKey]: roomCopy };
          });
          outEntries.push({ kind: 'out', text: `Successfully uninstalled ${target}` });
        }
      } else {
        outEntries.push({ kind: 'err', text: `Unknown pip subcommand. Try: pip install requests` });
      }
      append(outEntries);
      return;
    }

    outEntries.push({
      kind: 'err',
      text: `'${parts[0]}' is not recognised in this lab terminal. (If 'pip' isn't recognised in real Windows, try 'python -m pip ...')`,
    });
    append(outEntries);
  };

  return (
    <div className="flex flex-col h-full min-h-0 bg-[var(--bg-surface)] text-xs">
      <div className="p-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] space-y-1.5 shrink-0">
        <SimulatedBadge
          compact
          why="Runs in-browser with isolated virtual environments and 30 bundled PyPI packages (no network downloads)."
          inRealPython="pip downloads wheels from pypi.org over HTTPS into your virtual environment folder."
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Monitor className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            <button
              type="button"
              onClick={() => setOsKind('windows')}
              className={`px-2 py-0.5 rounded border text-[11px] font-medium whitespace-nowrap shrink-0 ${
                osKind === 'windows'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)] border-[var(--accent-primary)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-hairline)]'
              }`}
            >
              Windows PowerShell
            </button>
            <button
              type="button"
              onClick={() => setOsKind('unix')}
              className={`px-2 py-0.5 rounded border text-[11px] font-medium whitespace-nowrap shrink-0 ${
                osKind === 'unix'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)] border-[var(--accent-primary)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-hairline)]'
              }`}
            >
              macOS / Linux bash
            </button>
            <span className="text-[11px] font-mono-tabular text-[var(--text-muted)] ml-1">
              Room: {venvName ? `(${venvName})` : 'global'}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => runCommand('pip install pandas')}
              className="px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[11px] hover:border-[var(--accent-primary)] whitespace-nowrap shrink-0"
            >
              + pip install pandas
            </button>
            <button
              type="button"
              onClick={() =>
                runCommand(osKind === 'windows' ? '.venv\\Scripts\\activate' : 'source .venv/bin/activate')
              }
              className="px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[11px] hover:border-[var(--accent-primary)] whitespace-nowrap shrink-0"
            >
              Activate .venv
            </button>
            <button
              type="button"
              onClick={() => setLines([])}
              aria-label="Clear terminal output"
              className="p-1 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 panel-scroll bg-[var(--console-bg)] text-[var(--console-text)] p-2.5 font-mono-tabular space-y-1.5">
        {lines.map((line) => (
          <pre
            key={line.id}
            className={`whitespace-pre-wrap break-words m-0 leading-relaxed ${
              line.kind === 'cmd'
                ? 'text-sky-300 font-semibold'
                : line.kind === 'err'
                ? 'text-rose-300'
                : line.kind === 'hint'
                ? 'text-amber-300'
                : 'text-slate-100'
            }`}
          >
            {line.text}
          </pre>
        ))}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          const val = input;
          setInput('');
          runCommand(val);
        }}
        className="flex items-center gap-2 px-2.5 py-1.5 bg-[var(--console-bg)] border-t border-white/10 shrink-0"
      >
        <TerminalIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        <span className="font-mono-tabular text-[11px] text-emerald-300 shrink-0 hidden sm:inline">
          {promptLabel}
        </span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp' && history.length > 0) {
              e.preventDefault();
              const next = Math.min(history.length - 1, histIdx + 1);
              setHistIdx(next);
              setInput(history[next] ?? '');
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              const next = histIdx - 1;
              if (next < 0) {
                setHistIdx(-1);
                setInput('');
              } else {
                setHistIdx(next);
                setInput(history[next] ?? '');
              }
            }
          }}
          placeholder="Type pip / python -m venv command and press Enter..."
          aria-label="Simulated terminal command input"
          className="flex-1 bg-transparent text-white placeholder:text-slate-400 font-mono-tabular text-xs focus:outline-none"
        />
        <button
          type="submit"
          className="px-2.5 py-1 rounded bg-sky-600 text-white text-[11px] font-semibold hover:bg-sky-500 shrink-0"
        >
          Run
        </button>
      </form>
    </div>
  );
};

