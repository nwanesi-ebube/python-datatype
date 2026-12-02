// Bundled offline catalogue of packages, mock websites, and mock REST APIs (100% offline-capable)

export interface PipPackageInfo {
  name: string;
  version: string;
  sizeKB: number;
  summary: string;
  dependencies: string[];
  category: 'Data' | 'Web & APIs' | 'Testing & CLI' | 'Formatting' | 'Utilities';
}

export const PIP_PACKAGE_CATALOGUE: PipPackageInfo[] = [
  { name: 'numpy', version: '2.1.3', sizeKB: 18400, summary: 'Fast N-dimensional arrays and numerical mathematics.', dependencies: [], category: 'Data' },
  { name: 'pandas', version: '2.2.3', sizeKB: 13200, summary: 'DataFrames, Series, CSV tools, and tabular data analysis.', dependencies: ['numpy', 'python-dateutil', 'pytz', 'tzdata'], category: 'Data' },
  { name: 'matplotlib', version: '3.9.2', sizeKB: 8900, summary: '2D charts, histograms, scatter plots, and figures.', dependencies: ['numpy', 'pillow', 'python-dateutil'], category: 'Data' },
  { name: 'requests', version: '2.32.3', sizeKB: 112, summary: 'Human-friendly HTTP library for calling web APIs.', dependencies: ['urllib3', 'certifi', 'charset-normalizer', 'idna'], category: 'Web & APIs' },
  { name: 'beautifulsoup4', version: '4.12.3', sizeKB: 145, summary: 'Parse HTML/XML documents and extract structured data.', dependencies: ['soupsieve'], category: 'Web & APIs' },
  { name: 'soupsieve', version: '2.6', sizeKB: 48, summary: 'Modern CSS selector library used by BeautifulSoup.', dependencies: [], category: 'Web & APIs' },
  { name: 'flask', version: '3.0.3', sizeKB: 182, summary: 'Lightweight WSGI web framework for Python APIs and sites.', dependencies: ['werkzeug', 'jinja2', 'click'], category: 'Web & APIs' },
  { name: 'fastapi', version: '0.115.0', sizeKB: 215, summary: 'Modern Python web API framework with automatic OpenAPI docs.', dependencies: ['starlette', 'pydantic'], category: 'Web & APIs' },
  { name: 'uvicorn', version: '0.32.0', sizeKB: 95, summary: 'Lightning-fast ASGI server for running FastAPI apps.', dependencies: ['click', 'anyio'], category: 'Web & APIs' },
  { name: 'pydantic', version: '2.9.2', sizeKB: 430, summary: 'Data validation using Python type hints.', dependencies: [], category: 'Web & APIs' },
  { name: 'werkzeug', version: '3.0.4', sizeKB: 290, summary: 'WSGI toolkit powering Flask routing and HTTP requests.', dependencies: [], category: 'Web & APIs' },
  { name: 'jinja2', version: '3.1.4', sizeKB: 175, summary: 'Fast, expressive HTML template engine.', dependencies: [], category: 'Web & APIs' },
  { name: 'starlette', version: '0.41.0', sizeKB: 118, summary: 'Lightweight ASGI framework under FastAPI.', dependencies: ['anyio'], category: 'Web & APIs' },
  { name: 'anyio', version: '4.6.2', sizeKB: 104, summary: 'Asynchronous concurrency compatibility layer.', dependencies: [], category: 'Utilities' },
  { name: 'click', version: '8.1.7', sizeKB: 124, summary: 'Composable command-line interface toolkit.', dependencies: ['colorama'], category: 'Testing & CLI' },
  { name: 'pytest', version: '8.3.3', sizeKB: 360, summary: 'Simple, scalable Python testing framework.', dependencies: ['colorama'], category: 'Testing & CLI' },
  { name: 'pillow', version: '11.0.0', sizeKB: 4100, summary: 'Python Imaging Library fork for reading and editing images.', dependencies: [], category: 'Data' },
  { name: 'openpyxl', version: '3.1.5', sizeKB: 265, summary: 'Read and write Excel .xlsx workbooks.', dependencies: [], category: 'Data' },
  { name: 'python-dateutil', version: '2.9.0', sizeKB: 230, summary: 'Powerful extensions to Python standard datetime.', dependencies: [], category: 'Utilities' },
  { name: 'pytz', version: '2024.2', sizeKB: 510, summary: 'World timezone definitions for Python.', dependencies: [], category: 'Utilities' },
  { name: 'tzdata', version: '2024.2', sizeKB: 340, summary: 'IANA time zone database packaged for zoneinfo.', dependencies: [], category: 'Utilities' },
  { name: 'urllib3', version: '2.2.3', sizeKB: 138, summary: 'HTTP client with connection pooling and retries.', dependencies: [], category: 'Web & APIs' },
  { name: 'certifi', version: '2024.8.30', sizeKB: 162, summary: 'Root SSL certificates for HTTPS requests.', dependencies: [], category: 'Web & APIs' },
  { name: 'charset-normalizer', version: '3.4.0', sizeKB: 82, summary: 'Detect character encoding in downloaded web pages.', dependencies: [], category: 'Web & APIs' },
  { name: 'idna', version: '3.10', sizeKB: 74, summary: 'Internationalised Domain Names in Applications.', dependencies: [], category: 'Web & APIs' },
  { name: 'colorama', version: '0.4.6', sizeKB: 28, summary: 'Cross-platform coloured terminal text.', dependencies: [], category: 'Testing & CLI' },
  { name: 'rich', version: '13.9.4', sizeKB: 320, summary: 'Rich text, tables, and progress bars in the terminal.', dependencies: [], category: 'Testing & CLI' },
  { name: 'black', version: '24.10.0', sizeKB: 270, summary: 'Opinionated Python code formatter.', dependencies: ['click'], category: 'Formatting' },
  { name: 'ruff', version: '0.7.3', sizeKB: 8600, summary: 'Extremely fast Python linter and code formatter.', dependencies: [], category: 'Formatting' },
  { name: 'scikit-learn', version: '1.5.2', sizeKB: 12400, summary: 'Machine learning classification, regression, and clustering.', dependencies: ['numpy'], category: 'Data' },
];

