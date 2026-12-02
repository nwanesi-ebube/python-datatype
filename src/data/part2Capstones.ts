export interface MarketUnlockFeature {
  moduleId: string;
  moduleCode: string;
  moduleTitle: string;
  featureTitle: string;
  description: string;
}

export interface Part2CapstoneDef {
  id: string;
  badgeLabel: string;
  title: string;
  subtitle: string;
  context: string;
  modulesCombined: string[];
  description: string;
  sampleCommands: string[];
  exportFilename: string;
  requirementsTxt: string;
  code: string;
  chartPreview?: {
    type: 'bar' | 'line';
    title: string;
    x: string[];
    y: number[];
    ylabel: string;
  };
}

export const MARKET_TRADER_2_UNLOCKS: MarketUnlockFeature[] = [
  {
    moduleId: 'p2-m01-conditionals',
    moduleCode: 'M1',
    moduleTitle: 'Conditionals',
    featureTitle: 'Haggling & Discount Rules',
    description: 'Chained comparisons (`10 <= qty < 25`) and `if/elif/match` decide bulk discounts and haggle outcomes.',
  },
  {
    moduleId: 'p2-m02-loops',
    moduleCode: 'M2',
    moduleTitle: 'Loops',
    featureTitle: 'Day Cycle & Stall Rounds',
    description: 'Drives the multi-day market calendar (`Mile 12 -> Wuse II -> Onitsha`) and interactive command loop.',
  },
  {
    moduleId: 'p2-m03-functions',
    moduleCode: 'M3',
    moduleTitle: 'Functions',
    featureTitle: 'Buy, Sell & Haggle Helpers',
    description: 'Clean helper functions with default discounts and `sorted(..., key=lambda ...)` rankings.',
  },
  {
    moduleId: 'p2-m04-packing-unpacking',
    moduleCode: 'M4',
    moduleTitle: 'Packing & Unpacking',
    featureTitle: 'Multi-Value Trade Quotes',
    description: 'Trade handlers unpack `(unit_price, total_cost, saved_naira)` directly cleanly.',
  },
  {
    moduleId: 'p2-m05-enumerate-zip',
    moduleCode: 'M5',
    moduleTitle: 'enumerate & zip',
    featureTitle: 'Aligned Stall Price Boards',
    description: 'Pairs scraped item names and live Naira prices with `enumerate(..., start=1)` and `zip()`.',
  },
  {
    moduleId: 'p2-m06-list-comprehension',
    moduleCode: 'M6',
    moduleTitle: 'Comprehensions',
    featureTitle: 'Affordable Stock Filter',
    description: 'Builds affordable goods lists and `{item: profit}` dicts in one crisp expression.',
  },
  {
    moduleId: 'p2-m07-higher-order-functions',
    moduleCode: 'M7',
    moduleTitle: 'Higher-Order Functions',
    featureTitle: 'Revenue Discount Pipeline',
    description: 'Uses `map`, `filter`, `functools.reduce`, and `sorted(key=...)` to audit trade profits.',
  },
  {
    moduleId: 'p2-m08-closures-decorators',
    moduleCode: 'M8',
    moduleTitle: 'Closures & Decorators',
    featureTitle: '@log_trade & Trader Counter',
    description: 'Counts trades per player via a closure (`nonlocal`) and logs every transaction with `@log_trade`.',
  },
  {
    moduleId: 'p2-m10-exception-handling',
    moduleCode: 'M10',
    moduleTitle: 'Exceptions & Safety',
    featureTitle: 'InsufficientFundsError Guard',
    description: 'Custom exception and `try/except` catch bad quantities or empty wallets gracefully.',
  },
  {
    moduleId: 'p2-m11-date-and-time',
    moduleCode: 'M11',
    moduleTitle: 'Date & Time',
    featureTitle: 'Market Calendar Schedule',
    description: 'Schedules market days across `timedelta(days=1)` steps in West Africa Time.',
  },
  {
    moduleId: 'p2-m12-regex',
    moduleCode: 'M12',
    moduleTitle: 'Regular Expressions',
    featureTitle: 'Command Parser ("buy 3 yam")',
    description: 'Parses natural commands like `buy 2 garri`, `sell 1 yam`, or `haggle rice` cleanly.',
  },
  {
    moduleId: 'p2-m13-file-handling',
    moduleCode: 'M13',
    moduleTitle: 'File Handling',
    featureTitle: 'JSON Save & Reload Game',
    description: 'Saves trader cash, day number, and basket safely to `trader_save.json` in the Virtual FS.',
  },
  {
    moduleId: 'p2-m14-classes-objects',
    moduleCode: 'M14',
    moduleTitle: 'Classes & Objects',
    featureTitle: 'Trader, Item & Inventory OOP',
    description: 'Uses inheritance (`PerishableItem(MarketItem)`) with `super()`, encapsulation, and crisp `__str__`.',
  },
  {
    moduleId: 'p2-m15-pip',
    moduleCode: 'M15',
    moduleTitle: 'pip & venv (M15–M16)',
    featureTitle: 'requirements.txt & Isolation',
    description: 'Exports a reproducible `requirements.txt` and OS-specific `.venv` setup checklist.',
  },
  {
    moduleId: 'p2-m17-statistics-numpy',
    moduleCode: 'M17',
    moduleTitle: 'Statistics & pandas (M17–M18)',
    featureTitle: 'End-of-Game Sales Analytics',
    description: 'Computes average deal value (`statistics.mean`) and displays a tidy `pandas` sales ledger.',
  },
  {
    moduleId: 'p2-m19-web-scraping',
    moduleCode: 'M19',
    moduleTitle: 'Web Scraping & APIs (M19–M20)',
    featureTitle: 'Mock Prices, FX & API Route',
    description: 'Scrapes opening prices from `naijamarket.mock`, fetches NGN->USD rates, and serves `/api/v1/market-leaderboard`.',
  },
] as MarketUnlockFeature[];

