"""Parse Cricsheet JSON zips into clean tables.

Outputs (data/processed/):
  deliveries.parquet      one row per ball (men's T20 only, super overs dropped)
  player_matches.parquet  one row per player per match (batting + bowling aggregates)
  player_seasons.csv      one row per player x season x scope (scope = ipl | t20)
  players.csv             one row per player (Cricsheet id, name, first/last match, T20I debut)

Usage: python ml/src/build_dataset.py
"""
import json
import zipfile

import numpy as np
import pandas as pd

from common import CRICSHEET_RAW, PROCESSED, phase_of

# Cricsheet renamed the men's T20I zip to t20s_male_json.zip; keep the short code downstream.
COMP_ALIASES = {"t20s_male": "t20s"}
NON_BOWLER_WICKETS = {"run out", "retired hurt", "retired out", "obstructing the field", "retired not out"}


def iter_matches():
    for zpath in sorted(CRICSHEET_RAW.glob("*_json.zip")):
        comp = zpath.name.replace("_json.zip", "")
        comp = COMP_ALIASES.get(comp, comp)
        with zipfile.ZipFile(zpath) as z:
            for name in z.namelist():
                if not name.endswith(".json"):
                    continue
                yield comp, name[:-5], json.loads(z.read(name))


def parse():
    rows = []
    seen = set()
    for comp, mid, m in iter_matches():
        info = m.get("info", {})
        if info.get("gender", "male") != "male" or info.get("match_type") not in ("T20", "IT20"):
            continue
        if mid in seen:  # same match can appear in two zips
            continue
        seen.add(mid)
        reg = info.get("registry", {}).get("people", {})
        date = info["dates"][0]
        event = info.get("event", {}).get("name", comp)
        teams = info.get("teams", ["", ""])
        for inn_no, inn in enumerate(m.get("innings", []), start=1):
            if inn.get("super_over"):
                continue
            bat_team = inn.get("team")
            bowl_team = next((t for t in teams if t != bat_team), "")
            for ov in inn.get("overs", []):
                o = ov["over"]
                for b_no, d in enumerate(ov["deliveries"], start=1):
                    ex = d.get("extras", {})
                    w = (d.get("wickets") or [{}])[0]
                    rows.append((
                        mid, comp, event, date, inn_no, bat_team, bowl_team, o, b_no,
                        d["batter"], reg.get(d["batter"]), d["bowler"], reg.get(d["bowler"]),
                        d["runs"]["batter"], d["runs"]["extras"], d["runs"]["total"],
                        ex.get("wides", 0), ex.get("noballs", 0), ex.get("byes", 0), ex.get("legbyes", 0),
                        w.get("kind"), w.get("player_out"), reg.get(w.get("player_out")),
                    ))
    cols = ["match_id", "competition", "event", "date", "innings", "batting_team", "bowling_team",
            "over", "ball", "batter", "batter_id", "bowler", "bowler_id", "runs_batter", "runs_extras",
            "runs_total", "wides", "noballs", "byes", "legbyes", "wicket_kind", "player_out", "player_out_id"]
    df = pd.DataFrame(rows, columns=cols)
    df["date"] = pd.to_datetime(df["date"])
    df["season"] = df["date"].dt.year
    df["phase"] = df["over"].map(phase_of)
    df["is_ipl"] = df["competition"].eq("ipl")
    return df


def player_matches(d):
    d = d.copy()
    d["legal_bat"] = d["wides"].eq(0)
    d["legal_bowl"] = d["wides"].eq(0) & d["noballs"].eq(0)
    d["bowl_runs"] = d["runs_batter"] + d["wides"] + d["noballs"]
    d["bowl_wkt"] = d["wicket_kind"].notna() & ~d["wicket_kind"].isin(NON_BOWLER_WICKETS)
    d["dot"] = d["legal_bowl"] & d["bowl_runs"].eq(0)
    d["four"] = d["runs_batter"].eq(4)
    d["six"] = d["runs_batter"].eq(6)
    keys = ["match_id", "competition", "date", "season", "is_ipl"]

    bat = d.assign(balls=d["legal_bat"].astype(int))
    g = bat.groupby(keys + ["batter_id"])
    b = g.agg(bat_runs=("runs_batter", "sum"), bat_balls=("balls", "sum"),
              fours=("four", "sum"), sixes=("six", "sum")).reset_index()
    for ph in ("pp", "mid", "death"):
        s = bat[bat["phase"] == ph].groupby(keys + ["batter_id"]).agg(
            **{f"bat_runs_{ph}": ("runs_batter", "sum"), f"bat_balls_{ph}": ("balls", "sum")}).reset_index()
        b = b.merge(s, on=keys + ["batter_id"], how="left")
    outs = d[d["player_out_id"].notna()].groupby(keys + ["player_out_id"]).size().rename("outs").reset_index()
    b = b.merge(outs.rename(columns={"player_out_id": "batter_id"}), on=keys + ["batter_id"], how="left")
    b = b.rename(columns={"batter_id": "player_id"})

    bw = d.assign(balls=d["legal_bowl"].astype(int))
    g = bw.groupby(keys + ["bowler_id"])
    w = g.agg(bowl_balls=("balls", "sum"), bowl_runs=("bowl_runs", "sum"),
              wickets=("bowl_wkt", "sum"), dots=("dot", "sum")).reset_index()
    for ph in ("pp", "mid", "death"):
        s = bw[bw["phase"] == ph].groupby(keys + ["bowler_id"]).agg(
            **{f"bowl_balls_{ph}": ("balls", "sum"), f"bowl_runs_{ph}": ("bowl_runs", "sum"),
               f"wkts_{ph}": ("bowl_wkt", "sum")}).reset_index()
        w = w.merge(s, on=keys + ["bowler_id"], how="left")
    w = w.rename(columns={"bowler_id": "player_id"})

    pm = b.merge(w, on=keys + ["player_id"], how="outer").fillna(
        {c: 0 for c in set(b.columns) | set(w.columns) if c not in keys + ["player_id"]})
    pm = pm[pm["player_id"].notna()]
    num = [c for c in pm.columns if c not in keys + ["player_id"]]
    pm[num] = pm[num].astype(int)
    return pm


