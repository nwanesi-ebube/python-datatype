import React, { useEffect, useRef, useState } from 'react';
import { Download, FileText, Folder, RotateCcw, Save, Upload } from 'lucide-react';
import { VfsNode, virtualFs } from '../../utils/virtualFs';
import { SimulatedBadge } from './SimulatedBadge';

export const VirtualFileSystemView: React.FC = () => {
  const [nodes, setNodes] = useState<VfsNode[]>(() => virtualFs.allNodes());
  const [selectedPath, setSelectedPath] = useState<string>('/data/students.csv');
  const [draft, setDraft] = useState<string>(() => {
    try {
      return virtualFs.readFile('/data/students.csv');
    } catch {
      return '';
    }
  });
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const uploadRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return virtualFs.subscribe(() => {
      const all = virtualFs.allNodes();
      setNodes(all);
      if (virtualFs.isFile(selectedPath)) {
        setDraft(virtualFs.readFile(selectedPath));
      }
    });
  }, [selectedPath]);

  const handleSelectFile = (path: string) => {
    setSelectedPath(path);
    setStatusNote(null);
    if (virtualFs.isFile(path)) {
      setDraft(virtualFs.readFile(path));
    }
  };

  const handleSave = () => {
    virtualFs.writeFile(selectedPath, draft);
    setStatusNote(`Saved ${selectedPath}`);
  };

  const handleExport = () => {
    if (!virtualFs.isFile(selectedPath)) return;
    const content = virtualFs.readFile(selectedPath);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = selectedPath.split('/').pop() || 'file.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const targetPath = `/data/${file.name}`;
    virtualFs.writeFile(targetPath, text);
    setSelectedPath(targetPath);
    setDraft(text);
    setStatusNote(`Imported ${targetPath} into sandbox`);
    e.target.value = '';
  };

  return (
    <div className="flex flex-col h-full min-h-0 bg-[var(--bg-surface)] text-xs">
      <div className="p-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] space-y-1.5 shrink-0">
        <SimulatedBadge
          compact
          why="Files stay inside a browser sandbox (IndexedDB) and never modify your real hard drive."
          inRealPython="open('data/students.csv') reads and writes real files inside your project folder."
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
            Selected: {selectedPath}
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => uploadRef.current?.click()}
              className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)]"
            >
              <Upload className="w-3 h-3" />
              <span>Import file</span>
            </button>
            <input
              ref={uploadRef}
              type="file"
              accept=".txt,.csv,.json,.md,.py,.log"
              onChange={(e) => {
                void handleImportFile(e);
              }}
              className="hidden"
            />
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)]"
            >
              <Download className="w-3 h-3" />
              <span>Export</span>
            </button>
            <button
              type="button"
              onClick={() => {
                virtualFs.resetDefaults();
                setSelectedPath('/data/students.csv');
                setStatusNote('Reset sandbox files to defaults');
              }}
              className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)]"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-3 overflow-hidden">
        {/* Tree */}
        <div className="border-b sm:border-b-0 sm:border-r border-[var(--border-subtle)] panel-scroll p-2 space-y-1 bg-[var(--bg-canvas)]">
          {nodes.map((node) => {
            const active = node.path === selectedPath;
            return (
              <button
                key={node.path}
                type="button"
                onClick={() => {
                  if (node.kind === 'file') handleSelectFile(node.path);
                }}
                className={`w-full flex items-center gap-1.5 px-2 py-1 rounded text-left font-mono-tabular ${
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-semibold'
                    : node.kind === 'dir'
                    ? 'text-[var(--text-muted)]'
                    : 'text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                }`}
              >
                {node.kind === 'dir' ? <Folder className="w-3.5 h-3.5 shrink-0" /> : <FileText className="w-3.5 h-3.5 shrink-0" />}
                <span className="truncate">{node.path}</span>
              </button>
            );
          })}
        </div>

        {/* Viewer / Editor */}
        <div className="sm:col-span-2 flex flex-col min-h-0 p-2 space-y-1.5">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            aria-label="Virtual file editor"
            className="flex-1 min-h-[90px] w-full p-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] font-mono-tabular text-xs resize-none focus:outline-none focus:border-[var(--accent-primary)]"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-[var(--semantic-success-text)]">{statusNote ?? ''}</span>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-semibold hover:bg-[var(--accent-primary-hover)]"
            >
              <Save className="w-3 h-3" />
              <span>Save to Virtual Disk</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
