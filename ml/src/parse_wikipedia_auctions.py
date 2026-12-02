"""Parse saved Wikipedia parse-API JSON into auction CSVs.

Usage: python ml/src/parse_wikipedia_auctions.py data/raw/auctions/wikipedia_snapshots data/raw/auctions
(needs beautifulsoup4 + lxml, listed in ml/requirements.txt)
"""
import csv, json, re, sys, os
from bs4 import BeautifulSoup

wiki, out = sys.argv[1], sys.argv[2]
COLS = ["player", "auction_year", "team", "base_price_lakh", "sold_price_lakh", "status", "role",
        "nationality", "base_price_usd", "sold_price_usd", "auction_set", "source_url", "source_revid"]

def load(fname):
    d = json.load(open(os.path.join(wiki, fname), encoding="utf-8"))["parse"]
    return BeautifulSoup(d["text"], "lxml"), d["title"], d["revid"]

def txt(c):
    for s in c.find_all(["sup", "style"]):
        s.decompose()
    return re.sub(r"\s+", " ", c.get_text(" ", strip=True)).replace(" †", "").strip()

def country(c):
    return clean_nat(_country(c))

def clean_nat(t):
    t = re.sub(r"( national)? cricket team$", "", t or "").strip()
    return {"Cricket West Indies": "West Indies"}.get(t, t)

def _country(c):
    t = txt(c)
    if t:
        return t
    im = c.find("img")
    if im is not None:
        if im.get("alt"):
            return im["alt"]
        m = re.search(r"Flag_of_([^./]+)\.svg", im.get("src", ""))
        if m:
            return m.group(1).replace("_", " ").replace("the ", "")
    return ""

def flag_in(c):
    im = c.find("img")
    if im is None:
        return ""
    if im.get("alt"):
        return im["alt"]
    m = re.search(r"Flag_of_([^./]+)\.svg", im.get("src", ""))
    return m.group(1).replace("_", " ") if m else ""

def num(s):
    s = re.sub(r"[^\d.]", "", s or "")
    return float(s) if s else None

def fmt(x):
    return "" if x is None else (str(int(x)) if float(x).is_integer() else str(x))

def norm_role(r):
    r = r.lower()
    if "keep" in r: return "Wicketkeeper"
    if "all" in r: return "All-rounder"
    if "bowl" in r: return "Bowler"
    if "bat" in r: return "Batter"
    return r.strip().capitalize() if r else ""

def url(title):
    return "https://en.wikipedia.org/wiki/" + title.replace(" ", "_")

