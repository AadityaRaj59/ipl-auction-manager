"""Turn auctions.csv + player_matches.parquet into one model-ready row per auction entry.

Every stat is computed only from matches played BEFORE that auction's date, so the
model never sees the future. Unmatched players keep NaN stats (LightGBM handles it)
and has_t20_data = 0.
"""
import numpy as np
import pandas as pd

from common import AUCTION_DATES, MEGA_AUCTIONS, PROCESSED

# Per-team salary cap (crore) by season. 2008-2023 approximate; 2027 = 130 cr, implied by
# retained salaries + reported remaining purse (Sportskeeda, 17 Nov 2026) for 6 of 10 teams.
PURSE_CR = {2008: 20, 2009: 20, 2010: 20, 2011: 40, 2012: 42, 2013: 50, 2014: 60, 2015: 63,
            2016: 66, 2017: 66, 2018: 80, 2019: 82, 2020: 85, 2021: 85, 2022: 90, 2023: 95,
            2024: 100, 2025: 120, 2026: 120, 2027: 130}

SUM_COLS = ["bat_runs", "bat_balls", "fours", "sixes", "outs", "bowl_balls", "bowl_runs", "wickets", "dots",
            "bat_runs_pp", "bat_balls_pp", "bat_runs_death", "bat_balls_death",
            "bowl_balls_pp", "bowl_runs_pp", "bowl_balls_death", "bowl_runs_death"]


def _agg(pm, prefix):
    g = pm.groupby("player_id")
    s = g[SUM_COLS].sum()
    s["matches"] = g["match_id"].nunique()
    r = pd.DataFrame(index=s.index)
    r[f"{prefix}matches"] = s["matches"]
    r[f"{prefix}runs_pm"] = s["bat_runs"] / s["matches"]
    r[f"{prefix}bat_sr"] = 100 * s["bat_runs"] / s["bat_balls"].where(s["bat_balls"] >= 30)
    r[f"{prefix}bat_avg"] = s["bat_runs"] / s["outs"].clip(lower=1)
    r[f"{prefix}boundary_pct"] = 100 * (s["fours"] + s["sixes"]) / s["bat_balls"].where(s["bat_balls"] >= 30)
    r[f"{prefix}wkts_pm"] = s["wickets"] / s["matches"]
    r[f"{prefix}overs_pm"] = s["bowl_balls"] / 6 / s["matches"]
    r[f"{prefix}econ"] = 6 * s["bowl_runs"] / s["bowl_balls"].where(s["bowl_balls"] >= 60)
    r[f"{prefix}dot_pct"] = 100 * s["dots"] / s["bowl_balls"].where(s["bowl_balls"] >= 60)
    r[f"{prefix}sr_pp"] = 100 * s["bat_runs_pp"] / s["bat_balls_pp"].where(s["bat_balls_pp"] >= 30)
    r[f"{prefix}sr_death"] = 100 * s["bat_runs_death"] / s["bat_balls_death"].where(s["bat_balls_death"] >= 20)
    r[f"{prefix}econ_pp"] = 6 * s["bowl_runs_pp"] / s["bowl_balls_pp"].where(s["bowl_balls_pp"] >= 30)
    r[f"{prefix}econ_death"] = 6 * s["bowl_runs_death"] / s["bowl_balls_death"].where(s["bowl_balls_death"] >= 30)
    return r


def stats_as_of(pm, cutoff):
    cutoff = pd.Timestamp(cutoff)
    past = pm[pm["date"] < cutoff]
    rec = past[past["date"] >= cutoff - pd.Timedelta(days=730)]
    last = past.groupby("player_id")["date"].agg(["min", "max"])
    out = _agg(past, "car_").join(_agg(past[past["is_ipl"]], "ipl_"), how="left")
    out = out.join(_agg(rec, "rec_"), how="left").join(
        _agg(rec[rec["is_ipl"]], "recipl_")[["recipl_matches", "recipl_runs_pm", "recipl_wkts_pm"]], how="left")
    out["years_active"] = (cutoff - last["min"]).dt.days / 365.25
    out["days_since_last"] = (cutoff - last["max"]).dt.days
    t20i = past[past["competition"] == "t20s"].groupby("player_id")["match_id"].nunique()
    out["t20i_matches"] = t20i.reindex(out.index).fillna(0)
    for c in ("ipl_matches", "rec_matches", "recipl_matches"):
        out[c] = out[c].fillna(0)
    return out


