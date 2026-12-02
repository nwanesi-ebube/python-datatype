import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileCode2,
  Play,
  Send,
  Server,
} from 'lucide-react';
import {
  handleMockApiRequest,
  MOCK_API_DOCS,
  simulatedApiState,
} from '../../data/mockSandboxData';
import { SimulatedBadge } from '../shared/SimulatedBadge';

interface M20ApisLabProps {
  onRunSnippet: (snippet: string) => void;
}

type LabTab = 'tester' | 'routes' | 'status';

const STATUS_CODES_TABLE: Array<{
  code: number;
  label: string;
  meaning: string;
  family: '2xx' | '4xx' | '5xx';
}> = [
  { code: 200, label: 'OK', meaning: 'Request succeeded; requested JSON or data is in the response body.', family: '2xx' },
  { code: 201, label: 'Created', meaning: 'A POST request successfully created a brand-new resource.', family: '2xx' },
  { code: 400, label: 'Bad Request', meaning: 'Malformed JSON or missing required field (client validation failed).', family: '4xx' },
  { code: 401, label: 'Unauthorized', meaning: 'Missing or invalid API key / authentication token.', family: '4xx' },
  { code: 403, label: 'Forbidden', meaning: 'You are known, but lack permission for this admin/private resource.', family: '4xx' },
  { code: 404, label: 'Not Found', meaning: 'That URL path or record ID (e.g. /students/999) does not exist.', family: '4xx' },
  { code: 429, label: 'Too Many Requests', meaning: 'Rate limit exceeded — slow down and inspect Retry-After header.', family: '4xx' },
  { code: 500, label: 'Internal Server Error', meaning: 'Unhandled exception crashed inside server handler logic.', family: '5xx' },
];