def write(name, rows):
    with open(os.path.join(out, name), "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, COLS); w.writeheader(); w.writerows(rows)
    print(name, len(rows))

def rows_of(t):
    for r in t.find_all("tr"):
        cells = r.find_all(["th", "td"])
        if len(cells) <= 1:
            continue
        yield cells

# ---- 2008 ----
s, title, rev = load("l_List_of_2008_Indian_Premier_League_auctions_and_personnel_signings.json")
ts = s.find_all("table"); rows = []
for cells in list(rows_of(ts[2]))[1:]:
    no, cat, name, nat, role, base, team, price = [txt(c) for c in cells[:8]]
    sold = team and team.lower() != "unsold"
    rows.append(dict(player=name, auction_year=2008, team=team if sold else "", status="sold" if sold else "unsold",
                     role=norm_role(role), nationality=nat, base_price_usd=fmt(num(base) * 1000 if num(base) else None),
                     sold_price_usd=fmt(num(price) * 1000 if sold and num(price) else None), auction_set=f"Auction-1 cat {cat}",
                     source_url=url(title), source_revid=rev))
for cells in list(rows_of(ts[3]))[1:]:
    no, name, nat, role, team, price = [txt(c) for c in cells[:6]]
    sold = team and team.lower() != "unsold"
    rows.append(dict(player=name, auction_year=2008, team=team if sold else "", status="sold" if sold else "unsold",
                     role=norm_role(role), nationality=nat, base_price_usd="",
                     sold_price_usd=fmt(num(price) * 1000 if sold and num(price) else None), auction_set="Auction-2",
                     source_url=url(title), source_revid=rev))
write("auction_2008_wikipedia.csv", rows)

# ---- 2009-2012 (Player, Team, prices in USD) ----
for y, ti in [(2009, 7), (2010, 0), (2011, 2), (2012, 4)]:
    fn = f"l_List_of_{y}_Indian_Premier_League_personnel_changes.json"
    s, title, rev = load(fn); t = s.find_all("table")[ti]
    hdr = [txt(c).lower() for c in t.find("tr").find_all(["th", "td"])]
    ib = next(i for i, h in enumerate(hdr) if "base" in h)
    isold = next(i for i, h in enumerate(hdr) if "winning" in h or "sold" in h)
    rows = []
    for cells in list(rows_of(t))[1:]:
        name = txt(cells[0]); team = txt(cells[1])
        nat = flag_in(cells[0])
        rows.append(dict(player=name, auction_year=y, team=team, status="sold", role="", nationality=nat,
                         base_price_usd=fmt(num(txt(cells[ib]))), sold_price_usd=fmt(num(txt(cells[isold]))),
                         auction_set="", source_url=url(title), source_revid=rev))
    write(f"auction_{y}_wikipedia.csv", rows)

# ---- 2024 (Dec 2023 auction) ----
s, title, rev = load("t_List_of_2024_Indian_Premier_League_personnel_changes.json")
t = s.find_all("table")[24]; rows = []; cur = ""
NCOL = 13
pending = {}  # col -> (cell, remaining rows)
for r in t.find_all("tr"):
    raw = r.find_all(["th", "td"])
    if len(raw) == 1 and int(raw[0].get("colspan", 1)) >= NCOL:
        cur = txt(raw[0]); pending = {}; continue
    grid = [None] * NCOL; it = iter(raw); ci = 0
    while ci < NCOL:
        if ci in pending:
            c, left = pending[ci]; grid[ci] = c
            if left <= 1: del pending[ci]
            else: pending[ci] = (c, left - 1)
            ci += 1; continue
        c = next(it, None)
        if c is None: break
        cs, rs = int(c.get("colspan", 1)), int(c.get("rowspan", 1))
        for k in range(cs):
            if ci + k < NCOL:
                grid[ci + k] = c
                if rs > 1: pending[ci + k] = (c, rs - 1)
        ci += cs
    if any(g is None for g in grid) or not txt(grid[0]).isdigit():
        continue
    cells = grid
    v = [txt(c) for c in cells]
    rows.append(dict(player=v[3], auction_year=2024, team=v[9], base_price_lakh=fmt(num(v[8])),
                     sold_price_lakh=fmt(num(v[10])), status="sold", role=norm_role(v[5]), nationality=country(cells[4]),
                     auction_set=f"{cur} ({v[2]})" if v[2] and v[2] not in cur else cur,
                     source_url=url(title), source_revid=rev))
write("auction_2024_wikipedia.csv", rows)

# ---- 2026 (Dec 2025 auction) ----
s, title, rev = load("t_List_of_2026_Indian_Premier_League_personnel_changes.json")
rows = []
for t in s.find_all("table")[20:30]:
    cap = txt(t.find("caption")) if t.find("caption") else ""
    hdr = [txt(c).lower() for c in t.find("tr").find_all(["th", "td"])]
    col = lambda k: next(i for i, h in enumerate(hdr) if h.startswith(k))
    for cells in list(rows_of(t))[1:]:
        g = lambda k: txt(cells[col(k)])
        role = g("role") if "role" in hdr else cap
        rows.append(dict(player=g("name"), auction_year=2026, team=g("2026 ipl team"),
                         base_price_lakh=fmt(num(g("base price"))), sold_price_lakh=fmt(num(g("auctioned price"))),
                         status="sold", role=norm_role(role), nationality=country(cells[col("country")]),
                         auction_set=cap, source_url=url(title), source_revid=rev))
write("auction_2026_wikipedia.csv", rows)