export interface MockWebsite {
  url: string;
  title: string;
  description: string;
  robotsTxt: string;
  html: string;
}

export const MOCK_WEBSITES: MockWebsite[] = [
  {
    url: 'https://naijamarket.mock/',
    title: 'Naija Market Prices — Daily Produce Board',
    description: 'Clean HTML table of weekly market prices in Lagos and Abuja.',
    robotsTxt: `User-agent: *\nAllow: /\nCrawl-delay: 2\n# Please scrape politely with time.sleep(2)`,
    html: `<!DOCTYPE html>
<html lang="en-NG">
<head><title>Naija Market Prices</title></head>
<body>
  <header>
    <h1 id="site-title">Naija Market Prices</h1>
    <p class="subtitle">Updated every Monday morning · Prices in Naira (₦)</p>
  </header>
  <main>
    <table id="price-table" class="market-grid">
      <thead>
        <tr><th>Produce</th><th>Unit</th><th>Price_NGN</th><th>Market</th></tr>
      </thead>
      <tbody>
        <tr class="item-row"><td>White Garri</td><td>1 Paint Bucket</td><td class="price">2400</td><td>Mile 12</td></tr>
        <tr class="item-row"><td>Ofada Rice</td><td>1kg Bag</td><td class="price">1850</td><td>Abeokuta</td></tr>
        <tr class="item-row"><td>Puna Yam</td><td>1 Medium Tuber</td><td class="price">2200</td><td>Wuse II</td></tr>
        <tr class="item-row"><td>Palm Oil</td><td>1 Litre Bottle</td><td class="price">1600</td><td>Onitsha</td></tr>
      </tbody>
    </table>
  </main>
</body>
</html>`,
  },
  {
    url: 'https://schoolnews.mock/',
    title: 'Unity College News — Page 1',
    description: 'Campus announcements with pagination links.',
    robotsTxt: `User-agent: *\nAllow: /\nDisallow: /admin/\nCrawl-delay: 1`,
    html: `<!DOCTYPE html>
<html>
<head><title>Unity College News</title></head>
<body>
  <h1 class="banner">Unity College Weekly</h1>
  <section id="articles">
    <article class="post">
      <h2 class="headline">JETS Club Wins Regional Coding Cup</h2>
      <span class="date">2026-10-14</span>
      <p class="summary">Three SS2 learners built an offline quiz portal in Python.</p>
      <a class="read-more" href="/article/jets-cup">Read story</a>
    </article>
    <article class="post">
      <h2 class="headline">Inter-House Sports Set for November</h2>
      <span class="date">2026-10-10</span>
      <p class="summary">Blue House and Green House begin morning relay trials.</p>
      <a class="read-more" href="/article/sports-day">Read story</a>
    </article>
  </section>
  <nav class="pagination">
    <a class="next-page" href="https://schoolnews.mock/page/2">Next Page &rarr;</a>
  </nav>
</body>
</html>`,
  },
  {
    url: 'https://schoolnews.mock/page/2',
    title: 'Unity College News — Page 2',
    description: 'Second page of campus announcements for pagination practice.',
    robotsTxt: `User-agent: *\nAllow: /\nDisallow: /admin/`,
    html: `<!DOCTYPE html>
<html>
<head><title>Unity College News — Page 2</title></head>
<body>
  <h1 class="banner">Unity College Weekly (Page 2)</h1>
  <section id="articles">
    <article class="post">
      <h2 class="headline">Library Extends Weekend Opening Hours</h2>
      <span class="date">2026-10-03</span>
      <p class="summary">Exam candidates can now revise until 6:00 PM on Saturdays.</p>
      <a class="read-more" href="/article/library-hours">Read story</a>
    </article>
  </section>
</body>
</html>`,
  },
  {
    url: 'https://naijajobs.mock/',
    title: 'Lagos Graduate & Tech Board',
    description: 'Entry-level developer and data analyst listings.',
    robotsTxt: `User-agent: *\nAllow: /jobs\nCrawl-delay: 2`,
    html: `<!DOCTYPE html>
<html>
<head><title>Naija Tech Jobs</title></head>
<body>
  <h1>Graduate Roles</h1>
  <ul id="job-list">
    <li class="job-card" data-remote="true">
      <h3 class="role">Junior Python Developer</h3>
      <span class="company">PayBridge Lagos</span>
      <span class="location">Yaba / Hybrid</span>
    </li>
    <li class="job-card" data-remote="false">
      <h3 class="role">School Data Coordinator</h3>
      <span class="company">EduMetrics Abuja</span>
      <span class="location">Wuse, Abuja</span>
    </li>
  </ul>
</body>
</html>`,
  },
  {
    url: 'https://messypage.mock/',
    title: 'Messy Storefront Catalogue (Cleaning Lab)',
    description: 'Deliberately inconsistent spacing, currency symbols, and strict robots rules.',
    robotsTxt: `User-agent: *\nDisallow: /private-checkout\nAllow: /\nCrawl-delay: 5`,
    html: `<!DOCTYPE html>
<html>
<head><title>Messy Catalogue</title></head>
<body>
  <div class="product">
    <span class="title">   Solar   Reading Lamp   </span>
    <span class="cost"> ₦ 7,500.00 !! </span>
  </div>
  <div class="product">
    <span class="title"> Scientific Calculator\n\tFX-991 </span>
    <span class="cost">  NGN 12,200 </span>
  </div>
</body>
</html>`,
  },
  {
    url: 'https://npflresults.mock/',
    title: 'NPFL Football Results — Matchday 12',
    description: 'Premier League scores table for sports data scraping exercises.',
    robotsTxt: `User-agent: *\nAllow: /results\nDisallow: /tickets-private/\nCrawl-delay: 2`,
    html: `<!DOCTYPE html>
<html>
<head><title>NPFL Matchday 12 Results</title></head>
<body>
  <h1 id="league-heading">NPFL Matchday 12 Scores</h1>
  <ul id="fixture-list">
    <li class="match-card"><span class="teams">Enyimba 2 - 1 Remo Stars</span> <span class="venue">Aba</span></li>
    <li class="match-card"><span class="teams">Kano Pillars 1 - 1 Shooting Stars</span> <span class="venue">Kano</span></li>
    <li class="match-card"><span class="teams">Rivers United 3 - 0 Sunshine Stars</span> <span class="venue">Port Harcourt</span></li>
  </ul>
</body>
</html>`,
  },
];

