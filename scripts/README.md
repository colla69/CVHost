# scripts

| Script | What it does |
|---|---|
| `deploy.sh` | Publishes the built site. See `DEPLOYMENT.md` |
| `aws-infra.sh` | Read-only diagnostics of the hosting. See `infra/README.md` |
| `stats.py` | Visitor stats per page, from an export of the `Visits` table. Read-only |
| `comments.py` | Lists the pending blog comments, and approves or rejects one. Writes to the `Comments` table |

## Visitor stats

`stats.py` reads a JSON export of the `Visits` table (built in #121) and prints, per page and for a
date range: views, median and p75 visible time, the share of rows flagged as bots, and the top three
referring sites. It reads files only and makes no AWS call, so it cannot write to the table.

1. Export the table. The table name is the `VisitsTableName` output of the `CvHostApi` stack:

   ```sh
   TABLE=$(aws cloudformation describe-stacks --region eu-central-1 --stack-name CvHostApi \
     --query "Stacks[0].Outputs[?OutputKey=='VisitsTableName'].OutputValue" --output text)
   aws dynamodb scan --region eu-central-1 --table-name "$TABLE" --output json > /tmp/visits.json
   ```

   Both calls only read. The scan reads the whole table, which costs next to nothing while the table
   is small. These two commands were written before the stack was deployed (2026-12-16), and no
   run against the real table is recorded here. Write the export outside the repo, as here: it is visitor
   data, and the repo is public.

2. Print the stats:

   ```sh
   python3 scripts/stats.py /tmp/visits.json                   # the last seven days, today included
   python3 scripts/stats.py /tmp/visits.json --from 2026-12-01 --to 2026-12-15
   python3 scripts/stats.py /tmp/visits.json --all             # no filtering
   ```

   Days are UTC days: the range matches each row's `day`, which the Lambda takes from the enter time
   in UTC.

By default the script counts a view only if it is not flagged `bot`, has an exit, and was visible for
at least 2 seconds. A view with an exit but no visible time counts, because the browser sent no time
to judge. `--all` counts every row. The bot share is always taken over every row of the page, since the
filter would hide the bots.

The tests run on a made-up export in `fixtures/visits.json`: `python3 -m unittest discover -s scripts`.
CI runs them.

## Moderating comments

A new blog comment is stored as `pending` and stays off the site until the owner approves it (#125).
`comments.py` does that with the `aws` CLI and the credentials of the shell it runs in (`aws login`).
It finds the table through the `CommentsTableName` output of the `CvHostApi` stack, in
`eu-central-1`; `--table <name>` skips that lookup.

```sh
python3 scripts/comments.py list                                                  # pending, oldest first
python3 scripts/comments.py approve first-post '2026-12-02T10:15:00.000Z#a1b2c3'
python3 scripts/comments.py reject  first-post '2026-12-02T10:15:00.000Z#a1b2c3'
```

A comment's id is its table key, the article slug and `createdAt`, as `list` prints them on one line.
Quote `createdAt`: it holds a `#`. Approving or rejecting an id that is not in the table fails and
writes nothing. Rejected comments stay in the table, and `reject` can be undone with `approve`.

`list` scans the whole table and keeps the pending rows, which costs next to nothing while the table is
small. Names and texts come from strangers, so it prints them with control characters removed
(terminal escape codes, bidi overrides), and indents every line of a text so it cannot pass for an id
line.

The script was written before the stack was deployed (2026-12-16), and no run against the real
table is recorded here. The tests fake the `aws` calls and read the made-up `fixtures/comments.json`.