def build_features(auctions, pm):
    a = auctions.copy()
    frames = []
    for yr, grp in a.groupby("auction_year"):
        st = stats_as_of(pm, AUCTION_DATES[yr])
        frames.append(grp.join(st, on="player_id"))
    f = pd.concat(frames).sort_index()
    f["has_t20_data"] = f["car_matches"].notna().astype(int)
    f["capped"] = (f["t20i_matches"].fillna(0) > 0).astype(int)
    f["log_base"] = np.log(f["base_price_lakh"].clip(lower=5))
    f["is_mega"] = f["auction_year"].isin(MEGA_AUCTIONS).astype(int)
    f["purse_cr"] = f["auction_year"].map(PURSE_CR)
    f["base_to_purse"] = f["base_price_lakh"] / (f["purse_cr"] * 100)
    # Previous auction outcome for the same player (strictly earlier years).
    f["pkey"] = f["player_id"].fillna("name:" + f["player"].str.lower())
    f = f.sort_values(["pkey", "auction_year"])
    sold_price = f["sold_price_lakh"].where(f["status"] == "sold")
    f["prev_sold_lakh"] = sold_price.groupby(f["pkey"]).transform(lambda s: s.ffill().shift(1))
    f["prev_auctions"] = f.groupby("pkey").cumcount()
    f["prev_unsold"] = (f["status"].eq("unsold")).groupby(f["pkey"]).transform(lambda s: s.shift(1)).fillna(False).astype(int)
    f["log_prev_sold"] = np.log(f["prev_sold_lakh"])
    f["prev_sold_to_purse"] = f["prev_sold_lakh"] / (f["purse_cr"] * 100)
    # Role scarcity: share of this auction's pool in the same role (lower = scarcer).
    f["role_share"] = f.groupby("auction_year")["role"].transform(lambda s: s.map(s.value_counts(normalize=True)))
    f["pool_size"] = f.groupby("auction_year")["player"].transform("size")
    for r in ("batter", "bowler", "allrounder", "keeper"):
        f[f"role_{r}"] = (f["role"] == r).astype(int)
    return f.sort_index()


FEATURES = [
    "log_base", "base_to_purse", "overseas", "capped", "is_mega", "purse_cr", "pool_size", "role_share",
    "role_batter", "role_bowler", "role_allrounder", "role_keeper",
    "log_prev_sold", "prev_sold_to_purse", "prev_auctions", "prev_unsold",
    "has_t20_data", "years_active", "days_since_last", "t20i_matches",
    "car_matches", "car_runs_pm", "car_bat_sr", "car_bat_avg", "car_boundary_pct", "car_wkts_pm", "car_overs_pm",
    "car_econ", "car_dot_pct",
    "ipl_matches", "ipl_runs_pm", "ipl_bat_sr", "ipl_wkts_pm", "ipl_econ",
    "rec_matches", "rec_runs_pm", "rec_bat_sr", "rec_bat_avg", "rec_boundary_pct", "rec_wkts_pm", "rec_econ",
    "rec_dot_pct", "rec_sr_pp", "rec_sr_death", "rec_econ_pp", "rec_econ_death",
    "recipl_matches", "recipl_runs_pm", "recipl_wkts_pm",
]

LABELS = {
    "log_base": "base price", "base_to_purse": "base price vs purse", "overseas": "overseas player",
    "capped": "international T20 experience", "is_mega": "mega auction", "purse_cr": "auction purse size",
    "pool_size": "pool size", "role_share": "role scarcity in pool", "role_batter": "batter",
    "role_bowler": "bowler", "role_allrounder": "all-rounder", "role_keeper": "wicketkeeper",
    "log_prev_sold": "previous auction price", "prev_sold_to_purse": "previous price vs purse",
    "prev_auctions": "auction history", "prev_unsold": "went unsold last time",
    "has_t20_data": "T20 track record", "years_active": "years in T20", "days_since_last": "time since last match",
    "t20i_matches": "T20I matches", "car_matches": "T20 matches played", "car_runs_pm": "career runs per match",
    "car_bat_sr": "career strike rate", "car_bat_avg": "career batting average",
    "car_boundary_pct": "career boundary %", "car_wkts_pm": "career wickets per match",
    "car_overs_pm": "overs bowled per match", "car_econ": "career economy", "car_dot_pct": "career dot-ball %",
    "ipl_matches": "IPL matches", "ipl_runs_pm": "IPL runs per match", "ipl_bat_sr": "IPL strike rate",
    "ipl_wkts_pm": "IPL wickets per match", "ipl_econ": "IPL economy",
    "rec_matches": "recent T20 matches", "rec_runs_pm": "recent runs per match", "rec_bat_sr": "recent strike rate",
    "rec_bat_avg": "recent batting average", "rec_boundary_pct": "recent boundary %",
    "rec_wkts_pm": "recent wickets per match", "rec_econ": "recent economy", "rec_dot_pct": "recent dot-ball %",
    "rec_sr_pp": "recent powerplay strike rate", "rec_sr_death": "recent death-overs strike rate",
    "rec_econ_pp": "recent powerplay economy", "rec_econ_death": "recent death-overs economy",
    "recipl_matches": "recent IPL matches", "recipl_runs_pm": "recent IPL runs per match",
    "recipl_wkts_pm": "recent IPL wickets per match",
}


def load():
    a = pd.read_csv(PROCESSED / "auctions.csv")
    pm = pd.read_parquet(PROCESSED / "player_matches.parquet")
    return build_features(a, pm)


if __name__ == "__main__":
    f = load()
    f.to_csv(PROCESSED / "features.csv", index=False)
    print(f[FEATURES].describe().T.to_string())
