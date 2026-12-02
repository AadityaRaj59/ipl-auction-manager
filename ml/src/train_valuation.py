"""Brain 1: valuation model. Fair sold price for every auctioned player.

Target: log(sold price in lakh), sold players only.
Validation by time: fit on auctions up to TRAIN_END, test on later auctions. Never shuffled.
Models: (0) naive "sells at base price", (1) linear baseline (Ridge), (2) LightGBM with a small
search tuned on an inner time split. SHAP gives the top 3 reasons for each prediction.

Outputs:
  ml/models/metrics.json            test metrics for every model
  ml/models/runs.csv                every search run (free stand-in for MLflow)
  ml/models/valuation_lgbm.txt      LightGBM refit on ALL years (used for 2027 predictions)
  data/processed/test_predictions.csv  predicted vs actual on the test years with reasons
  docs/images/pred_vs_actual.png

Usage: python ml/src/train_valuation.py [--train-end 2023]
"""
import argparse
import itertools
import json

import lightgbm as lgb
import numpy as np
import pandas as pd
import shap
from sklearn.impute import SimpleImputer
from sklearn.linear_model import Ridge
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from common import MODELS, PROCESSED, ROOT
from features import FEATURES, LABELS, load

BASELINE_FEATURES = ["log_base", "overseas", "capped", "is_mega", "purse_cr", "log_prev_sold",
                     "car_matches", "rec_runs_pm", "rec_wkts_pm", "role_allrounder", "role_keeper"]
GRID = {"num_leaves": [7, 15, 31], "learning_rate": [0.03, 0.06], "min_child_samples": [10, 25],
        "n_estimators": [200, 400, 800]}


def metrics(y_true_lakh, y_pred_lakh):
    err_cr = np.abs(y_pred_lakh - y_true_lakh) / 100
    ratio = y_pred_lakh / y_true_lakh
    return {"n": int(len(y_true_lakh)),
            "median_abs_error_cr": round(float(np.median(err_cr)), 3),
            "mean_abs_error_cr": round(float(np.mean(err_cr)), 3),
            "within_30pct": round(float(np.mean((ratio >= 0.7) & (ratio <= 1.3))), 3),
            "within_2x": round(float(np.mean((ratio >= 0.5) & (ratio <= 2.0))), 3)}


def fit_ridge(X, y):
    m = make_pipeline(SimpleImputer(strategy="median", add_indicator=True), StandardScaler(), Ridge(alpha=1.0))
    return m.fit(X[BASELINE_FEATURES], y)


def fit_lgb(X, y, params, seed=7):
    m = lgb.LGBMRegressor(objective="regression_l1", subsample=0.8, subsample_freq=1,
                          colsample_bytree=0.8, random_state=seed, verbose=-1, **params)
    return m.fit(X[FEATURES], y)


def search(X, y, years, val_years):
    """Small grid tuned on an inner time split (train before val_years, validate on them)."""
    tr, va = years < min(val_years), years.isin(val_years)
    runs = []
    for vals in itertools.product(*GRID.values()):
        p = dict(zip(GRID, vals))
        m = fit_lgb(X[tr], y[tr], p)
        pred = np.exp(m.predict(X.loc[va, FEATURES]))
        runs.append({**p, **{f"val_{k}": v for k, v in metrics(np.exp(y[va]), pred).items()}})
    runs = pd.DataFrame(runs).sort_values(["val_median_abs_error_cr", "val_within_30pct"],
                                          ascending=[True, False])
    best = runs.iloc[0][list(GRID)].to_dict()
    best = {k: (int(v) if k != "learning_rate" else float(v)) for k, v in best.items()}
    return best, runs


def fmt_value(feat, v):
    if pd.isna(v):
        return "no data"
    if feat in ("log_base", "log_prev_sold"):
        return f"₹{np.exp(v)/100:.2f} cr"
    if feat in ("overseas", "capped", "is_mega", "prev_unsold", "has_t20_data") or feat.startswith("role_"):
        return "yes" if v >= 0.5 else "no"
    return f"{v:.2f}" if abs(v) < 10 else f"{v:.0f}"


BASE_FEATURES = ("log_base", "base_to_purse")


