export type EngineMode = 'builtin' | 'loading-pyodide' | 'pyodide-ready' | 'pyodide-error';

interface PyodideInstance {
  runPythonAsync: (code: string) => Promise<unknown>;
  setStdout: (opts: { batched: (text: string) => void }) => void;
  setStderr: (opts: { batched: (text: string) => void }) => void;
  loadPackage?: (names: string | string[]) => Promise<void>;
}

declare global {
  interface Window {
    loadPyodide?: (config: { indexURL: string }) => Promise<PyodideInstance>;
  }
}

let cachedPyodide: PyodideInstance | null = null;
const loadedPyodidePackages = new Set<string>();

export async function enableFullPythonMode(): Promise<PyodideInstance> {
  if (cachedPyodide) return cachedPyodide;
  if (typeof window === 'undefined') throw new Error('Browser environment required');

  const indexURL = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
  if (!window.loadPyodide) {
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = `${indexURL}pyodide.js`;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Could not load Full Python runtime while offline.'));
      document.head.appendChild(script);
    });
  }

  if (!window.loadPyodide) {
    throw new Error('Pyodide loader not available');
  }
  cachedPyodide = await window.loadPyodide({ indexURL });
  return cachedPyodide;
}

export async function ensurePyodidePackages(
  packages: string[]
): Promise<{ loaded: string[]; skippedReason?: string }> {
  if (packages.length === 0) return { loaded: [] };
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return {
      loaded: [],
      skippedReason: 'You are offline, so optional NumPy/pandas downloads are paused. Using the built-in offline engine instead.',
    };
  }
  try {
    const pyodide = await enableFullPythonMode();
    if (!pyodide.loadPackage) {
      return { loaded: [], skippedReason: 'Package loader not available in this runtime.' };
    }
    const missing = packages.filter((p) => !loadedPyodidePackages.has(p));
    if (missing.length > 0) {
      await pyodide.loadPackage(missing);
      missing.forEach((p) => loadedPyodidePackages.add(p));
    }
    return { loaded: missing };
  } catch (err) {
    return {
      loaded: [],
      skippedReason: err instanceof Error ? err.message : 'Could not load extra Pyodide packages while offline.',
    };
  }
}

export async function runWithPyodide(
  code: string,
  optionalPackages: string[] = []
): Promise<{ stdout: string; stderr: string; error?: string; packageNote?: string }> {
  const pyodide = await enableFullPythonMode();
  let packageNote: string | undefined;
  if (optionalPackages.length > 0) {
    const pkgRes = await ensurePyodidePackages(optionalPackages);
    if (pkgRes.skippedReason) packageNote = pkgRes.skippedReason;
  }
  let stdout = '';
  let stderr = '';
  pyodide.setStdout({ batched: (t) => { stdout += t + '\n'; } });
  pyodide.setStderr({ batched: (t) => { stderr += t + '\n'; } });
  try {
    await pyodide.runPythonAsync(code);
    return { stdout, stderr, packageNote };
  } catch (err) {
    return {
      stdout,
      stderr,
      packageNote,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
