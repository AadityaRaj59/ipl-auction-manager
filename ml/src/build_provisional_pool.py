"""PROVISIONAL 2027 pool: the players franchises released before the 17 Nov 2026 deadline.

Used for demos and early predictions until BCCI publishes the official auction list (which also
has new registrations). Base prices here are ESTIMATED from each player's last IPL price, because
players choose their own base price when they register.

Input:  data/raw/season_2027/released_2027.txt (Sportskeeda, 17 Nov 2026), auctions.csv, players.csv
Output: data/processed/pool_2027_provisional.csv
"""
import numpy as np
import pandas as pd

from build_auctions import norm
from common import PROCESSED, RAW

# Hand-filled for players with no IPL auction history in our data (replacement signings).
MANUAL = {
    "Richard Gleeson": ("bowler", "England"), "Connor Esterhuizen": ("keeper", "South Africa"),
    "Blessing Muzarabani": ("bowler", "Zimbabwe"), "Luvinith Sisodia": ("keeper", "India"),
    "Dishan Madushanka": ("bowler", "Sri Lanka"), "David Payne": ("bowler", "England"),
    "Mitchell Owen": ("allrounder", "Australia"), "George Linde": ("allrounder", "South Africa"),
    "Abishek Porel": ("keeper", "India"), "Sahil Parakh": ("batter", "India"),
    "Rehan Ahmed": ("allrounder", "England"), "Keshav Maharaj": ("bowler", "South Africa"),
    "Mohammed Izhar": ("bowler", "India"), "Krish Bhagat": ("allrounder", "India"),
    "Dian Forrester": ("allrounder", "South Africa"), "AM Ghazanfar": ("bowler", "Afghanistan"),
}
BANDS = [200, 150, 100, 75, 50, 30]


def stat_role(pid, pm):
    p = pm[pm["player_id"] == pid]
    if p.empty:
        return np.nan
    runs, overs = p["bat_runs"].sum() / len(p), p["bowl_balls"].sum() / 6 / len(p)
    if overs >= 2.5 and runs >= 15:
        return "allrounder"
    return "bowler" if overs >= 2.5 else "batter"


# Players who have said they are done with the IPL, or skipped the last auction to play elsewhere.
# Kept out of the likely-registrant list until the official pool says otherwise.
NOT_EXPECTED = {"Andre Russell", "MS Dhoni", "Faf du Plessis", "Moeen Ali", "Glenn Maxwell", "Dwayne Bravo",
                "Kieron Pollard", "Dinesh Karthik", "Ravichandran Ashwin", "Chris Gayle", "Shikhar Dhawan",
                "Piyush Chawla", "Amit Mishra", "Wriddhiman Saha", "Ishant Sharma",
                # veterans of 40+ or Test-only players who have not entered recent IPL auctions
                "Imran Tahir", "Peter Siddle", "Usman Khawaja", "James Anderson",
                # two-season IPL ban after pulling out of the 2025 season
                "Harry Brook"}
# Pakistan players have not been part of IPL auctions since 2009, so they are left out.
FULL_MEMBERS = {"Australia", "England", "New Zealand", "South Africa", "Sri Lanka", "West Indies",
                "Bangladesh", "Afghanistan", "Ireland", "Zimbabwe"}
N_INDIAN, N_OVERSEAS = 90, 60


def full_names():
    """Best display name per Cricsheet id: an IPL auction name, else the longest full-name variant."""
    a = pd.read_csv(PROCESSED / "auctions.csv").dropna(subset=["player_id"]).sort_values("auction_year")
    best = dict(zip(a["player_id"], a["player"]))
    n = pd.concat([pd.read_csv(RAW / "cricsheet" / "names.csv"),
                   pd.read_csv(RAW / "cricsheet" / "people.csv")[["identifier", "name"]]])
    n = n[~n["name"].str.contains(r"[()0-9]")]
    # "A Kumar" or "AK Kumar" is initials; a full name has a first word longer than 2 letters.
    n = n[n["name"].str.split().map(lambda w: len(w) >= 2 and len(w[0]) > 2 and not w[0].isupper())]
    n = n.assign(L=n["name"].str.len()).sort_values("L")
    for pid, name in zip(n["identifier"], n["name"]):
        best.setdefault(pid, name)
    return best