export const M20ApisLab: React.FC<M20ApisLabProps> = ({ onRunSnippet }) => {
  const [tab, setTab] = useState<LabTab>('tester');
  const [method, setMethod] = useState<'GET' | 'POST' | 'PUT' | 'DELETE'>('GET');
  const [url, setUrl] = useState<string>(MOCK_API_DOCS[0].url);
  const [reqBody, setReqBody] = useState<string>('{\n  "name": "Zainab",\n  "class": "SS2",\n  "score": 91\n}');
  const [faultMode, setFaultMode] = useState<'normal' | 'rate-limit-429' | 'server-error-500'>(simulatedApiState.faultMode);
  const [res, setRes] = useState(() => handleMockApiRequest('GET', MOCK_API_DOCS[0].url));
  const [journeyTick, setJourneyTick] = useState<number>(1);
  const [jsonExpanded, setJsonExpanded] = useState<boolean>(true);

  const customRouteList = useMemo(
    () => Array.from(simulatedApiState.customRoutes.values()),
    [res, tab]
  );

  const sendRequest = (
    overrideMethod?: 'GET' | 'POST' | 'PUT' | 'DELETE',
    overrideUrl?: string,
    overrideBody?: string
  ) => {
    const m = overrideMethod ?? method;
    const u = overrideUrl ?? url;
    const b = overrideBody ?? reqBody;
    simulatedApiState.faultMode = faultMode;
    setRes(handleMockApiRequest(m, u, m === 'POST' || m === 'PUT' ? b : undefined));
    setJourneyTick((t) => t + 1);
  };

  return (
    <div className="space-y-3 text-xs">
      <SimulatedBadge
        compact
        why="A browser cannot open real network listening ports, so Flask/FastAPI routes and HTTP calls run inside an in-app Virtual Server."
        inRealPython="Run `flask run` or `uvicorn main:app --reload` locally, and store API keys in `.env` files loaded with `os.getenv()`."
      />

      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center gap-1.5">
        {[
          { id: 'tester' as const, label: '1. Request Journey & API Tester', icon: Send },
          { id: 'routes' as const, label: `2. Virtual Server & OpenAPI Docs (${customRouteList.length} custom)`, icon: Server },
          { id: 'status' as const, label: '3. HTTP Status Codes Table', icon: BookOpen },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-semibold transition-colors whitespace-nowrap shrink-0 ${
              tab === id
                ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)] border-[var(--accent-primary)]'
                : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[var(--accent-primary)]'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: REQUEST JOURNEY & API TESTER */}
      {tab === 'tester' && (
        <div className="space-y-3">
          {/* Request Journey Strip */}
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-2.5 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono-tabular text-[var(--text-muted)]">
              <span>Request Journey #{journeyTick} · {method} {url.replace('https://api.naija.mock', '')}</span>
              <span className={res.status >= 400 ? 'font-bold text-[var(--semantic-error-text)]' : 'font-bold text-[var(--semantic-success-text)]'}>
                Stamped: HTTP {res.status} ({res.latencyMs} ms)
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 items-center text-center font-mono-tabular text-[10.5px]">
              {[
                { title: '1. Client', sub: 'requests.' + method.toLowerCase() },
                { title: '2. Network', sub: 'Headers + JSON' },
                { title: '3. Server Router', sub: url.replace('https://api.naija.mock', '').split('?')[0] || '/' },
                { title: '4. Handler / DB', sub: res.status >= 500 ? 'Server Fault' : 'Executes & Validates' },
                { title: '5. Reply', sub: `HTTP ${res.status}` },
              ].map((hop, idx) => (
                <div
                  key={hop.title}
                  className={`rounded-lg border p-1.5 ${
                    idx === 4
                      ? res.status >= 400
                        ? 'border-[var(--semantic-error)] bg-[var(--semantic-error-soft)] text-[var(--semantic-error-text)]'
                        : 'border-[var(--semantic-success)] bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                  }`}
                >
                  <div className="font-bold flex items-center justify-center gap-1">
                    <span>{hop.title}</span>
                    {idx < 4 && <ArrowRight className="w-2.5 h-2.5 hidden sm:inline opacity-60" />}
                  </div>
                  <div className="text-[10px] opacity-80 truncate">{hop.sub}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive HTTP Builder */}
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 space-y-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value as 'GET' | 'POST' | 'PUT' | 'DELETE')}
                aria-label="HTTP request method"
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono-tabular font-bold"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DELETE</option>
              </select>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                aria-label="Mock API URL"
                className="flex-1 min-w-[200px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono-tabular text-xs"
              />
              <select
                value={faultMode}
                onChange={(e) => {
                  const next = e.target.value as typeof faultMode;
                  setFaultMode(next);
                  simulatedApiState.faultMode = next;
                }}
                aria-label="Simulated server condition"
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1.5 text-[11px]"
              >
                <option value="normal">Server: Normal</option>
                <option value="rate-limit-429">Fault: 429 Rate Limit</option>
                <option value="server-error-500">Fault: 500 Server Error</option>
              </select>
              <button
                type="button"
                onClick={() => sendRequest()}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-semibold hover:bg-[var(--accent-primary-hover)] whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Request</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {MOCK_API_DOCS.map((doc, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setMethod(doc.method);
                    setUrl(doc.url);
                    if (doc.sampleBody) setReqBody(doc.sampleBody);
                    sendRequest(doc.method, doc.url, doc.sampleBody);
                  }}
                  className="px-2 py-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-mono-tabular text-[11px] hover:border-[var(--accent-primary)] whitespace-nowrap"
                >
                  {doc.method} {doc.url.replace('https://api.naija.mock', '')}
                </button>
              ))}
            </div>

            {(method === 'POST' || method === 'PUT') && (
              <textarea
                value={reqBody}
                onChange={(e) => setReqBody(e.target.value)}
                rows={3}
                aria-label="JSON request payload"
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2 font-mono-tabular text-[11px]"
              />
            )}

            {/* Collapsible JSON Response Viewer */}
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--console-bg)] text-[var(--console-text)] p-2.5 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tabular text-[11px]">
                <span className={res.status >= 400 ? 'text-rose-300 font-bold' : 'text-emerald-300 font-bold'}>
                  HTTP {res.status} · {res.latencyMs} ms
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setJsonExpanded((v) => !v)}
                    className="underline text-slate-300 text-[10.5px]"
                  >
                    {jsonExpanded ? 'Collapse JSON' : 'Expand JSON'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onRunSnippet(
                        `import requests\nres = requests.${method.toLowerCase()}("${url}"${method === 'POST' || method === 'PUT' ? `, json=${reqBody.replace(/\n/g, ' ')}` : ''})\nprint("Status:", res.status_code)\nprint("JSON:", res.json())`
                      )
                    }
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--accent-primary)] text-[var(--accent-primary-text)] text-[10.5px] font-semibold"
                  >
                    <Play className="w-3 h-3" />
                    <span>Run in Code Lab</span>
                  </button>
                </div>
              </div>
              {jsonExpanded && (
                <pre className="whitespace-pre-wrap break-words font-mono-tabular text-[11px] m-0">
                  {typeof res.body === 'string' ? res.body : JSON.stringify(res.body, null, 2)}
                </pre>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: VIRTUAL SERVER ROUTES & MINI OPENAPI DOCS */}
      {tab === 'routes' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
            <div>
              <div className="font-bold text-[var(--text-primary)]">
                Auto-Generated Mini OpenAPI / Route Table
              </div>
              <p className="text-[11px] text-[var(--text-secondary)] m-0">
                Any `@app.route(...)`, `@app.get(...)`, or `@app.post(...)` you run in Code Lab registers right here!
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() =>
                  onRunSnippet(
                    `from fastapi import FastAPI\nimport requests\napp = FastAPI()\n\n@app.get("/api/v1/hello/{name}")\ndef greet(name):\n    return {"message": f"Welcome, {name}!", "api": "v1"}\n\nprint(requests.get("https://api.naija.mock/api/v1/hello/Adaeze").json())`
                  )
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-semibold whitespace-nowrap"
              >
                <FileCode2 className="w-3.5 h-3.5" />
                <span>Load FastAPI Starter</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onRunSnippet(
                    `from flask import Flask\nimport requests\napp = Flask("demo")\n\n@app.route("/v1/ping", methods=["GET"])\ndef ping():\n    return {"pong": True, "server": "Flask-Sandbox"}\n\nprint(requests.get("https://api.naija.mock/v1/ping").json())`
                  )
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] font-semibold whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Load Flask Starter</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Custom Learner Routes */}
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 space-y-2">
              <div className="font-bold text-[var(--text-primary)]">
                Your Registered Flask/FastAPI Routes ({customRouteList.length})
              </div>
              {customRouteList.length === 0 ? (
                <p className="text-[11px] text-[var(--text-muted)] m-0">
                  None registered yet — run M20·3 or M20·4 starter code (or click Load FastAPI Starter above) to mount routes live.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {customRouteList.map((rt) => (
                    <div
                      key={`${rt.method}-${rt.path}`}
                      className="flex items-center justify-between gap-2 rounded-lg border border-[var(--semantic-success)]/40 bg-[var(--semantic-success-soft)]/60 px-2.5 py-1.5 font-mono-tabular text-[11px]"
                    >
                      <span className="font-bold text-[var(--semantic-success-text)]">
                        {rt.method} {rt.path}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const concretePath = rt.path.replace(/\{[^}]+\}/g, '1').replace(/<[^>]+>/g, '1');
                          const nextUrl = `https://api.naija.mock${concretePath}`;
                          setMethod(rt.method === 'POST' || rt.method === 'PUT' || rt.method === 'DELETE' ? (rt.method as 'POST') : 'GET');
                          setUrl(nextUrl);
                          sendRequest(rt.method === 'POST' ? 'POST' : 'GET', nextUrl);
                          setTab('tester');
                        }}
                        className="px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)] font-semibold"
                      >
                        Try Route
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Built-in Bundled Endpoints Docs */}
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 space-y-2">
              <div className="font-bold text-[var(--text-primary)]">
                Bundled Mock Public Endpoints ({MOCK_API_DOCS.length})
              </div>
              <div className="space-y-1.5 max-h-[210px] panel-scroll pr-1">
                {MOCK_API_DOCS.map((doc, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 space-y-0.5"
                  >
                    <div className="font-mono-tabular font-bold text-[var(--accent-primary)]">
                      {doc.method} {doc.url.replace('https://api.naija.mock', '')}
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)]">{doc.description}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PLAIN-ENGLISH HTTP STATUS CODES TABLE */}
      {tab === 'status' && (
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
          <table className="w-full font-mono-tabular text-[11px] border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-left text-[var(--text-muted)]">
                <th className="py-1.5 pr-3">Code</th>
                <th className="py-1.5 pr-3">Status</th>
                <th className="py-1.5">Plain-English Meaning</th>
              </tr>
            </thead>
            <tbody>
              {STATUS_CODES_TABLE.map((row) => (
                <tr key={row.code} className="border-b border-[var(--border-subtle)] last:border-b-0">
                  <td
                    className={`py-1.5 pr-3 font-bold ${
                      row.family === '2xx'
                        ? 'text-[var(--semantic-success-text)]'
                        : row.family === '4xx'
                          ? 'text-[var(--semantic-warning-text)]'
                          : 'text-[var(--semantic-error-text)]'
                    }`}
                  >
                    {row.family === '2xx' && <CheckCircle2 className="w-3 h-3 inline mr-1" />}
                    {row.code}
                  </td>
                  <td className="py-1.5 pr-3 font-semibold text-[var(--text-primary)]">{row.label}</td>
                  <td className="py-1.5 font-sans text-[var(--text-secondary)]">{row.meaning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
