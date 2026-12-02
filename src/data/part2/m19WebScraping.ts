import { LessonDefinition } from '../../types/lab';

export const P2_M19_LESSONS: LessonDefinition[] = [
  {
    id: 'p2-m19-1',
    moduleId: 'p2-m19-web-scraping',
    number: 'P2·M19·1',
    title: 'Ethics First: `robots.txt`, Rate Limits & APIs vs Scraping',
    subtitle: 'Check robots.txt before scraping, pause politely with time.sleep, and prefer official APIs',
    scenarioTitle: 'Checking Naija Market robots.txt & Identifying Your Scraper Politely',
    sceneType: 'p2-web-robots',
    starterCode: `import requests
import time

base_url = "https://naijamarket.mock"
robots_res = requests.get(base_url + "/robots.txt", timeout=5)
print("Status:", robots_res.status_code)
print("--- robots.txt policy ---")
print(robots_res.text)

# Always respect Crawl-delay and identify your educational script cleanly
headers = {"User-Agent": "SchoolPythonLab/1.0 (+educational-use)"}
time.sleep(0.05)  # In real scripts, match Crawl-delay (e.g. 2 seconds)

page_res = requests.get(base_url + "/", headers=headers, timeout=5)
print("Page fetched OK?", page_res.ok, "| HTML length:", len(page_res.text))`,
    predict: {
      prompt: 'Before writing a web scraper for prices or fixtures, what should you check FIRST?',
      options: [
        'Whether an official API exists, and if not, read the site’s robots.txt and Terms of Service',
        'Send 500 requests per second so you finish before anyone notices',
        'Scrape private logged-in student passwords cleanly',
        'Skip status codes and parse error pages as data',
      ],
      correctIndex: 0,
      explanation:
        'Ethical scrapers always prefer a documented JSON API first. If scraping a public page, check `/robots.txt` for `Disallow` paths and `Crawl-delay`, identify your `User-Agent`, and never harvest private or paywalled data.',
    },
    realLifeUses: [
      {
        context: 'Price Monitoring',
        title: 'Official API First, Scraping Second',
        description:
          'When a supermarket or airline exposes a REST API, it gives clean JSON without breaking whenever a web designer tweaks CSS classes.',
      },
      {
        context: 'Polite Scheduling',
        title: 'Respecting `Crawl-delay` With `time.sleep()`',
        description:
          'Pausing 1–2 seconds between page requests protects small school or community servers from accidental overload.',
      },
      {
        context: 'Privacy & Copyright Boundaries',
        title: 'Public Catalogue vs Personal Data',
        description:
          'Scraping public match fixtures or produce boards is very different from scraping names, phone numbers, or paywalled articles.',
      },
    ],
    commonMistakes: [
      {
        id: 'm19-missing-404-guard',
        title: 'Ignoring Non-200 Status Codes Instead of `raise_for_status()`',
        badCode: `import requests
res = requests.get("https://naijamarket.mock/nonexistent-page")
res.raise_for_status()`,
        errorLabel: 'HTTPError (404 Not Found)',
        explanation:
          'A missing page still returns a Response object with `status_code == 404`! Always check `if res.ok:` or wrap `res.raise_for_status()` in `try/except`.',
        fixedCode: `import requests
res = requests.get("https://naijamarket.mock/nonexistent-page")
if not res.ok:
    print("Skipped missing URL safely -> status:", res.status_code)`,
      },
      {
        id: 'm19-hammering-loop',
        title: 'Disallowed Path Check Without Policy Guard',
        badCode: `import requests
robots = requests.get("https://schoolnews.mock/robots.txt").text
if "Disallow: /admin/" in robots:
    raise PermissionError("Respect robots.txt: never scrape disallowed /admin/ paths!")`,
        errorLabel: 'Policy Guard (Disallow)',
        explanation:
          'Inspect `robots.txt` lines carefully and skip any URL prefix listed after `Disallow:` before sending requests.',
        fixedCode: `import requests
robots = requests.get("https://schoolnews.mock/robots.txt").text
target_path = "/"
print("Allowed path /? ->", f"Disallow: {target_path}" not in robots)`,
      },
    ],
    conceptsCounted: ['robots-txt-ethics', 'rate-limiting', 'api-vs-scraping', 'requests-status'],
    refresherLinks: [{ label: 'M10: Try / Except Error Handling', moduleId: 'p2-m10-exception-handling' }],
  },
  {
    id: 'p2-m19-2',
    moduleId: 'p2-m19-web-scraping',
    number: 'P2·M19·2',
    title: 'HTML DOM Tree & BeautifulSoup (`find`, `find_all`, `None` Guards)',
    subtitle: 'Parse HTML tables into Python rows safely using tags, classes, ids, attrs & parent/children',
    scenarioTitle: 'Extracting the Daily Table From Naija Market Prices',
    sceneType: 'p2-web-dom',
    starterCode: `import requests
from bs4 import BeautifulSoup

html = requests.get("https://naijamarket.mock/").text
soup = BeautifulSoup(html, "html.parser")

print("Page title:", soup.title.get_text())
heading = soup.find("h1", id="site-title")
print("Main heading:", heading.get_text() if heading else "Not found")

table = soup.find("table", id="price-table")
print("Table classes:", table["class"] if table else "missing")

items = []
if table:
    for row in table.find_all("tr", class_="item-row"):
        cells = row.find_all("td")
        if len(cells) >= 4:
            items.append({
                "produce": cells[0].get_text(),
                "price_ngn": int(cells[2].get_text()),
                "market": cells[3].get_text(),
            })

print("Extracted items:", items)`,
    predict: {
      prompt: 'What happens if `soup.find("h2", class_="missing")` finds NO match and you immediately access `.text`?',
      options: [
        'It raises `AttributeError` because `find()` returns `None` when nothing matches',
        'It returns an empty string "" automatically',
        'It deletes the webpage HTML',
        'It retries the download forever',
      ],
      correctIndex: 0,
      explanation:
        '`soup.find()` and `soup.select_one()` return `None` if no tag matches—always check `if tag is not None:` before reading `.text` or `.get_text()`.',
    },
    realLifeUses: [
      {
        context: 'Commodity Price Trackers',
        title: 'Parsing HTML Tables Into Dictionaries',
        description:
          'Iterating `<tr>` rows and reading `<td>` cells converts public agricultural boards into structured Python records.',
      },
      {
        context: 'DOM Tree Walking',
        title: 'Using `id` and `class_` Precisely',
        description:
          'Because `class` is a reserved Python keyword, BeautifulSoup takes `class_="item-row"` (trailing underscore) or `attrs={"class": "..."}`.',
      },
      {
        context: 'Safe Scrapers',
        title: 'Surviving Redesigns With `None` Checks',
        description:
          'Sites rename HTML tags regularly; guarding every `.find()` result prevents overnight crashes.',
      },
    ],
    commonMistakes: [
      {
        id: 'm19-none-tag-access',
        title: 'Calling `.get_text()` When `find()` Returned `None`',
        badCode: `from bs4 import BeautifulSoup
soup = BeautifulSoup("<div><p>Hello</p></div>", "html.parser")
missing = soup.find("span", class_="price")
print(missing.get_text())`,
        errorLabel: 'AttributeError (NoneType)',
        explanation:
          'When no element matches `<span class="price">`, `soup.find()` returns `None`, and calling `.get_text()` on `None` fails.',
        fixedCode: `from bs4 import BeautifulSoup
soup = BeautifulSoup("<div><p>Hello</p></div>", "html.parser")
missing = soup.find("span", class_="price")
print(missing.get_text() if missing else "N/A")`,
      },
      {
        id: 'm19-missing-attr-keyerror',
        title: 'Using `tag["href"]` Instead of `tag.get("href")` on Optional Attributes',
        badCode: `from bs4 import BeautifulSoup
soup = BeautifulSoup("<a class='btn'>No link yet</a>", "html.parser")
link = soup.find("a")
print(link["href"])`,
        errorLabel: 'KeyError (Missing Attr)',
        explanation:
          'Bracket lookup `link["href"]` raises `KeyError` if an `<a>` tag lacks an `href`. `.get("href")` safely returns `None` or a default.',
        fixedCode: `from bs4 import BeautifulSoup
soup = BeautifulSoup("<a class='btn'>No link yet</a>", "html.parser")
link = soup.find("a")
print("Safe link ->", link.get("href", "no-url"))`,
      },
    ],
    conceptsCounted: ['html-dom-tree', 'bs4-find-all', 'none-checks', 'table-extraction'],
    refresherLinks: [{ label: 'Part 1: Dictionaries & Records', moduleId: 'module-d4' }],
  },
  {
    id: 'p2-m19-3',
    moduleId: 'p2-m19-web-scraping',
    number: 'P2·M19·3',
    title: 'CSS Selectors (`select` / `select_one`), Links & Pagination',
    subtitle: 'Target elements cleanly with CSS selectors, crawl next-page links, and understand dynamic JS sites',
    scenarioTitle: 'Crawling Multiple Pages of Unity College Weekly & NPFL Results',
    sceneType: 'p2-web-dom',
    starterCode: `import requests
from bs4 import BeautifulSoup

# Follow next-page pagination links cleanly across multiple bundled pages
url = "https://schoolnews.mock/"
headlines = []

while url:
    soup = BeautifulSoup(requests.get(url).text, "html.parser")
    for card in soup.select("article.post"):
        title_tag = card.select_one("h2.headline")
        date_tag = card.select_one("span.date")
        if title_tag and date_tag:
            headlines.append((date_tag.get_text(), title_tag.get_text()))
    next_link = soup.select_one("nav.pagination a.next-page")
    url = next_link.get("href") if next_link else None

print("Total articles across pages:", len(headlines))
for dt, h in headlines:
    print(f"[{dt}] {h}")

# Attribute CSS selector demo on Job Board
jobs_soup = BeautifulSoup(requests.get("https://naijajobs.mock/").text, "html.parser")
remote = [li.select_one("h3.role").get_text() for li in jobs_soup.select('li[data-remote="true"]')]
print("Remote graduate roles:", remote)`,
    predict: {
      prompt: 'You run `requests.get()` on a heavy React web app, and `soup.select(".product")` comes back EMPTY even though products appear in your browser. Why?',
      options: [
        '`requests.get()` downloads only initial HTML before client-side JavaScript renders data; browser automation (Playwright/Selenium) or finding its JSON API is needed',
        'BeautifulSoup deletes divs dynamically',
        'CSS selectors never work on HTTPS URLs',
        'Python strings are limited to 100 lines',
      ],
      correctIndex: 0,
      explanation:
        'Single-page JavaScript apps fetch JSON after loading an almost empty `<div id="root"></div>`. In real Python projects, check the browser Network tab for the underlying API first, or automate headless Chromium via Playwright/Selenium.',
    },
    realLifeUses: [
      {
        context: 'News & Scholarship Alerts',
        title: 'Following "Next Page" Links Automatically',
        description:
          'A `while url:` loop checking `soup.select_one("a.next-page")` collects page 1, page 2, and stops naturally when no next link exists.',
      },
      {
        context: 'Sports Fixtures',
        title: 'Concise CSS Selectors (`section > article`, `a[href]`)',
        description:
          'One CSS selector (`soup.select("ul#fixture-list li.match-card span.teams")`) replaces three nested `find_all` loops.',
      },
      {
        context: 'Modern Web Architecture',
        title: 'Knowing When Playwright / Selenium Apply',
        description:
          'Understanding static HTML vs JS-rendered DOM stops learners from wasting hours debugging empty `requests` responses on dynamic sites.',
      },
    ],
    commonMistakes: [
      {
        id: 'm19-select-returns-list',
        title: 'Calling `.get_text()` Directly on `soup.select(...)` (Returns a List!)',
        badCode: `from bs4 import BeautifulSoup
soup = BeautifulSoup("<ul><li class='role'>Dev</li></ul>", "html.parser")
roles = soup.select("li.role")
print(roles.get_text())  # roles is a list, not a single Tag!`,
        errorLabel: 'AttributeError (List vs Tag)',
        explanation:
          '`select()` ALWAYS returns a Python `list` of Tags (even when 1 item matches). Loop over it or use `select_one()` for one element.',
        fixedCode: `from bs4 import BeautifulSoup
soup = BeautifulSoup("<ul><li class='role'>Dev</li></ul>", "html.parser")
role = soup.select_one("li.role")
print(role.get_text() if role else "None")`,
      },
      {
        id: 'm19-infinite-pagination-loop',
        title: 'Hardcoding a Page URL Without Updating `url` Inside `while`',
        badCode: `urls_seen = set()
url = "https://schoolnews.mock/"
for step in range(3):
    if url in urls_seen:
        raise ValueError("Visited same URL twice—remember to advance pagination url!")
    urls_seen.add(url)`,
        errorLabel: 'Infinite Loop Trap',
        explanation:
          'Track visited URLs and update `url = next_link.get("href")` cleanly so crawlers never loop forever on circular links.',
        fixedCode: `url = "https://schoolnews.mock/"
visited = []
while url and url not in visited:
    visited.append(url)
    url = None if len(visited) >= 2 else "https://schoolnews.mock/page/2"
print("Crawled safely:", visited)`,
      },
    ],
    conceptsCounted: ['css-selectors', 'pagination-crawling', 'attribute-extraction', 'js-rendered-concepts'],
  },
  {
    id: 'p2-m19-4',
    moduleId: 'p2-m19-web-scraping',
    number: 'P2·M19·4',
    title: 'Cleaning Messy Scraped Text & Saving to CSV / DataFrame / JSON',
    subtitle: 'Strip whitespace and currency symbols with regex, then persist clean tables offline',
    scenarioTitle: 'Normalising Messy Product Prices & Exporting Clean Files',
    sceneType: 'p2-web-clean',
    starterCode: `import json
import re
import pandas as pd
import requests
from bs4 import BeautifulSoup

html = requests.get("https://messypage.mock/").text
soup = BeautifulSoup(html, "html.parser")

cleaned_rows = []
for card in soup.select("div.product"):
    raw_title = card.select_one("span.title").get_text()
    raw_cost = card.select_one("span.cost").get_text()

    clean_title = re.sub(r"\\s+", " ", raw_title).strip()
    digits = re.sub(r"[^\\d.]", "", raw_cost)
    price_ngn = float(digits) if digits else 0.0
    cleaned_rows.append({"product": clean_title, "price_ngn": price_ngn})

# Save directly into the Virtual File System as JSON & DataFrame CSV!
with open("/scraped_products.json", "w", encoding="utf-8") as f:
    json.dump(cleaned_rows, f, indent=2)

df = pd.DataFrame(cleaned_rows)
df.to_csv("/scraped_products.csv")
print("Clean DataFrame ready:")
print(df)`,
    predict: {
      prompt: 'After extracting `"  ₦ 7,500.00 !! "` from HTML, why must you clean it before calling `float(...)`?',
      options: [
        'Currency symbols, commas, spaces, and punctuation cause `float()` to raise `ValueError`',
        'Python floats require commas to sort properly',
        'BeautifulSoup automatically converts `₦` to USD',
        '`re.sub` works only on CSV files',
      ],
      correctIndex: 0,
      explanation:
        'Real websites are messy! Stripping symbols (`₦`, `NGN`, `,`, `!!`) and extra tabs/newlines turns raw text strings into reliable numeric columns.',
    },
    realLifeUses: [
      {
        context: 'Messy E-Commerce Pages',
        title: 'Regex Normalisation Pipeline',
        description:
          'Collapsing `\\n\\t` with `re.sub(r"\\s+", " ", s).strip()` makes extracted product names consistent across merchants.',
      },
      {
        context: 'Reproducible Scrapes',
        title: 'Saving JSON / CSV Snapshots',
        description:
          'Persisting scraped rows locally avoids re-hitting source websites repeatedly while you analyse or plot charts in pandas.',
      },
      {
        context: 'Sports News Feeds',
        title: 'From BeautifulSoup Directly Into `pd.DataFrame`',
        description:
          'Building a `list[dict]` lets you pass scraped records straight into `pd.DataFrame(rows)` for instant grouping and charting.',
      },
    ],
    commonMistakes: [
      {
        id: 'm19-float-currency-dirty',
        title: 'Casting Dirty Price Strings Straight With `float()`',
        badCode: `raw_price = " ₦ 7,500.00 !! "
print(float(raw_price))`,
        errorLabel: 'ValueError (Dirty String)',
        explanation:
          '`float()` only accepts digits and a single decimal point—remove commas, currency symbols, and punctuation first.',
        fixedCode: `import re
raw_price = " ₦ 7,500.00 !! "
print(float(re.sub(r"[^\\d.]", "", raw_price)))`,
      },
      {
        id: 'm19-empty-json-assumption',
        title: 'Converting Missing Element Strings Without Validation',
        badCode: `import re
raw_cost = "Call for price"
digits = re.sub(r"[^\\d.]", "", raw_cost)
price = float(digits)  # Empty string cannot become float!`,
        errorLabel: 'ValueError (Empty String)',
        explanation:
          'Guard regex extractions with `if digits:` so "Call for price" or "Out of stock" text becomes `None` instead of crashing your scrape.',
        fixedCode: `import re
raw_cost = "Call for price"
digits = re.sub(r"[^\\d.]", "", raw_cost)
price = float(digits) if digits else None
print("Safe price:", price)`,
      },
    ],
    conceptsCounted: ['text-cleaning-regex', 'json-csv-export', 'pandas-integration'],
    refresherLinks: [
      { label: 'M12: Regex Cleaning', moduleId: 'p2-m12-regex' },
      { label: 'M18: pandas DataFrames', moduleId: 'p2-m18-pandas' },
    ],
  },
];
