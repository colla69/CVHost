# infra

CDK v2 (TypeScript) for the site's hosting. It is live. The input is `frontend/dist/`, a directory of
static files; the output is those files over HTTPS at the owner's domain, cheaply and safely. What a
newcomer gets wrong first: a content change never needs `cdk deploy`, and a careless one can take the
site offline.

**Start here:** `bin/cvhost.ts`. Architecture: `README.md`. Publishing and rollback: `../DEPLOYMENT.md`.

```
colarietitosti.info ────┐
cv.colarietitosti.info ─┼─ Route 53 A/AAAA aliases ─ CloudFront ─ OAC ─ private, versioned S3
www.colarietitosti.info ┘                             └─ CloudFront Function (viewer-request):
                                                         cv, www → 301 to the apex; SPA deep links
```

On 2026-12-18 (#201) the site moved from `cv.colarietitosti.info` to the apex, because it is no
longer only a CV page. `cv.` and `www.` now answer with a 301 to the apex, keeping the path. The
Route 53 records keep the construct ids they were created under, keyed on the hostname, not the
role: `cv.` keeps `SiteAlias`, the apex `RedirectApexAlias`, `www` `RedirectWwwAlias`. A swap by
role would have created the apex record under a new id while the old one still held the name
(see Gotchas).

## Map

| What | Where |
|---|---|
| The two stacks: `CvHostDns` (zone, `RETAIN`, termination-protected) and `CvHostSite` (bucket, certificate, function, distribution, aliases) | `lib/dns-stack.ts`, `lib/site-stack.ts` |
| The `cutover` gate that keeps the live aliases | read at `bin/cvhost.ts`, used in `site-stack.ts` for the A/AAAA aliases |
| SPA rewrite and the cv/www 301 | `functions/spa-fallback.js` |
| Cache and security headers | `site-stack.ts`: `CACHING_OPTIMIZED` plus the managed security-headers policy (no CSP), `PRICE_CLASS_100` |
| Stack outputs that `deploy.sh` reads (`BucketName`, `DistributionId`, …) | `site-stack.ts` |
| Records beyond the two stacks | `zone-records.txt`; empty on purpose, its header says why |

## The backend (decided 2026-12-15, built in #121, deployed 2026-12-16)

The owner decided in #120 to add one backend: a Lambda behind CloudFront at `/api/*`, with DynamoDB,
for visitor analytics and blog comments. #121 built it as the `CvHostApi` stack (`lib/api-stack.ts`,
code in `lambda/api/`, resources and the go-live steps in `README.md`). The owner deployed it on
2026-12-16 and set `apiOriginDomain` in `cdk.json` (`7298671`), so `/api/*` on the site reaches it. The boundary:

