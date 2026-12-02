import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Code,
  FileSearch,
  Globe,
  Play,
  ShieldAlert,
  ShieldCheck,
  Table2,
} from 'lucide-react';
import { MOCK_WEBSITES } from '../../data/mockSandboxData';
import { SimulatedBadge } from '../shared/SimulatedBadge';

interface M19ScrapingLabProps {
  onRunSnippet: (snippet: string) => void;
}

type LabTab = 'browser' | 'ethics';

interface SimpleDomNode {
  tag: string;
  id?: string;
  cls?: string;
  text: string;
  depth: number;
}

function extractFlatDomTree(html: string): SimpleDomNode[] {
  const nodes: SimpleDomNode[] = [];
  const tokenRe = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)([^>]*?)(\/?)>|([^<]+)/g;
  const selfClosing = new Set(['meta', 'link', 'img', 'br', 'hr', 'input', '!doctype']);
  const stack: SimpleDomNode[] = [];
  let m: RegExpExecArray | null;

  while ((m = tokenRe.exec(html)) !== null) {
    if (m[5] !== undefined) {
      const txt = m[5].replace(/\s+/g, ' ').trim();
      if (txt && stack.length > 0) {
        const cur = stack[stack.length - 1];
        cur.text = cur.text ? `${cur.text} ${txt}` : txt;
      }
      continue;
    }
    const isClose = m[1] === '/';
    const tag = m[2].toLowerCase();
    const attrStr = m[3] || '';
    const isSelf = m[4] === '/' || selfClosing.has(tag);

    if (isClose) {
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i].tag === tag) {
          stack.length = i;
          break;
        }
      }
      continue;
    }

    const idM = attrStr.match(/id=["']([^"']+)["']/i);
    const clsM = attrStr.match(/class=["']([^"']+)["']/i);
    const node: SimpleDomNode = {
      tag,
      id: idM?.[1],
      cls: clsM?.[1],
      text: '',
      depth: stack.length,
    };
    if (!['html', 'head'].includes(tag)) {
      nodes.push(node);
    }
    if (!isSelf) stack.push(node);
  }
  return nodes;
}

const SITE_PRESET_SELECTORS: Record<string, string[]> = {
  'https://naijamarket.mock/': ['td.price', 'tr.item-row', 'h1#site-title'],
  'https://schoolnews.mock/': ['h2.headline', 'span.date', 'a.next-page'],
  'https://schoolnews.mock/page/2': ['h2.headline', 'p.summary'],
  'https://naijajobs.mock/': ['h3.role', 'span.company', 'li.job-card'],
  'https://messypage.mock/': ['span.title', 'span.cost'],
  'https://npflresults.mock/': ['span.teams', 'span.venue', 'li.match-card'],
};

