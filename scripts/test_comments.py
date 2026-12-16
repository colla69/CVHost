"""Tests for comments.py with the aws CLI faked. Run: python3 -m unittest discover -s scripts"""

import contextlib
import io
import json
import os
import subprocess
import unittest
import unittest.mock

import comments

FIXTURE = os.path.join(os.path.dirname(__file__), 'fixtures', 'comments.json')


class FakeAws:
    """Stands in for comments.run_aws: records each call and answers like the CLI would."""

    def __init__(self, update_error=None, stack_error=None):
        self.calls = []
        self.update_error = update_error
        self.stack_error = stack_error

    def __call__(self, args):
        self.calls.append(args)
        if args[:2] == ['cloudformation', 'describe-stacks']:
            if self.stack_error:
                raise comments.AwsError(self.stack_error)
            return {'Stacks': [{'Outputs': [
                {'OutputKey': 'VisitsTableName', 'OutputValue': 'CvHostApi-Visits'},
                {'OutputKey': 'CommentsTableName', 'OutputValue': 'CvHostApi-Comments'},
            ]}]}
        if args[:2] == ['dynamodb', 'scan']:
            with open(FIXTURE, encoding='utf-8') as handle:
                return json.load(handle)
        if args[:2] == ['dynamodb', 'update-item']:
            if self.update_error:
                raise comments.AwsError(self.update_error)
            return {}
        raise AssertionError(f'unexpected aws call: {args}')

    def option(self, call, name):
        return call[call.index(name) + 1]


def run(aws, *args):
    out = io.StringIO()
    with contextlib.redirect_stdout(out):
        comments.main(list(args), aws)
    return out.getvalue()


class ListPending(unittest.TestCase):
    def setUp(self):
        self.aws = FakeAws()
        self.out = run(self.aws, 'list')

    def test_reads_the_table_name_from_the_stack_output(self):
        scan = self.aws.calls[-1]
        self.assertEqual(self.aws.option(scan, '--table-name'), 'CvHostApi-Comments')

    def test_asks_for_pending_comments_only(self):
        scan = self.aws.calls[-1]
        self.assertEqual(self.aws.option(scan, '--filter-expression'), '#status = :pending')
        self.assertEqual(json.loads(self.aws.option(scan, '--expression-attribute-values')),
                         {':pending': {'S': 'pending'}})

    def test_oldest_first_with_the_id_to_approve_by(self):
        first = self.out.index('first-post 2026-12-02T10:15:00.000Z#a1b2c3')
        second = self.out.index('second-post 2026-12-03T08:00:00.000Z#k2m9qa')
        self.assertLess(first, second)

    def test_strips_control_characters_from_strangers_text(self):
        self.assertNotIn('\x1b', self.out)
        self.assertNotIn('\x07', self.out)
        self.assertNotIn('‮', self.out)
        self.assertIn('Max[2J Mustermann', self.out)

    def test_indents_every_line_of_the_text_so_it_cannot_pass_as_an_id_line(self):
        self.assertIn('\n    approve other-post 2026-01-01[31m red evil\n', self.out)

    def test_counts_them(self):
        self.assertIn('2 pending', self.out)


class SetStatus(unittest.TestCase):
    def test_approve_sets_status_on_that_key_only_if_it_exists(self):
        aws = FakeAws()
        out = run(aws, '--table', 'T', 'approve', 'first-post', '2026-12-02T10:15:00.000Z#a1b2c3')
        update = aws.calls[-1]
        self.assertEqual(len(aws.calls), 1, 'with --table, no stack lookup')
        self.assertEqual(aws.option(update, '--table-name'), 'T')
        self.assertEqual(json.loads(aws.option(update, '--key')),
                         {'slug': {'S': 'first-post'}, 'createdAt': {'S': '2026-12-02T10:15:00.000Z#a1b2c3'}})
        self.assertEqual(json.loads(aws.option(update, '--expression-attribute-values')),
                         {':status': {'S': 'approved'}})
        self.assertEqual(aws.option(update, '--condition-expression'), 'attribute_exists(slug)')
        self.assertIn('approved', out)

    def test_reject(self):
        aws = FakeAws()
        run(aws, '--table', 'T', 'reject', 'first-post', '2026-12-02T10:15:00.000Z#a1b2c3')
        self.assertEqual(json.loads(aws.option(aws.calls[-1], '--expression-attribute-values')),
                         {':status': {'S': 'rejected'}})

    def test_unknown_id_says_so(self):
        aws = FakeAws(update_error='An error occurred (ConditionalCheckFailedException) when calling UpdateItem')
        with self.assertRaises(SystemExit) as stop:
            run(aws, '--table', 'T', 'approve', 'first-post', 'nope')
        self.assertIn('no comment first-post nope', str(stop.exception.code))

    def test_other_update_errors_show_the_aws_message(self):
        aws = FakeAws(update_error='An error occurred (AccessDeniedException) when calling UpdateItem')
        with self.assertRaises(SystemExit) as stop:
            run(aws, '--table', 'T', 'approve', 'first-post', 'x')
        self.assertIn('AccessDeniedException', str(stop.exception.code))


class AwsFailure(unittest.TestCase):
    def test_list_shows_why_aws_failed(self):
        aws = FakeAws(stack_error='Stack with id CvHostApi does not exist')
        with self.assertRaises(SystemExit) as stop:
            run(aws, 'list')
        self.assertEqual(stop.exception.code, 'aws failed: Stack with id CvHostApi does not exist')


class RunAws(unittest.TestCase):
    def test_a_failed_call_carries_the_cli_stderr(self):
        failed = subprocess.CalledProcessError(254, ['aws'], stderr='The SSO session has expired\n')
        with unittest.mock.patch('subprocess.run', side_effect=failed):
            with self.assertRaises(comments.AwsError) as raised:
                comments.run_aws(['dynamodb', 'scan'])
        self.assertEqual(str(raised.exception), 'The SSO session has expired')


if __name__ == '__main__':
    unittest.main()
