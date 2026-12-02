"""Predict a fair price for every player in an auction pool, with the top reasons.

The model is refit on every auction BEFORE the target year (same settings as
train_valuation.py), so a dry run on a past auction is an honest test.

Pool CSV columns: player, base_price_lakh, role, nationality  (optional: set_no, sold_price_lakh)
Outputs:
  data/processed/predictions_<year>.csv
  game/public/data/player_values.json     (for the game's AI Scout)
  predictions/<year>_auction.md           (the public prediction table)

Usage:
  python ml/src/predict_pool.py --year 2027                         # uses data/processed/pool_2027.csv
  python ml/src/predict_pool.py --year 2026 --dry-run               # pool = the real 2026 auction
"""
import argparse
import json
from datetime import date

import numpy as np
import pandas as pd

from build_auctions import clean_overseas, clean_role, match_names, norm
from common import GAME_DATA, MODELS, PREDICTIONS, PROCESSED
from features import FEATURES, build_features
from train_valuation import fit_lgb, metrics, reasons


def load_pool(year, path, dry_run):
    hist = pd.read_csv(PROCESSED / "auctions.csv")
    if dry_run:
        pool = hist[hist["auction_year"] == year].copy()
    else:
        pool = pd.read_csv(path)
        pool["auction_year"] = year
        pool["role"] = pool["role"].map(clean_role)
        pool["overseas"] = pool["nationality"].map(clean_overseas)
        pool["key"] = pool["player"].map(norm)
        known = pool["player_id"].copy() if "player_id" in pool else None
        pool = match_names(pool.drop(columns=["player_id"], errors="ignore"))
        if known is not None:  # players added straight from Cricsheet carry their id already
            pool["player_id"] = known.where(known.notna(), pool["player_id"])
        pool["status"] = "pool"
        pool["sold_price_lakh"] = np.nan
    return hist[hist["auction_year"] < year].copy(), pool


# Share of the total available purse that teams actually spent in recent mini auctions
# (2024: 230.45 of 262.95 cr). Used to turn "money in the room" into an expected total spend.
SPEND_SHARE = 0.88
# Reported total purse and slots for past auctions, for honest dry runs of the budget step.
PAST_ROOM = {2026: {"total_purse_cr": 237.55, "total_slots": 77}}


def budget_calibrate(P, a):
    """Purse pressure: the stats model knows nothing about how much money is in the room this year.
    Scale every predicted premium above base price by one factor k, so that the top-N players
    (N = open slots) add up to the spend we expect: SPEND_SHARE x total purse left."""
    room = None
    tp = PROCESSED / f"teams_{a.year}.json"
    if a.year in PAST_ROOM:
        room = PAST_ROOM[a.year]
    elif tp.exists():
        room = json.loads(tp.read_text())
    if room is None:
        return P["raw_pred_lakh"].values
    n = int(room["total_slots"])
    target = SPEND_SHARE * room["total_purse_cr"] * 100
    top = P["raw_pred_lakh"].sort_values(ascending=False).index[:n]
    base = P.loc[top, "base_price_lakh"].fillna(20)
    prem = (P.loc[top, "raw_pred_lakh"] - base).clip(lower=0)
    k = max(0.0, (target - base.sum()) / prem.sum()) if prem.sum() > 0 else 1.0
    print(f"budget step: {n} slots, expected spend ₹{target/100:.1f} cr, raw top-{n} total "
          f"₹{P.loc[top, 'raw_pred_lakh'].sum()/100:.1f} cr -> premium factor k = {k:.2f}")
    P.attrs["spend_check"] = (f"Money check: teams have ₹{room['total_purse_cr']:.1f} cr for {n} slots, so expect about "
                              f"₹{target/100:.0f} cr to be spent. The model's top {n} add up to "
                              f"₹{P.loc[top, 'raw_pred_lakh'].sum()/100:.0f} cr, so star prices are probably too low.")
    if not a.budget:
        return P["raw_pred_lakh"].values
    allbase = P["base_price_lakh"].fillna(20)
    return (allbase + k * (P["raw_pred_lakh"] - allbase).clip(lower=0)).values


