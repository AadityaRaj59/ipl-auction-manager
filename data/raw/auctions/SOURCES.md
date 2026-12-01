# Raw data sources

Downloaded 2026-11-30. Everything is free and public, and none of it needed a login.

## Cricsheet (`data/raw/cricsheet/`)

Ball-by-ball match data in Cricsheet JSON format. The zip files are saved exactly as downloaded.

- Source: https://cricsheet.org/downloads/ (files at `https://cricsheet.org/downloads/<name>_json.zip`)
- Files: `ipl`, `t20s_male` (men's T20 internationals), `bbl`, `psl`, `cpl`, `sat` (SA20), `ilt` (ILT20), `mlc` (Major League Cricket), `ntb` (Vitality Blast), `bpl`, `lpl`, `sma` (Syed Mushtaq Ali Trophy)
- Register: https://cricsheet.org/register/people.csv and https://cricsheet.org/register/names.csv
- Licence: Open Data Commons Attribution License (ODC-BY 1.0). You must credit Cricsheet when you use the data.

## IPL auctions (`data/raw/auctions/`)

`auction_year` is the IPL season the auction was held for. For example, 2024 is the auction held in December 2023.

### `auction_unified.csv`
- Source: https://raw.githubusercontent.com/ransingh18/ipl-auction-optimizer/main/data/processed/auction_unified.csv
- Licence: **none stated.** The repository has no LICENSE file, and GitHub reports its licence as `null`. Legally the default is "all rights reserved". It's fine to use for private research, but don't redistribute it without permission.
- Columns as published: `player, auction_year, team, base_price_cr, sold_price_cr, status, role, player_origin`. Prices are in **crore**, not lakh, and only sold players are included.
- Things to watch out for:
  - The 2025 rows (227) combine 46 pre-auction retentions with the auction purchases. Retentions have a blank base price.
  - The 2025 rows use team abbreviations (RCB, MI…), while the other years use full team names.

### `auction_<year>_wikipedia.csv` (2008, 2009, 2010, 2011, 2012, 2024, 2026)
Each file was parsed from an English Wikipedia article, using the MediaWiki parse API at one request every 4 seconds. Each row records the article's revision id (`source_revid`). The raw API responses are saved in `wikipedia_snapshots/`, and the parser is `ml/src/parse_wikipedia_auctions.py`.

- Licence: CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/). Credit Wikipedia contributors. Derived datasets you share must use the same licence.
- Columns: `player, auction_year, team, base_price_lakh, sold_price_lakh, status, role, nationality`. Extra provenance columns: `base_price_usd`, `sold_price_usd`, `auction_set`, `source_url`, `source_revid`.

| File | Article | Notes |
|---|---|---|
| auction_2008_wikipedia.csv | https://en.wikipedia.org/wiki/List_of_2008_Indian_Premier_League_auctions_and_personnel_signings | Auction-1 (base and sold prices) and Auction-2 (sold price only), with sold and unsold players. Prices are in **USD**; the lakh columns are left blank. The 5 icon players and the U-19 draft were not auctioned, so they are not included. |
| auction_2009_wikipedia.csv | https://en.wikipedia.org/wiki/List_of_2009_Indian_Premier_League_personnel_changes | **Partial**: only the 17 sold players the article lists. Prices are in USD. No role or nationality. |
| auction_2010_wikipedia.csv | https://en.wikipedia.org/wiki/List_of_2010_Indian_Premier_League_personnel_changes | **Partial**: 11 sold players. Prices are in USD. No role or nationality. |
| auction_2011_wikipedia.csv | https://en.wikipedia.org/wiki/List_of_2011_Indian_Premier_League_personnel_changes | 127 sold players, which looks like the full list. Prices are in USD. No role or nationality. |
| auction_2012_wikipedia.csv | https://en.wikipedia.org/wiki/List_of_2012_Indian_Premier_League_personnel_changes | **Partial**: 25 sold players. Prices are in USD. No role or nationality. |
| auction_2024_wikipedia.csv | https://en.wikipedia.org/wiki/List_of_2024_Indian_Premier_League_personnel_changes | December 2023 auction: all 72 sold players, with prices in lakh. Unsold players are not listed. |
| auction_2026_wikipedia.csv | https://en.wikipedia.org/wiki/List_of_2026_Indian_Premier_League_personnel_changes | December 2025 mini auction: all 77 sold players, with prices in lakh. The total is ₹215.45 cr, which matches the reported total. For most sets the role comes from the set caption. Unsold players are not listed. |

Known data issue: in the 2024 article, Kartik Tyagi (GT) is listed at 500 lakh. Widely reported figures give 60 lakh. The file sums to ₹234.85 cr against a reported total of ₹230.45 cr, a difference of exactly that 4.4 cr. The value was left as the source gives it.

### Considered but not used
- ESPNcricinfo and iplt20.com: not scraped, because their terms forbid it.
- Kaggle: downloads need a login.
- https://github.com/kalilurrahman/IPLAuctionData (MIT): it covers only 2013–2022, which `auction_unified.csv` already has.
