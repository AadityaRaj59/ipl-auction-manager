"""Build data/processed/teams_2027.json: each franchise's retained squad, purse and open slots.

Inputs (data/raw/season_2027/):
  retentions_2027_wikipedia.csv   retained squads with salaries (Wikipedia, CC BY-SA 4.0)
  purse_reported_2027.csv         purse / slots reported after the 17 Nov retention deadline
  purse_adjustments_2027.csv      documented changes since that report (retirements, trades)
Usage: python ml/src/build_season.py
"""
import json

import pandas as pd

from common import GAME_DATA, PROCESSED, RAW
from features import PURSE_CR

YEAR = 2027
SQUAD_MAX, SQUAD_MIN, OVERSEAS_MAX = 25, 18, 8
SHORT = {"Chennai Super Kings": "CSK", "Delhi Capitals": "DC", "Gujarat Titans": "GT",
         "Kolkata Knight Riders": "KKR", "Lucknow Super Giants": "LSG", "Mumbai Indians": "MI",
         "Punjab Kings": "PBKS", "Rajasthan Royals": "RR", "Royal Challengers Bengaluru": "RCB",
         "Sunrisers Hyderabad": "SRH"}


def main():
    src = RAW / f"season_{YEAR}"
    ret = pd.read_csv(src / f"retentions_{YEAR}_wikipedia.csv")
    rep = pd.read_csv(src / f"purse_reported_{YEAR}.csv").set_index("team")
    adj_p = src / f"purse_adjustments_{YEAR}.csv"
    adj = pd.read_csv(adj_p).set_index("team") if adj_p.exists() else pd.DataFrame()
    # Role of each retained player from his latest auction row (used by the AI owners' squad needs).
    from build_auctions import norm
    hist = pd.read_csv(PROCESSED / "auctions.csv").sort_values("auction_year")
    hist = hist[hist["role"].notna()]
    role_of = dict(zip(hist["player"].map(norm), hist["role"]))
    ret["role"] = ret["player"].map(lambda n: role_of.get(norm(n)))
    teams = []
    for team, sq in ret.groupby("team"):
        r = rep.loc[team]
        purse = float(r["purse_remaining_cr"])
        slots, os_slots = int(r["slots_remaining"]), int(r["overseas_slots_remaining"])
        notes = []
        if team in adj.index:
            a = adj.loc[team]
            purse += float(a["purse_delta_cr"]); slots += int(a["slots_delta"])
            os_slots += int(a["overseas_slots_delta"]); notes.append(a["note"])
        overseas = int((sq["nationality"] != "India").sum())
        if len(sq) != SQUAD_MAX - slots or overseas != OVERSEAS_MAX - os_slots:
            notes.append(f"Retention list has {len(sq)} players / {overseas} overseas; reported slots imply "
                         f"{SQUAD_MAX - slots} / {OVERSEAS_MAX - os_slots}.")
        teams.append({
            "team": team, "short": SHORT[team], "purse_cr": round(purse, 2),
            "slots_left": slots, "overseas_slots_left": os_slots,
            "min_to_sign": max(0, SQUAD_MIN - len(sq)),
            "retained": [{"player": p.player, "nationality": p.nationality, "salary_lakh": p.salary_lakh,
                          "role": p.role if isinstance(p.role, str) else None}
                         for p in sq.sort_values("salary_lakh", ascending=False).itertuples()],
            "notes": notes,
        })
    out = {"season": YEAR, "auction_date": "2026-12-16", "salary_cap_cr": PURSE_CR[YEAR],
           "squad_max": SQUAD_MAX, "squad_min": SQUAD_MIN, "overseas_max": OVERSEAS_MAX,
           "total_purse_cr": round(sum(t["purse_cr"] for t in teams), 2),
           "total_slots": sum(t["slots_left"] for t in teams), "teams": teams}
    for d in (PROCESSED, GAME_DATA):
        d.mkdir(parents=True, exist_ok=True)
        (d / f"teams_{YEAR}.json").write_text(json.dumps(out, indent=2, ensure_ascii=False))
    print(f"{len(teams)} teams, total purse ₹{out['total_purse_cr']} cr for {out['total_slots']} slots")
    for t in teams:
        print(f"  {t['short']:5} ₹{t['purse_cr']:6.2f} cr  slots {t['slots_left']}  overseas {t['overseas_slots_left']}"
              + ("  NOTE" if t["notes"] else ""))


if __name__ == "__main__":
    main()
