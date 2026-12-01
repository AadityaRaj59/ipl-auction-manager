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


# What a balanced 25-player T20 squad looks like, by role. Scaled to each team's squad size.
TEMPLATE = {"keeper": 2, "batter": 7, "allrounder": 7, "bowler": 9}
# The XI core a team must be able to field from its squad: below these a need is a MUST.
CORE = {"keeper": 1, "batter": 4, "allrounder": 2, "bowler": 6}
OVERSEAS_PREF = ["batter", "bowler", "allrounder", "keeper"]   # where franchises usually spend overseas slots


def team_plan(sq, slots, os_slots):
    """Shopping list: which roles (and how many overseas) a team should buy with its open slots."""
    size = len(sq) + slots
    have = sq["role"].value_counts().to_dict()
    units = []
    for role, n in TEMPLATE.items():
        target = round(n * size / 25)
        for k in range(max(0, target - have.get(role, 0))):
            must = have.get(role, 0) + k < CORE[role]
            # sort key: musts first, then the biggest shortfall relative to target
            units.append({"role": role, "priority": "must" if must else "want",
                          "_k": (0 if must else 1, k / max(target, 1))})
    units.sort(key=lambda u: u["_k"])
    units = units[:slots]
    # Give overseas slots to need units in the usual order (batters, then bowlers, ...), musts first.
    os_left = os_slots
    for u in sorted(units, key=lambda u: (u["_k"][0], OVERSEAS_PREF.index(u["role"]))):
        u["overseas"] = os_left > 0
        os_left -= u["overseas"]
    while len(units) < slots:   # spare slots: best player available
        units.append({"role": "any", "priority": "spare", "overseas": os_left > 0, "_k": (2, 0)})
        os_left -= os_left > 0
    plan = {}
    for u in units:
        item = plan.setdefault((u["role"], u["overseas"]), {"role": u["role"], "overseas": u["overseas"], "count": 0, "must": 0})
        item["count"] += 1
        item["must"] += u["priority"] == "must"
    rank = lambda i: (-i["must"], i["role"] == "any", OVERSEAS_PREF.index(i["role"]) if i["role"] in OVERSEAS_PREF else 9, not i["overseas"])
    return sorted(plan.values(), key=rank)


def plan_text(plan):
    names = {"keeper": "wicketkeeper", "batter": "batter", "allrounder": "all-rounder", "bowler": "bowler", "any": "best available"}
    out = []
    for p in plan:
        label = f"{p['count']} {'overseas' if p['overseas'] else 'Indian'} {names[p['role']]}"
        if p["count"] > 1 and p["role"] != "any":
            label += "s"
        if p["must"]:
            label += " (must)" if p["must"] == p["count"] else f" ({p['must']} must)"
        out.append(label)
    return out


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
    ov = src / "role_overrides.csv"
    if ov.exists():
        fix = pd.read_csv(ov).set_index("player")["role"].to_dict()
        ret["role"] = [fix.get(p, r) for p, r in zip(ret["player"], ret["role"])]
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
        plan = team_plan(sq, slots, os_slots)
        teams.append({
            "team": team, "short": SHORT[team], "purse_cr": round(purse, 2),
            "slots_left": slots, "overseas_slots_left": os_slots,
            "min_to_sign": max(0, SQUAD_MIN - len(sq)),
            "retained": [{"player": p.player, "nationality": p.nationality, "salary_lakh": p.salary_lakh,
                          "role": p.role if isinstance(p.role, str) else None}
                         for p in sq.sort_values("salary_lakh", ascending=False).itertuples()],
            "plan": plan,
            "plan_text": plan_text(plan),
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
