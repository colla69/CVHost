# CVHost

The owner's personal CV / portfolio site: a static Vue 3 SPA, with one small backend planned (see Stack), live at
https://colarietitosti.info/ (moved from `cv.`, which now 301s there, on 2026-12-18) and public at github.com/colla69/CVHost. The repo also holds the CV as
markdown, the CDK code that hosts the site, and the owner's job-search archive. **Everything in it is
public**: no secret and nothing private about the owner goes in, and `jobs/` is public on purpose.

Components have their own `CLAUDE.md`, which loads when a file in that folder is read:
`frontend/`, `infra/`, `CV/`, `jobs/`. The site's three-language rules are in `.claude/rules/`.

## Stack

- Vue 3 (Options API), Vuetify 4 (since #163), vue-router 5 (since #162), built by Vite (since #151; vue-cli 5 on webpack before). JavaScript, no TypeScript.
  No store and no HTTP client library in the frontend.
- **One backend, by the owner's decision of 2026-12-15 (#120):** a Lambda behind CloudFront at `/api/*`,
  with DynamoDB, for visitor analytics and blog comments. Don't remove it as a leftover: the old
  backend was deleted in `8dd7cd4`, and this one is new and intended. Still no server to run, no
  third-party tracking and no third-party script. The boundary, the analytics field list and the cost
  guards are in `infra/CLAUDE.md`. It is live: `CvHostApi` was deployed and wired into CloudFront on
  2026-12-16 (`7298671`).
- npm, with the lockfile in `frontend/`. Node 26: `.nvmrc` at the root, and `"engines": { "node": ">=26" }`
  in `frontend/package.json` and `infra/package.json`. CI sets `node-version: 26` in its workflows by
  hand, so change both when the version moves.
- Infra: AWS CDK v2 in TypeScript (`infra/`). Two hosting stacks in `us-east-1`, and `CvHostApi`
  (the `/api` backend, built in #121, deployed 2026-12-16) in `eu-central-1`.
- Python 3, standard library only, for `jobs/tools/` and `CV/md2typst.py`. The CV PDFs render with typst.
- Playwright browser tests in `frontend/tests/e2e/`, and no unit tests. CI (`.github/workflows/test.yml`) runs lint, the build and the browser tests on every PR and push to `master`. Deploys are run by hand.

## Commands

Run npm from the repo root as `npm --prefix frontend run <script>`. No `cd` needed.

| Task | Command |
|---|---|
| Dev server, hot reload, :8080 | `npm --prefix frontend run serve` (Vite; the browser tests start it on their own port) |
| Build into `frontend/dist/` (the gitignored, deployable artifact) | `npm --prefix frontend run build` |
| Lint, report only | `npm --prefix frontend run lint -- --no-fix` |
| Lint and **auto-fix** (the default) | `npm --prefix frontend run lint` |
| Browser tests (starts the dev server itself) | `npm --prefix frontend test`; once per machine: `npx --prefix frontend playwright install chromium` |
| Type-check the CDK code | `npx --prefix infra tsc --noEmit -p infra` (no infra lint exists) |
| Publish content to production | `scripts/deploy.sh --apply`; see `infra/CLAUDE.md` |
| Render the three CV PDFs | `CV/build-pdf.sh`; writes into the gitignored `CV/out/`. The site has no CV download since 2026-12-15 |
| Validate job data, rebuild its index | `python3 jobs/tools/ingest.py`; it **writes in place**, with no check-only mode |

Verification is lint clean, a successful build, the browser tests, and looking at the affected page in a browser. Say what
you ran. Don't claim more than you checked.

A long check runs through the `marketplace-base:test-runner` agent, which runs it on Haiku and reports only
what failed, so the output stays out of the session.

## Map

| Component | Responsibility | Start here |
|---|---|---|
| `frontend/` | The whole application, and the static data it serves | `frontend/src/main.js`, then `router.js` |
| `infra/` | CDK: DNS, CloudFront, private S3, certificate | `infra/bin/cvhost.ts`, `infra/README.md` |
| `scripts/` | `deploy.sh` (content out), `aws-infra.sh` (read-only diagnostics) | `scripts/deploy.sh` |
| `CV/` | The master CV, its German and Italian versions, the PDF pipeline | `CV/CV.md`, `CV/build-pdf.sh` |
| `jobs/` | The job search and its full history | `jobs/README.md`, `jobs/tools/ingest.py` |

Docs: `DEPLOYMENT.md` (publish and roll back), `infra/README.md` (architecture), `jobs/README.md`,
`STRATO-EXIT.md` (the history of leaving the old host).

## Conventions

- The site is in English, German and Italian. Every user-visible string exists in all three: see
  `.claude/rules/trilingual-site.md`.
- Two-space indent, single quotes, no semicolons. eslint enforces it in `frontend/`; by habit it holds in
  `infra/` and `functions/spa-fallback.js` too, where nothing enforces it.
- Comments say why, and often record the dated incident behind a rule ("on 2026-10-14 …"). Match that.
- Branch name `feature/aws` is left over from abandoned infrastructure attempts (`DEPLOYMENT.md`, History).

## Boundaries

- **`v-html` is for strings the owner wrote by hand.** Never route anything from outside the repo into it.
- **Fonts stay self-hosted** in `frontend/public/fonts/`. Never use a Google Fonts CDN link: it would
  send every visitor's IP to Google, which this site deliberately avoids. Images are local too, never
  hot-linked.
- **Never deploy `CvHostSite` with `-c cutover=false`** unless you mean to take the site offline.
  `"cutover": true` in `infra/cdk.json` keeps the live aliases.
- **Never point a DNS record at the old Strato box** (`85.214.103.161`). It serves nothing here and goes
  away with the Strato account on 2026-11-02.
- Production deploys are the owner's to run: preview with `cdk diff`, and see `infra/CLAUDE.md`.
- Never commit a secret. A token sits in this repo's history from a deleted CDK stack. `.env`,
  `scripts/.env.deploy` and `CV/additionalInfo.md` are gitignored for that reason.

## How knowledge is kept here

This file, the `CLAUDE.md` files in `frontend/`, `infra/`, `CV/` and `jobs/`, and `.claude/rules/` hold the
facts. They load by themselves when a file in that area is read. The agent files under `.claude/agents/` hold the
process. An agent's file only loads when that agent is started as a subagent, and many sessions don't
start one, cloud project threads included. So:

- **Before working in an agent's area, read its file yourself** even if you won't start it: job search →
  `job-scout.md` and `jobs/README.md`; hosting → `aws-deployer.md`; CV text → `cv-strategist.md`.
- **The repo is the only memory every session shares.** Claude memory may be off and chat history does
  not reach new sessions. When you learn a fact a later session would otherwise have to rediscover (how
  something outside the repo was set up, who can change it, why a step failed), write it into the file
  for its subject in the same PR.
- **The repo states intent, not live state.** Scheduled tasks, cloud environments, secrets and GitHub
  access are settings on the owner's account. Check them with a tool before promising anything that
  depends on them, and never write a planned change into a doc as done before it is.
- **Check before you claim, in every answer.** A time, a count, a status, a cause or a limit you tell the
  owner is either checked first (say what you checked) or plainly marked as a guess. Limits you set
  yourself (search budgets, caps) are your choices, not facts: say so, and fit them to what the owner
  asked for. The owner asked for this on 2026-10-15 after a made-up run time and a promised nightly run
  that was switched off.

## Job search: the scheduled tasks

`job-scout` runs on demand (`claude --agent job-scout`, or `@agent-job-scout`) and as a scheduled cloud
task meant to run every night at 02:07 Berlin time. The rules for `jobs/` are in `jobs/CLAUDE.md`.

The scheduled tasks live on the owner's claude.ai account, not in this repo, and who can change one
depends on how it was made. Claude can only edit a scheduled task that the same kind of tool created:

- **`job-scout daily sweep`** (`trig_01QPAgZ4cJdDiWQdW3HHCrK3`) is the current one. It was created on
  2026-10-27 on the routines page (claude.ai/code/routines), driven by a cloud thread through the owner's
  browser, so that it could run on `claude-sonnet-5-5`: CVHost repo, the `MyEnvJobSearch` environment, no
  connectors, no notifications. Each run is a plain cloud session, not a project thread. A cloud session
  cannot edit it (`update_trigger` refuses tasks created through the web page); change it on that page.
  It was created switched off.
- The earlier **`job-scout daily sweep`** (`trig_01Go9nbvEsAdDwfBmSRrQfGL`, created 2026-10-15 by a project
  thread) was deleted on 2026-10-27. A task a project thread creates starts a new project thread per run,
  and neither `create_trigger` nor `update_trigger` can set its model, so it could not be moved to Sonnet.
  Don't recreate the sweep from a project thread if the model matters.
- The older **`job-scout sweep`** (`trig_01QJBZG6WBiStVKEjUzcj3EF`, Mon/Thu, created 2026-09-28 through the
  API from the owner's computer) read as not found on 2026-10-27.

Whether a task is on, its schedule and its environment are live state that no file here can show: check
with the scheduled-task tools before saying a run will happen.

## Releasing a blog post

The `release-article` skill (`.claude/skills/release-article/`) drafts a link and one line per site
for a new post, tagged `?from=<site>`, and logs each release in `writing/releases/`. The site list
and each site's rules are in its `sites.md`. It drafts only; the owner posts.

## Agents

Changes to the site itself (features, fixes, styling) are made in the main session. Five specialists live in
`.claude/agents/`, each carrying deeper context than this file:

- `unit-tester` — the Playwright browser tests; must agree on any other test tool before installing it
- `aws-deployer` — hosting and deployment; confirms before any mutating AWS call
- `cv-strategist` — the CV as a document: story, wording, recruiter/ATS keywords, and whether the CV
  and the site still agree, in all three languages. Edits the `CV/` markdown and writes the site's German
  and Italian text (text values only); every other site fix is reported back to the main session
- `job-scout` — finds and vets remote permanent and freelance roles, scores them against the CV, keeps
  the history in `jobs/`. Never applies or contacts anyone
- `job-reviewer` — re-checks a new job-scout sweep before the owner reads it: live links, Germany, pay
  projection and CV claims; demotes or corrects postings in that sweep only
