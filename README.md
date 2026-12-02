# IPL Auction Manager

**Run an IPL franchise in a live auction against 9 AI owners, then see how dominant every squad is. Free, in the browser, built for ₹0.**

> **Playable.** All five phases of the plan are built. The 2027 pool is provisional until BCCI publishes the
> official list. Play it on GitHub Pages once Pages is switched on for this repo (Settings → Pages → Source: GitHub Actions).

![A bidding war in the auction room](docs/images/bidding_war.gif)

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

## The game engine (Phase 2)

The auction runs as a small state machine with no screen code, so every rule is unit-tested:
`SETUP → PLAYER_UP → BIDDING → SOLD / UNSOLD → … → ACCELERATED → RESULTS`.

Two auction setups:

- **Mega auction**: every franchise starts empty with the full ₹130 cr cap, a big pool, and a marquee set first.
- **Mini auction**: franchises start from their real retained squads, purses and open slots (2027: ₹305 cr for 67 slots).

Try the auction room locally (`npm run dev`) or the hosted demo build. It runs on the real 2027 retentions and purses, with a
**provisional** pool of 236 real cricketers: the 86 players franchises released in November, plus 150 likely entrants picked
from Cricsheet (90 Indian domestic players active in the 2026-27 Syed Mushtaq Ali Trophy or the last two IPLs, and 60
overseas internationals from Test nations active in 2026, best ratings first). Players who have retired from the IPL or are
banned are left out by hand. Base prices are estimated until BCCI publishes the official list, which will replace this pool. `python ml/src/build_provisional_pool.py && python ml/src/predict_pool.py --year 2027 --provisional`
rebuilds it.

