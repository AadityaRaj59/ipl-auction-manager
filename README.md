# IPL Auction Manager

**Run an IPL franchise in a live auction against 9 AI owners, then see how dominant every squad is. Free, in the browser, built for ₹0.**

> 🚧 **Work in progress.** The game is not playable yet. Right now the focus is the ML price model.

## The first goal: predict the real IPL 2027 auction before it happens

The real auction is on **16 December 2026**. Before then, this repo will publish a predicted price for every player in the official pool, each with the top 3 reasons behind it, in [`predictions/2027_auction.md`](predictions/2027_auction.md). After the auction, the same file gets the actual prices and an honest write-up of what the model got wrong.

## How it will work

| Brain | Job | Status |
|---|---|---|
| 1. Valuation | Fair price for every player (LightGBM + SHAP reasons) | ✅ first pass, see results below |
| 2. AI bidders | When each AI owner raises, passes or bluffs | 🔨 Level 1 rule-based owners working in simulation |
| 3. Squad strength + season sim | Dominance score and title chances | planned |
| 4. Owner dialogue | What the AI owners say in the chat feed | planned |

All models are trained offline on a laptop or free notebooks and shipped to the game as small JSON files. No servers, no paid APIs, no API keys.

## Brain 1 results: the valuation model (updated 2 Dec 2026)

The model was trained on 1,317 players sold in IPL auctions from 2008 to 2023. It was then tested, without peeking, on all 330 players sold in the 2024, 2025 and 2026 auctions. Every stat comes from matches played *before* the auction date, so the model never sees the future.

**All test players** (error in ₹ crore)

| Model | Median error | Mean error | Within ±30% | Within 2x |
|---|---|---|---|---|
| Naive: sells at base price | 0.00 | 2.37 | 55% | 59% |
| Baseline: linear regression | 0.65 | 2.14 | 15% | 61% |
| LightGBM | 0.51 | 2.00 | 46% | 70% |

**Players who went above base price** (49% of the test set, the ones with a real bidding war)

| Model | Median error | Mean error | Within ±30% | Within 2x |
|---|---|---|---|---|
| Naive: sells at base price | 3.17 | 4.83 | 7% | 17% |
| Baseline: linear regression | 2.19 | 3.74 | 25% | 48% |
| LightGBM | 2.10 | 3.57 | 25% | 51% |

![Predicted vs actual](docs/images/pred_vs_actual.png)

**Takeaways**

- About half of all players sell at their base price, so "predict the base price" is unbeatable on the median. That is why the mean error and the "within 2x" share matter more here.
- LightGBM has the lowest mean error and gets the most players within 2x, and now edges the linear baseline on the contested lots too.
- 2 Dec update: a spot-check found 8 wrong name matches (for example Finn Allen had been joined to Fabian Allen's stats, and Kuldip Yadav to Kuldeep Yadav's). They are fixed in `data/processed/name_map.csv` and the model was retrained.
- The biggest misses are the bidding wars for stars: Starc 2024 (₹24.75 cr actual vs ₹2.8 cr predicted), Pant and Shreyas Iyer 2025, Cummins 2024 and Green 2026. Stats alone cannot see a franchise that needs a captain, or a purse that is still mostly unspent.
- Every prediction comes with SHAP reasons for the AI Scout tip. For example, Cameron Green 2026: *base price ₹2.00 cr; recent IPL matches (13) +30%; IPL strike rate (154) +19%; recent powerplay strike rate (155) +12%*.

**Known limits**

- Unsold players are missing for most years, so the model only learns what sold players cost.
- The 2009, 2010 and 2012 lists are partial. The 2008 to 2012 prices were converted from US dollars at approximate rates.
- The purse per team (`PURSE_CR` in `ml/src/features.py`) is approximate.

Full metrics: [`ml/models/metrics.json`](ml/models/metrics.json). Per-player test predictions with reasons: [`data/processed/test_predictions.csv`](data/processed/test_predictions.csv).

## Repo layout

```
data/raw/          Cricsheet + auction downloads (not committed)
data/processed/    cleaned tables (small ones committed)
ml/src/            data pipeline and models
game/              the browser game: rules engine + AI owners (screens coming next)
predictions/       2027 auction predictions, then predicted vs actual
docs/images/       charts and diagrams
```

## Run the ML pipeline

```bash
pip install -r ml/requirements.txt
python ml/src/download_data.py        # Cricsheet zips -> data/raw/cricsheet
python ml/src/build_dataset.py        # deliveries.parquet, player_seasons.csv, players.csv
python ml/src/build_auctions.py       # auctions.csv with Cricsheet ids (rapidfuzz + name_map.csv)
python ml/src/train_valuation.py      # baseline + LightGBM, time-based test, SHAP reasons
```

### Two prediction modes

```bash
# Test mode: replay a past auction using only data from before it (honest check)
python ml/src/predict_pool.py --year 2026 --dry-run      # -> predictions/dry_run_2026.md

# Real mode: the 16 Dec 2026 auction, with this year's actual retentions and purses
python ml/src/build_season.py                            # -> teams_2027.json (purse, slots, overseas slots)
# fill data/processed/pool_2027.csv from the official BCCI list (columns as in pool_2027_TEMPLATE.csv)
python ml/src/predict_pool.py --year 2027                # -> predictions/2027_auction.md + player_values.json
```

Real mode reads the retained squads (Wikipedia) and the purse left after the 17 Nov 2026 retention deadline
(₹305 cr across 67 open slots, 130 cr salary cap). It also prints a money check: how much the model's prices add up to
against what teams can actually spend. An experimental `--budget` flag rescales prices to match that total. It is off by
default because it did not beat the plain model in the 2026 dry run.

