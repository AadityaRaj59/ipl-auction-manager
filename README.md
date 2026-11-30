# IPL Auction Manager

**Run an IPL franchise in a live auction against 9 AI owners, then see how dominant every squad is. Free, in the browser, built for ₹0.**

> 🚧 **Work in progress.** The game is not playable yet. Right now the focus is the ML price model.

## The first goal: predict the real IPL 2027 auction before it happens

The real auction is on **16 December 2026**. Before then, this repo will publish a predicted price for every player in the official pool, each with the top 3 reasons behind it, in [`predictions/2027_auction.md`](predictions/2027_auction.md). After the auction, the same file gets the actual prices and an honest write-up of what the model got wrong.

## How it will work

| Brain | Job | Status |
|---|---|---|
| 1. Valuation | Fair price for every player (LightGBM + SHAP reasons) | 🔨 building |
| 2. AI bidders | When each AI owner raises, passes or bluffs | planned |
| 3. Squad strength + season sim | Dominance score and title chances | planned |
| 4. Owner dialogue | What the AI owners say in the chat feed | planned |

All models are trained offline on a laptop or free notebooks and shipped to the game as small JSON files. No servers, no paid APIs, no API keys.

## Repo layout

```
data/raw/          Cricsheet + auction downloads (not committed)
data/processed/    cleaned tables (small ones committed)
ml/src/            data pipeline and models
game/              the browser game (coming in Phase 2)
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

Auction history CSVs go in `data/raw/auctions/` (sources listed in `data/raw/auctions/SOURCES.md`).

## Data credits

- Ball-by-ball data from [Cricsheet](https://cricsheet.org), released under the [Open Data Commons Attribution License](https://cricsheet.org/register/). Thank you, Stephen Rushe.
- Auction history from public datasets credited in `data/raw/auctions/SOURCES.md`.

## Disclaimer

This is an unofficial fan project. It is not affiliated with, endorsed by, or connected to the Indian Premier League, the BCCI, or any IPL franchise. Team names are used as plain text only, with no logos or branding. All AI owners in the game are fictional characters, not real franchise owners. Price predictions are a personal ML experiment, not advice of any kind.

## License

Code is MIT licensed. Data keeps the licence of its source.
