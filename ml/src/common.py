"""Shared paths and constants for the ML pipeline."""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "data" / "raw"
CRICSHEET_RAW = RAW / "cricsheet"
AUCTIONS_RAW = RAW / "auctions"
PROCESSED = ROOT / "data" / "processed"
MODELS = ROOT / "ml" / "models"
GAME_DATA = ROOT / "game" / "public" / "data"
PREDICTIONS = ROOT / "predictions"

# Approximate date each IPL auction was held, keyed by the IPL season it was for.
# Features for an auction only use matches played BEFORE this date (no leakage).
AUCTION_DATES = {
    2008: "2008-02-20", 2009: "2009-02-06", 2010: "2010-01-19", 2011: "2011-01-08",
    2012: "2012-02-04", 2013: "2013-02-03", 2014: "2014-02-12", 2015: "2015-02-16",
    2016: "2016-02-06", 2017: "2017-02-20", 2018: "2018-01-27", 2019: "2018-12-18",
    2020: "2019-12-19", 2021: "2021-02-18", 2022: "2022-02-12", 2023: "2022-12-23",
    2024: "2023-12-19", 2025: "2024-11-24", 2026: "2025-12-16", 2027: "2026-12-16",
}
MEGA_AUCTIONS = {2008, 2011, 2014, 2018, 2022, 2025}

# T20 phases by over number (0-indexed over in Cricsheet JSON).
def phase_of(over: int) -> str:
    if over < 6:
        return "pp"
    if over < 15:
        return "mid"
    return "death"