def reasons(model, X, pred_lakh, k=3):
    """Top-k SHAP drivers per row, phrased for the AI Scout tip."""
    sv = shap.TreeExplainer(model).shap_values(X[FEATURES])
    out = []
    for i in range(len(X)):
        # Base price drives most of every prediction; the Scout tip names it once, then the
        # top k drivers beyond it.
        order = [j for j in np.argsort(-np.abs(sv[i])) if FEATURES[j] not in BASE_FEATURES]
        idx = order[:k]
        base_push = (np.exp(sum(sv[i, FEATURES.index(b)] for b in BASE_FEATURES)) - 1) * 100
        parts = [f"base price {fmt_value('log_base', X.iloc[i]['log_base'])} "
                 f"({'+' if base_push >= 0 else ''}{base_push:.0f}% vs an average lot)"]
        for j in idx:
            f, s = FEATURES[j], sv[i, j]
            # SHAP is in log space: express each driver as a % push on the price.
            pct = (np.exp(s) - 1) * 100
            parts.append(f"{LABELS.get(f, f)} ({fmt_value(f, X.iloc[i][f])}) {'+' if pct >= 0 else ''}{pct:.0f}%")
        out.append("; ".join(parts))
    return out, sv


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--train-end", type=int, default=2023)
    a = ap.parse_args()
    MODELS.mkdir(parents=True, exist_ok=True)

    f = load()
    f.to_csv(PROCESSED / "features.csv", index=False)
    d = f[(f["status"] == "sold") & (f["sold_price_lakh"] > 0)].reset_index(drop=True)
    y = np.log(d["sold_price_lakh"])
    years = d["auction_year"]
    tr, te = years <= a.train_end, years > a.train_end
    print(f"sold rows: {len(d)}  train <= {a.train_end}: {tr.sum()}  test > {a.train_end}: {te.sum()} "
          f"({sorted(years[te].unique())})")
    actual = d.loc[te, "sold_price_lakh"].values

    res = {"train_end": a.train_end, "test_years": sorted(int(x) for x in years[te].unique()),
           "n_train": int(tr.sum())}
    res["naive_base_price"] = metrics(actual, d.loc[te, "base_price_lakh"].fillna(20).values)

    ridge = fit_ridge(d[tr], y[tr])
    p_ridge = np.exp(ridge.predict(d.loc[te, BASELINE_FEATURES]))
    res["baseline_ridge"] = metrics(actual, p_ridge)

    val_years = [a.train_end - 1, a.train_end]
    best, runs = search(d[tr], y[tr], years[tr], val_years)
    runs.to_csv(MODELS / "runs.csv", index=False)
    print("best params:", best)
    lg = fit_lgb(d[tr], y[tr], best)
    p_lgb = np.exp(lg.predict(d.loc[te, FEATURES]))
    res["lightgbm"] = metrics(actual, p_lgb)
    res["lightgbm_params"] = best
    # Players who went above base price (a real bidding war). The naive model can't price these.
    cont = (d.loc[te, "sold_price_lakh"] > 1.05 * d.loc[te, "base_price_lakh"]).values
    res["contested_only"] = {
        "share_of_test": round(float(cont.mean()), 3),
        "naive_base_price": metrics(actual[cont], d.loc[te, "base_price_lakh"].fillna(20).values[cont]),
        "baseline_ridge": metrics(actual[cont], p_ridge[cont]),
        "lightgbm": metrics(actual[cont], p_lgb[cont])}
    res["lightgbm_by_year"] = {int(yr): metrics(actual[(years[te] == yr).values], p_lgb[(years[te] == yr).values])
                               for yr in sorted(years[te].unique())}

    why, _ = reasons(lg, d[te].reset_index(drop=True), p_lgb)
    tp = d.loc[te, ["auction_year", "player", "team", "role", "overseas", "base_price_lakh",
                    "sold_price_lakh", "match_method"]].reset_index(drop=True)
    tp["pred_ridge_lakh"] = p_ridge.round(0)
    tp["pred_lgbm_lakh"] = p_lgb.round(0)
    tp["error_cr"] = ((tp["pred_lgbm_lakh"] - tp["sold_price_lakh"]) / 100).round(2)
    tp["reasons"] = why
    tp.sort_values("sold_price_lakh", ascending=False).to_csv(PROCESSED / "test_predictions.csv", index=False)

    imp = pd.Series(lg.booster_.feature_importance("gain"), index=FEATURES).sort_values(ascending=False)
    res["top_features_gain"] = imp.head(12).round(1).to_dict()

    # Refit on every year for the 2027 predictions.
    final = fit_lgb(d, y, best)
    final.booster_.save_model(str(MODELS / "valuation_lgbm.txt"))
    final_ridge = fit_ridge(d, y)
    import joblib
    joblib.dump(final_ridge, MODELS / "valuation_ridge.joblib")

    (MODELS / "metrics.json").write_text(json.dumps(res, indent=2))
    print(json.dumps({k: res[k] for k in ("naive_base_price", "baseline_ridge", "lightgbm", "contested_only",
                                          "lightgbm_by_year", "top_features_gain")}, indent=2))

    try:
        import matplotlib
        matplotlib.use("Agg")
        import matplotlib.pyplot as plt
        img = ROOT / "docs" / "images"
        img.mkdir(parents=True, exist_ok=True)
        fig, ax = plt.subplots(figsize=(6, 6))
        ax.scatter(actual / 100, p_lgb / 100, s=14, alpha=0.6, color="#2a6fdb")
        lim = [0.1, max(actual.max(), p_lgb.max()) / 100 * 1.2]
        ax.plot(lim, lim, color="#888", lw=1)
        ax.fill_between(lim, [x * 0.7 for x in lim], [x * 1.3 for x in lim], color="#888", alpha=0.12)
        ax.set_xscale("log"); ax.set_yscale("log")
        ax.set_xlabel("Actual sold price (₹ crore)"); ax.set_ylabel("Predicted (₹ crore)")
        ax.set_title(f"LightGBM on {', '.join(map(str, res['test_years']))} auctions (shaded = ±30%)")
        fig.tight_layout(); fig.savefig(img / "pred_vs_actual.png", dpi=130)
    except Exception as e:  # plotting is optional
        print("plot skipped:", e)


if __name__ == "__main__":
    main()
