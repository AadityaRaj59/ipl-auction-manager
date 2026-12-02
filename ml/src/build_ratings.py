"""Brain 3, part 1: player ratings for the game (batting 0-100, bowling 0-100, pace or spin).

Uses Cricsheet balls from the last three seasons (2024-2026) in every men's T20 competition we have,
with recent seasons and stronger competitions counting more. Small samples are pulled towards an
average player (shrinkage), so a player with 20 balls never looks like a superstar.

Covers every player the game can field: retained 2027 squads plus the auction pool.
Writes game/public/data/player_ratings.json (keyed by player name as the game shows it).

Pace or spin is not in Cricsheet. We guess it from when a bowler bowls (spinners rarely bowl the
last 4 overs or with the new ball) and fix known players by hand in data/raw/season_2027/bowling_type.csv.
"""
import json

import numpy as np
import pandas as pd

from build_auctions import match_names, norm
from common import GAME_DATA, PROCESSED, RAW

YEAR = 2027
SEASON_W = {2026: 1.0, 2025: 0.75, 2024: 0.5}
COMP_W = {"ipl": 1.0, "t20s": 0.9, "sat": 0.9, "bbl": 0.85, "psl": 0.85, "ilt": 0.85, "mlc": 0.85,
          "ntb": 0.8, "cpl": 0.8, "sma": 0.75, "bpl": 0.7, "lpl": 0.7}
# Priors for shrinkage: an "average" T20 player, and how many balls of evidence it is worth.
BAT_PRIOR = dict(sr=125.0, avg=20.0, k_balls=80, k_outs=4)
BOWL_PRIOR = dict(econ=8.6, sr=21.0, k_balls=200, k_wkts=8)
PHASES = ("pp", "mid", "death")
FULL_MEMBERS = {"India", "Australia", "England", "New Zealand", "South Africa", "Pakistan", "Sri Lanka",
                "West Indies", "Bangladesh", "Afghanistan", "Ireland", "Zimbabwe"}


def roster():
    """Every player the 2027 game can use: name, role, overseas, team (None for pool players)."""
    teams = json.loads((PROCESSED / f"teams_{YEAR}.json").read_text())["teams"]
    rows = [dict(player=r["player"], role=r["role"], overseas=r["nationality"] != "India", team=t["short"])
            for t in teams for r in t["retained"]]
    pool_f = PROCESSED / f"pool_{YEAR}.csv"
    if not pool_f.exists():
        pool_f = PROCESSED / f"pool_{YEAR}_provisional.csv"
    pool = pd.read_csv(pool_f)
    rows += [dict(player=p.player, role=p.role, overseas=str(p.nationality) != "India", team=None)
             for p in pool.itertuples()]
    df = pd.DataFrame(rows).drop_duplicates("player")
    df["key"], df["auction_year"] = df["player"].map(norm), YEAR
    return match_names(df)


def weighted_balls(season_w=None):
    season_w = season_w or SEASON_W
    d = pd.read_parquet(PROCESSED / "deliveries.parquet",
                        columns=["competition", "season", "phase", "batter_id", "bowler_id", "runs_batter",
                                 "runs_total", "wides", "noballs", "byes", "legbyes", "wicket_kind",
                                 "player_out_id", "match_id", "batting_team", "bowling_team"])
    d = d[d["season"].isin(season_w)].copy()
    comp = d["competition"].map(COMP_W).fillna(0.7)
    # Internationals against associate sides count far less than Test-nation T20Is.
    weak = d["competition"].eq("t20s") & ~(d["batting_team"].isin(FULL_MEMBERS) & d["bowling_team"].isin(FULL_MEMBERS))
    d["w"] = d["season"].map(season_w) * comp.where(~weak, 0.4)
    return d


