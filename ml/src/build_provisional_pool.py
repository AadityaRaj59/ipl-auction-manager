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
    out.to_csv(PROCESSED / "pool_2027_provisional.csv", index=False)
    print(f"{len(out)} released players; missing role {out['role'].isna().sum()}, nationality {out['nationality'].isna().sum()}")
    print(out[out["role"].isna() | out["nationality"].isna()].to_string())


if __name__ == "__main__":
    main()