export interface MockApiResponse {
  status: number;
  headers: Record<string, string>;
  body: unknown;
  latencyMs: number;
}

export interface MockApiEndpointMeta {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  url: string;
  description: string;
  sampleBody?: string;
}

export const MOCK_API_DOCS: MockApiEndpointMeta[] = [
  { method: 'GET', url: 'https://api.naija.mock/weather?city=Lagos', description: 'Live simulated Nigerian city weather forecast (Lagos, Abuja, Kano, Enugu).' },
  { method: 'GET', url: 'https://api.naija.mock/rates?base=NGN', description: 'Simulated Naira exchange rates to USD, GBP, and EUR.' },
  { method: 'GET', url: 'https://api.naija.mock/students', description: 'List all students in the simulated school API.' },
  { method: 'GET', url: 'https://api.naija.mock/students/12', description: 'Fetch a single student record by ID.' },
  {
    method: 'POST',
    url: 'https://api.naija.mock/students',
    description: 'Add a new student record to the in-memory school API.',
    sampleBody: '{\n  "name": "Zainab",\n  "class": "SS2",\n  "score": 91\n}',
  },
  {
    method: 'PUT',
    url: 'https://api.naija.mock/students/12',
    description: 'Update an existing student score or class.',
    sampleBody: '{\n  "score": 95\n}',
  },
  { method: 'DELETE', url: 'https://api.naija.mock/students/12', description: 'Remove a student record by ID.' },
];