def batting(d):
    legal = d["wides"].eq(0)
    out = d["player_out_id"].eq(d["batter_id"]) & d["wicket_kind"].notna() & ~d["wicket_kind"].isin(
        ["retired hurt", "retired not out"])
    x = pd.DataFrame({"id": d["batter_id"], "phase": d["phase"], "w": d["w"],
                      "balls": legal * d["w"], "runs": d["runs_batter"] * d["w"], "outs": out * d["w"],
                      "match": d["match_id"]})
    g = x.groupby("id").agg(balls=("balls", "sum"), runs=("runs", "sum"), outs=("outs", "sum"),
                            inns=("match", "nunique"))
    p = BAT_PRIOR
    g["sr"] = 100 * (g["runs"] + p["sr"] / 100 * p["k_balls"]) / (g["balls"] + p["k_balls"])
    g["avg"] = (g["runs"] + p["avg"] * p["k_outs"]) / (g["outs"] + p["k_outs"])
    g["bpi"] = g["balls"] / g["inns"].clip(lower=1)  # weighted balls per innings: top order bats longer
    ph = x.groupby(["id", "phase"])[["balls", "runs"]].sum().unstack("phase").fillna(0)
    for f in PHASES:
        b, r = ph[("balls", f)], ph[("runs", f)]
        g[f"sr_{f}"] = 100 * (r + p["sr"] / 100 * 40) / (b + 40)
    return g


def bowling(d):
    legal = d["wides"].eq(0) & d["noballs"].eq(0)
    conceded = d["runs_total"] - d["byes"] - d["legbyes"]
    wk = d["wicket_kind"].notna() & ~d["wicket_kind"].isin(
        ["run out", "retired hurt", "retired not out", "obstructing the field"])
    x = pd.DataFrame({"id": d["bowler_id"], "phase": d["phase"], "balls": legal * d["w"],
                      "runs": conceded * d["w"], "wkts": wk * d["w"], "raw": legal.astype(int),
                      "match": d["match_id"]})
    g = x.groupby("id").agg(balls=("balls", "sum"), runs=("runs", "sum"), wkts=("wkts", "sum"),
                            games=("match", "nunique"))
    p = BOWL_PRIOR
    g["econ"] = 6 * (g["runs"] + p["econ"] / 6 * p["k_balls"]) / (g["balls"] + p["k_balls"])
    g["bsr"] = (g["balls"] + p["sr"] * p["k_wkts"]) / (g["wkts"] + p["k_wkts"])
    ph = x.groupby(["id", "phase"])[["balls", "runs", "raw"]].sum().unstack("phase").fillna(0)
    tot = ph["raw"].sum(axis=1).clip(lower=1)
    for f in PHASES:
        b, r = ph[("balls", f)], ph[("runs", f)]
        g[f"econ_{f}"] = 6 * (r + p["econ"] / 6 * 40) / (b + 40)
        g[f"share_{f}"] = ph[("raw", f)] / tot
    g["raw_balls"] = ph["raw"].sum(axis=1)
    g["bpm"] = (g["raw_balls"] / g["games"].clip(lower=1)).clip(upper=24)  # frontline bowlers bowl 4 overs
    return g


def to_scale(score, ref):
    """Map a score to 0-100: the average regular player is 50, one spread (sd) better is 66."""
    return np.round(50 + 16 * (score - ref.mean()) / ref.std()).clip(1, 99)


def guess_type(r):
    if not np.isfinite(r.get("share_death", np.nan)) or r["raw_balls"] < 60:
        return None
    # Pacers bowl most of the last 4 overs and the new ball; spinners live in overs 7-15.
    return "pace" if r["share_death"] + 0.6 * r["share_pp"] >= 0.33 else "spin"


def rate_all(d):
    """Batting and bowling tables (one row per player id) with a 'rating' column, from weighted balls d."""
    bat, bowl = batting(d), bowling(d)
    regular_bat = bat[bat["balls"] >= 150]
    regular_bowl = bowl[bowl["balls"] >= 180]
    z = lambda s, ref: (s - ref.mean()) / ref.std()
    bat_score = lambda g: 0.55 * z(g["sr"], regular_bat["sr"]) + 0.30 * z(g["avg"], regular_bat["avg"]) \
        + 0.15 * z(g["bpi"].clip(upper=25), regular_bat["bpi"].clip(upper=25))
    # Economy judged against the overs a bowler is given: the powerplay and death cost more runs.
    phase_avg = {f: (regular_bowl[f"econ_{f}"] * regular_bowl[f"share_{f}"]).sum() / regular_bowl[f"share_{f}"].sum()
                 for f in PHASES}
    bowl["econ_adj"] = bowl["econ"] - sum(bowl[f"share_{f}"].fillna(1 / 3) * phase_avg[f] for f in PHASES) \
        + regular_bowl["econ"].mean()
    regular_bowl = bowl.loc[regular_bowl.index]
    bowl_score = lambda g: -0.5 * z(g["econ_adj"], regular_bowl["econ_adj"]) - 0.35 * z(g["bsr"], regular_bowl["bsr"]) \
        + 0.15 * z(g["bpm"], regular_bowl["bpm"])
    bat["score"], bowl["score"] = bat_score(bat), bowl_score(bowl)
    bat["rating"] = to_scale(bat["score"].values, bat.loc[regular_bat.index, "score"].values)
    bowl["rating"] = to_scale(bowl["score"].values, bowl.loc[regular_bowl.index, "score"].values)
    return bat, bowl


