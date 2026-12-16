"""Tests for stats.py against a made-up export. Run: python3 -m unittest discover -s scripts"""

import contextlib
import io
import os
import unittest

import stats

FIXTURE = os.path.join(os.path.dirname(__file__), 'fixtures', 'visits.json')


def run(*args):
    out = io.StringIO()
    with contextlib.redirect_stdout(out):
        stats.main([FIXTURE, *args])
    return out.getvalue()


def stats_for(keep, start='2026-12-01', end='2026-12-02'):
    rows = [row for row in stats.load_export(FIXTURE) if start <= row['day'] <= end]
    return {page['path']: page for page in stats.page_stats(rows, keep)}


class DefaultFilter(unittest.TestCase):
    def setUp(self):
        self.pages = stats_for(stats.is_counted)

    def test_drops_bots_views_without_exit_and_short_views(self):
        # t4 (1.5 s), t5 (no exit) and t6 (bot) go; t7 has an exit but no visible time and stays.
        self.assertEqual(self.pages['/blog/first-post']['views'], 4)

    def test_visible_time_median_and_p75(self):
        page = self.pages['/blog/first-post']
        self.assertEqual(page['median_visible_ms'], 6000)
        self.assertEqual(page['p75_visible_ms'], 8000)

    def test_bot_share_counts_every_row_of_the_page(self):
        self.assertAlmostEqual(self.pages['/blog/first-post']['bot_share'], 1 / 7)
        self.assertEqual(self.pages['/about']['bot_share'], 1.0)
        self.assertEqual(self.pages['/about']['views'], 0)

    def test_top_referrers(self):
        self.assertEqual(self.pages['/blog/first-post']['top_referrers'],
                         [('search.example', 2), ('(none)', 1), ('code.example', 1)])


class AllRows(unittest.TestCase):
    def test_counts_everything(self):
        page = stats_for(stats.count_everything)['/blog/first-post']
        self.assertEqual(page['views'], 7)
        self.assertEqual(page['median_visible_ms'], 6000)


class DateRange(unittest.TestCase):
    def test_range_is_inclusive_and_drops_other_days(self):
        self.assertEqual(stats_for(stats.count_everything, '2026-12-05', '2026-12-05')['/about']['views'], 1)
        self.assertNotIn('/blog/first-post', stats_for(stats.count_everything, '2026-12-05', '2026-12-05'))


class Report(unittest.TestCase):
    def test_prints_one_line_per_page(self):
        out = run('--from', '2026-12-01', '--to', '2026-12-02')
        self.assertIn('/blog/first-post', out)
        self.assertIn('6.0s', out)
        self.assertIn('search.example (2)', out)

    def test_all_flag_changes_the_scope_line(self):
        self.assertIn('all rows', run('--from', '2026-12-01', '--to', '2026-12-02', '--all'))

    def test_empty_range(self):
        self.assertIn('No views', run('--from', '2027-01-01', '--to', '2027-01-02'))


if __name__ == '__main__':
    unittest.main()
