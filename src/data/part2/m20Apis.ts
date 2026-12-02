import { LessonDefinition } from '../../types/lab';

export const P2_M20_LESSONS: LessonDefinition[] = [
  {
    id: 'p2-m20-1',
    moduleId: 'p2-m20-apis',
    number: 'P2·M20·1',
    title: 'Using APIs: Client, Server, HTTP Methods, Status Codes & JSON',
    subtitle: 'Call REST endpoints with requests.get, query params, headers, timeout & env-var API keys',
    scenarioTitle: 'Checking Simulated Nigerian Weather & Naira Exchange-Rate APIs',
    sceneType: 'p2-api-client',
    starterCode: `import json
import os
import requests

# Store keys safely in environment variables—never hard-code real secrets in scripts!
api_key = os.getenv("NAIJA_API_KEY", "demo_fallback")
headers = {"Authorization": f"Bearer {api_key}", "Accept": "application/json"}

weather_res = requests.get(
    "https://api.naija.mock/weather",
    params={"city": "Abuja"},
    headers=headers,
    timeout=5,
)
print("URL requested:", weather_res.url)
print("Status code:", weather_res.status_code, "| OK?", weather_res.ok)
weather_data = weather_res.json()
print("Abuja weather JSON:", json.dumps(weather_data, indent=2))

rates_res = requests.get("https://api.naija.mock/rates", params={"base": "USD"}, timeout=5)
print("1 USD -> NGN:", rates_res.json()["rates"]["NGN"])`,
    predict: {
      prompt: 'In the restaurant waiter analogy, what role does an API play?',
      options: [
        'It takes your structured request (`GET /weather?city=Abuja`), delivers it to the server "kitchen", and brings back clean JSON',
        'It compiles Python into machine assembly',
        'It stores all passwords publicly inside HTML comments',
        'It replaces dictionaries with lists permanently',
      ],
      correctIndex: 0,
      explanation:
        'Just as a waiter hides kitchen complexity behind a menu, a REST API exposes clear URLs, HTTP methods (`GET`, `POST`, `PUT`, `DELETE`), and JSON responses.',
    },
    realLifeUses: [
      {
        context: 'Live Exchange Rates & Weather',
        title: 'Clean JSON Without HTML Fragility',
        description:
          '`response.json()` parses structured dicts/lists directly from endpoints instead of fragile web scraping.',
      },
      {
        context: 'Security Hygiene',
        title: 'API Keys via `os.getenv()` + `.env`',
        description:
          'Reading secrets from environment variables keeps payment and weather tokens safely out of Git commits.',
      },
      {
        context: 'Query Parameters (`params=`)',
        title: 'Safe URL Encoding',
        description:
          'Passing `params={"city": "Abuja"}` builds `?city=Abuja` safely without manual string concatenation bugs.',
      },
    ],
    commonMistakes: [
      {
        id: 'm20-json-on-html',
        title: 'Calling `.json()` on a Webpage Returning HTML Instead of JSON',
        badCode: `import requests
html_res = requests.get("https://naijamarket.mock/")
print(html_res.json())  # HTML table is NOT JSON!`,
        errorLabel: 'ValueError (Not JSON)',
        explanation:
          '`.json()` fails whenever a server returns HTML, plain text, or a blank error page. Check `headers["Content-Type"]` and `.status_code` first.',
        fixedCode: `import requests
res = requests.get("https://api.naija.mock/weather?city=Lagos")
if "json" in res.headers.get("Content-Type", ""):
    print("Valid JSON ->", res.json()["city"])`,
      },
      {
        id: 'm20-wrong-key-lookup',
        title: 'Assuming a Key Name Without Reading the API Docs',
        badCode: `import requests
data = requests.get("https://api.naija.mock/weather?city=Kano").json()
print(data["temperature"])  # API docs say 'temp_c', not 'temperature'!`,
        errorLabel: 'KeyError',
        explanation:
          'Always inspect the response JSON or API documentation (`temp_c` vs `temperature`)—or use `data.get("temp_c")`.',
        fixedCode: `import requests
data = requests.get("https://api.naija.mock/weather?city=Kano").json()
print("Kano temp_c ->", data.get("temp_c"), "C")`,
      },
    ],
    conceptsCounted: ['rest-client-server', 'http-status-codes', 'requests-params-json', 'api-key-safety'],
    refresherLinks: [{ label: 'M16: .env & Secret Safety', moduleId: 'p2-m16-venv' }],
  },
  {
    id: 'p2-m20-2',
    moduleId: 'p2-m20-apis',
    number: 'P2·M20·2',
    title: 'POST, PUT, DELETE, Rate Limits (429/500) & Safe Retries',
    subtitle: 'Mutate REST resources with JSON bodies, call raise_for_status, and handle error status codes cleanly',
    scenarioTitle: 'Enrolling & Updating Students via REST + Handling Error Status Codes',
    sceneType: 'p2-api-client',
    starterCode: `import requests
import time

# 1. Create a new student with POST json=
new_student = {"name": "Zainab Lawal", "class": "SS2B", "score": 93}
created = requests.post("https://api.naija.mock/students", json=new_student, timeout=5)
print("POST status:", created.status_code, "| Body:", created.json())

# 2. Update & inspect status code cleanly
updated = requests.put("https://api.naija.mock/students/12", json={"score": 96}, timeout=5)
print("PUT status:", updated.status_code, "| Updated:", updated.json())

# 3. Retry helper with raise_for_status() & rate-limit handling
def safe_fetch(url, retries=2):
    for attempt in range(1, retries + 1):
        res = requests.get(url, timeout=5)
        if res.status_code == 200:
            return res.json()
        if res.status_code in (429, 500, 503):
            time.sleep(0.05)
            continue
        res.raise_for_status()
    return {"error": "Exhausted retries"}

print("Students list:", safe_fetch("https://api.naija.mock/students"))`,
    predict: {
      prompt: 'An API replies with HTTP `429 Too Many Requests` and header `Retry-After: 2`. What should your Python client do?',
      options: [
        'Pause politely (`time.sleep(2)`) before retrying with a small max-retry limit',
        'Ignore 429 and immediately send 1,000 more requests in a tight loop',
        'Delete your JSON database',
        'Treat 429 identical to 200 OK',
      ],
      correctIndex: 0,
      explanation:
        '`429` warns that you exceeded the rate limit. Pausing respects the server, and capping retries prevents infinite loops.',
    },
    realLifeUses: [
      {
        context: 'School Directory Integrations',
        title: 'Full REST Lifecycle (POST / PUT / DELETE)',
        description:
          'Sending `json={...}` sets `Content-Type: application/json` automatically and creates or modifies records cleanly.',
      },
      {
        context: 'Payment & SMS Gateways',
        title: 'Defensive `raise_for_status()` + Retries',
        description:
          'Transient `500`/`429` glitches happen daily on real mobile networks; finite retry loops keep integrations resilient.',
      },
      {
        context: 'Large Result Sets',
        title: 'Pagination via Query Params (`?page=2&limit=50`)',
        description:
          'Real REST APIs return chunks with `page` or `cursor` query parameters so responses stay fast on phones.',
      },
    ],
    commonMistakes: [
      {
        id: 'm20-404-raise-status',
        title: 'Ignoring `404` and Letting `raise_for_status()` Crash Unhandled',
        badCode: `import requests
res = requests.get("https://api.naija.mock/students/999")
res.raise_for_status()`,
        errorLabel: 'HTTPError (404 Not Found)',
        explanation:
          '`res.raise_for_status()` throws an exception on any `4xx`/`5xx` status. Always catch it or check `res.status_code == 404` gracefully.',
        fixedCode: `import requests
res = requests.get("https://api.naija.mock/students/999")
if res.status_code == 404:
    print("Handled 404 safely:", res.json()["message"])`,
      },
      {
        id: 'm20-post-missing-required',
        title: 'Posting Missing Required Fields Without Checking 400 Validation',
        badCode: `import requests
res = requests.post("https://api.naija.mock/students", json={"score": 88})
res.raise_for_status()`,
        errorLabel: 'HTTPError (400 ValidationError)',
        explanation:
          'When required fields like `"name"` are omitted, REST servers respond with `400 Bad Request` explaining what failed validation.',
        fixedCode: `import requests
res = requests.post("https://api.naija.mock/students", json={"name": "Kemi", "score": 88})
print("Status:", res.status_code, res.json())`,
      },
    ],
    conceptsCounted: ['http-methods-crud', 'retries-rate-limits', 'raise-for-status'],
  },
  {
    id: 'p2-m20-3',
    moduleId: 'p2-m20-apis',
    number: 'P2·M20·3',
    title: 'Building APIs: Flask & FastAPI Decorators, Path & Query Params',
    subtitle: 'Register @app.route / @app.get endpoints live inside the in-app Virtual Server and test them',
    scenarioTitle: 'Exposing Custom School Greeting & Score Routes Using Python Decorators',
    sceneType: 'p2-api-server',
    starterCode: `from fastapi import FastAPI, HTTPException
import requests

app = FastAPI()

STUDENTS = {
    1: {"name": "Adaeze", "score": 91},
    2: {"name": "Tunde", "score": 78},
}

@app.get("/api/v1/health")
def health_check():
    return {"status": "ok", "version": "1.0"}

@app.get("/api/v1/scores/{student_id}")
def get_student_score(student_id):
    sid = int(student_id)
    if sid not in STUDENTS:
        raise HTTPException(status_code=404, detail="Student ID not found")
    return {"id": sid, **STUDENTS[sid]}

# Call our freshly registered Virtual Server route right away!
res = requests.get("https://api.naija.mock/api/v1/scores/1")
print("Virtual server reply:", res.status_code, res.json())
print("OpenAPI Tester now has /api/v1/health & /api/v1/scores/{student_id} live!")`,
    predict: {
      prompt: 'How do `@app.get("/api/v1/health")` and the M8 `@decorator` lesson connect?',
      options: [
        'Each `@app.get(...)` wraps your Python function and registers its URL + HTTP method in the server routing table',
        'Decorators encrypt your hard drive',
        '`@app.get` only works inside CSS files',
        'It forces the function to run infinitely inside a `while` loop',
      ],
      correctIndex: 0,
      explanation:
        'A web framework decorator takes your route handler function and binds `(method, path) -> function` in the server router!',
    },
    realLifeUses: [
      {
        context: 'Python Web Backends',
        title: 'Flask & FastAPI Microservices',
        description:
          'FastAPI pairs clean `@app.get`/`@app.post` decorators with automatic OpenAPI/Swagger interactive docs.',
      },
      {
        context: 'Path vs Query Parameters',
        title: '`/students/{id}` vs `?min_score=80`',
        description:
          'Use path parameters to pinpoint one specific record by ID, and query parameters for optional filtering or sorting.',
      },
      {
        context: 'Meaningful Errors',
        title: 'Raising `HTTPException(404)` Instead of Crashing',
        description:
          'Returning clean `400` or `404` JSON payloads lets mobile and web clients show helpful messages to users.',
      },
    ],
    commonMistakes: [
      {
        id: 'm20-handler-returns-missing-id',
        title: 'Returning Raw Lookup Without Checking Missing ID (404)',
        badCode: `from fastapi import FastAPI
app = FastAPI()
records = {1: {"name": "Adaeze"}}
print(records[99])  # Unchecked KeyError would blow up a real server with 500!`,
        errorLabel: 'KeyError -> 500 Server Error',
        explanation:
          'Never index a dictionary with an untrusted URL ID without checking `if sid not in records:` and returning `404` cleanly.',
        fixedCode: `from fastapi import FastAPI, HTTPException
records = {1: {"name": "Adaeze"}}
sid = 99
result = records.get(sid)
print("Checked cleanly:", result or "404 Not Found")`,
      },
      {
        id: 'm20-flask-missing-jsonify',
        title: 'Forgetting Route Path Leading Slash `/`',
        badCode: `import requests
# Missing route URL produces 404 from Virtual Server
res = requests.get("https://api.naija.mock/api/v1/unknown-endpoint")
res.raise_for_status()`,
        errorLabel: '404 Not Found (Route)',
        explanation:
          'Double-check route paths, leading `/`, and HTTP method (`GET` vs `POST`) between your server decorator and client call.',
        fixedCode: `import requests
res = requests.get("https://api.naija.mock/students")
print("Matched route cleanly ->", res.status_code)`,
      },
    ],
    conceptsCounted: ['flask-fastapi-routing', 'decorators-route-table', 'path-query-params', 'openapi-docs'],
    refresherLinks: [{ label: 'M8: Closures & @Decorators', moduleId: 'p2-m08-closures-decorators' }],
  },
  {
    id: 'p2-m20-4',
    moduleId: 'p2-m20-apis',
    number: 'P2·M20·4',
    title: 'Building a Students CRUD API: Validation, Auth, CORS & Testing',
    subtitle: 'Build GET/POST/DELETE routes with Flask, test via HTTP calls, and explore OpenAPI & deployment',
    scenarioTitle: 'Full In-Memory School Directory Backend Running Inside the Virtual Server',
    sceneType: 'p2-api-crud',
    starterCode: `from flask import Flask, jsonify
import requests

app = Flask("school_api")
school_db = [
    {"id": 1, "name": "Chidi", "arm": "SS2B"},
    {"id": 2, "name": "Zainab", "arm": "SS2A"},
]

@app.route("/v1/directory", methods=["GET"])
def list_directory():
    return {"total": len(school_db), "learners": school_db}

@app.route("/v1/directory", methods=["POST"])
def add_learner(payload):
    if "name" not in payload or not str(payload["name"]).strip():
        return jsonify({"error": "Field 'name' is required"}), 400
    next_id = len(school_db) + 1
    entry = {"id": next_id, "name": payload["name"], "arm": payload.get("arm", "SS2A")}
    school_db.append(entry)
    return entry

# Automated integration test against our custom endpoints!
r1 = requests.post("https://api.naija.mock/v1/directory", json={"name": "Emeka", "arm": "SS2A"})
r2 = requests.get("https://api.naija.mock/v1/directory")
print("Created ->", r1.status_code, r1.json())
print("Now in DB ->", r2.json())`,
    predict: {
      prompt: 'In this browser app, why does `Flask` / `FastAPI` run inside a **Virtual Server** instead of binding port `8000`?',
      options: [
        'Browsers sandbox JavaScript and cannot open real TCP listening sockets; in real Python you run `flask run` or `uvicorn main:app` locally',
        'Python forbids port 8000 on Windows',
        'HTTP does not use JSON outside Node.js',
        'Virtual servers automatically push code to GitHub',
      ],
      correctIndex: 0,
      explanation:
        'Browser sandboxes cannot open real network listening ports. Our in-app Virtual Server dispatches HTTP calls synchronously offline while teaching exact real-world Flask/FastAPI patterns.',
    },
    realLifeUses: [
      {
        context: 'School Portal Backend',
        title: 'API Versioning (`/v1/...`) & CORS',
        description:
          'Prefixing routes with `/v1/` lets you ship `/v2/` updates safely without breaking older mobile apps, while CORS headers permit authorised web frontends.',
      },
      {
        context: 'Server-Side Validation',
        title: 'Pydantic / Schema Checks Before Database Writes',
        description:
          'Checking required fields and numeric ranges in Python before touching storage keeps databases clean (`400 Bad Request` on bad inputs).',
      },
      {
        context: 'Production Deployment',
        title: 'Uvicorn / Gunicorn & Tests',
        description:
          'Real APIs run behind `uvicorn` or `gunicorn`, guarded by automated `TestClient` checks and API-key / JWT authentication.',
      },
    ],
    commonMistakes: [
      {
        id: 'm20-post-validation-fail',
        title: 'Testing Blank Input Validation Triggers Clean 400 Response',
        badCode: `import requests
res = requests.post("https://api.naija.mock/students", json={"name": ""})
res.raise_for_status()`,
        errorLabel: 'HTTPError (400 Bad Request)',
        explanation:
          'Blank strings should fail validation on the server (`400`) rather than silently storing empty learner profiles.',
        fixedCode: `import requests
res = requests.post("https://api.naija.mock/students", json={"name": "Sadiq", "class": "SS2", "score": 89})
print("Validated & saved:", res.status_code, res.json())`,
      },
      {
        id: 'm20-method-not-allowed',
        title: 'Sending `DELETE` to a Route That Only Accepts `GET`',
        badCode: `import requests
res = requests.delete("https://api.naija.mock/weather?city=Lagos")
res.raise_for_status()`,
        errorLabel: 'HTTP Error (Wrong Method)',
        explanation:
          'Endpoints restrict which HTTP methods are allowed (`GET` reads weather; `DELETE` fails because clients cannot delete weather forecasts!).',
        fixedCode: `import requests
res = requests.get("https://api.naija.mock/weather?city=Lagos")
print("Weather GET OK ->", res.status_code, res.json()["city"])`,
      },
    ],
    conceptsCounted: ['crud-api', 'validation-400', 'versioning-auth-cors', 'virtual-server-testing'],
  },
];