def likely_registrants(released):
    """Real cricketers likely to enter the 2027 auction who are in no squad and not on the release list.

    Indian: played the 2026-27 Syed Mushtaq Ali Trophy (so active and eligible), best ratings first.
    Overseas: Test-nation internationals active in T20 cricket in 2026, best ratings first.
    """
    import json
    from build_auctions import match_names
    from build_ratings import batting, bowling, weighted_balls

    teams = json.loads((PROCESSED / "teams_2027.json").read_text())["teams"]
    taken = pd.DataFrame({"player": [r["player"] for t in teams for r in t["retained"]] + list(released["player"])})
    taken["key"], taken["auction_year"], taken["overseas"] = taken["player"].map(norm), 2027, np.nan
    taken_ids = set(match_names(taken)["player_id"].dropna())

    players = pd.read_csv(PROCESSED / "players.csv", parse_dates=["last_match"]).set_index("player_id")
    pm = pd.read_parquet(PROCESSED / "player_matches.parquet", columns=["player_id", "competition", "season", "date"])
    # Active in Indian cricket: the 2026-27 Syed Mushtaq Ali Trophy or the last two IPL seasons.
    # Indian = has played the Syed Mushtaq Ali Trophy (domestic Indian T20) at some point.
    smat_ever = set(pm.loc[pm["competition"] == "sma", "player_id"])
    smat_now = smat_ever & set(pm.loc[((pm["competition"] == "sma") & (pm["date"] >= "2026-10-01"))
                                      | ((pm["competition"] == "ipl") & (pm["season"] >= 2025)), "player_id"])
    # Overseas: active in 2026 in internationals or a top franchise league, and not a veteran of 2008 or before.
    top = pm["competition"].isin(["t20s", "ipl", "sat", "bbl", "ilt", "mlc", "psl"])
    active_2026 = set(pm.loc[top & (pm["date"] >= "2026-01-01"), "player_id"])
    veteran = set(players.index[pd.to_datetime(players["first_match"]) < "2009-01-01"])

    d = weighted_balls()
    bat, bowl = batting(d), bowling(d)
    rb, rw = bat[bat["balls"] >= 150], bowl[bowl["balls"] >= 180]
    z = lambda s, ref: (s - ref.mean()) / ref.std()
    bat_r = (50 + 16 * (0.55 * z(bat["sr"], rb["sr"]) + 0.30 * z(bat["avg"], rb["avg"])
                        + 0.15 * z(bat["bpi"].clip(upper=25), rb["bpi"].clip(upper=25)))).where(bat["balls"] >= 60)
    bowl_r = (50 + 16 * (-0.6 * z(bowl["econ"], rw["econ"]) - 0.4 * z(bowl["bsr"], rw["bsr"]))).where(bowl["balls"] >= 90)
    score = pd.concat([bat_r.rename("bat"), bowl_r.rename("bowl")], axis=1)
    score["best"] = score[["bat", "bowl"]].max(axis=1) + 0.3 * score[["bat", "bowl"]].min(axis=1).fillna(0)
    score = score.dropna(subset=["best"]).join(players[["t20i_team", "ipl_matches", "first_match"]], how="left")

    names = full_names()
    pmm = pd.read_parquet(PROCESSED / "player_matches.parquet")
    pmm = pmm[pmm["date"] >= "2024-01-01"]
    score = score[~score.index.isin(taken_ids) & score.index.isin(names.keys())]
    score["player"] = score.index.map(names)
    score = score[~score["player"].isin(NOT_EXPECTED)]
    indian = score[score.index.isin(smat_now) & (score["t20i_team"].isna() | score["t20i_team"].eq("India"))]
    overseas = score[score["t20i_team"].isin(FULL_MEMBERS) & score.index.isin(active_2026) & ~score.index.isin(veteran)]
    rows = []
    for grp, n, nat in ((indian, N_INDIAN, None), (overseas, N_OVERSEAS, "overseas")):
        for pid, r in grp.sort_values("best", ascending=False).head(n).iterrows():
            b = r["best"]
            if nat:
                base = 200 if b >= 90 else 150 if b >= 82 else 100 if b >= 72 else 75
            else:
                base = (75 if b >= 75 else 50 if b >= 65 else 30) if r["ipl_matches"] >= 10 else 30
            rows.append({"player": r["player"], "player_id": pid, "base_price_lakh": base,
                         "role": stat_role(pid, pmm), "nationality": r["t20i_team"] if nat else "India",
                         "released_by": None, "last_ipl_price_lakh": np.nan, "base_is_estimate": True,
                         "source": "likely_overseas" if nat else "likely_domestic"})
    return pd.DataFrame(rows)


