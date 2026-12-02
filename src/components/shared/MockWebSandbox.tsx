import React, { useMemo, useState } from 'react';
import { Code, Globe, Send } from 'lucide-react';
import {
  handleMockApiRequest,
  MOCK_API_DOCS,
  MOCK_WEBSITES,
  simulatedApiState,
} from '../../data/mockSandboxData';
import { SimulatedBadge } from './SimulatedBadge';

export const MockWebSandbox: React.FC = () => {
  const [mode, setMode] = useState<'browser' | 'api'>('browser');
  const [siteUrl, setSiteUrl] = useState<string>(MOCK_WEBSITES[0].url);
  const [showSource, setShowSource] = useState(false);
  const [selector, setSelector] = useState('td.price');

  const [method, setMethod] = useState<'GET' | 'POST' | 'PUT' | 'DELETE'>('GET');
  const [apiUrl, setApiUrl] = useState<string>(MOCK_API_DOCS[0].url);
  const [reqBody, setReqBody] = useState<string>('{\n  "name": "Zainab",\n  "class": "SS2",\n  "score": 91\n}');
  const [faultMode, setFaultMode] = useState<'normal' | 'rate-limit-429' | 'server-error-500'>(simulatedApiState.faultMode);
  const [lastRes, setLastRes] = useState(() => handleMockApiRequest('GET', MOCK_API_DOCS[0].url));

  const currentSite = useMemo(
    () => MOCK_WEBSITES.find((s) => s.url === siteUrl) ?? MOCK_WEBSITES[0],
    [siteUrl]
  );

  const selectorMatches = useMemo(() => {
    const html = currentSite.html;
    const tagMatch = selector.match(/^([a-zA-Z0-9]+)?(?:\.([a-zA-Z0-9_-]+))?(?:#([a-zA-Z0-9_-]+))?/);
    if (!tagMatch) return [] as string[];
    const [, tag, cls] = tagMatch;
    const re = new RegExp(`<(${tag || '[a-zA-Z0-9]+'})([^>]*)>([^<]*)<\\/\\1>`, 'gi');
    const hits: string[] = [];
    let m: RegExpExecArray | null;
    while ((m = re.exec(html)) !== null) {
      if (cls && !(m[2] || '').includes(cls)) continue;
      const txt = m[3].trim();
      if (txt) hits.push(txt);
    }
    return hits;
  }, [currentSite.html, selector]);

  const sendApiRequest = () => {
    simulatedApiState.faultMode = faultMode;
    setLastRes(handleMockApiRequest(method, apiUrl, method === 'POST' || method === 'PUT' ? reqBody : undefined));
  };

  return (
    <div className="flex flex-col h-full min-h-0 bg-[var(--bg-surface)] text-xs">
      <div className="p-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] space-y-1.5 shrink-0">
        <SimulatedBadge
          compact
          why="Mock websites & REST APIs run offline inside the lab without touching real internet servers."
          inRealPython="requests.get() and BeautifulSoup scrape real live HTTP responses over the internet."
        />
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMode('browser')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border font-semibold ${
                mode === 'browser'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)] border-[var(--accent-primary)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-hairline)]'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Mock Websites & DOM</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('api')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border font-semibold ${
                mode === 'api'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)] border-[var(--accent-primary)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-hairline)]'
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>HTTP API Tester</span>
            </button>
          </div>
        </div>
      </div>

      {mode === 'browser' ? (
        <div className="flex-1 min-h-0 panel-scroll p-2.5 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={siteUrl}
              onChange={(e) => setSiteUrl(e.target.value)}
              aria-label="Choose simulated website"
              className="flex-1 min-w-[200px] px-2 py-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] font-mono-tabular"
            >
              {MOCK_WEBSITES.map((s) => (
                <option key={s.url} value={s.url}>
                  {s.url} — {s.title}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setShowSource((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-elevated)] font-medium"
            >
              <Code className="w-3 h-3" />
              <span>{showSource ? 'Preview Info' : 'View HTML Source'}</span>
            </button>
          </div>

          {showSource ? (
            <pre className="p-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--console-bg)] text-[var(--console-text)] font-mono-tabular text-[11px] overflow-x-auto m-0">
              {currentSite.html}
            </pre>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 space-y-1.5">
                <div className="font-bold text-[var(--text-primary)]">{currentSite.title}</div>
                <p className="text-[11px] text-[var(--text-secondary)] m-0">{currentSite.description}</p>
                <div className="pt-1 border-t border-[var(--border-subtle)]">
                  <div className="text-[11px] font-semibold text-[var(--text-muted)]">robots.txt policy:</div>
                  <pre className="font-mono-tabular text-[11px] text-[var(--text-secondary)] whitespace-pre-wrap m-0 mt-0.5">
                    {currentSite.robotsTxt}
                  </pre>
                </div>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 space-y-1.5">
                <label className="block text-[11px] font-semibold text-[var(--text-primary)]">
                  CSS Selector Tester (like soup.select):
                </label>
                <input
                  type="text"
                  value={selector}
                  onChange={(e) => setSelector(e.target.value)}
                  className="w-full px-2 py-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] font-mono-tabular text-xs"
                />
                <div className="text-[11px] text-[var(--text-muted)]">
                  Matched {selectorMatches.length} node{selectorMatches.length === 1 ? '' : 's'}:
                </div>
                <div className="flex flex-wrap gap-1">
                  {selectorMatches.map((m, idx) => (
                    <span
                      key={idx}
                      className="px-1.5 py-0.5 rounded bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)] font-mono-tabular text-[11px]"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 min-h-0 panel-scroll p-2.5 space-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as 'GET' | 'POST' | 'PUT' | 'DELETE')}
              aria-label="HTTP method"
              className="px-2 py-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] font-mono-tabular font-bold"
            >
              <option value="GET">GET</option>
              <option value="POST">POST</option>
              <option value="PUT">PUT</option>
              <option value="DELETE">DELETE</option>
            </select>
            <input
              type="text"
              value={apiUrl}
              onChange={(e) => setApiUrl(e.target.value)}
              aria-label="API endpoint URL"
              className="flex-1 min-w-[180px] px-2 py-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] font-mono-tabular"
            />
            <select
              value={faultMode}
              onChange={(e) => {
                const next = e.target.value as typeof faultMode;
                setFaultMode(next);
                simulatedApiState.faultMode = next;
              }}
              aria-label="Simulate server condition"
              className="px-2 py-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[11px]"
            >
              <option value="normal">Normal (200/201)</option>
              <option value="rate-limit-429">Simulate 429 Rate Limit</option>
              <option value="server-error-500">Simulate 500 Server Fault</option>
            </select>
            <button
              type="button"
              onClick={sendApiRequest}
              className="px-3 py-1 rounded bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-semibold hover:bg-[var(--accent-primary-hover)]"
            >
              Send
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {MOCK_API_DOCS.map((doc, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setMethod(doc.method);
                  setApiUrl(doc.url);
                  if (doc.sampleBody) setReqBody(doc.sampleBody);
                }}
                className="px-2 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[11px] font-mono-tabular hover:border-[var(--accent-primary)]"
              >
                {doc.method} {doc.url.replace('https://api.naija.mock', '')}
              </button>
            ))}
            {Array.from(simulatedApiState.customRoutes.values()).map((rt) => {
              const targetUrl = `https://api.naija.mock${rt.path.replace(/\{[^}]+\}/g, '1').replace(/<[^>]+>/g, '1')}`;
              return (
                <button
                  key={`${rt.method}-${rt.path}`}
                  type="button"
                  onClick={() => {
                    const m = rt.method === 'POST' || rt.method === 'PUT' || rt.method === 'DELETE' ? rt.method : 'GET';
                    setMethod(m as 'GET' | 'POST' | 'PUT' | 'DELETE');
                    setApiUrl(targetUrl);
                  }}
                  className="px-2 py-0.5 rounded bg-[var(--semantic-success-soft)] border border-[var(--semantic-success)]/50 text-[var(--semantic-success-text)] text-[11px] font-mono-tabular font-semibold"
                >
                  {rt.method} {rt.path} (custom)
                </button>
              );
            })}
          </div>

          {(method === 'POST' || method === 'PUT') && (
            <textarea
              value={reqBody}
              onChange={(e) => setReqBody(e.target.value)}
              rows={3}
              aria-label="JSON request body"
              className="w-full p-2 rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] font-mono-tabular text-[11px]"
            />
          )}

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--console-bg)] text-[var(--console-text)] p-2.5 space-y-1">
            <div className="flex items-center justify-between font-mono-tabular text-[11px]">
              <span className={lastRes.status >= 400 ? 'text-rose-300 font-bold' : 'text-emerald-300 font-bold'}>
                HTTP {lastRes.status}
              </span>
              <span className="text-slate-400">{lastRes.latencyMs} ms</span>
            </div>
            <pre className="whitespace-pre-wrap break-words font-mono-tabular text-[11px] m-0">
              {typeof lastRes.body === 'string' ? lastRes.body : JSON.stringify(lastRes.body, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