def confidence(r):
    if not r["has_t20_data"] or (r["car_matches"] or 0) < 10:
        return "low"
    if (r["ipl_matches"] or 0) < 5 and (r["rec_matches"] or 0) < 10:
        return "medium"
    return "high"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--year", type=int, default=2027)
    ap.add_argument("--pool", default=None)
    ap.add_argument("--dry-run", action="store_true", help="use the real auction of --year as the pool")
    ap.add_argument("--provisional", action="store_true",
                    help="pool = released players with estimated base prices (data/processed/pool_<year>_provisional.csv)")
    ap.add_argument("--budget", action="store_true",
                    help="experimental: scale premiums so the top-N total matches expected spend. "
                         "Off by default: it did not beat the raw model on the 2026 dry run.")
    a = ap.parse_args()
    path = a.pool or PROCESSED / (f"pool_{a.year}_provisional.csv" if a.provisional else f"pool_{a.year}.csv")
    tag = "_provisional" if a.provisional else ""

    hist, pool = load_pool(a.year, path, a.dry_run)
    pm = pd.read_parquet(PROCESSED / "player_matches.parquet")
    pool = pool.assign(_pool=1)
    f = build_features(pd.concat([hist.assign(_pool=0), pool], ignore_index=True), pm)
    train = f[(f["_pool"] == 0) & (f["status"] == "sold") & (f["sold_price_lakh"] > 0)]
    P = f[f["_pool"] == 1].reset_index(drop=True)

    params = json.loads((MODELS / "metrics.json").read_text())["lightgbm_params"]
    model = fit_lgb(train, np.log(train["sold_price_lakh"]), params)
    pred = np.exp(model.predict(P[FEATURES]))
    base = P["base_price_lakh"].fillna(20).values
    P["raw_pred_lakh"] = np.maximum(pred, base)
    P["pred_lakh"] = budget_calibrate(P, a)
    P["pred_lakh"] = np.round(P["pred_lakh"] / 5) * 5  # bids move in 5-lakh steps at least
    P["reasons"], _ = reasons(model, P, P["pred_lakh"].values)
    P["confidence"] = P.apply(confidence, axis=1)
    P = P.sort_values(["pred_lakh", "base_price_lakh"], ascending=False)

    cols = ["player", "player_id", "role", "overseas", "base_price_lakh", "pred_lakh", "confidence", "reasons"]
    if a.dry_run:
        cols += ["sold_price_lakh", "team"]
    P[cols].to_csv(PROCESSED / f"predictions_{a.year}{'_dry_run' if a.dry_run else tag}.csv", index=False)

    lines = []
    if a.dry_run:
        m = metrics(P["sold_price_lakh"].values, P["pred_lakh"].values)
        mr = metrics(P["sold_price_lakh"].values, P["raw_pred_lakh"].values)
        print("raw (no budget step):", mr)
        print("with budget step:   ", m)
        nb = metrics(P["sold_price_lakh"].values, P["base_price_lakh"].fillna(20).values)
        lines += [f"# Dry run: predicting the {a.year} auction with auctions up to {a.year - 1}", "",
                  f"Sold players: {m['n']}. Median error ₹{m['median_abs_error_cr']} cr, mean error "
                  f"₹{m['mean_abs_error_cr']} cr, {m['within_30pct']:.0%} within ±30%, {m['within_2x']:.0%} within 2x "
                  f"(base price only: mean error ₹{nb['mean_abs_error_cr']} cr, {nb['within_2x']:.0%} within 2x).", ""]
    else:
        if a.provisional:
            lines += [f"# PROVISIONAL: IPL {a.year} auction predictions for released players", "",
                      "Not the official pool. These are the players franchises released in November. Base prices are "
                      "**estimated** from each player's last IPL price, because players pick their own base price "
                      "when they register. Replaced by the real predictions once BCCI publishes the auction list.", ""]
        else:
            lines += [f"# IPL {a.year} auction: predicted prices", ""]
        lines += [f"Published {date.today():%d %B %Y}, before the auction on 16 December 2026. "
                  "Model: LightGBM trained on IPL auctions 2008 to 2026 (see the README for how it was tested). "
                  "Reasons are the biggest SHAP drivers. Confidence is low for players with little T20 data.", "",
                  "After the auction this file gets the actual prices and an honest look at the misses.", ""]
        if "spend_check" in P.attrs:
            lines += [P.attrs["spend_check"], ""]
    head = "| # | Player | Role | Base | Predicted | " + ("Actual | " if a.dry_run else "") + "Confidence | Why |"
    lines += [head, "|" + "---|" * (head.count("|") - 1)]
    fmt = lambda l: "—" if pd.isna(l) else (f"₹{l/100:.2f} cr" if l >= 100 else f"₹{l:.0f} L")
    for i, r in enumerate(P.itertuples(), 1):
        role = (r.role if isinstance(r.role, str) else "?") + (" (OS)" if r.overseas == 1 else "")
        act = f"{fmt(r.sold_price_lakh)} | " if a.dry_run else ""
        why = r.reasons.split("; ", 1)[-1]
        lines.append(f"| {i} | {r.player} | {role} | {fmt(r.base_price_lakh)} | **{fmt(r.pred_lakh)}** | {act}"
                     f"{r.confidence} | {why} |")
    PREDICTIONS.mkdir(parents=True, exist_ok=True)
    out_md = PREDICTIONS / (f"dry_run_{a.year}.md" if a.dry_run else f"{a.year}_auction{tag}.md")
    out_md.write_text("\n".join(lines) + "\n")

    if not a.dry_run:
        GAME_DATA.mkdir(parents=True, exist_ok=True)
        vals = [{"player": r.player, "id": r.player_id if isinstance(r.player_id, str) else None,
                 "role": r.role if isinstance(r.role, str) else None, "overseas": bool(r.overseas == 1),
                 "base_lakh": float(r.base_price_lakh), "fair_value_lakh": float(r.pred_lakh),
                 "confidence": r.confidence, "reasons": r.reasons.split("; "),
                 "nationality": getattr(r, "nationality", None) if isinstance(getattr(r, "nationality", None), str) else None,
                 "source": getattr(r, "source", None) if isinstance(getattr(r, "source", None), str) else None}
                for r in P.itertuples()]
        (GAME_DATA / "player_values.json").write_text(json.dumps(vals, indent=1, ensure_ascii=False))
    print(f"wrote {out_md}")
    print("\n".join(lines[:16]))


if __name__ == "__main__":
    main()