def main():
    a = pd.read_csv(PROCESSED / "auctions.csv")
    a["key"] = a["player"].map(norm)
    players = pd.read_csv(PROCESSED / "players.csv").set_index("player_id")
    pm = pd.read_parquet(PROCESSED / "player_matches.parquet")
    names = pd.read_csv(PROCESSED / "auctions.csv")  # noqa: F841 (kept for clarity)
    rows = []
    for line in (RAW / "season_2027" / "released_2027.txt").read_text().splitlines():
        team, plist = line.split(": ")
        for n in plist.split(", "):
            h = a[a["key"] == norm(n)].sort_values("auction_year")
            last = h.iloc[-1] if len(h) else None
            price = np.nan
            if last is not None:
                price = last["sold_price_lakh"] if last["status"] == "sold" else last["base_price_lakh"]
            base = next((b for b in BANDS if not pd.isna(price) and price >= b), None)
            role = last["role"] if last is not None and isinstance(last["role"], str) else np.nan
            nat = np.nan if last is None or pd.isna(last["overseas"]) else ("India" if last["overseas"] == 0 else "Overseas")
            if n in MANUAL:
                role, nat = MANUAL[n]
            if pd.isna(role) and last is not None and isinstance(last["player_id"], str):
                role = stat_role(last["player_id"], pm)
            if pd.isna(nat) and last is not None and isinstance(last["player_id"], str) and last["player_id"] in players.index:
                t = players.loc[last["player_id"], "t20i_team"]
                nat = "India" if t == "India" or pd.isna(t) else t
            rows.append({"player": n, "base_price_lakh": base, "role": role, "nationality": nat,
                         "released_by": team, "last_ipl_price_lakh": price, "base_is_estimate": True})
    out = pd.DataFrame(rows)
    # No IPL price to go on: overseas internationals rarely register below 75 L, domestic players at 30 L.
    out["base_price_lakh"] = out["base_price_lakh"].fillna(
        out["nationality"].map(lambda n: 30 if n in ("India", None) or pd.isna(n) else 75)).astype(int)
    # No T20 data anywhere: an uncapped Indian domestic player is the likeliest case.
    out["nationality"] = out["nationality"].fillna("India")
    out["role"] = out["role"].fillna("allrounder")
    out["source"] = "released"
    out = pd.concat([out, likely_registrants(out)], ignore_index=True)
    out.to_csv(PROCESSED / "pool_2027_provisional.csv", index=False)
    print(out["source"].value_counts().to_string())
    print(f"{len(out)} released players; missing role {out['role'].isna().sum()}, nationality {out['nationality'].isna().sum()}")
    print(out[out["role"].isna() | out["nationality"].isna()].to_string())


if __name__ == "__main__":
    main()