```bash
cd game && npm install
npm run dev                    # auction room in the browser
npm test                       # rules + state machine + full simulated auctions
npm run sim -- mega 3          # headless mega auction with 10 AI owners
npm run sim -- mini 5          # headless 2027 mini auction from the real retentions
node scripts/check_sim.js      # ball-by-ball simulator vs the real 2025 and 2026 seasons
node scripts/train_bidder.js   # retrain The Machine (writes public/data/policy.json)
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

Title and playoff chances come from 1,000 simulated seasons (each team plays every other twice, top 4, IPL-style
playoffs). The results screen shows a quick estimate first (win chance from the dominance gap), then replaces it with
the ball-by-ball simulator below once it finishes in a Web Worker (about 1.5 s on a laptop; 400 seasons on phones).

### Ball-by-ball simulator (Phase 4)

`ml/src/build_sim_probs.py` measures, on 51,901 IPL balls from 2024-2026, the chance of a wicket, dot, 1, 2, 3, 4, 6,
wide or no-ball for every combination of batter rating band × bowler rating band × phase (powerplay, middle, death),
and writes `game/public/data/sim_probs.json`. `game/src/sim/match.js` plays each match ball by ball from those odds:
batting order by batting rating, 6 bowlers with 4 overs each, pace up front and at the death, spin in the middle.

**Check against real seasons** (`node game/scripts/check_sim.js`): each team's 11 most-used players, rated only on
the three seasons *before*, then 1,000 simulated seasons compared with the real league table.

| Season | Rank correlation, simulated vs real points | Same check with in-season ratings |
|---|---|---|
| 2025 | -0.05 | 0.81 |
| 2026 | 0.10 | 0.51 |

The honest reading: the match engine itself works (fed with how players actually performed that season, it puts teams in
roughly the right order), but pre-season ratings barely predict the IPL table. Form swings, injuries and captaincy matter
more than last year's numbers, which is also why expert pre-season predictions miss so often. Simulated innings average
about 188 runs, in line with the real 2024-26 scoring rate (9.7 runs an over in the powerplay, 11.0 at the death).

## Brain 4: owner dialogue and relationships

`game/src/ai/lines.js` holds about 500 template lines: 6 owners × 8 events (bid, taunt, win, lose, praise, panic,
overpay, bargain). The engine picks the event, the bank only picks the words. Every team keeps a relationship score
(-100 to +100) with every other team. It drops when they fight over a player (losing hurts twice as much as winning a
pricey fight), and drifts back to 0 otherwise. The Grudge-holder feels it double and never forgets. Below -30 an owner taunts
that team and bids up to 10% harder against it. The results screen names the fiercest rivalry.

## Game modes and features (Phases 4 and 5)

| Feature | What it does |
|---|---|
| Mini auction 2027 | Real retained squads and purses, 236-player provisional pool |
| Quick auction | Same squads, the best 30 players across roles, 6-second clock, about 10 minutes |
| What-if mega auction | Everyone starts empty with ₹130 cr |
| Pass and play | 2 to 4 friends on one device, each with a franchise and their own bid button, against the AI for the rest |
| Save and resume | The auction is saved to the browser after every lot; Resume or Discard on the pick screen |
| Sounds and drama | Synthesized bid blips, countdown ticks and a gavel thud (mute button), stage flash, winner glow |
| Learned habits | `ml/src/build_tendencies.py` measures what each real franchise has overspent on in 2018-2026 auctions (for example DC: 42% more on batters; RR: 43% more on bowlers). Its AI owner bids up to 20% harder or 15% softer in line with that |
| Backroom deal | Before the auction an AI owner may offer "leave my target and I'll leave yours". Some owners betray deals (the Grudge-holder 30% of the time); breaking or betraying a deal costs 40 relationship points |
| Bluffs | An owner who dislikes the leading team may push the price up to drain their purse, and can get stuck with the player |
| Intel cards | 3 per auction (2 in quick): reveal the keenest rival on a lot, roughly how far they will go, and what they still must buy |
| Press conference | Three post-auction questions; answers move fan mood and relationships. Shows how every owner feels about you |
| Career mode | After the auction, pick your XI and play the season ball by ball (every result, playoffs, orange and purple caps). Ratings then move with form. Retain up to 6 players (max 2 overseas, at most 60% of the cap), the AI owners keep their best-value players, and everyone else goes into next season's auction under the ₹130 cr cap. Repeat for as many seasons as you like; the career is saved in the browser |
| Private online room | Host a room and share the 5-letter code or the join link (Copy and Share buttons). Friends join from their own phones, pick a franchise and bid with one big button; the host's browser runs the auction. Messages go through a free public MQTT relay over secure WebSockets (broker.emqx.io, with HiveMQ and Mosquitto as fallbacks), so it works on mobile data and behind any router; nothing is stored. A guest who reloads gets their franchise back. Direct WebRTC is still there with `?net=p2p`. Tested end to end with 3 browsers against a local broker (`?broker=ws://127.0.0.1:8888/mqtt`). Room traffic is not encrypted, so don't put anything private in it |
| History replay | Take a seat at the real IPL 2024, 2025 (mega) or 2026 auction. Each franchise has what it really spent, its real number of slots and overseas slots; the AI owners remember roughly what each player really went for, while the AI Scout shows the model's out-of-sample price (trained on auctions up to 2023). After each hammer you see where the player really went. At the end your buys are scored against what your franchise really bought. Data: `ml/src/build_history.py` |
| Manager mode | Pick it on the mode screen: the 2027 auction, then straight into career mode |
| The Machine | A seventh AI owner whose walk-away rule was learned by self-play (below) |

### The Machine: a self-taught bidder

`game/scripts/train_bidder.js` searches for the 8 weights of a walk-away rule (fair value × e^(weights · features):
must-buy, on the list, off the list, money per slot, marquee, late in the auction, squad minimum) with the
cross-entropy method. Each candidate plays the real 2027 mini auction against the six personality owners; the reward is
how much the auction added to its squad's dominance score, minus a penalty for leaving purse unspent. 30 rounds of
32 candidates × 12 auctions take about a minute on a laptop CPU. On 100 fresh auctions the learned rule scores
1.96 vs 1.43 for the hand-set starting rule. Most of the gain is that it learned to spend its money (3.6% of purse left
unspent vs 5.7%); squad strength added is level. The real reinforcement-learning version from the plan (PettingZoo +
PPO on Kaggle) is still to do.

### Not built yet (honest list)

- **PPO reinforcement-learning bidders**: The Machine is the CPU-only stand-in.
- **WebLLM dialogue**: a 1-4 GB model download in the browser; the plan keeps it off by default, and the template bank is the fallback.
- **Player ageing and new real players in later career seasons**: career seasons reuse the real players already in the game; nobody retires yet.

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
