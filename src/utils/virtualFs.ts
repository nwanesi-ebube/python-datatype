// IndexedDB + in-memory virtual file system for sandboxed Python file I/O (never touches the real OS disk automatically)

export interface VfsNode {
  path: string;
  name: string;
  kind: 'file' | 'dir';
  content?: string;
  updatedAt: string;
}

const VFS_DB_NAME = 'python_lab_vfs_db';
const VFS_STORE = 'vfs_nodes';
const VFS_KEY = 'vfs_snapshot_v1';
const VFS_LS_KEY = 'pdtl_vfs_snapshot_v1';

const DEFAULT_VFS_NODES: VfsNode[] = [
  { path: '/', name: '/', kind: 'dir', updatedAt: '2026-01-01T09:00:00Z' },
  { path: '/data', name: 'data', kind: 'dir', updatedAt: '2026-01-01T09:00:00Z' },
  { path: '/logs', name: 'logs', kind: 'dir', updatedAt: '2026-01-01T09:00:00Z' },
  {
    path: '/README.md',
    name: 'README.md',
    kind: 'file',
    content: '# Virtual Python Workspace\n\nFiles here live inside your browser (IndexedDB).\nTry reading students.csv or writing notes.txt with open()!\n',
    updatedAt: '2026-01-01T09:00:00Z',
  },
  {
    path: '/notes.txt',
    name: 'notes.txt',
    kind: 'file',
    content: 'Term 2 Reminder: Submit Computer Studies practical on Friday.\nVenue: ICT Lab 2\n',
    updatedAt: '2026-01-01T09:00:00Z',
  },
  {
    path: '/data/students.csv',
    name: 'students.csv',
    kind: 'file',
    content: 'name,class,maths,english,computer\nAmaka,SS2,88,82,94\nChidi,SS2,74,79,85\nBola,SS2,91,87,90\nMusa,SS2,68,72,78\nKemi,SS2,84,90,89\n',
    updatedAt: '2026-01-01T09:00:00Z',
  },
  {
    path: '/data/market_prices.json',
    name: 'market_prices.json',
    kind: 'file',
    content: '{\n  "market": "Mile 12",\n  "currency": "NGN",\n  "items": {\n    "yam": 1200,\n    "rice_cup": 950,\n    "tomatoes_basket": 4500,\n    "plantain_bunch": 1800\n  }\n}\n',
    updatedAt: '2026-01-01T09:00:00Z',
  },
];

type VfsListener = () => void;

class VirtualFileSystem {
  private nodes = new Map<string, VfsNode>();
  private listeners = new Set<VfsListener>();
  private hydrated = false;

  constructor() {
    this.seedDefaults();
    this.loadSync();
    void this.hydrateFromIDB();
  }

  private seedDefaults() {
    this.nodes.clear();
    for (const node of DEFAULT_VFS_NODES) {
      this.nodes.set(node.path, { ...node });
    }
  }

  normalizePath(rawPath: string, cwd = '/'): string {
    const raw = rawPath.replace(/\\/g, '/').trim();
    const combined = raw.startsWith('/') ? raw : `${cwd.replace(/\/$/, '')}/${raw}`;
    const parts = combined.split('/');
    const stack: string[] = [];
    for (const part of parts) {
      if (!part || part === '.') continue;
      if (part === '..') {
        stack.pop();
      } else {
        stack.push(part);
      }
    }
    return '/' + stack.join('/');
  }

  private parentPath(p: string): string {
    if (p === '/') return '/';
    const idx = p.lastIndexOf('/');
    return idx <= 0 ? '/' : p.slice(0, idx);
  }

  private baseName(p: string): string {
    if (p === '/') return '/';
    const idx = p.lastIndexOf('/');
    return p.slice(idx + 1);
  }

  private loadSync() {
    try {
      const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(VFS_LS_KEY) : null;
      if (!raw) return;
      const arr = JSON.parse(raw) as VfsNode[];
      if (Array.isArray(arr) && arr.length > 0) {
        this.nodes.clear();
        for (const n of arr) {
          this.nodes.set(this.normalizePath(n.path), n);
        }
        if (!this.nodes.has('/')) {
          this.nodes.set('/', { path: '/', name: '/', kind: 'dir', updatedAt: new Date().toISOString() });
        }
      }
    } catch {
      // Ignore storage errors
    }
  }

  private async hydrateFromIDB() {
    if (this.hydrated || typeof indexedDB === 'undefined') return;
    this.hydrated = true;
    try {
      const req = indexedDB.open(VFS_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(VFS_STORE)) {
          db.createObjectStore(VFS_STORE);
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction(VFS_STORE, 'readonly');
        const getReq = tx.objectStore(VFS_STORE).get(VFS_KEY);
        getReq.onsuccess = () => {
          const res = getReq.result as VfsNode[] | undefined;
          if (Array.isArray(res) && res.length > 0) {
            this.nodes.clear();
            for (const n of res) {
              this.nodes.set(this.normalizePath(n.path), n);
            }
            this.notify();
          }
        };
      };
    } catch {
      // Ignore IDB errors
    }
  }

