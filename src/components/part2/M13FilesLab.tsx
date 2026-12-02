import React, { useEffect, useState } from 'react';
import { Bookmark, FileText, FolderOpen, Play, RotateCcw } from 'lucide-react';
import { VfsNode, virtualFs } from '../../utils/virtualFs';

interface M13FilesLabProps {
  onRunSnippet: (snippet: string) => void;
}

type FileMode = 'r' | 'w' | 'a' | 'x';

const MODE_GUIDE: Record<
  FileMode,
  {
    title: string;
    ifExists: string;
    ifMissing: string;
    pointerStart: string;
    tone: string;
  }
> = {
  r: {
    title: 'Read Mode ("r")',
    ifExists: 'Opens safely for reading without altering data.',
    ifMissing: 'Raises FileNotFoundError!',
    pointerStart: 'Byte 0 (start of file)',
    tone: 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-soft-text)]',
  },
  w: {
    title: 'Write Mode ("w")',
    ifExists: 'WIPES existing contents to 0 bytes immediately!',
    ifMissing: 'Creates a brand-new empty file.',
    pointerStart: 'Byte 0 (fresh empty file)',
    tone: 'border-[var(--semantic-warning)] bg-[var(--semantic-warning-soft)] text-[var(--semantic-warning-text)]',
  },
  a: {
    title: 'Append Mode ("a")',
    ifExists: 'Keeps existing contents and adds new writes at the end.',
    ifMissing: 'Creates a brand-new empty file.',
    pointerStart: 'End of file (EOF)',
    tone: 'border-[var(--semantic-success)] bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)]',
  },
  x: {
    title: 'Exclusive Create Mode ("x")',
    ifExists: 'Raises FileExistsError (protects existing files!).',
    ifMissing: 'Safely creates a brand-new empty file.',
    pointerStart: 'Byte 0 (brand-new file)',
    tone: 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-primary)]',
  },
};

