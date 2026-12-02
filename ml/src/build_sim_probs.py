"""Brain 3, part 3: ball outcome odds for the season simulator.

For every ball in IPL 2024-2026 we know the batter's and bowler's rating band and the phase. The share
of dots, 1s, 2s, 3s, 4s, 6s, wickets, wides and no-balls in each (batting band x bowling band x phase)
cell becomes sim_probs.json. The game's simulator draws each ball from the right cell.

Also writes the inputs for checking the simulator on real seasons (2025 and 2026): each team's most-used
XI rated ONLY on matches before that season, and the real league table.

Outputs: game/public/data/sim_probs.json, ml/models/sim_check_seasons.json
"""
import json

import numpy as np
import pandas as pd

from build_ratings import rate_all, weighted_balls
from common import GAME_DATA, MODELS, PROCESSED

BANDS = [35, 50, 65, 80]          # rating cut points -> 5 bands (0..4)
OUTCOMES = ["W", "0", "1", "2", "3", "4", "6", "wd", "nb"]
PHASES = ["pp", "mid", "death"]
PRIOR = 150                        # balls of phase-average evidence mixed into every cell
TABLE_SEASONS = (2024, 2025, 2026)  # the impact-player era: scoring is higher than before


def band(r):
    return int(np.searchsorted(BANDS, r, side="right"))


def outcome(d):
    o = pd.Series("0", index=d.index)
    legal_runs = d["runs_total"].clip(upper=6).replace(5, 4)
    o = legal_runs.astype(int).astype(str)
    o[d["wides"] > 0] = "wd"
    o[d["noballs"] > 0] = "nb"
    o[d["wicket_kind"].notna() & ~d["wicket_kind"].isin(["retired hurt", "retired not out"])] = "W"
    return o


def ratings_for(seasons):
    w = {s: wt for s, wt in zip(sorted(seasons, reverse=True), (1.0, 0.75, 0.5))}
    bat, bowl = rate_all(weighted_balls(w))
    # Too little evidence: treat as an average-ish player of the band below the middle.
    return (bat["rating"].where(bat["balls"] >= 30, 40), bowl["rating"].where(bowl["balls"] >= 60, 35))


def build_table():
    d = pd.read_parquet(PROCESSED / "deliveries.parquet")
    d = d[d["is_ipl"] & d["season"].isin(TABLE_SEASONS)].copy()
    bat_r, bowl_r = ratings_for((2024, 2025, 2026))
    d["bb"] = d["batter_id"].map(bat_r).fillna(30).map(band)
    d["wb"] = d["bowler_id"].map(bowl_r).fillna(30).map(band)
    d["o"] = outcome(d)
    phase_dist = d.groupby("phase")["o"].value_counts(normalize=True).unstack().reindex(columns=OUTCOMES).fillna(0)
    cnt = d.groupby(["phase", "bb", "wb"])["o"].value_counts().unstack().reindex(columns=OUTCOMES).fillna(0)
    table = {}
    for ph in PHASES:
        cells = []
        for bb in range(len(BANDS) + 1):
            row = []
            for wb in range(len(BANDS) + 1):
                c = cnt.loc[(ph, bb, wb)] if (ph, bb, wb) in cnt.index else pd.Series(0, index=OUTCOMES)
                p = (c + PRIOR * phase_dist.loc[ph]) / (c.sum() + PRIOR)
                row.append([round(float(x), 5) for x in p[OUTCOMES]])
            cells.append(row)
        table[ph] = cells
    # Sanity numbers for the README: runs per over by phase in the real data vs the table's average.
    rpo = d.groupby("phase").apply(lambda g: 6 * g["runs_total"].sum() / (g["wides"].eq(0) & g["noballs"].eq(0)).sum())
    return table, {k: round(float(v), 2) for k, v in rpo.items()}, int(len(d))