export interface SimulatedStudentRecord {
  id: number;
  name: string;
  class: string;
  score: number;
}

const DEFAULT_API_STUDENTS: SimulatedStudentRecord[] = [
  { id: 10, name: 'Amaka Okafor', class: 'SS2', score: 92 },
  { id: 11, name: 'Chidi Nwosu', class: 'SS2', score: 85 },
  { id: 12, name: 'Tunde Adeyemi', class: 'SS2', score: 89 },
];

export const simulatedApiState = {
  students: [...DEFAULT_API_STUDENTS.map((s) => ({ ...s }))],
  faultMode: 'normal' as 'normal' | 'rate-limit-429' | 'server-error-500',
  customRoutes: new Map<string, { method: string; path: string; handlerDesc: string; run?: (body?: unknown, pathParams?: Record<string, string>, queryParams?: Record<string, string>) => { status: number; json: unknown } }>(),
  reset() {
    this.students = DEFAULT_API_STUDENTS.map((s) => ({ ...s }));
    this.faultMode = 'normal';
    this.customRoutes.clear();
  },
};

export function handleMockApiRequest(
  method: string,
  rawUrl: string,
  bodyText?: string
): MockApiResponse {
  const upperMethod = method.toUpperCase();
  if (simulatedApiState.faultMode === 'rate-limit-429') {
    return {
      status: 429,
      headers: { 'Content-Type': 'application/json', 'Retry-After': '2' },
      body: { error: 'Too Many Requests', message: 'Slow down! Simulated rate limit reached (429).' },
      latencyMs: 140,
    };
  }
  if (simulatedApiState.faultMode === 'server-error-500') {
    return {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
      body: { error: 'Internal Server Error', message: 'Simulated upstream server fault (500).' },
      latencyMs: 210,
    };
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(rawUrl.startsWith('http') ? rawUrl : `https://api.naija.mock${rawUrl.startsWith('/') ? '' : '/'}${rawUrl}`);
  } catch {
    return {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
      body: { error: 'Bad Request', message: `Invalid URL: ${rawUrl}` },
      latencyMs: 25,
    };
  }

  const pathname = parsedUrl.pathname.replace(/\/+$/, '') || '/';

  if (pathname === '/weather') {
    if (upperMethod !== 'GET') {
      return {
        status: 405,
        headers: { 'Content-Type': 'application/json', Allow: 'GET' },
        body: { error: 'Method Not Allowed', message: `${upperMethod} is not allowed on /weather. Use GET.` },
        latencyMs: 40,
      };
    }
    const city = (parsedUrl.searchParams.get('city') || 'Lagos').trim();
    const presets: Record<string, { temp_c: number; condition: string; humidity: number }> = {
      lagos: { temp_c: 30, condition: 'Partly Cloudy · Sea Breeze', humidity: 78 },
      abuja: { temp_c: 32, condition: 'Warm & Sunny', humidity: 46 },
      kano: { temp_c: 35, condition: 'Dry Harmattan Sun', humidity: 22 },
      enugu: { temp_c: 29, condition: 'Light Afternoon Shower', humidity: 71 },
    };
    const match = presets[city.toLowerCase()] ?? { temp_c: 28, condition: 'Clear Sky', humidity: 60 };
    return {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'X-Simulated-API': 'true' },
      body: { city, ...match, unit: 'Celsius' },
      latencyMs: 95,
    };
  }

  if (pathname === '/rates') {
    if (upperMethod !== 'GET') {
      return {
        status: 405,
        headers: { 'Content-Type': 'application/json', Allow: 'GET' },
        body: { error: 'Method Not Allowed', message: `${upperMethod} is not allowed on /rates. Use GET.` },
        latencyMs: 40,
      };
    }
    const base = (parsedUrl.searchParams.get('base') || 'NGN').toUpperCase();
    return {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'X-Simulated-API': 'true' },
      body: {
        base,
        updated: '2026-10-15',
        rates: base === 'NGN' ? { USD: 0.00062, GBP: 0.00048, EUR: 0.00057 } : { NGN: 1610.0, GBP: 0.77, EUR: 0.92 },
      },
      latencyMs: 80,
    };
  }

  if (pathname === '/students' && upperMethod === 'GET') {
    return {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'X-Simulated-API': 'true' },
      body: { count: simulatedApiState.students.length, students: simulatedApiState.students },
      latencyMs: 65,
    };
  }

  if (pathname === '/students' && upperMethod === 'POST') {
    try {
      const payload = JSON.parse(bodyText || '{}') as Partial<SimulatedStudentRecord>;
      if (!payload.name) {
        return {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
          body: { error: 'ValidationError', message: 'Field "name" is required.' },
          latencyMs: 55,
        };
      }
      const nextId = simulatedApiState.students.reduce((m, s) => Math.max(m, s.id), 10) + 1;
      const created: SimulatedStudentRecord = {
        id: nextId,
        name: String(payload.name),
        class: String(payload.class || 'SS2'),
        score: Number(payload.score ?? 75),
      };
      simulatedApiState.students.push(created);
      return {
        status: 201,
        headers: { 'Content-Type': 'application/json', 'X-Simulated-API': 'true' },
        body: { message: 'Student created', student: created },
        latencyMs: 75,
      };
    } catch {
      return {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
        body: { error: 'Bad Request', message: 'Request body must be valid JSON.' },
        latencyMs: 40,
      };
    }
  }

  const singleMatch = pathname.match(/^\/students\/(\d+)$/);
  if (singleMatch) {
    const id = parseInt(singleMatch[1], 10);
    const idx = simulatedApiState.students.findIndex((s) => s.id === id);
    if (idx === -1) {
      return {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
        body: { error: 'Not Found', message: `Student ${id} does not exist.` },
        latencyMs: 50,
      };
    }
    if (upperMethod === 'GET') {
      return {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
        body: simulatedApiState.students[idx],
        latencyMs: 50,
      };
    }
    if (upperMethod === 'PUT' || upperMethod === 'PATCH') {
      try {
        const patch = JSON.parse(bodyText || '{}') as Partial<SimulatedStudentRecord>;
        simulatedApiState.students[idx] = { ...simulatedApiState.students[idx], ...patch, id };
        return {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
          body: simulatedApiState.students[idx],
          latencyMs: 60,
        };
      } catch {
        return { status: 400, headers: { 'Content-Type': 'application/json' }, body: { error: 'Invalid JSON' }, latencyMs: 35 };
      }
    }
    if (upperMethod === 'DELETE') {
      const removed = simulatedApiState.students.splice(idx, 1)[0];
      return {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
        body: { deleted: removed },
        latencyMs: 55,
      };
    }
  }

  // Check custom Flask / FastAPI routes registered by learner code FIRST (including /items/{id} or /items/<id>)
  const queryParams: Record<string, string> = {};
  parsedUrl.searchParams.forEach((v, k) => {
    queryParams[k] = v;
  });
  let parsedBody: unknown = undefined;
  try {
    if (bodyText) parsedBody = JSON.parse(bodyText);
  } catch {
    parsedBody = bodyText;
  }

  for (const [, routeEntry] of simulatedApiState.customRoutes.entries()) {
    if (routeEntry.method !== upperMethod && routeEntry.method !== 'ANY') continue;
    const pattern = routeEntry.path.replace(/\/+$/, '') || '/';
    if (pattern === pathname && routeEntry.run) {
      const res = routeEntry.run(parsedBody, {}, queryParams);
      return {
        status: res.status,
        headers: { 'Content-Type': 'application/json', 'X-Simulated-Route': 'true' },
        body: res.json,
        latencyMs: 32,
      };
    }
    const patParts = pattern.split('/').filter(Boolean);
    const actParts = pathname.split('/').filter(Boolean);
    if (patParts.length === actParts.length) {
      const params: Record<string, string> = {};
      let matched = true;
      for (let i = 0; i < patParts.length; i++) {
        const seg = patParts[i];
        const mBrace = /^\{([a-zA-Z0-9_]+)\}$/.exec(seg) || /^<(?:[a-z]+:)?([a-zA-Z0-9_]+)>$/.exec(seg);
        if (mBrace) {
          params[mBrace[1]] = actParts[i];
        } else if (seg !== actParts[i]) {
          matched = false;
          break;
        }
      }
      if (matched && routeEntry.run) {
        const res = routeEntry.run(parsedBody, params, queryParams);
        return {
          status: res.status,
          headers: { 'Content-Type': 'application/json', 'X-Simulated-Route': 'true' },
          body: res.json,
          latencyMs: 34,
        };
      }
    }
  }

  // Fallback check against MOCK_WEBSITES & robots.txt for requests.get(site_url)
  if (pathname === '/robots.txt' && upperMethod === 'GET') {
    const hostSite = MOCK_WEBSITES.find((w) => new URL(w.url).host === parsedUrl.host);
    if (hostSite) {
      return {
        status: 200,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Simulated-Web': 'true' },
        body: hostSite.robotsTxt,
        latencyMs: 45,
      };
    }
  }

  const site = MOCK_WEBSITES.find((w) => w.url === rawUrl || w.url === rawUrl + '/' || (new URL(w.url).host === parsedUrl.host && new URL(w.url).pathname === parsedUrl.pathname));
  if (site && upperMethod === 'GET') {
    return {
      status: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Simulated-Web': 'true' },
      body: site.html,
      latencyMs: 90,
    };
  }

  return {
    status: 404,
    headers: { 'Content-Type': 'application/json' },
    body: { error: 'Not Found', message: `No simulated endpoint matched ${upperMethod} ${rawUrl}` },
    latencyMs: 45,
  };
}