export const VENV_SETUP_CHECKLIST = [
  { id: 'v1', label: 'Create virtual environment', cmdWin: 'python -m venv .venv', cmdUnix: 'python3 -m venv .venv' },
  { id: 'v2', label: 'Activate environment', cmdWin: '.\\.venv\\Scripts\\activate', cmdUnix: 'source .venv/bin/activate' },
  { id: 'v3', label: 'Install pinned packages', cmdWin: 'pip install -r requirements.txt', cmdUnix: 'pip install -r requirements.txt' },
  { id: 'v4', label: 'Keep .venv/ & .env out of Git', cmdWin: 'echo ".venv/\n.env" >> .gitignore', cmdUnix: 'printf ".venv/\n.env\n" >> .gitignore' },
  { id: 'v5', label: 'Run Market Trader 2.0', cmdWin: 'python naija_market_trader_2.py', cmdUnix: 'python3 naija_market_trader_2.py' },
];

export const PART2_CAPSTONE_PROJECTS: Part2CapstoneDef[] = [
  {
    id: 'cap2-market-trader-2',
    badgeLabel: 'Flagship Part 2 Capstone · M1–M20',
    title: 'Naija Market Trader 2.0',
    subtitle: 'Full OOP, Regex, JSON Saves, Web-Scraped Prices, FX API, FastAPI Leaderboard & Sales Report',
    context: 'Mile 12 · Wuse II · Onitsha Wholesale',
    modulesCombined: ['OOP', 'Regex', 'Closures/@', 'Scraping', 'FastAPI', 'pandas', 'JSON Files'],
    description:
      'Combines every Part 2 module into one playable trading simulation: scrape live produce prices from https://naijamarket.mock/, fetch FX rates from https://api.naija.mock/rates, parse commands like "buy 2 garri" or "haggle yam", save/load progress to JSON, expose a live leaderboard route, and print an end-of-game sales DataFrame.',
    sampleCommands: ['buy 2 garri', 'haggle yam', 'sell 1 garri', 'save', 'api', 'done'],
    exportFilename: 'naija_market_trader_2.py',
    requirementsTxt: [
      'requests==2.32.3',
      'beautifulsoup4==4.12.3',
      'pandas==2.2.3',
      'numpy==2.1.3',
      'fastapi==0.115.0',
      'uvicorn==0.32.0',
    ].join('\n'),
    chartPreview: {
      type: 'bar',
      title: 'Opening Mile 12 Wholesale Prices (₦)',
      x: ['Garri', 'Ofada Rice', 'Puna Yam', 'Palm Oil'],
      y: [2400, 1850, 2200, 1600],
      ylabel: 'NGN',
    },
    code: `# CAPSTONE 2.0: Naija Market Trader 2.0 (Part 2 Integrated Capstone)
import datetime
import functools
import json
import re
import statistics
import requests
from bs4 import BeautifulSoup
from fastapi import FastAPI, HTTPException
import pandas as pd

# M10: Custom safety exception
class InsufficientFundsError(Exception):
    pass

# M8: Closure counter + @log_trade decorator
def make_trade_counter():
    count = 0
    def bump():
        nonlocal count
        count += 1
        return count
    return bump

def log_trade(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        res = func(*args, **kwargs)
        return res
    return wrapper

# M14: Blueprint classes with inheritance & super()
class MarketItem:
    def __init__(self, key, name, price_ngn):
        self.key = key
        self.name = name
        self.price_ngn = price_ngn

    def quote(self, qty):
        # M1: Bulk conditional discount
        discount = 0.08 if qty >= 3 else 0.0
        gross = self.price_ngn * qty
        saved = round(gross * discount)
        return self.price_ngn, gross - saved, saved

class PerishableItem(MarketItem):
    def __init__(self, key, name, price_ngn, shelf_days=5):
        super().__init__(key, name, price_ngn)
        self.shelf_days = shelf_days

class Trader:
    def __init__(self, name, cash_ngn=15000):
        self.name = name
        self.cash_ngn = cash_ngn
        self.basket = {}
        self.ledger = []
        self.count_trade = make_trade_counter()

    @log_trade
    def buy(self, item, qty):
        unit_p, total_cost, saved = item.quote(qty)  # M4 unpacking
        if total_cost > self.cash_ngn:
            raise InsufficientFundsError(f"Need ₦{total_cost}, wallet has ₦{self.cash_ngn}")
        self.cash_ngn -= total_cost
        self.basket[item.key] = self.basket.get(item.key, 0) + qty
        n = self.count_trade()
        self.ledger.append({"trade": n, "action": "BUY", "item": item.name, "qty": qty, "amount": total_cost})
        return unit_p, total_cost, saved

    @log_trade
    def sell(self, item, qty):
        owned = self.basket.get(item.key, 0)
        if qty > owned:
            raise InsufficientFundsError(f"Only {owned}x {item.name} in basket!")
        resale = round(item.price_ngn * 1.15) * qty
        self.basket[item.key] = owned - qty
        self.cash_ngn += resale
        n = self.count_trade()
        self.ledger.append({"trade": n, "action": "SELL", "item": item.name, "qty": qty, "amount": resale})
        return resale

# M19: Scrape opening stall prices from bundled mock website
page = requests.get("https://naijamarket.mock/")
soup = BeautifulSoup(page.text, "html.parser")
catalogue = {}
for row in soup.select("#price-table tbody tr.item-row"):
    cells = row.find_all("td")
    label = cells[0].get_text(strip=True)
    price = int(cells[2].get_text(strip=True))
    short_key = label.split()[-1].lower()
    catalogue[short_key] = PerishableItem(short_key, label, price)

# M20: Fetch mock NGN -> USD exchange rate
fx_res = requests.get("https://api.naija.mock/rates?base=USD")
ngn_per_usd = fx_res.json().get("rates", {}).get("NGN", 1610.0)

# M20: Expose leaderboard via FastAPI Virtual Server
app = FastAPI()
LEADERBOARD = {"amaka": {"trader": "Amaka", "cash_ngn": 18200}, "tunde": {"trader": "Tunde", "cash_ngn": 16400}}

@app.get("/api/v1/market-leaderboard")
def list_leaders():
    ranked = sorted(LEADERBOARD.values(), key=lambda x: x["cash_ngn"], reverse=True)
    return {"count": len(ranked), "leaders": ranked}

@app.get("/api/v1/market-leaderboard/{trader_id}")
def get_leader(trader_id):
    key = trader_id.lower()
    if key not in LEADERBOARD:
        raise HTTPException(status_code=404, detail="Trader not on board")
    return LEADERBOARD[key]

# M11: Game calendar
start_day = datetime.date(2026, 10, 19)
trader = Trader("Lagos Trader", 15000)

print("=== NAIJA MARKET TRADER 2.0 ===")
print(f"Start Date: {start_day.isoformat()} | FX: 1 USD = ₦{ngn_per_usd:,.0f}")
print("Scraped Produce Board:")
for idx, (k, item) in enumerate(catalogue.items(), start=1):  # M5 enumerate
    print(f"  {idx}. {item.name:12} ({k}) -> ₦{item.price_ngn:,}")

# Interactive command loop (M2, M12 Regex, M13 JSON Save)
for day_offset in range(3):
    market_date = start_day + datetime.timedelta(days=day_offset)
    print(f"\\n--- Day {day_offset + 1} ({market_date.isoformat()}) | Cash: ₦{trader.cash_ngn:,} ---")
    # M6 list comprehension: highlight affordable goods
    affordable = [k for k, v in catalogue.items() if v.price_ngn <= trader.cash_ngn]
    print("Affordable today:", affordable)

    cmd = input("Command ('buy 2 garri', 'sell 1 garri', 'haggle yam', 'save', 'api', 'done'): ").strip().lower()
    if cmd == "done":
        break
    if cmd == "save":
        state = {"cash_ngn": trader.cash_ngn, "basket": trader.basket, "day": day_offset + 1}
        with open("trader_save.json", "w") as f:
            json.dump(state, f)
        print("Saved progress cleanly to trader_save.json!")
        continue
    if cmd == "api":
        LEADERBOARD["you"] = {"trader": trader.name, "cash_ngn": trader.cash_ngn}
        api_reply = requests.get("https://api.naija.mock/api/v1/market-leaderboard")
        print("API Leaderboard 200 OK:", api_reply.json())
        continue

    m_trade = re.fullmatch(r"(buy|sell)\\s+(\\d+)\\s+([a-z]+)", cmd)
    m_haggle = re.fullmatch(r"haggle\\s+([a-z]+)", cmd)

    if m_haggle:
        key = m_haggle.group(1)
        if key in catalogue:
            old_p = catalogue[key].price_ngn
            catalogue[key].price_ngn = round(old_p * 0.9)
            print(f"Haggle success! {catalogue[key].name} dropped from ₦{old_p} -> ₦{catalogue[key].price_ngn}")
        else:
            print("Unknown item to haggle.")
    elif m_trade:
        verb, qty_str, key = m_trade.group(1), m_trade.group(2), m_trade.group(3)
        qty = int(qty_str)
        if key not in catalogue:
            print("Not stocked today:", key)
            continue
        try:
            if verb == "buy":
                u, cost, saved = trader.buy(catalogue[key], qty)
                print(f"Bought {qty}x {catalogue[key].name} at ₦{u} -> ₦{cost:,} (Bulk saved: ₦{saved})")
            else:
                gain = trader.sell(catalogue[key], qty)
                print(f"Sold {qty}x {catalogue[key].name} for ₦{gain:,}!")
        except InsufficientFundsError as err:
            print("Trade paused safely:", err)
    else:
        print("Try commands like 'buy 2 garri', 'haggle yam', 'save', or 'done'.")

# M17-M18: End-of-game sales summary & pandas DataFrame report
print("\\n=== END-OF-GAME SALES REPORT ===")
print(f"Closing Wallet: ₦{trader.cash_ngn:,} (~\${trader.cash_ngn / ngn_per_usd:,.2f} USD)")
if trader.ledger:
    df = pd.DataFrame(trader.ledger)
    print(df)
    amounts = [row["amount"] for row in trader.ledger]
    print("Average transaction (₦):", round(statistics.mean(amounts), 2))
else:
    print("No trades recorded this session — try 'buy 2 garri' next run!")`,
  },
  {
    id: 'cap2-school-data-hub',
    badgeLabel: 'Optional Mini-Capstone · pandas + Files + APIs',
    title: 'School Data Hub',
    subtitle: 'Sync Live /students API Records -> Virtual CSV -> pandas Arm Analytics -> Custom Summary Route',
    context: 'Unity College Exams Office',
    modulesCombined: ['APIs', 'CSV Files', 'pandas', 'FastAPI Route'],
    description:
      'Optional Mini-Capstone A: Pull live learner marks from https://api.naija.mock/students, write a portable CSV snapshot in the Virtual File System, analyse class-arm averages with pandas, and publish a summary JSON endpoint.',
    sampleCommands: [],
    exportFilename: 'school_data_hub.py',
    requirementsTxt: ['requests==2.32.3', 'pandas==2.2.3', 'fastapi==0.115.0'].join('\n'),
    chartPreview: {
      type: 'bar',
      title: 'Unity College Student Scores',
      x: ['Amaka', 'Chidi', 'Tunde'],
      y: [92, 85, 89],
      ylabel: 'Score (%)',
    },
    code: `# OPTIONAL CAPSTONE A: School Data Hub (pandas + Files + APIs)
import csv
import requests
import pandas as pd
from fastapi import FastAPI

# 1. Fetch live school directory from simulated API
res = requests.get("https://api.naija.mock/students")
students = res.json()["students"]

# 2. Save clean CSV copy inside the Virtual File System
with open("school_hub_export.csv", "w") as f:
    writer = csv.DictWriter(f, fieldnames=["id", "name", "class", "score"])
    writer.writeheader()
    for row in students:
        writer.writerow(row)

# 3. Load into pandas and analyse class averages
df = pd.read_csv("school_hub_export.csv")
print("--- School Data Hub Table ---")
print(df)

by_class = df.groupby("class")["score"].mean()
print("\\nClass Averages:")
print(by_class)

# 4. Expose live FastAPI hub endpoint
app = FastAPI()

@app.get("/api/v1/school-hub/summary")
def hub_summary():
    return {
        "total_students": len(df),
        "top_score": int(df["score"].max()),
        "mean_score": round(float(df["score"].mean()), 2),
    }

check = requests.get("https://api.naija.mock/api/v1/school-hub/summary")
print("\\nHub API Response:", check.status_code, check.json())`,
  },
  {
    id: 'cap2-weather-dashboard',
    badgeLabel: 'Optional Mini-Capstone · APIs + datetime + statistics',
    title: 'Weather Dashboard',
    subtitle: 'Poll 4 Nigerian Cities, Stamp Africa/Lagos Time & Compute Temperature Spread',
    context: 'NIMET School Weather Desk',
    modulesCombined: ['APIs', 'datetime', 'zoneinfo', 'statistics'],
    description:
      'Optional Mini-Capstone B: Query the simulated weather API across Lagos, Abuja, Kano, and Enugu, convert UTC readings to Africa/Lagos (WAT), and summarise mean, median, and temperature spread with statistics.',
    sampleCommands: [],
    exportFilename: 'weather_dashboard.py',
    requirementsTxt: ['requests==2.32.3'].join('\n'),
    chartPreview: {
      type: 'bar',
      title: 'City Temperatures (°C)',
      x: ['Lagos', 'Abuja', 'Kano', 'Enugu'],
      y: [30, 32, 35, 29],
      ylabel: 'Temp (°C)',
    },
    code: `# OPTIONAL CAPSTONE B: Weather Dashboard (APIs + datetime + statistics)
import datetime
import statistics
from zoneinfo import ZoneInfo
import requests

cities = ["Lagos", "Abuja", "Kano", "Enugu"]
lagos_tz = ZoneInfo("Africa/Lagos")
stamp = datetime.datetime(2026, 10, 20, 13, 30, tzinfo=datetime.timezone.utc).astimezone(lagos_tz)

print(f"=== NIGERIA WEATHER DESK ({stamp.strftime('%d %b %Y · %H:%M WAT')}) ===")
temps = []
humidities = []

for city in cities:
    res = requests.get("https://api.naija.mock/weather", params={"city": city})
    res.raise_for_status()
    data = res.json()
    temps.append(data["temp_c"])
    humidities.append(data["humidity"])
    alert = " [Warm Alert]" if data["temp_c"] >= 33 else ""
    print(f"- {data['city']:6}: {data['temp_c']}°C | {data['humidity']}% RH | {data['condition']}{alert}")

print("\\n--- National Summary ---")
print(f"Mean temp:   {statistics.mean(temps):.1f}°C")
print(f"Median temp: {statistics.median(temps):.1f}°C")
print(f"Spread (stdev): {statistics.stdev(temps):.2f}°C")
print(f"Mean humidity:  {statistics.mean(humidities):.1f}%")`,
  },
];