export const M13FilesLab: React.FC<M13FilesLabProps> = ({ onRunSnippet }) => {
  const [nodes, setNodes] = useState<VfsNode[]>(() => virtualFs.allNodes());
  const [selectedFile, setSelectedFile] = useState<string>('/notes.txt');
  const [mode, setMode] = useState<FileMode>('r');
  const [cursorByte, setCursorByte] = useState<number>(0);

  useEffect(() => {
    return virtualFs.subscribe(() => {
      setNodes(virtualFs.allNodes());
    });
  }, []);

  const fileContent = (() => {
    try {
      return virtualFs.isFile(selectedFile) ? virtualFs.readFile(selectedFile) : '';
    } catch {
      return '';
    }
  })();

  const filesOnly = nodes.filter((n) => n.kind === 'file');
  const safeCursor = Math.min(cursorByte, fileContent.length);

  const stepReadline = () => {
    if (safeCursor >= fileContent.length) return;
    const nl = fileContent.indexOf('\n', safeCursor);
    setCursorByte(nl === -1 ? fileContent.length : nl + 1);
  };

  const modeMeta = MODE_GUIDE[mode];

  return (
    <div className="space-y-4 text-xs">
      {/* Section 1: Virtual File Cabinet & Bookmark Pointer (seek / tell) */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-bold text-sm text-[var(--text-primary)]">
            <FolderOpen className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>Virtual File Cabinet &amp; Bookmark Pointer (seek / tell)</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={stepReadline}
              disabled={safeCursor >= fileContent.length}
              className="px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] font-semibold disabled:opacity-45"
            >
              f.readline()
            </button>
            <button
              type="button"
              onClick={() => setCursorByte(0)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] font-semibold"
            >
              <RotateCcw className="w-3 h-3" />
              <span>f.seek(0)</span>
            </button>
            <button
              type="button"
              onClick={() => setCursorByte(fileContent.length)}
              className="px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] font-semibold"
            >
              f.read() (to EOF)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          {/* Cabinet Drawers */}
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 space-y-1 max-h-[175px] overflow-y-auto">
            <div className="text-[10.5px] font-bold text-[var(--text-muted)] px-1">
              Sandbox Files ({filesOnly.length})
            </div>
            {filesOnly.map((node) => (
              <button
                key={node.path}
                type="button"
                onClick={() => {
                  setSelectedFile(node.path);
                  setCursorByte(0);
                }}
                className={`w-full flex items-center gap-1.5 px-2 py-1 rounded text-left font-mono-tabular text-[11px] ${
                  node.path === selectedFile
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-bold'
                    : 'hover:bg-[var(--bg-elevated)]'
                }`}
              >
                <FileText className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{node.path}</span>
              </button>
            ))}
          </div>

          {/* Paper View with Live Pointer */}
          <div className="lg:col-span-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 space-y-2 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2 font-mono-tabular text-[11px]">
              <span className="font-bold text-[var(--text-primary)]">{selectedFile}</span>
              <span className="inline-flex items-center gap-1 font-bold text-[var(--accent-primary)]">
                <Bookmark className="w-3.5 h-3.5" />
                <span>f.tell() = byte {safeCursor} / {fileContent.length}</span>
              </span>
            </div>
            <pre className="p-2 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] font-mono-tabular text-[11px] whitespace-pre-wrap break-words max-h-[115px] overflow-y-auto m-0">
              <span className="opacity-45">{fileContent.slice(0, safeCursor)}</span>
              <span className="inline-block w-0.5 h-3.5 align-middle bg-[var(--accent-primary)] mx-0.5" aria-hidden="true" />
              <span className="text-[var(--text-primary)] font-semibold">{fileContent.slice(safeCursor)}</span>
            </pre>
            <div className="text-[10.5px] text-[var(--text-muted)]">
              Dimmed text was already read; bright text sits ahead of the bookmark cursor.
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Mode-Chooser Flowchart (r vs w vs a vs x) */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold text-[var(--text-primary)]">File Mode-Chooser Flowchart (open(path, mode))</span>
          <div className="flex gap-1.5">
            {(['r', 'w', 'a', 'x'] as FileMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`px-2.5 py-1 rounded-lg border font-mono-tabular font-bold ${
                  mode === m
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-soft-text)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                }`}
              >
                &quot;{m}&quot;
              </button>
            ))}
          </div>
        </div>
        <div className={`rounded-lg border p-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] ${modeMeta.tone}`}>
          <div>
            <div className="font-bold">{modeMeta.title}</div>
            <div>Pointer starts: {modeMeta.pointerStart}</div>
          </div>
          <div>
            <div className="font-bold">If file ALREADY exists:</div>
            <div>{modeMeta.ifExists}</div>
          </div>
          <div>
            <div className="font-bold">If file is MISSING:</div>
            <div>{modeMeta.ifMissing}</div>
          </div>
        </div>
      </div>

      {/* Section 3: Try it yourself presets */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
        <div className="font-bold text-[var(--text-primary)]">Try it yourself in Code Editor</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {[
            {
              label: 'csv.DictReader Top Scores',
              code: `import csv\nwith open("/data/students.csv", "r", encoding="utf-8") as f:\n    for row in csv.DictReader(f):\n        if int(row["maths"]) >= 85:\n            print(row["name"], "Maths:", row["maths"])`,
            },
            {
              label: 'Save & Load JSON Progress',
              code: `import json\nprogress = {"student": "Chidi", "xp": 420, "badges": ["File Clerk"]}\nwith open("/data/progress.json", "w") as f:\n    json.dump(progress, f, indent=2)\nwith open("/data/progress.json", "r") as f:\n    print(json.load(f))`,
            },
            {
              label: 'seek(0) & tell() Pointer',
              code: `with open("/notes.txt", "r") as f:\n    print("Start tell:", f.tell())\n    print("Line 1:", f.readline().strip())\n    print("Mid tell:", f.tell())\n    f.seek(0)\n    print("Rewound tell:", f.tell())`,
            },
            {
              label: 'Pathlib & Safe Open Guard',
              code: `from pathlib import Path\np = Path("/data/students.csv")\nprint("Name:", p.name, "| Stem:", p.stem, "| Suffix:", p.suffix, "| Exists:", p.exists())`,
            },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => onRunSnippet(preset.code)}
              className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] font-medium text-left"
            >
              <span className="truncate">{preset.label}</span>
              <Play className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
