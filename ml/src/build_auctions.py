"""Clean IPL auction history and match every auction name to a Cricsheet player id.

Inputs:  data/raw/auctions/*.csv  (any mix of sources; see SOURCES.md there)
         data/processed/players.csv, data/raw/cricsheet/{people,names}.csv
         data/processed/name_map.csv (manual fixes: auction_name, player_id; player_id=NONE
                                      marks a player with no T20 data on purpose)
Outputs: data/processed/auctions.csv          player x auction year, prices in LAKH
         data/processed/unmatched_names.csv   names to fix by hand in name_map.csv

Usage: python ml/src/build_auctions.py
"""
import re
import unicodedata

import numpy as np
import pandas as pd
from rapidfuzz import fuzz, process

from common import AUCTIONS_RAW, CRICSHEET_RAW, PROCESSED

TEAM_ALIASES = {
    "delhi daredevils": "Delhi Capitals", "kings xi punjab": "Punjab Kings",
    "royal challengers bangalore": "Royal Challengers Bengaluru",
    "rising pune supergiants": "Rising Pune Supergiant",
    "csk": "Chennai Super Kings", "mi": "Mumbai Indians", "rcb": "Royal Challengers Bengaluru",
    "kkr": "Kolkata Knight Riders", "srh": "Sunrisers Hyderabad", "rr": "Rajasthan Royals",
    "dc": "Delhi Capitals", "pbks": "Punjab Kings", "kxip": "Punjab Kings", "gt": "Gujarat Titans",
    "lsg": "Lucknow Super Giants", "dd": "Delhi Capitals",
}
# 2008-2012 auctions were priced in US dollars. Approximate INR per USD around each auction
# date (RBI reference rates, rounded). Prices are converted to lakh with these.
USD_INR = {2008: 40, 2009: 48, 2010: 46, 2011: 45, 2012: 50}
# Preferred source when two files cover the same player-year (higher wins).
SOURCE_PRIORITY = {"wikipedia": 2, "unified": 1}