def main():
    ros = roster()
    bat, bowl = rate_all(weighted_balls())

    fix_f = RAW / f"season_{YEAR}" / "bowling_type.csv"
    fix = pd.read_csv(fix_f).set_index("player")["type"].to_dict() if fix_f.exists() else {}
    out, missing = {}, []
    for r in ros.itertuples():
        pid = r.player_id if isinstance(r.player_id, str) else None
        b = bat.loc[pid] if pid in bat.index else None
        w = bowl.loc[pid] if pid in bowl.index else None
        balls_bat = float(b["balls"]) if b is not None else 0.0
        balls_bowl = float(w["balls"]) if w is not None else 0.0
        # No recent data: a modest default, and the game marks the rating as a guess.
        bat_r = int(b["rating"]) if b is not None and balls_bat >= 30 else (10 if r.role == "bowler" else 25)
        bowl_r = int(w["rating"]) if w is not None and balls_bowl >= 60 else (25 if r.role != "batter" else 5)
        if r.role in ("batter", "keeper") and balls_bowl < 120:
            bowl_r = min(bowl_r, 15)  # part-timers don't count as bowling options
        btype = fix.get(r.player) or (guess_type(w) if w is not None else None)
        if r.role in ("bowler", "allrounder") and btype is None:
            missing.append(r.player)
        out[r.player] = {
            "id": pid, "role": r.role if isinstance(r.role, str) else None, "overseas": bool(r.overseas),
            "team": r.team if isinstance(r.team, str) else None,
            "bat": bat_r, "bowl": bowl_r, "bowl_type": btype if r.role in ("bowler", "allrounder") else None,
            "sr_pp": round(float(b["sr_pp"]), 1) if b is not None else None,
            "sr_death": round(float(b["sr_death"]), 1) if b is not None else None,
            "econ_pp": round(float(w["econ_pp"]), 2) if w is not None and balls_bowl >= 60 else None,
            "econ_mid": round(float(w["econ_mid"]), 2) if w is not None and balls_bowl >= 60 else None,
            "econ_death": round(float(w["econ_death"]), 2) if w is not None and balls_bowl >= 60 else None,
            "confidence": "high" if max(balls_bat, balls_bowl) >= 300 else
                          "medium" if max(balls_bat, balls_bowl) >= 80 else "low",
        }
    meta = {"season": YEAR, "window": sorted(SEASON_W), "note": "Ratings 0-100 = percentile among regular "
            "T20 players 2024-2026, weighted by recency and competition. Unofficial fan project."}
    GAME_DATA.mkdir(parents=True, exist_ok=True)
    (GAME_DATA / "player_ratings.json").write_text(
        json.dumps({"meta": meta, "players": out}, indent=1, ensure_ascii=False, allow_nan=False))
    df = pd.DataFrame(out).T
    print(f"{len(out)} players rated; low confidence {int((df['confidence'] == 'low').sum())}; "
          f"no bowling type {len(missing)}")
    if missing:
        print("  needs bowling type:", ", ".join(missing))
    print(df.sort_values("bat", ascending=False).head(12)[["role", "team", "bat", "bowl", "bowl_type"]])
    print(df.sort_values("bowl", ascending=False).head(12)[["role", "team", "bat", "bowl", "bowl_type"]])


if __name__ == "__main__":
    main()