def add_rates(df):
    """Derived rates on any aggregated stat table. Safe against divide-by-zero."""
    def div(a, b, k=1.0):
        return np.where(df[b] > 0, k * df[a] / df[b].replace(0, np.nan), np.nan)
    df["bat_sr"] = div("bat_runs", "bat_balls", 100)
    df["bat_avg"] = np.where(df["outs"] > 0, df["bat_runs"] / df["outs"].replace(0, np.nan), df["bat_runs"])
    df["boundary_pct"] = div("fours", "bat_balls", 100) + np.nan_to_num(div("sixes", "bat_balls", 100))
    df["econ"] = div("bowl_runs", "bowl_balls", 6)
    df["dot_pct"] = div("dots", "bowl_balls", 100)
    df["bowl_sr"] = np.where(df["wickets"] > 0, df["bowl_balls"] / df["wickets"].replace(0, np.nan), np.nan)
    for ph in ("pp", "mid", "death"):
        df[f"bat_sr_{ph}"] = div(f"bat_runs_{ph}", f"bat_balls_{ph}", 100)
        df[f"econ_{ph}"] = div(f"bowl_runs_{ph}", f"bowl_balls_{ph}", 6)
    return df


STAT_COLS = None


def player_seasons(pm):
    num = [c for c in pm.columns if c not in ("match_id", "competition", "date", "season", "is_ipl", "player_id")]
    out = []
    for scope, sub in (("t20", pm), ("ipl", pm[pm["is_ipl"]])):
        g = sub.groupby(["player_id", "season"])
        s = g[num].sum()
        s["matches"] = g.size()
        s = s.reset_index()
        s["scope"] = scope
        out.append(s)
    ps = add_rates(pd.concat(out, ignore_index=True))
    return ps


def players_table(d, pm):
    people = pd.read_csv(CRICSHEET_RAW / "people.csv") if (CRICSHEET_RAW / "people.csv").exists() else None
    names = pd.concat([
        d[["batter_id", "batter"]].set_axis(["player_id", "name"], axis=1),
        d[["bowler_id", "bowler"]].set_axis(["player_id", "name"], axis=1),
    ]).dropna().value_counts().reset_index().drop_duplicates("player_id")[["player_id", "name"]]
    span = pm.groupby("player_id").agg(first_match=("date", "min"), last_match=("date", "max"),
                                       t20_matches=("match_id", "nunique"))
    ipl = pm[pm["is_ipl"]].groupby("player_id").agg(ipl_matches=("match_id", "nunique"),
                                                   ipl_debut=("date", "min"))
    t20i = pm[pm["competition"] == "t20s"].groupby("player_id").agg(t20i_debut=("date", "min"),
                                                                   t20i_matches=("match_id", "nunique"))
    # Country inferred from Cricsheet: the side a player most often appeared for in T20Is, and
    # whether they played India's domestic T20 (Syed Mushtaq Ali). Used to fill missing nationality.
    side = pd.concat([
        d[["competition", "batter_id", "batting_team"]].set_axis(["competition", "player_id", "team"], axis=1),
        d[["competition", "bowler_id", "bowling_team"]].set_axis(["competition", "player_id", "team"], axis=1),
    ])
    t20i_team = (side[side["competition"] == "t20s"].groupby("player_id")["team"]
                 .agg(lambda s: s.value_counts().index[0]).rename("t20i_team"))
    sma = side[side["competition"] == "sma"].groupby("player_id").size().gt(0).rename("played_sma")
    p = names.set_index("player_id").join([span, ipl, t20i, t20i_team, sma]).reset_index()
    p["played_sma"] = p["played_sma"].fillna(False).astype(bool)
    if people is not None:
        p = p.merge(people.rename(columns={"identifier": "player_id", "name": "register_name"}),
                    on="player_id", how="left")
    p[["ipl_matches", "t20i_matches"]] = p[["ipl_matches", "t20i_matches"]].fillna(0).astype(int)
    return p


def main():
    PROCESSED.mkdir(parents=True, exist_ok=True)
    print("parsing Cricsheet zips ...")
    d = parse()
    print(f"deliveries: {len(d):,} balls, {d['match_id'].nunique():,} matches, "
          f"{d['season'].min()}-{d['season'].max()}")
    print(d.groupby("competition")["match_id"].nunique().to_string())
    d.to_parquet(PROCESSED / "deliveries.parquet", index=False)

    pm = player_matches(d)
    pm.to_parquet(PROCESSED / "player_matches.parquet", index=False)

    ps = player_seasons(pm)
    ps.round(3).to_csv(PROCESSED / "player_seasons.csv", index=False)

    players = players_table(d, pm)
    players.to_csv(PROCESSED / "players.csv", index=False)

    # Data check: per-player totals must equal the raw deliveries.
    ipl = d[d["is_ipl"]]
    raw_runs = ipl.groupby("batter_id")["runs_batter"].sum()
    tab_runs = ps[ps["scope"] == "ipl"].groupby("player_id")["bat_runs"].sum()
    assert raw_runs.sub(tab_runs, fill_value=0).abs().max() == 0, "runs mismatch vs deliveries"
    print(f"player_seasons: {len(ps):,} rows; players: {len(players):,}; checks passed")


if __name__ == "__main__":
    main()