def norm(s):
    s = unicodedata.normalize("NFKD", str(s)).encode("ascii", "ignore").decode()
    s = re.sub(r"\(.*?\)", " ", s.lower())
    s = re.sub(r"[^a-z ]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def to_lakh(series, unit):
    x = pd.to_numeric(series.astype(str).str.replace(r"[^0-9.]", "", regex=True), errors="coerce")
    return x * (100 if unit == "cr" else 1)


def pick(cols, *cands):
    low = {c.lower().strip(): c for c in cols}
    for c in cands:
        if c in low:
            return low[c]
    return None


def load_one(path):
    df = pd.read_csv(path)
    c = df.columns
    out = pd.DataFrame()
    out["player"] = df[pick(c, "player", "player name", "name", "players")]
    out["auction_year"] = pd.to_numeric(df[pick(c, "auction_year", "year", "season")], errors="coerce")
    team = pick(c, "team", "franchise", "sold_to", "team name")
    out["team"] = df[team] if team else np.nan
    for kind in ("base", "sold"):
        lk = pick(c, f"{kind}_price_lakh", f"{kind} price (lakh)")
        cr = pick(c, f"{kind}_price_cr", f"{kind}_price_crore", f"{kind} price (cr)")
        usd = pick(c, f"{kind}_price_usd")
        v = pd.Series(np.nan, index=df.index)
        if lk:
            v = to_lakh(df[lk], "lakh")
        if cr:
            v = v.fillna(to_lakh(df[cr], "cr"))
        if usd:
            rate = out["auction_year"].map(USD_INR)
            v = v.fillna(to_lakh(df[usd], "lakh") * rate / 1e5)
        out[f"{kind}_price_lakh"] = v
    st = pick(c, "status", "sold/unsold")
    out["status"] = df[st].astype(str).str.lower().str.strip() if st else np.where(out["sold_price_lakh"] > 0, "sold", "unsold")
    role = pick(c, "role", "type", "player_role", "specialism")
    out["role"] = df[role] if role else np.nan
    nat = pick(c, "nationality", "player_origin", "country", "origin")
    out["nationality"] = df[nat] if nat else np.nan
    out["source"] = path.name
    out["priority"] = next((v for k, v in SOURCE_PRIORITY.items() if k in path.name), 0)
    # Retained players (no base price, no auction) are not auction buys: drop them.
    if "unified" in path.name:
        out = out[~(out["base_price_lakh"].isna() & (out["auction_year"] == 2025))]
    return out


ROLE_MAP = {"bat": "batter", "wicket": "keeper", "wk": "keeper", "keeper": "keeper",
            "all": "allrounder", "bowl": "bowler"}


def clean_role(r):
    r = str(r).lower()
    for k in ("wicket", "wk", "keeper", "all", "bowl", "bat"):
        if k in r:
            return ROLE_MAP[k]
    return np.nan


def clean_overseas(n):
    n = str(n).lower()
    if n in ("nan", ""):
        return np.nan
    return 0 if n in ("indian", "india", "ind") else 1


def load_auctions():
    files = sorted(AUCTIONS_RAW.glob("*.csv"))
    if not files:
        raise SystemExit(f"no auction CSVs in {AUCTIONS_RAW}")
    a = pd.concat([load_one(f) for f in files], ignore_index=True)
    a = a[a["player"].notna() & a["auction_year"].notna()]
    a["auction_year"] = a["auction_year"].astype(int)
    a["status"] = np.where(a["status"].str.contains("unsold|not sold"), "unsold",
                           np.where(a["sold_price_lakh"] > 0, "sold", "unsold"))
    a.loc[a["status"] == "unsold", "sold_price_lakh"] = np.nan
    a["role"] = a["role"].map(clean_role)
    a["overseas"] = a["nationality"].map(clean_overseas)
    a["team"] = a["team"].map(lambda t: TEAM_ALIASES.get(str(t).lower().strip(), t))
    a["key"] = a["player"].map(norm)
    # If two sources cover the same player-year, keep the more complete row (later file wins ties).
    a["completeness"] = a[["base_price_lakh", "role", "overseas"]].notna().sum(axis=1) + a["status"].eq("sold")
    a = (a.reset_index().sort_values(["priority", "completeness", "index"])
           .drop_duplicates(["key", "auction_year"], keep="last").drop(columns=["index", "completeness", "priority"]))
    # Fill role / nationality gaps from the same player's other auction rows.
    for col in ("role", "overseas"):
        a[col] = a[col].fillna(a.groupby("key")[col].transform(lambda s: s.dropna().iloc[-1] if s.notna().any() else np.nan))
    # Documented corrections to source errors (data/processed/price_corrections.csv).
    cp = PROCESSED / "price_corrections.csv"
    if cp.exists():
        for r in pd.read_csv(cp).itertuples():
            m = (a["key"] == norm(r.player)) & (a["auction_year"] == r.auction_year)
            a.loc[m, r.column] = r.value
            print(f"correction: {r.player} {r.auction_year} {r.column} -> {r.value} ({r.note})")
    return a.sort_values(["auction_year", "player"]).reset_index(drop=True)


def initials_forms(full):
    """'Mahendra Singh Dhoni' -> {'ms dhoni', 'm dhoni', 'mahendra singh dhoni', ...}."""
    p = full.split()
    if len(p) < 2:
        return {full}
    last, first = p[-1], p[:-1]
    forms = {full, f"{''.join(x[0] for x in first)} {last}", f"{first[0][0]} {last}",
             f"{first[0]} {last}"}
    if len(p) >= 3:  # surname could be two words, e.g. 'de Villiers'
        forms |= {f"{''.join(x[0] for x in p[:-2])} {' '.join(p[-2:])}"}
    return forms


def build_candidates():
    players = pd.read_csv(PROCESSED / "players.csv", parse_dates=["first_match", "last_match"])
    cand = [players[["player_id", "name"]]]
    for f, idcol in (("names.csv", "identifier"), ("people.csv", "identifier")):
        p = CRICSHEET_RAW / f
        if p.exists():
            x = pd.read_csv(p)
            cand.append(x[[idcol, "name"]].rename(columns={idcol: "player_id"}))
            if "unique_name" in x:
                cand.append(x[[idcol, "unique_name"]].set_axis(["player_id", "name"], axis=1))
    cand = pd.concat(cand).dropna()
    cand = cand[cand["player_id"].isin(players["player_id"])]  # only people with T20 data
    cand["key"] = cand["name"].map(norm)
    cand = cand.drop_duplicates(["player_id", "key"])
    return cand, players.set_index("player_id")


def match_names(a):
    cand, players = build_candidates()
    by_key = cand.groupby("key")["player_id"].agg(lambda s: sorted(set(s))).to_dict()
    keys = list(by_key)

    def activity(pid, year):
        """Prefer the candidate who was playing T20 around the auction year."""
        if pid not in players.index:
            return -99
        r = players.loc[pid]
        lo, hi = r["first_match"].year, r["last_match"].year
        gap = 0 if lo - 1 <= year <= hi + 2 else min(abs(year - lo), abs(year - hi))
        return -gap + 0.01 * min(r.get("t20_matches", 0), 100)

    def best(ids, year):
        return max(ids, key=lambda i: activity(i, year))

    out = []
    for key, year in zip(a["key"], a["auction_year"]):
        hit = None
        for form in sorted(initials_forms(key), key=len, reverse=True):
            if form in by_key:
                hit = (best(by_key[form], year), "exact" if form == key else "initials", 100.0)
                break
        if hit is None:
            last = key.split()[-1]
            pool = [k for k in keys if k.split()[-1][:3] == last[:3] and k[0] == key[0]] or keys
            m = process.extractOne(key, pool, scorer=fuzz.token_sort_ratio)
            m2 = max((process.extractOne(f, pool, scorer=fuzz.ratio) for f in initials_forms(key)),
                     key=lambda t: t[1])
            m = m if m[1] >= m2[1] else m2
            if m and m[1] >= 85:
                hit = (best(by_key[m[0]], year), "fuzzy", float(m[1]))
        out.append(hit or (np.nan, "unmatched", 0.0))
    a[["player_id", "match_method", "match_score"]] = pd.DataFrame(out, index=a.index)

    # Manual overrides win over everything.
    mp = PROCESSED / "name_map.csv"
    if mp.exists():
        m = pd.read_csv(mp)
        m["key"] = m["auction_name"].map(norm)
        fix = m.set_index("key")["player_id"].to_dict()
        hit = a["key"].isin(fix)
        a.loc[hit, "player_id"] = a.loc[hit, "key"].map(fix).replace("NONE", np.nan)
        a.loc[hit, "match_method"] = np.where(a.loc[hit, "player_id"].isna(), "no_t20_data", "manual")
    else:
        pd.DataFrame(columns=["auction_name", "player_id", "note"]).to_csv(mp, index=False)
    a["cricsheet_name"] = a["player_id"].map(players["name"])
    return a


def main():
    a = load_auctions()
    a = match_names(a)
    cols = ["auction_year", "player", "player_id", "cricsheet_name", "match_method", "match_score",
            "team", "status", "base_price_lakh", "sold_price_lakh", "role", "overseas", "source"]
    a[cols].to_csv(PROCESSED / "auctions.csv", index=False)
    un = a[a["match_method"] == "unmatched"]
    un[["auction_year", "player", "status", "sold_price_lakh", "role", "overseas"]].to_csv(
        PROCESSED / "unmatched_names.csv", index=False)
    print(a.groupby("auction_year").agg(rows=("player", "size"), sold=("status", lambda s: (s == "sold").sum()),
                                        matched=("player_id", lambda s: s.notna().sum())).to_string())
    print(a["match_method"].value_counts().to_string())
    print(f"unmatched: {len(un)} (see data/processed/unmatched_names.csv)")


if __name__ == "__main__":
    main()
