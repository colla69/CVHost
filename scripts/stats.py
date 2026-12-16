#!/usr/bin/env python3
"""Visitor stats per page from an export of the Visits table (#123). Read-only.

Usage:
  python3 scripts/stats.py visits.json --from 2026-12-01 --to 2026-12-15
  python3 scripts/stats.py visits.json --all

The input is what `aws dynamodb scan --output json` prints: {"Items": [...]} in DynamoDB's typed
JSON. scripts/README.md says how to make one. The script reads files only and never calls AWS, so it
cannot write to the table.
"""

import argparse
import datetime
import json
import statistics
import sys
from collections import Counter, defaultdict

# Below this, a view is a bounce or a prerender rather than a read (#123).
MIN_VISIBLE_MS = 2000
TOP_REFERRERS = 3
NO_REFERRER = '(none)'


def main(argv=None):
    args = parse_args(argv)
    rows = []
    for path in args.exports:
        rows.extend(load_export(path))
    in_range = [row for row in rows if args.start <= row['day'] <= args.end]
    keep = count_everything if args.all else is_counted
    print_report(page_stats(in_range, keep), args)


def parse_args(argv):
    # UTC, like the `day` the Lambda writes.
    today = datetime.datetime.now(datetime.timezone.utc).date()
    parser = argparse.ArgumentParser(description='Per-page visitor stats from a Visits table export.')
    parser.add_argument('exports', nargs='+', help='JSON file(s) from `aws dynamodb scan --output json`')
    parser.add_argument('--from', dest='start', type=iso_day, default=(today - datetime.timedelta(days=6)).isoformat(),
                        help='first day, YYYY-MM-DD (default: six days ago)')
    parser.add_argument('--to', dest='end', type=iso_day, default=today.isoformat(),
                        help='last day, inclusive, YYYY-MM-DD (default: today)')
    parser.add_argument('--all', action='store_true',
                        help='count bots, views without an exit, and views under 2 s visible too')
    args = parser.parse_args(argv)
    if args.start > args.end:
        parser.error('--from is after --to')
    return args


def iso_day(text):
    try:
        return datetime.date.fromisoformat(text).isoformat()
    except ValueError:
        raise argparse.ArgumentTypeError(f'not a YYYY-MM-DD date: {text}')


def load_export(path):
    with open(path, encoding='utf-8') as handle:
        data = json.load(handle)
    if not isinstance(data, dict) or not isinstance(data.get('Items'), list):
        sys.exit(f'{path}: expected {{"Items": [...]}} as printed by `aws dynamodb scan --output json`')
    return [from_item(item, path) for item in data['Items']]


# Only the attribute types the Lambda writes (S, N, BOOL; infra/lambda/api/store.mjs).
def from_item(item, path):
    row = {}
    for key, typed in item.items():
        (kind, value), = typed.items()
        if kind == 'N':
            row[key] = int(value)
        elif kind in ('S', 'BOOL'):
            row[key] = value
        else:
            sys.exit(f'{path}: unexpected attribute type {kind} in {key}')
    for key in ('path', 'day'):
        if key not in row:
            sys.exit(f'{path}: a row has no {key}: {row.get("id", "(no id)")}')
    return row


def page_stats(rows, keep):
    """One dict per page path, most views first. `keep` picks the rows that count as views."""
    by_path = defaultdict(list)
    for row in rows:
        by_path[row['path']].append(row)
    stats = [one_page(path, page_rows, keep) for path, page_rows in by_path.items()]
    return sorted(stats, key=lambda s: (-s['views'], s['path']))


def one_page(path, rows, keep):
    counted = [row for row in rows if keep(row)]
    visible = sorted(row['visibleMs'] for row in counted if 'visibleMs' in row)
    referrers = Counter(row.get('referrer', NO_REFERRER) for row in counted)
    return {
        'path': path,
        'views': len(counted),
        'median_visible_ms': percentile(visible, 50),
        'p75_visible_ms': percentile(visible, 75),
        # Of every row for the page in the range, filtered or not: the filter would hide the bots.
        'bot_share': sum(1 for row in rows if row.get('bot')) / len(rows),
        'top_referrers': referrers.most_common(TOP_REFERRERS),
    }


# A view with an exit but no visibleMs is kept: the browser sent no time, so it cannot be "under 2 s".
def is_counted(row):
    if row.get('bot') or 'exitAt' not in row:
        return False
    return row.get('visibleMs', MIN_VISIBLE_MS) >= MIN_VISIBLE_MS


def count_everything(row):
    return True


def percentile(values, pct):
    if not values:
        return None
    if len(values) == 1:
        return values[0]
    return statistics.quantiles(values, n=100, method='inclusive')[pct - 1]


def print_report(stats, args):
    scope = 'all rows' if args.all else 'humans, with an exit, at least 2 s visible'
    print(f'{args.start} to {args.end} ({scope})')
    if not stats:
        print('No views in this range.')
        return
    print(f'{"page":<40} {"views":>6} {"median":>8} {"p75":>8} {"bots":>6}  top referrers')
    for s in stats:
        referrers = ', '.join(f'{host} ({count})' for host, count in s['top_referrers'])
        print(f'{s["path"]:<40} {s["views"]:>6} {seconds(s["median_visible_ms"]):>8} '
              f'{seconds(s["p75_visible_ms"]):>8} {s["bot_share"]:>6.0%}  {referrers}')


def seconds(ms):
    return '-' if ms is None else f'{ms / 1000:.1f}s'


if __name__ == '__main__':
    main()
