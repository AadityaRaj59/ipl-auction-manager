"""Brain 2, Level 2: learned tendencies of each real franchise from auction history (2018-2026).

For every franchise: how much more (or less) than the league it spends on each role, on overseas
players and on star lots (the top 10% of prices that year). Recent auctions count more, and small
samples are pulled towards the league average. The AI owner of that franchise in the game bids a
little harder (up to +20%) or softer (down to -15%) in line with these habits, on top of its
fictional personality.

Output: game/public/data/tendencies.json
"""
import json

import numpy as np
import pandas as pd

from common import GAME_DATA, PROCESSED

SHORT = {"Chennai Super Kings": "CSK", "Delhi Capitals": "DC", "Delhi Dardevils": "DC", "Delhi Daredevils": "DC",
         "Gujarat Titans": "GT", "Kolkata Knight Riders": "KKR", "Lucknow Super Giants": "LSG",
         "Mumbai Indians": "MI", "Punjab Kings": "PBKS", "Kings XI Punjab": "PBKS", "Rajasthan Royals": "RR",
         "Royal Challengers Bengaluru": "RCB", "Royal Challengers Bangalore": "RCB", "Sunrisers Hyderabad": "SRH"}
ROLES = ["batter", "keeper", "allrounder", "bowler"]
K = 25.0          # crore of league-average spending mixed in (shrinkage)
LO, HI = 0.85, 1.2
LABEL = {"batter": "batters", "keeper": "wicketkeepers", "allrounder": "all-rounders", "bowler": "bowlers",
         "overseas": "overseas players", "star": "star lots"}


def main():
    a = pd.read_csv(PROCESSED / "auctions.csv")
    a = a[(a["status"] == "sold") & (a["auction_year"] >= 2018) & a["team"].isin(SHORT)].copy()
    a["team"] = a["team"].map(SHORT)
    a["cr"] = a["sold_price_lakh"] / 100
    a["w"] = 0.85 ** (2026 - a["auction_year"])          # recent auctions count more
    a["wcr"] = a["cr"] * a["w"]
    a["star"] = a["cr"] >= a.groupby("auction_year")["cr"].transform(lambda s: s.quantile(0.9))
    league_total = a["wcr"].sum()
    league = {r: a.loc[a["role"] == r, "wcr"].sum() / league_total for r in ROLES}
    league["overseas"] = a.loc[a["overseas"] == 1, "wcr"].sum() / league_total
    league["star"] = a.loc[a["star"], "wcr"].sum() / league_total
    out = {}
    for t, g in a.groupby("team"):
        tot = g["wcr"].sum()
        share = {r: g.loc[g["role"] == r, "wcr"].sum() for r in ROLES}
        share["overseas"] = g.loc[g["overseas"] == 1, "wcr"].sum()
        share["star"] = g.loc[g["star"], "wcr"].sum()
        mult, notes = {}, []
        for k, v in share.items():
            ratio = (v + K * league[k]) / ((tot + K) * league[k])
            m = float(np.clip(np.sqrt(ratio), LO, HI))      # half the habit, within limits
            mult[k] = round(m, 3)
            if abs(ratio - 1) >= 0.2:
                notes.append((abs(ratio - 1), f"spends {abs(ratio - 1) * 100:.0f}% {'more' if ratio > 1 else 'less'} than average on {LABEL[k]}"))
        out[t] = {"mult": mult, "known_for": [n for _, n in sorted(notes, reverse=True)[:2]],
                  "lots": int(len(g)), "spend_cr": round(float(g["cr"].sum()), 1)}
    meta = {"window": "IPL auctions 2018-2026, recent years weighted more", "range": [LO, HI]}
    (GAME_DATA / "tendencies.json").write_text(json.dumps({"meta": meta, "teams": out}, indent=1))
    for t, v in sorted(out.items()):
        print(f"{t:5} {v['mult']}  {'; '.join(v['known_for'])}")


if __name__ == "__main__":
    main()