  private persist() {
    const snapshot = Array.from(this.nodes.values());
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(VFS_LS_KEY, JSON.stringify(snapshot));
      }
    } catch {
      // Ignore
    }
    if (typeof indexedDB !== 'undefined') {
      try {
        const req = indexedDB.open(VFS_DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(VFS_STORE)) {
            db.createObjectStore(VFS_STORE);
          }
        };
        req.onsuccess = () => {
          const db = req.result;
          const tx = db.transaction(VFS_STORE, 'readwrite');
          tx.objectStore(VFS_STORE).put(snapshot, VFS_KEY);
        };
      } catch {
        // Ignore
      }
    }
    this.notify();
  }

  private notify() {
    for (const listener of this.listeners) listener();
  }

  subscribe(listener: VfsListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  exists(rawPath: string): boolean {
    return this.nodes.has(this.normalizePath(rawPath));
  }

  isFile(rawPath: string): boolean {
    const n = this.nodes.get(this.normalizePath(rawPath));
    return n?.kind === 'file';
  }

  isDir(rawPath: string): boolean {
    const n = this.nodes.get(this.normalizePath(rawPath));
    return n?.kind === 'dir';
  }

  mkdir(rawPath: string, recursive = false): void {
    const p = this.normalizePath(rawPath);
    if (this.nodes.has(p)) return;
    const parent = this.parentPath(p);
    if (!this.nodes.has(parent)) {
      if (recursive) {
        this.mkdir(parent, true);
      } else {
        throw new Error(`No such directory: '${parent}'`);
      }
    }
    this.nodes.set(p, {
      path: p,
      name: this.baseName(p),
      kind: 'dir',
      updatedAt: new Date().toISOString(),
    });
    this.persist();
  }

  listDir(rawPath = '/'): string[] {
    const dir = this.normalizePath(rawPath);
    if (!this.isDir(dir)) {
      throw new Error(`Not a directory: '${dir}'`);
    }
    const prefix = dir === '/' ? '/' : dir + '/';
    const names: string[] = [];
    for (const node of this.nodes.values()) {
      if (node.path === dir) continue;
      if (node.path.startsWith(prefix)) {
        const rest = node.path.slice(prefix.length);
        if (!rest.includes('/')) {
          names.push(node.name);
        }
      }
    }
    return names.sort((a, b) => a.localeCompare(b));
  }

  allNodes(): VfsNode[] {
    return Array.from(this.nodes.values()).sort((a, b) => a.path.localeCompare(b.path));
  }

  readFile(rawPath: string): string {
    const p = this.normalizePath(rawPath);
    const n = this.nodes.get(p);
    if (!n) throw new Error(`FileNotFoundError: [Errno 2] No such file or directory: '${rawPath}'`);
    if (n.kind === 'dir') throw new Error(`IsADirectoryError: [Errno 21] Is a directory: '${rawPath}'`);
    return n.content ?? '';
  }

  writeFile(rawPath: string, content: string): void {
    const p = this.normalizePath(rawPath);
    const existing = this.nodes.get(p);
    if (existing?.kind === 'dir') {
      throw new Error(`IsADirectoryError: [Errno 21] Is a directory: '${rawPath}'`);
    }
    const parent = this.parentPath(p);
    if (!this.isDir(parent)) {
      this.mkdir(parent, true);
    }
    this.nodes.set(p, {
      path: p,
      name: this.baseName(p),
      kind: 'file',
      content,
      updatedAt: new Date().toISOString(),
    });
    this.persist();
  }

  remove(rawPath: string): void {
    const p = this.normalizePath(rawPath);
    if (p === '/') throw new Error('PermissionError: cannot remove root directory');
    const n = this.nodes.get(p);
    if (!n) throw new Error(`FileNotFoundError: '${rawPath}'`);
    if (n.kind === 'dir') {
      const children = this.listDir(p);
      if (children.length > 0) {
        throw new Error(`OSError: Directory not empty: '${rawPath}'`);
      }
    }
    this.nodes.delete(p);
    this.persist();
  }

  rename(oldRaw: string, newRaw: string): void {
    const oldP = this.normalizePath(oldRaw);
    const newP = this.normalizePath(newRaw);
    const node = this.nodes.get(oldP);
    if (!node) throw new Error(`FileNotFoundError: '${oldRaw}'`);
    if (node.kind === 'dir') {
      throw new Error('OSError: renaming non-empty directories not supported in simulated VFS');
    }
    const parent = this.parentPath(newP);
    if (!this.isDir(parent)) this.mkdir(parent, true);
    this.nodes.delete(oldP);
    this.nodes.set(newP, {
      ...node,
      path: newP,
      name: this.baseName(newP),
      updatedAt: new Date().toISOString(),
    });
    this.persist();
  }

  resetDefaults(): void {
    this.seedDefaults();
    this.persist();
  }
}

export const virtualFs = new VirtualFileSystem();
