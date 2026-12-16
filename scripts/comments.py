#!/usr/bin/env python3
"""Moderate blog comments in the Comments table (#125): list the pending ones, approve or reject one.

Usage:
  python3 scripts/comments.py list
  python3 scripts/comments.py approve first-post '2026-12-02T10:15:00.000Z#a1b2c3'
  python3 scripts/comments.py reject  first-post '2026-12-02T10:15:00.000Z#a1b2c3'

A comment's id is its table key: the article slug and `createdAt`, which `list` prints. The script
calls the `aws` CLI with the credentials of the shell it runs in. The table name is the
`CommentsTableName` output of the `CvHostApi` stack, unless `--table` names it.
"""

import argparse
import json
import subprocess
import sys
import unicodedata

REGION = 'eu-central-1'
STACK = 'CvHostApi'
TABLE_OUTPUT = 'CommentsTableName'
STATUS = {'approve': 'approved', 'reject': 'rejected'}
TEXT_INDENT = '    '


class AwsError(Exception):
    """A failed `aws` call. The message is the CLI's stderr, which says why (expired login, no stack, ...)."""


def main(argv=None, aws=None):
    aws = aws or run_aws
    args = parse_args(argv)
    try:
        moderate(args, aws)
    except AwsError as error:
        sys.exit(f'aws failed: {error}')


def moderate(args, aws):
    table = args.table or table_name(aws)
    if args.command == 'list':
        print_pending(pending_comments(aws, table))
        return
    set_status(aws, table, args.slug, args.created_at, STATUS[args.command])
    print(f'{STATUS[args.command]}: {plain_line(args.slug)} {plain_line(args.created_at)}')


def parse_args(argv):
    parser = argparse.ArgumentParser(description='Moderate blog comments in the Comments table.')
    parser.add_argument('--table', help=f'table name (default: the {TABLE_OUTPUT} output of {STACK})')
    commands = parser.add_subparsers(dest='command', required=True)
    commands.add_parser('list', help='list the pending comments, oldest first')
    for command in STATUS:
        one = commands.add_parser(command, help=f'mark one comment {STATUS[command]}')
        one.add_argument('slug', help='the article slug, as `list` prints it')
        one.add_argument('created_at', help='the createdAt value, as `list` prints it')
    return parser.parse_args(argv)


def run_aws(args):
    try:
        result = subprocess.run(['aws', *args, '--region', REGION, '--output', 'json'],
                                capture_output=True, text=True, check=True)
    except FileNotFoundError:
        sys.exit('the aws CLI is not installed or not on PATH')
    except subprocess.CalledProcessError as error:
        raise AwsError(error.stderr.strip()) from error
    return json.loads(result.stdout) if result.stdout.strip() else {}


def table_name(aws):
    stack = aws(['cloudformation', 'describe-stacks', '--stack-name', STACK])['Stacks'][0]
    for output in stack.get('Outputs', []):
        if output['OutputKey'] == TABLE_OUTPUT:
            return output['OutputValue']
    sys.exit(f'{STACK} has no {TABLE_OUTPUT} output')


# A scan, not a query: pending comments can sit under any slug. The CLI follows every page itself.
def pending_comments(aws, table):
    result = aws(['dynamodb', 'scan', '--table-name', table,
                  '--filter-expression', '#status = :pending',
                  '--expression-attribute-names', json.dumps({'#status': 'status'}),
                  '--expression-attribute-values', json.dumps({':pending': {'S': 'pending'}})])
    rows = [{key: typed['S'] for key, typed in item.items() if 'S' in typed} for item in result.get('Items', [])]
    return sorted(rows, key=lambda row: row.get('createdAt', ''))


# The condition keeps a mistyped id from creating a new row that holds only a status.
def set_status(aws, table, slug, created_at, status):
    try:
        aws(['dynamodb', 'update-item', '--table-name', table,
             '--key', json.dumps({'slug': {'S': slug}, 'createdAt': {'S': created_at}}),
             '--update-expression', 'SET #status = :status',
             '--condition-expression', 'attribute_exists(slug)',
             '--expression-attribute-names', json.dumps({'#status': 'status'}),
             '--expression-attribute-values', json.dumps({':status': {'S': status}})])
    except AwsError as error:
        if 'ConditionalCheckFailedException' not in str(error):
            raise
        sys.exit(f'no comment {plain_line(slug)} {plain_line(created_at)}: check both against `list`')


def print_pending(rows):
    print(f'{len(rows)} pending')
    for row in rows:
        print()
        print(f'{plain_line(row.get("slug", ""))} {plain_line(row.get("createdAt", ""))}')
        print(f'  from: {plain_line(row.get("name", ""))}')
        # Indented, so a line inside the text cannot pass for an id line.
        for line in plain_text(row.get('text', '')).split('\n'):
            print(f'{TEXT_INDENT}{line}')


# Name and text come from strangers: an escape sequence could rewrite the terminal, and a bidi
# override could make the text read differently from what it is. Unicode category C covers both.
def plain_text(text):
    return ''.join(ch for ch in text.replace('\r\n', '\n') if ch == '\n' or is_printable(ch))


def plain_line(text):
    return ''.join(ch for ch in text if is_printable(ch))


def is_printable(ch):
    return unicodedata.category(ch) not in ('Cc', 'Cf', 'Cs', 'Co', 'Cn', 'Zl', 'Zp')


if __name__ == '__main__':
    main()