def season_check(season):
    """Each team's most-used XI in `season`, rated on the 3 seasons before it, and the real league table."""
    d = pd.read_parquet(PROCESSED / "deliveries.parquet",
                        columns=["match_id", "season", "date", "innings", "batting_team", "bowling_team", "batter_id",
                                 "bowler_id", "runs_total", "is_ipl"])
    d = d[d["is_ipl"] & d["season"].eq(season)]
    pm = pd.read_parquet(PROCESSED / "player_matches.parquet", columns=["match_id", "player_id", "is_ipl", "season"])
    pm = pm[pm["is_ipl"] & pm["season"].eq(season)]
    # Which team each player played for: the side he batted or bowled for.
    side = pd.concat([d[["match_id", "batter_id", "batting_team"]].set_axis(["match_id", "pid", "team"], axis=1),
                      d[["match_id", "bowler_id", "bowling_team"]].set_axis(["match_id", "pid", "team"], axis=1)])
    side = side.drop_duplicates()
    # Players who neither batted nor bowled are missing; good enough for a most-used XI.
    use = side.groupby(["team", "pid"])["match_id"].nunique().rename("games").reset_index()
    bat_r, bowl_r = ratings_for((season - 3, season - 2, season - 1))
    players = pd.read_csv(PROCESSED / "players.csv").set_index("player_id")
    teams = {}
    for team, g in use.groupby("team"):
        xi = g.sort_values("games", ascending=False).head(11)
        teams[team] = [{"name": players.loc[p, "name"] if p in players.index else p,
                        "bat": int(bat_r.get(p, 40)) if pd.notna(bat_r.get(p, np.nan)) else 40,
                        "bowl": int(bowl_r.get(p, 35)) if pd.notna(bowl_r.get(p, np.nan)) else 35,
                        "overseas": bool(players.loc[p, "t20i_team"] not in ("India", np.nan)
                                         and isinstance(players.loc[p, "t20i_team"], str)) if p in players.index else False}
                       for p in xi["pid"]]
    # Real league table: winner = more runs (no-results and super overs are rare; ties count half each).
    tot = d.groupby(["match_id", "date", "innings", "batting_team"])["runs_total"].sum().reset_index()
    tot = tot[tot["innings"] <= 2]
    matches = sorted(tot["match_id"].unique(), key=lambda m: tot.loc[tot["match_id"] == m, "date"].iloc[0])
    league = matches[:-4]  # the last four games are the playoffs
    pts = {t: 0.0 for t in teams}
    for m in league:
        g = tot[tot["match_id"] == m]
        if len(g) < 2:
            continue  # no result
        a, b = g.iloc[0], g.iloc[1]
        if a["runs_total"] == b["runs_total"]:
            pts[a["batting_team"]] += 1; pts[b["batting_team"]] += 1
        else:
            pts[(a if a["runs_total"] > b["runs_total"] else b)["batting_team"]] += 2
    return {"season": season, "teams": teams, "actual_points": pts, "league_games": len(league)}


def main():
    table, rpo, n = build_table()
    out = {"bands": BANDS, "outcomes": OUTCOMES, "phases": PHASES, "table": table,
           "meta": {"source": "Cricsheet IPL balls 2024-2026", "balls": n, "real_runs_per_over": rpo}}
    GAME_DATA.mkdir(parents=True, exist_ok=True)
    (GAME_DATA / "sim_probs.json").write_text(json.dumps(out, separators=(",", ":")))
    checks = [season_check(s) for s in (2025, 2026)]
    MODELS.mkdir(parents=True, exist_ok=True)
    (MODELS / "sim_check_seasons.json").write_text(json.dumps(checks, indent=1))
    print(f"sim_probs.json from {n:,} balls; real runs per over {rpo}")
    for c in checks:
        print(c["season"], c["league_games"], "league games;", sorted(c["actual_points"].items(), key=lambda x: -x[1]))


if __name__ == "__main__":
    main()
