"""Download Cricsheet ball-by-ball zips and the people register into data/raw/cricsheet.

Cricsheet data is released under the Open Data Commons Attribution License (ODC-By).
Credit: https://cricsheet.org
Usage: python ml/src/download_data.py [--force]
"""
import argparse
import sys

import requests

from common import CRICSHEET_RAW

BASE = "https://cricsheet.org"
ZIPS = [
    "ipl_json.zip",   # Indian Premier League
    "t20s_male_json.zip",  # T20 internationals (men only)
    "bbl_json.zip",   # Big Bash League
    "psl_json.zip",   # Pakistan Super League
    "cpl_json.zip",   # Caribbean Premier League
    "sat_json.zip",   # SA20
    "ilt_json.zip",   # International League T20
    "mlc_json.zip",   # Major League Cricket
    "ntb_json.zip",   # Vitality Blast
    "bpl_json.zip",   # Bangladesh Premier League
    "lpl_json.zip",   # Lanka Premier League
    "sma_json.zip",   # Syed Mushtaq Ali Trophy (domestic India, if available)
]
REGISTER = ["people.csv", "names.csv"]


def fetch(url, dest, force):
    if dest.exists() and not force:
        print(f"skip  {dest.name} (exists)")
        return True
    r = requests.get(url, timeout=120)
    if r.status_code != 200:
        print(f"miss  {url} -> HTTP {r.status_code}")
        return False
    dest.write_bytes(r.content)
    print(f"saved {dest.name} ({len(r.content)/1e6:.1f} MB)")
    return True


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--force", action="store_true")
    a = ap.parse_args()
    CRICSHEET_RAW.mkdir(parents=True, exist_ok=True)
    ok = all([
        fetch(f"{BASE}/downloads/ipl_json.zip", CRICSHEET_RAW / "ipl_json.zip", a.force),
        fetch(f"{BASE}/register/people.csv", CRICSHEET_RAW / "people.csv", a.force),
    ])
    for z in ZIPS[1:]:
        fetch(f"{BASE}/downloads/{z}", CRICSHEET_RAW / z, a.force)
    fetch(f"{BASE}/register/names.csv", CRICSHEET_RAW / "names.csv", a.force)
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
