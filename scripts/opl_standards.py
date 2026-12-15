"""
Builds src/data/oplStandards.json from the OpenPowerlifting bulk CSV.

    python scripts/opl_standards.py path/to/openpowerlifting-latest.zip

Data: https://openpowerlifting.gitlab.io/opl-csv/  (public domain)

Method
- Raw (unequipped) results only, lifters aged 18+ where age is known.
- One value per lifter and lift: their best successful attempt, with the
  bodyweight they had on that day.
- Lifters are grouped into 5 kg bodyweight bins. For every percentile
  (1, 5, 10, ... 95, 99) we fit  lift = a * bodyweight^b  across bins
  (least squares in log space, weighted by lifter count), which gives smooth
  standards for any bodyweight.
"""

import csv
import io
import json
import math
import sys
import zipfile
from collections import defaultdict
from datetime import date

LIFTS = {'squat': 'Best3SquatKg', 'bench': 'Best3BenchKg', 'deadlift': 'Best3DeadliftKg'}
PCTS = [1, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 99]
BIN = 5
RANGE = {'M': (55, 140), 'F': (45, 110)}
MIN_PER_BIN = 150


def num(s):
    try:
        return float(s)
    except (TypeError, ValueError):
        return None


def percentile(sorted_vals, p):
    if not sorted_vals:
        return None
    k = (len(sorted_vals) - 1) * p / 100
    f = math.floor(k)
    c = min(f + 1, len(sorted_vals) - 1)
    return sorted_vals[f] + (sorted_vals[c] - sorted_vals[f]) * (k - f)


def main(path):
    zf = zipfile.ZipFile(path)
    name = next(n for n in zf.namelist() if n.endswith('.csv'))
    best = {}  # (sex, name, lift) -> (kg, bodyweight)
    rows = 0
    with zf.open(name) as raw:
        reader = csv.DictReader(io.TextIOWrapper(raw, encoding='utf-8', newline=''))
        for r in reader:
            rows += 1
            if r['Equipment'] != 'Raw' or r['Sex'] not in ('M', 'F'):
                continue
            age = num(r['Age'])
            if age is not None and age < 18:
                continue
            bw = num(r['BodyweightKg'])
            if not bw or bw < 35 or bw > 200:
                continue
            for lift, col in LIFTS.items():
                kg = num(r[col])
                if not kg or kg <= 0:
                    continue
                key = (r['Sex'], r['Name'], lift)
                if key not in best or kg > best[key][0]:
                    best[key] = (kg, bw)

    out = {
        'source': 'OpenPowerlifting (openpowerlifting.org), public domain',
        'dataset': name.split('/')[0],
        'built': date.today().isoformat(),
        'filter': 'Raw, age 18+, best result per lifter',
        'percentiles': PCTS,
        'sex': {},
    }
    for sex in ('M', 'F'):
        lo, hi = RANGE[sex]
        out['sex'][sex] = {}
        for lift in LIFTS:
            bins = defaultdict(list)
            for (s, _, l), (kg, bw) in best.items():
                if s == sex and l == lift and lo <= bw < hi:
                    bins[int(bw // BIN) * BIN].append(kg)
            usable = {b: sorted(v) for b, v in bins.items() if len(v) >= MIN_PER_BIN}
            fits_a, fits_b = [], []
            for p in PCTS:
                xs, ys, ws = [], [], []
                for b, vals in usable.items():
                    v = percentile(vals, p)
                    if v and v > 0:
                        xs.append(math.log(b + BIN / 2))
                        ys.append(math.log(v))
                        ws.append(len(vals))
                sw = sum(ws)
                mx = sum(w * x for w, x in zip(ws, xs)) / sw
                my = sum(w * y for w, y in zip(ws, ys)) / sw
                sxx = sum(w * (x - mx) ** 2 for w, x in zip(ws, xs))
                sxy = sum(w * (x - mx) * (y - my) for w, x, y in zip(ws, xs, ys))
                b_exp = sxy / sxx
                a = math.exp(my - b_exp * mx)
                fits_a.append(round(a, 4))
                fits_b.append(round(b_exp, 4))
            out['sex'][sex][lift] = {
                'a': fits_a,
                'b': fits_b,
                'lifters': sum(len(v) for v in usable.values()),
                'bodyweightRange': [min(usable), max(usable) + BIN],
            }
            print(sex, lift, out['sex'][sex][lift]['lifters'], 'lifters, bins', sorted(usable), file=sys.stderr)
    print(rows, 'rows read', file=sys.stderr)
    json.dump(out, sys.stdout, indent=1)


if __name__ == '__main__':
    main(sys.argv[1])