- One public function (plus, since #213, the scheduled comment digest, which has no URL), one CloudFront behavior (`/api/*`, caching disabled), and DynamoDB: two tables,
  `Visits` and `Comments`, as #121 asked. No server, no container, no VPC. `Visits` has three
  indexes, all sorted by `enterAt`: `byPath`, `byDay` and `byVisit` (one visit's views, #189).
  DynamoDB adds one index per deploy.
- The function URL is public: CloudFront's origin access control cannot sign a `sendBeacon` POST
  (it needs a body hash header the browser cannot set). Reserved concurrency caps calls at once,
  not calls per second, so it does not cap the bill: see `README.md`, Cost.
- First-party only: no third-party tracker, script, font or pixel, and no data leaves the account.
- The frontend calls it with `fetch` or `navigator.sendBeacon`. No HTTP client library, no store.
- Later, out of scope for now: dashboards behind a login. So the table must answer "views of one page
  over a date range" and "all views on one day" without a scan. For example, key a row by
  `PAGE#<path>` and an ISO timestamp, with an index on the day.

### What the analytics may store

The owner wants as much as German and EU law allows **without a consent banner**. Two laws apply:

- **§ 25 TDDDG** (the TTDSG, renamed in May 2024). Storing anything on the visitor's device, or
  reading anything from it, needs consent, whether it is personal data or not. The one exception
  that matters here is "strictly necessary to provide the service the user asked for" (§ 25(2) Nr. 2).
  The DSK's *Orientierungshilfe für Anbieter:innen von Telemedien* (Dec 2022) says reach measurement
  is usually not strictly necessary. So the rule here is: **the analytics script stores nothing on the
  device, and reads nothing from it beyond what the browser sends anyway.**
  **This premise is the main uncertainty.** A script sends every beacon. EDPB Guidelines 2/2023 read
  Art. 5(3) ePrivacy widely: a script that makes the device send data (their tracking-pixel and URL
  cases) can count as access. If German authorities follow that reading, every row below needs
  consent, the "fairly sure" ones too. The DSK guidance draws the line more narrowly. The owner
  accepted that risk (decision 0 below).
- **GDPR**, for what the Lambda stores: legitimate interest, Art. 6(1)(f), for anonymous-as-possible
  reach measurement of one's own site, with data minimisation (Art. 5(1)(c)) and storage limitation
  (Art. 5(1)(e)). Legitimate interest gives visitors a right to object (Art. 21), and the privacy
  notice must name it (Art. 13).

**Not checked online.** Web search and fetch were blocked in the run that wrote this (2026-12-15), so
everything in this section comes from the agent's training knowledge, not from a page it read. Each
source is named so that it can be checked: the § 25 TDDDG text on gesetze-im-internet.de, the DSK
guidance above, EDPB Guidelines 2/2023 on the technical scope of Art. 5(3) ePrivacy, and the CJEU
judgments *Planet49* (C-673/17) and *Breyer* (C-582/14). This is not legal advice. Check before
relying on a "yes".

| Field | Store? | Where it comes from | Basis, and how sure |
|---|---|---|---|
| Page path | Yes, without the query string | The router path, sent in the beacon body | Art. 6(1)(f). Fairly sure. Dropping the query string keeps out anything a visitor typed or a link carried |
| Enter time | Yes | The time the Lambda receives the enter beacon | Art. 6(1)(f). Fairly sure: it is the server's own clock |
| Exit time | Yes, as the time the exit beacon arrives | A beacon sent on `pagehide` | Art. 6(1)(f). **Uncertain** whether listening for `pagehide` counts as reading from the device. The DSK and EDPB texts above are the place to check |
| Visible time | Only if the exit time holds | Summed on the device from `visibilitychange` | **Uncertain**, and less sure than the exit time: the value is measured on the device. If in doubt, drop it |
| Scroll depth | Blog posts only, as `maxScroll`: 0, 25, 50, 75 or 100, the deepest quarter of the post's `<article>` that was on screen | Measured on the device from `scroll` events and sent with the exit beacon (`frontend/src/tracking.js`), kept in a variable only | **Uncertain**, as for the visible time: the value is measured on the device. The owner accepted that (decision 6). Quarters only, so the value says no more than "how far did they read" |
| Referring site | Domain only, never the full URL | `document.referrer`, cut to the host before sending | Art. 6(1)(f) for the domain. A full URL can carry personal data in its path or query, so minimisation rules it out. **Uncertain** whether reading `document.referrer` with a script is access under § 25 |
| Source tag (`from`) | Yes, as `source`: the `from` query parameter only, matching `^[a-z0-9-]{1,32}$`, on the first view of a page load. Any other value sends nothing; every other query parameter is still dropped | The page URL the visitor opened (`location.search`), read in `frontend/src/tracking.js` and kept in a variable only. The Lambda checks the same pattern (`SOURCE` in `lambda/api/app.mjs`) | Art. 6(1)(f). The tag is the owner's own link, not something the visitor typed, and the pattern keeps free text out. Added on 2026-12-21 (#215), decision 7. **Uncertain**, as for the referrer, whether a script reading the URL counts as access under § 25 |
| Browser, OS, device class | Yes, as coarse classes (`Firefox`, `Android`, `mobile`) | Parsed in the Lambda from the `User-Agent` header the beacon carries anyway | Art. 6(1)(f). Fairly sure: the header is sent without a script reading anything |
| Bot flag, and for a bot its reason | Yes: `bot` (true/false) and `botReason`, the fragment of the user agent that matched, at most 64 characters | Parsed in the Lambda from the `User-Agent` header (`describeVisitor` in `lambda/api/visitor.mjs`) | Art. 6(1)(f), as for the browser class. Marked, never dropped, so a dashboard can hide bot rows. Added to this table on 2026-12-16 (PR #159): the privacy page lists it |
| Raw user agent | No | – | Not needed once parsed, and fine-grained enough to help fingerprint a visitor. Minimisation says drop it |
| Browser language | Yes, the primary tag only (`de`) | The `Accept-Language` header, parsed in the Lambda | Art. 6(1)(f). Fairly sure, for the same reason as the user agent. Not `navigator.language`, which a script reads |
| Screen size | No | Only a script can read it | The DSK guidance names reading the screen resolution with a script as access under § 25, so it needs consent. Fairly sure |
| Time zone | No | Only a script can read it (`Intl`) | Same reason as the screen size. Fairly sure. Country gives the same insight |
| Country | Yes | CloudFront's `CloudFront-Viewer-Country` header | Art. 6(1)(f). Fairly sure. CloudFront derives it from the IP, and the IP itself is not kept |
| Per-tab id in `sessionStorage` | **No** | – | Writing to `sessionStorage` is storage on the device, so § 25(1) applies, personal data or not (*Planet49*). Analytics is not strictly necessary, so it needs consent. Fairly sure. Instead, keep a random id **in a JavaScript variable** for the life of the page, and send it with the enter and exit beacons. **Uncertain** whether the EDPB's wide reading of Art. 5(3) covers memory too; it is the least invasive way to link the two |
| Visit id | Yes, as `visitId` | A random id kept in a JavaScript variable for the life of the page, sent with every view of that page load (`frontend/src/tracking.js`). A reload or a new tab starts a new one | The same reasoning as the per-tab id row above: nothing is written to the device, so § 25(1) does not apply on the DSK's reading. **Uncertain** whether the EDPB's wide reading of Art. 5(3) covers memory too. Added on 2026-12-16 (#189), because the dashboard counted every page view as a visitor. Rows are grouped by the `byVisit` index (`visitId`, `enterAt`); a beacon without one, from a cached old bundle, stores the view's own `id` |
| IP address, raw or truncated | **No** | – | A dynamic IP is personal data (*Breyer*). Once the country is known, analytics has no need for it, so minimisation says don't store it. Logging it briefly for security, for example against comment spam, is a separate question for the comments issue |

### The owner's decisions (2026-12-16, on PR #127)

0. **Consent for a script-sent beacon:** the owner does not mind either way. The build follows the
   DSK's narrower reading above: no consent banner. The premise stays the main legal uncertainty.
1. **Privacy notice:** #126 drafts the privacy page in all three languages (what is stored, why, for
   how long, the right to object, AWS as processor). The owner reads it before tracking goes live. No
   lawyer check is planned.
2. **Exit time, visible time and the in-memory id:** kept, as the table above describes them.
3. **Region:** the analytics and comments tables and the Lambda go in `eu-central-1`, so the data stays
   in the EU. The existing `CvHostDns` and `CvHostSite` stacks stay in `us-east-1`.
4. **Retention:** the owner keeps the raw rows with no expiry ("it's not really personal anyway"). No
   TTL. The GDPR's storage limitation (Art. 5(1)(e)) still applies, so the privacy notice must say the
   rows are kept without a fixed end, and the owner can revisit this.
5. **Comments:** their field list belongs to #125, not to this section.
6. **Scroll depth** (2026-12-21, #207): kept, as the table above describes it. The owner accepts the
   same § 25 TDDDG uncertainty as for the visible time and decision 0.
7. **Source tag** (2026-12-21, #215): links the owner shares carry `?from=<tag>`, because Discord and
   phone apps often send no referrer. The analytics keep `from`, and only `from`, as the table above
   describes it. The code holds no list of allowed tags: the release skill picks them. Tags in use
   when this was written, for reference: `hn`, `reddit-claudeai`, `discord`, `linkedin`, `ailounge`.
   The `CvHostApi` Lambda must be deployed before the site, because the old Lambda answers `400` to
   the unknown `from` field and that view is lost. The `cv.`/`www.` 301 in `functions/spa-fallback.js`
   keeps a valid `from` and drops the rest of the query, so an old `cv.` link keeps its tag once
   `CvHostSite` is deployed. CloudFront's `CACHING_OPTIMIZED` leaves the query out of the cache key,
   so every tag gets the same cached page.

### What a comment stores (#125)

One row in `Comments` per comment: `slug` (the post), `createdAt` (the server's ISO time plus a short
random suffix), `name` (up to 80 characters), `text` (up to 2000) and `status`. No IP address, no user agent,
nothing else from the request. Since #213 (2026-12-21) a comment is `approved` at once unless a rule
in `lambda/api/moderation.mjs` holds it: a link (`http`, `www.`, `word.tld` for a short TLD list), a
word from a short EN/DE/IT blocklist, a text mostly of one character, or a text mostly of non-letters.
A held comment is `pending` with `holdReason` (`link`, `blocked-word`, `repeated-character`,
`non-letters`) until the owner approves or rejects it. No duplicate-text rule: no index on the text
answers it without a scan. The `202` reply carries `{ status }` so the form can say which. The form
also sends `website`, a hidden honeypot: when it is filled, the Lambda answers `202` with `approved`,
the answer most real comments get, and stores nothing. Only `approved` comments are served back, as
name, text and time. `frontend/src/fakeApi.js` imports the same rules file.

**Daily digest (#213):** `CommentDigestFunction`, run by an EventBridge rule at 07:00 UTC, counts the
`pending` rows on `byStatus` (a count query, never a scan) and, when there is at least one, mails the
count and the `/admin` link through the SNS topic `CommentAlerts`, to the address in the stack parameter `CommentAlertEmail` (its own parameter, not
`BudgetEmail`, so the cost alerts and the digest can go to different inboxes). No
comment text goes in the mail. It is a second function beside the API one, so the public function has
no publish right. SNS sends a confirmation mail after the first deploy; the owner clicks it once.

### The admin API (#173, built and deployed 2026-12-16)

The owner decided on 2026-12-16 to read the statistics and moderate comments on an `/admin` page.
The page is public code (a separate issue). Only the data is locked: `/api/admin/*` answers `401`
unless the request carries `Authorization: Bearer <access token>` from the admin pool.

- **Pool** (`AdminPool` in `lib/api-stack.ts`): Cognito, Essentials tier, self sign-up off, MFA
  required with an authenticator app (TOTP) only, no SMS and no email codes. Password at least 16
  characters with all four character classes. Account recovery by email, sent by Cognito's own
  sender (no SES). `RETAIN`. Sign-in is the classic hosted UI on the prefix domain
  `cvhost-colarietitosti-admin.auth.eu-central-1.amazoncognito.com`. The newer managed login pages
  would need a branding resource as well.
- **App client** `AdminClient`: public, no secret, authorization code flow with PKCE, scopes `openid`
  and `email`. Callback and sign-out URLs: `https://colarietitosti.info/admin` and
  `http://localhost:8080/admin`. Access and ID tokens last 1 hour, the refresh token 1 day.
- **Outputs** for the page: `AdminUserPoolId`, `AdminClientId`, `AdminLoginDomain`. None is a secret.
- **Token check** (`lambda/api/auth.mjs`): `aws-jwt-verify` checks the signature against the pool's
  JWKS, plus `iss`, `token_use: access`, `client_id` and expiry. No hand-written JWT code.
- **Routes** (`lambda/api/app.mjs`):
  - `GET /api/admin/visits?from=YYYY-MM-DD&to=YYYY-MM-DD`: the raw visit rows of those UTC days,
    both ends included, at most 31 days. One query per day on the `byDay` index, never a scan.
    The limit stays, because it keeps one request inside the 128 MB and the 5 s timeout. Since #230
    the admin page asks for any range: it splits a longer one into pieces of 31 days and sends two at a
    time, so the reserved concurrency of 5 still leaves room for the visitors' beacons
    (`fetchVisits` in `frontend/src/admin/api.js`).
  - `GET /api/admin/comments?status=pending|approved|rejected` (default `pending`): full rows, with
    the `createdAt` suffix that approve and reject need, and `holdReason` on a held one (#213). Read from the `byStatus` index on `Comments`.
  - `POST /api/admin/comments/approve` and `/reject`, body `{"slug": …, "createdAt": …}`: the same
    status change as `scripts/comments.py`. `404` when there is no such comment.
- **CloudFront** forwards `Authorization` on `/api/*` through a custom cache policy `ApiCache`
  (`apiBehavior` in `lib/site-stack.ts`). Without that, CloudFront strips it from `GET` and the admin
  reads always answer `401`. CDK refuses `Authorization` in an origin request policy, although the
  AWS guide lists that way too. A cache key header needs a TTL above 0, so the max TTL is 1 second
  and the default 0. With the Lambda's `Cache-Control: no-store`, nothing is cached in practice.
- **Cost** (checked 2026-12-16 on aws.amazon.com/cognito/pricing): Lite and Essentials include 10,000
  monthly active users free per account, and that free tier does not expire after 12 months. Plus has
  no free tier. SMS and email codes are billed separately through SNS and SES, so the pool uses TOTP
  only. For one user the pool costs 0.

**Create the owner's user once, after the first deploy of `CvHostApi`.** No address of the owner is
in this repo. Fill it in when you run the command, and take the pool id from the `AdminUserPoolId`
output:

```sh
aws cognito-idp admin-create-user --region eu-central-1 \
  --user-pool-id <AdminUserPoolId> --username <your email> \
  --user-attributes Name=email,Value=<your email> Name=email_verified,Value=true
```

Cognito emails a temporary password, valid for 3 days. Then open
`https://<AdminLoginDomain>/login?client_id=<AdminClientId>&response_type=code&scope=openid+email&redirect_uri=http://localhost:8080/admin`
(or wait for the `/admin` page). Sign in with the temporary password, set a new one, and scan the
QR code with an authenticator app to enrol TOTP. From then on every sign-in asks for a code. Until
the `/admin` page exists, the redirect after sign-in lands on a page that does not handle the code
yet. That is expected.

### Cost guards the infra issue must build

The numbers are suggestions from the agent who wrote this, not measured needs. The owner sets them.

- **Reserved concurrency** on the function, low (for example 5), so a flood of requests is throttled
  instead of billed.
- **An AWS Budgets alarm** on the account, for example at 5 USD a month, emailing the owner. It only
  warns; it stops nothing.
- **DynamoDB on demand** (`PAY_PER_REQUEST`), so an idle table costs nothing.
- **No TTL** on raw rows: the owner keeps them (decision 4).
- A small body-size limit and strict field validation in the Lambda, so nobody can use the table as
  free storage.

## Deploying

- **Content** goes out with `scripts/deploy.sh --apply`. It reads the bucket and distribution from the
  `CvHostSite` stack outputs, builds, refuses to sync with `--delete` unless `index.html`, `static/` and a
  non-empty `data/` exist, syncs in three phases with their own `Cache-Control`, invalidates the mutable
  paths, and fetches the live site. Without `--apply` it is a dry run that **still makes read-only AWS
  calls**, so it needs credentials.
- **Infrastructure** changes are `cdk deploy` in `infra/` (`npm --prefix infra run deploy:site` or
  `deploy:dns`). Run `cdk diff` first and show it.
- Auth is `aws login`: interactive, browser-based, and it expires. Never read `~/.aws/credentials`. Both
  scripts export `AWS_CA_BUNDLE` from `~/.aws/corporate-ca.pem` when that file exists. Never use
  `--no-verify-ssl`.
- The domain is registered at Route 53 Domains (moved from Strato 2026-10-03): auto-renew on, transfer
  lock on, privacy on, expires 2028-08-03.
- Two older attempts are in git history, both abandoned: `9915c15` (2021, CDK v1, a VPC nobody needed) and
  a Java CDK stack for Amplify Hosting, deleted in `8dd7cd4`. The latter hardcoded a GitHub token, which is
  still in this public repo's history.

## Gotchas

- This account defaults to `eu-central-1`, but `CvHostDns` and `CvHostSite` are pinned to `us-east-1`,
  so the bucket is there too (`CvHostApi` is in `eu-central-1`), although `deploy.sh`'s `AWS_REGION` defaults to `eu-central-1`.
- `createWebHistory` makes `/news` a real URL that must return `index.html`. That is
  `functions/spa-fallback.js`: it rewrites extensionless paths only. Since #197 (2026-12-17) a
  `/blog/<slug>` path goes to `/blog/<slug>/index.html`, the post's own page with its share tags,
  before that rule. An unknown slug then gets S3's 403, not the app's "no such post": the function
  cannot check that the object exists. `functions/spa-fallback.test.mjs` covers the rules.
- The hashed assets are under `/static/` (`build.assetsDir` in `frontend/vite.config.mjs`). `index.html` is not
  hashed. The PDFs under `data/` render in the `/qualifications` iframe, so they need `application/pdf`.
- The bucket has `RemovalPolicy.DESTROY`.
- **Don't change a Route 53 record's construct id.** CloudFormation creates the new record before deleting
  the old one, and the create fails because the name is taken. Moving a name between the two stacks takes
  two ordered deploys: delete in one, then create in the other. See the `SiteAlias` comment in
  `site-stack.ts`.
- `infra/package.json` names `bin/cvhost.js` in `"bin"`, which never exists. It is harmless.

## Claude Code

Auto mode refuses `cdk deploy` as a production deploy. Run `cdk diff`, show the result, and hand the owner the
deploy command to run with `!`, piped through `tee ~/<name>.log` so you can read the outcome. A `!` command that
prints nothing may not have run at all: check the stack status before reporting success.