Auction history CSVs go in `data/raw/auctions/` (sources listed in `data/raw/auctions/SOURCES.md`).

## The game engine (Phase 2, in progress)

The auction runs as a small state machine with no screen code, so every rule is unit-tested:
`SETUP → PLAYER_UP → BIDDING → SOLD / UNSOLD → … → ACCELERATED → RESULTS`.

Two auction setups:

- **Mega auction**: every franchise starts empty with the full ₹130 cr cap, a big pool, and a marquee set first.
- **Mini auction**: franchises start from their real retained squads, purses and open slots (2027: ₹305 cr for 67 slots).

Try the auction room locally (`npm run dev`) or the hosted demo build. It runs on the real 2027 retentions and purses, with a
**provisional** pool of the 86 players franchises released in November. Their base prices are estimated until BCCI publishes
the official list. `python ml/src/build_provisional_pool.py && python ml/src/predict_pool.py --year 2027 --provisional`
rebuilds it.

```bash
cd game && npm install
npm run dev                    # auction room in the browser
npm test                       # rules + state machine + full simulated auctions
npm run sim -- mega 3          # headless mega auction with 10 AI owners
npm run sim -- mini 5          # headless 2027 mini auction from the real retentions
```

The AI owners are fictional characters (the Showman, the Moneyball Nerd, the Grudge-holder, the Panicker, the Youth Scout and
the Old Fox). Each sets a walk-away price: `fair value × role need × personality × money pressure × random(0.9–1.1)`,
capped so the team can still afford its minimum squad. Until the real pool is in, simulations use made-up sample players.

### Team plans (shopping lists)

Every franchise goes in with a plan built from its retained squad: what a balanced 25-player squad needs
(2 keepers, 7 batters, 7 all-rounders, 9 bowlers, scaled to squad size), minus what it already has, fitted to its
open slots and overseas slots. Gaps that leave it short of a playable XI (1 keeper, 4 batters, 2 all-rounders,
6 bowlers) are marked **must**. For 2027, for example, LSG needs 3 overseas batters (1 must), 3 Indian bowlers and
1 Indian all-rounder. AI owners bid harder for players on their list (×1.5 for a must, ×1.3 otherwise) and softer
for players off it (×0.7). Retained players' roles come from auction history, with hand-filled roles in
`data/raw/season_2027/role_overrides.csv`.

## Brain 3: squad strength (Phase 3)

`ml/src/build_ratings.py` rates every player the 2027 game can field (268: retained squads plus the pool) from Cricsheet
balls in 2024-2026, across 12 men's T20 competitions. Recent seasons and stronger competitions count more, and T20Is
against associate teams count less. Small samples are pulled towards an average player. Economy is judged against the
overs a bowler is given (powerplay and death overs cost more). 50 is an average regular T20 player; 66 is one spread
better. Pace or spin is guessed from when a bowler bowls, with hand fixes in `data/raw/season_2027/bowling_type.csv`.

After the auction every squad gets a **dominance score** (0-100) from its best XI (max 4 overseas, a keeper, 5+ bowling
options) and bench:

| Part | Weight | Measures |
|---|---|---|
| Batting | 25% | Top-7 ratings, best powerplay and death strike rates |
| Bowling | 25% | Top-5 ratings, best powerplay and death economies |
| Balance | 20% | Keeper, all-rounders, pace options, spin options, 6th bowler |
| Overseas | 15% | Best 4 overseas players |
| Bench | 15% | Players 12 to 18 |

Title and playoff chances come from 1,000 quick simulated seasons (18 league games each, top 4, IPL-style playoffs),
where the win chance follows the dominance gap. The ball-by-ball simulator (Phase 4) will replace that match model.

## Brain 4: owner dialogue and relationships

`game/src/ai/lines.js` holds about 500 template lines: 6 owners × 8 events (bid, taunt, win, lose, praise, panic,
overpay, bargain). The engine picks the event, the bank only picks the words. Every team keeps a relationship score
(-100 to +100) with every other team. It drops when they fight over a player (losing hurts twice as much as winning a
pricey fight), and drifts back to 0 otherwise. The Grudge-holder feels it double and never forgets. Below -30 an owner taunts
that team and bids up to 10% harder against it. The results screen names the fiercest rivalry.

### What is simplified from the real IPL rules

- Bid increments: +5 L below ₹1 cr, +10 L to ₹2 cr, +20 L to ₹5 cr, +25 L above.
- No Right to Match cards, no Impact Player rule, no separate uncapped-player price bands.
- A team must always keep ₹30 L for each slot it still needs to reach 18 players.
- Unsold players come back once in a faster accelerated round.

## Data credits

- Ball-by-ball data from [Cricsheet](https://cricsheet.org), released under the [Open Data Commons Attribution License](https://cricsheet.org/register/). Thank you, Stephen Rushe.
- Auction history for 2008 to 2012, 2024 and 2026 from English Wikipedia (CC BY-SA 4.0); the other years from a public GitHub dataset. Every source is listed in [`data/raw/auctions/SOURCES.md`](data/raw/auctions/SOURCES.md).

## Disclaimer

This is an unofficial fan project. It is not affiliated with, endorsed by, or connected to the Indian Premier League, the BCCI, or any IPL franchise. Team names are used as plain text only, with no logos or branding. All AI owners in the game are fictional characters, not real franchise owners. Price predictions are a personal ML experiment, not advice of any kind.

## License

Code is MIT licensed. Data keeps the licence of its source.
