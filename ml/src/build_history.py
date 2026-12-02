"""History replay data for the game: the last three real IPL auctions, held out from model training.

For each auction: every sold player with the real buyer and price, plus the model's fair value
(the model was trained only on auctions up to 2023, so these are honest out-of-sample prices).
Each franchise gets what it really spent (plus a little slack), as many slots as it really filled
and as many overseas slots as it really used.

Writes game/public/data/history.json.
"""
import json

import pandas as pd

from common import AUCTION_DATES, GAME_DATA, MEGA_AUCTIONS, PROCESSED

SHORT = {"Chennai Super Kings": "CSK", "Delhi Capitals": "DC", "Gujarat Titans": "GT", "Kolkata Knight Riders": "KKR",
         "Lucknow Super Giants": "LSG", "Mumbai Indians": "MI", "Punjab Kings": "PBKS", "Rajasthan Royals": "RR",
         "Royal Challengers Bengaluru": "RCB", "Sunrisers Hyderabad": "SRH"}


def main():
    t = pd.read_csv(PROCESSED / "test_predictions.csv")
    a = pd.read_csv(PROCESSED / "auctions.csv")[["auction_year", "player", "overseas"]].rename(columns={"overseas": "os2"})
    t = t.merge(a.drop_duplicates(["auction_year", "player"]), on=["auction_year", "player"], how="left")
    t["overseas"] = t["overseas"].fillna(t["os2"]).fillna(0).astype(bool)
    out = []
    for year, g in t.groupby("auction_year"):
        date = pd.Timestamp(AUCTION_DATES[year])
        kind = "mega auction" if year in MEGA_AUCTIONS else "auction"
        teams = []
        for name, tg in g.groupby("team"):
            spent = int(tg.sold_price_lakh.sum())
            teams.append({"id": SHORT[name], "name": name, "spent_lakh": spent,
                          "purse_lakh": int(round(spent * 1.05 + 100, -1)),
                          "slots": int(len(tg)), "overseas_slots": int(tg.overseas.sum())})
        players = [{
            "player": r.player, "role": r.role, "overseas": bool(r.overseas),
            "base_lakh": float(r.base_price_lakh), "fair_value_lakh": float(r.pred_lgbm_lakh),
            "real_team": SHORT[r.team], "real_price_lakh": float(r.sold_price_lakh),
            "reasons": [x.strip() for x in str(r.reasons).split(";") if x.strip()][:4],
        } for r in g.sort_values("sold_price_lakh", ascending=False).itertuples()]
        out.append({"season": int(year), "label": f"IPL {year} {kind} ({date:%b %Y})", "date": str(date.date()),
                    "teams": sorted(teams, key=lambda x: x["id"]), "players": players})
    GAME_DATA.joinpath("history.json").write_text(json.dumps(
        {"note": "Real sold players and prices; fair values from the model trained on auctions up to 2023. Unofficial fan project.",
         "auctions": out}, ensure_ascii=False, allow_nan=False))
    for x in out:
        print(x["label"], len(x["players"]), "players", sum(tm["spent_lakh"] for tm in x["teams"]) / 100, "cr")


if __name__ == "__main__":
    main()