export const M19ScrapingLab: React.FC<M19ScrapingLabProps> = ({ onRunSnippet }) => {
  const [tab, setTab] = useState<LabTab>('browser');
  const [siteUrl, setSiteUrl] = useState<string>(MOCK_WEBSITES[0].url);
  const [selector, setSelector] = useState<string>('td.price');
  const [checkedRobots, setCheckedRobots] = useState<Record<string, boolean>>({
    'https://naijamarket.mock/': true,
  });

  // Tab 2 ethics scenario toggle
  const [selectedScenario, setSelectedScenario] = useState<'public' | 'paywall' | 'api-first'>('public');

  const currentSite = useMemo(
    () => MOCK_WEBSITES.find((s) => s.url === siteUrl) ?? MOCK_WEBSITES[0],
    [siteUrl]
  );

  const domNodes = useMemo(() => extractFlatDomTree(currentSite.html), [currentSite.html]);

  const matchesSelector = (node: SimpleDomNode, sel: string): boolean => {
    const clean = sel.trim();
    if (!clean) return false;
    const m = clean.match(/^([a-zA-Z0-9]+)?(?:\.([a-zA-Z0-9_-]+))?(?:#([a-zA-Z0-9_-]+))?$/);
    if (!m) return false;
    const [, tag, cls, id] = m;
    if (!tag && !cls && !id) return false;
    if (tag && node.tag !== tag.toLowerCase()) return false;
    if (cls && !(node.cls ?? '').split(/\s+/).includes(cls)) return false;
    if (id && node.id !== id) return false;
    return true;
  };

  const matchedNodes = useMemo(
    () => domNodes.filter((n) => matchesSelector(n, selector)),
    [domNodes, selector]
  );

  const hasReadRobots = Boolean(checkedRobots[currentSite.url]);

  const handleSelectSite = (nextUrl: string) => {
    setSiteUrl(nextUrl);
    const presets = SITE_PRESET_SELECTORS[nextUrl] ?? ['h1'];
    setSelector(presets[0]);
  };

  return (
    <div className="space-y-3 text-xs">
      <SimulatedBadge
        compact
        why="No external websites are fetched—requests and BeautifulSoup run offline against 6 bundled mock HTML pages + robots.txt policies."
        inRealPython="Install `requests` and `beautifulsoup4`, always inspect live `/robots.txt`, and respect Crawl-delay with `time.sleep()`."
      />

      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center gap-1.5">
        {[
          { id: 'browser' as const, label: '1. Mini-Browser, DOM Tree & CSS Tester', icon: Globe },
          { id: 'ethics' as const, label: '2. Scraping Ethics, JS Sites & Subset', icon: ShieldCheck },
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

      {/* TAB 1: MINI-BROWSER + SOURCE + DOM TREE + EXTRACTED TABLE */}
      {tab === 'browser' && (
        <div className="space-y-3">
          {/* Site bar + robots.txt check */}
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-2.5">
            <select
              value={siteUrl}
              onChange={(e) => handleSelectSite(e.target.value)}
              aria-label="Choose bundled mock website"
              className="flex-1 min-w-[210px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono-tabular text-xs"
            >
              {MOCK_WEBSITES.map((s) => (
                <option key={s.url} value={s.url}>
                  {s.url} — {s.title}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setCheckedRobots((prev) => ({ ...prev, [currentSite.url]: true }))}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-semibold whitespace-nowrap shrink-0 ${
                hasReadRobots
                  ? 'border-[var(--semantic-success)] bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)]'
                  : 'border-[var(--semantic-warning)] bg-[var(--semantic-warning-soft)] text-[var(--semantic-warning-text)]'
              }`}
            >
              <FileSearch className="w-3.5 h-3.5" />
              <span>{hasReadRobots ? 'robots.txt Inspected' : 'Step 1: Read robots.txt'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onRunSnippet(
                  `import requests\nfrom bs4 import BeautifulSoup\n\nrobots = requests.get("${new URL(currentSite.url).origin}/robots.txt").text\nprint("robots.txt:\\n" + robots)\nsoup = BeautifulSoup(requests.get("${currentSite.url}").text, "html.parser")\nhits = [el.get_text() for el in soup.select("${selector}")]\nprint("Matched (${selector}):", hits)`
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-semibold hover:bg-[var(--accent-primary-hover)] whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Run Scrape in Code Lab</span>
            </button>
          </div>

          {/* CSS Selector bar */}
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 flex-1 min-w-[210px]">
              <span className="font-mono-tabular font-semibold text-[var(--text-secondary)] whitespace-nowrap">
                soup.select(&quot;…&quot;):
              </span>
              <input
                type="text"
                value={selector}
                onChange={(e) => setSelector(e.target.value)}
                aria-label="CSS selector tester input"
                className="flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 font-mono-tabular text-xs"
              />
            </label>
            <div className="flex flex-wrap gap-1">
              {(SITE_PRESET_SELECTORS[currentSite.url] ?? ['h1']).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setSelector(preset)}
                  className={`px-2 py-1 rounded border font-mono-tabular text-[11px] whitespace-nowrap ${
                    selector === preset
                      ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)] border-[var(--accent-primary)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Split View: robots.txt + HTML Source | Interactive DOM Tree | Extracted Results Table */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            {/* Pane 1: robots.txt + HTML Source */}
            <div className="lg:col-span-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-2.5 space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
                <Code className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                <span>HTML Source &amp; robots.txt</span>
              </div>
              <pre className="p-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-mono-tabular text-[10px] text-[var(--text-secondary)] whitespace-pre-wrap m-0">
                {currentSite.robotsTxt}
              </pre>
              <pre className="max-h-[160px] panel-scroll p-2 rounded border border-[var(--border-subtle)] bg-[var(--console-bg)] text-[var(--console-text)] font-mono-tabular text-[10px] overflow-x-auto m-0">
                {currentSite.html}
              </pre>
            </div>

            {/* Pane 2: DOM Tree Inspector */}
            <div className="lg:col-span-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-2.5 space-y-2">
              <div className="font-bold text-[var(--text-primary)]">
                DOM Tree (Click any tag to select)
              </div>
              <div className="max-h-[235px] panel-scroll space-y-1 pr-1 font-mono-tabular text-[10.5px]">
                {domNodes.map((node, i) => {
                  const matched = matchesSelector(node, selector);
                  const quickSel = node.cls
                    ? `${node.tag}.${node.cls.split(/\s+/)[0]}`
                    : node.id
                      ? `${node.tag}#${node.id}`
                      : node.tag;
                  return (
                    <button
                      key={`${node.tag}-${i}`}
                      type="button"
                      onClick={() => setSelector(quickSel)}
                      style={{ marginLeft: `${Math.min(node.depth, 4) * 10}px` }}
                      className={`w-full text-left px-2 py-1 rounded border transition-colors ${
                        matched
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)] font-bold'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]'
                      }`}
                    >
                      <span>&lt;{node.tag}</span>
                      {node.id && <span className="text-[var(--semantic-warning-text)]"> id=&quot;{node.id}&quot;</span>}
                      {node.cls && <span className="text-[var(--semantic-success-text)]"> class=&quot;{node.cls}&quot;</span>}
                      <span>&gt;</span>
                      {node.text && (
                        <span className="ml-1 opacity-80">
                          {node.text.length > 26 ? `${node.text.slice(0, 25)}…` : node.text}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Pane 3: Extracted Results Flowing Into Table */}
            <div className="lg:col-span-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-2.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
                  <Table2 className="w-3.5 h-3.5 text-[var(--semantic-success)]" />
                  <span>Extracted Rows ({matchedNodes.length})</span>
                </span>
                <span className="font-mono-tabular text-[10px] text-[var(--text-muted)]">
                  {hasReadRobots ? 'Ethical: checked' : 'Read robots.txt!'}
                </span>
              </div>
              {matchedNodes.length === 0 ? (
                <p className="text-[11px] text-[var(--text-muted)] m-0">
                  No DOM nodes matched `{selector}`. Try clicking a DOM tag on the left.
                </p>
              ) : (
                <div className="max-h-[235px] panel-scroll">
                  <table className="w-full font-mono-tabular text-[11px] border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--border-subtle)] text-left text-[var(--text-muted)]">
                        <th className="py-1 pr-2">#</th>
                        <th className="py-1 pr-2">tag</th>
                        <th className="py-1">get_text()</th>
                      </tr>
                    </thead>
                    <tbody>
                      {matchedNodes.map((n, idx) => (
                        <tr key={idx} className="border-b border-[var(--border-subtle)] last:border-b-0">
                          <td className="py-1 pr-2 text-[var(--text-muted)]">{idx}</td>
                          <td className="py-1 pr-2 text-[var(--accent-primary)] font-semibold">&lt;{n.tag}&gt;</td>
                          <td className="py-1 text-[var(--text-primary)]">{n.text || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ETHICS DECISION CHECKER & SUBSET REFERENCE */}
      {tab === 'ethics' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 space-y-2.5">
            <div className="font-bold text-[var(--text-primary)]">
              Ethical Scraping Decision Guide
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'public' as const, label: 'Public Produce Table' },
                { id: 'api-first' as const, label: 'Weather Site With API' },
                { id: 'paywall' as const, label: 'Private Student Portal' },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedScenario(s.id)}
                  className={`px-2.5 py-1 rounded border text-[11px] font-semibold whitespace-nowrap ${
                    selectedScenario === s.id
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)] border-[var(--accent-primary)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {selectedScenario === 'public' && (
              <div className="rounded-lg border border-[var(--semantic-success)] bg-[var(--semantic-success-soft)] p-2.5 text-[var(--semantic-success-text)] space-y-1">
                <div className="inline-flex items-center gap-1.5 font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>ALLOWED WITH RATE LIMITING</span>
                </div>
                <p className="text-[11px] m-0">
                  Check `/robots.txt` (`Allow: /`), send a polite `User-Agent`, pause using `time.sleep(2)` between pages, and avoid overloading the server.
                </p>
              </div>
            )}
            {selectedScenario === 'api-first' && (
              <div className="rounded-lg border border-[var(--accent-primary)] bg-[var(--accent-soft)] p-2.5 text-[var(--accent-primary)] space-y-1">
                <div className="inline-flex items-center gap-1.5 font-bold">
                  <Globe className="w-4 h-4" />
                  <span>USE THE OFFICIAL API INSTEAD</span>
                </div>
                <p className="text-[11px] m-0">
                  When an official REST API provides structured JSON, prefer `requests.get(api_url)` over HTML parsing—it stays stable and cleaner.
                </p>
              </div>
            )}
            {selectedScenario === 'paywall' && (
              <div className="rounded-lg border border-[var(--semantic-error)] bg-[var(--semantic-error-soft)] p-2.5 text-[var(--semantic-error-text)] space-y-1">
                <div className="inline-flex items-center gap-1.5 font-bold">
                  <ShieldAlert className="w-4 h-4" />
                  <span>DO NOT SCRAPE</span>
                </div>
                <p className="text-[11px] m-0">
                  Bypassing logins, scraping personal learner phone numbers/grades, or violating Terms of Service &amp; Disallow rules is unethical and often illegal.
                </p>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 space-y-2">
            <div className="font-bold text-[var(--text-primary)]">
              Offline BeautifulSoup Subset &amp; Dynamic JS Sites
            </div>
            <ul className="list-disc pl-4 space-y-1 text-[11px] font-mono-tabular text-[var(--text-secondary)] m-0">
              <li>BeautifulSoup(html, &quot;html.parser&quot;) · soup.title</li>
              <li>.find(tag, class_=..., id=..., attrs=&#123;...&#125;) · .find_all(...)</li>
              <li>.select(css) · .select_one(css) · .get_text(strip=True)</li>
              <li>tag[&quot;href&quot;] · tag.get(&quot;href&quot;) · .attrs · .parent · .children · .next_sibling</li>
              <li>requests.get(url, headers=..., timeout=...) · .status_code · .ok · .raise_for_status()</li>
            </ul>
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-[11px] text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">Dynamic JS Pages (Conceptual):</strong> If HTML is blank until React/Vue runs JavaScript in the browser, real engineers use headless browsers like <strong>Playwright</strong> or <strong>Selenium</strong> (or inspect Network XHR API calls).
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
