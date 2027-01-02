# frontend

The whole application: the Vue app in `src/`, and everything it serves in `public/`. It is an SPA whose
pages and content are static, so a "feature" is usually a component or a data edit. Its one backend, a
Lambda at `/api/*` for visitor analytics and blog comments, is built (#121) and live since 2026-12-16; what
the frontend may send it, and what it may not read from the browser, is in `infra/CLAUDE.md`. Call it
with `fetch` or `navigator.sendBeacon`, no client library. What a newcomer gets wrong first:
every text exists in three languages, and the content lives in JSON, not in markup.

**Start here:** `src/main.js` (8 lines), then `src/router.js`. `src/components/Home.vue` is the largest
page and uses every pattern: `COPY`/`pick`, both content files, `NOW`. For
`v-html` copy, see `src/components/CV/AboutMe.vue`.

## Map

| What | Where |
|---|---|
| Routes, tab titles, the catch-all redirect to `/` | `src/router.js` (`meta.title` comes from `pageLabel()`, except `/`; `/contact` is a redirect to `/`) |
| The one list of pages and their labels | `src/nav.js` `PAGES`; `pageLabel(path)` throws on an unknown path |
| Language module | `src/i18n.js`; rules in `.claude/rules/trilingual-site.md` |
| Design tokens, fonts, utility classes | `src/app.css`; `lg-page` and `lg-inner` are in the unscoped `<style>` of `App.vue` |
| Vuetify palettes, component defaults and breakpoints | `src/plugins/vuetify.js`. It keeps Vuetify 3's breakpoints (`lg` at 1280px), which `Menu.vue` and `Qualifications.vue` read (#163). Components and directives are not listed there: `vite-plugin-vuetify` (`vite.config.mjs`) imports each `<v-*>` a template uses, so a template needs no import, but a component made only in a render function or named in a string would be missing (#152). Icons are MDI SVG paths from `@mdi/js`, used as `icon="$name"`: a new icon needs its import and alias there, or it renders empty (#149) |
| Home "Now" cards | `NOW` in `Home.vue`; kept in sync with the GitHub profile README |
| Newest-first news and projects | `news/news.vue`, `projectInfos/projectInfos.vue`: `data.slice().reverse()` |
| Certificates | `qualifications` in `data()` of `CV/Qualifications.vue`; `source()` and `thumb()` build the paths |
| Contact links | Home's "Say hello" card. The Contact page was removed in #106 (2026-12-14); `/contact` redirects to `/`. The site offers no CV download since 2026-12-15 (`CV/CLAUDE.md`) |
| Theme | `App.vue` on boot, `Menu.vue` switcher; stored as `lg-theme` |
| Visitor tracking | `src/tracking.js`, started in `main.js`; see Visitor tracking below |
| Admin page | `/admin`, see Admin page below |

## Admin page

`/admin` (#174) shows the owner the visits and the pending comments of the `/api/admin` routes (#173,
`infra/CLAUDE.md`, The admin API). It is in no menu and carries `noindex` (`meta.noindex` in
`router.js`). `src/admin/auth.js` signs in through Cognito's hosted login with the authorization code
flow and PKCE, by hand with `fetch` and `crypto.subtle`, no auth library. It keeps the access token in
`sessionStorage` under `lg-admin-*`, the one place the site stores something for a sign-in, and drops it
on sign-out and on a 401. The refresh token is not kept, so a session lasts the token's hour.
`VITE_ADMIN_LOGIN_DOMAIN` and `VITE_ADMIN_CLIENT_ID` come from `.env.production`. The client id is the
`AdminClientId` output of `CvHostApi`; while it is empty, the page says sign-in is not set up. `npm run serve` does not load that file. With the fake on (staging, the dev server) the
page skips the sign-in and `src/fakeApi.js` answers with sample data. Names and texts of comments come
from strangers: plain `{{ }}`, never `v-html`. A held comment shows the rule that held it
(`holdReason`, #213). `tests/e2e/admin.spec.js` answers `/api/admin` itself.
The range (#230): preset buttons for 7, 30 and 90 days, this year and all time (`PRESETS` in
`src/admin/stats.js`), or any range typed into the two date fields; only an end before the start is
refused. All time starts on `FIRST_VISIT_DAY`, 2026-12-16, the day the tracking went live. The Lambda
takes at most 31 days per request, so `fetchVisits` in `src/admin/api.js` splits a longer range and
joins the rows; one failed piece shows the load error and no numbers. The visits per day show as a
calendar heatmap (`heatmap` in `stats.js`): one column per week from Monday, a square per UTC day of
the range and none outside it, arrow keys between the squares, and the chosen day's figure below.
The reading table per blog post (#206, `readingByPost` in `src/admin/stats.js`) uses `visibleMs` and the
`words` that `blog.js` writes into `posts/index.json`; its thresholds are named constants there. Its
"Reached the end" share (#207) counts the views whose `maxScroll` is 100, out of those that have one.
Its comment count (#211, `commentCounts`) is of all time, not of the range: it counts the rows of
`GET /api/admin/comments?status=approved` and the pending list by slug, so a post with comments and no
views in the range still gets a card. Every post in `posts/index.json` gets one too, with 0 views (#229);
equal views sort newest first.

## Visitor tracking

Since #122 every page view sends two beacons (`navigator.sendBeacon`) to the Lambda: `POST /api/visit/enter`
with `{ id, visitId, path, referrer, from }` when a route is entered (the first load included), and `POST /api/visit/exit`
with `{ id, visibleMs }`, plus `maxScroll` on a blog post (#207: the deepest quarter of the `<article>` on
screen, 0 to 100), when the view ends: on a route change, when the tab is hidden, or on `pagehide`,
whichever comes first. `id` is a random UUID kept in a variable, never stored on the device. `visitId`
is one more, made once per page load and sent with every view of it, so the dashboard counts a visit
per page load (#189); a reload or a new tab starts a new one. `visibleMs`
counts only the time the tab was in front. `referrer` is the host of an outside site, on the first view
only. `from` (#215) is the `?from=` tag of a link the owner shared, also on the first view only, and
sent only when it matches `^[a-z0-9-]{1,32}$`; every other query parameter is dropped (decision 7 in
`infra/CLAUDE.md`). The Lambda rejects any other field, so what is sent is exactly the field list in `infra/CLAUDE.md`.
A tab that is hidden and comes back starts a new view, because the Lambda takes one exit per view. A tab
opened in the background sends its enter only when it first comes to the front.

The staging build and the dev server log the beacons to the console instead (Staging build, below).
Nothing is sent from an automated browser (`navigator.webdriver`), or when the
owner's opt-out is set. Every error in the tracking code is swallowed: it must never break a page.

**Opt-out:** a sign-in to `/admin` sets the key `lg-notrack` on that browser, and so does every load
of `/admin` with a valid token (#188, 2026-12-16), so the next sign-in sets it again after site data is
cleared. A visitor who opens `/admin` without signing in is still counted. On a browser where you never
sign in, open the live site, then the developer console, and run `localStorage.setItem('lg-notrack', '1')`.
It takes effect at once, with no reload. Undo it with `localStorage.removeItem('lg-notrack')`.

The Playwright browser sets `navigator.webdriver`, so tracking is off in every test except
`tests/e2e/tracking.spec.js`, which poses as a person's browser and answers `/api` itself.

## Conventions

- `@/` resolves to `src/`. eslint 10 with the flat config `eslint.config.js`: `neostandard` (the
  standard style) plus `eslint-plugin-vue`'s `flat/essential` (#153). `@vue/eslint-config-standard` was
  dropped because its version 9 supports eslint 9 only. Browser and Node globals apply everywhere, so a
  test needs no `/* eslint-env */` comment: eslint 10 rejects them.
- Components are Options API SFCs with `name`, `data()` and `<style scoped>` (`App.vue` is the exception).
  **Don't introduce `<script setup>` or the Composition API** into a component that doesn't use it.
  Consistency beats modernity here. If a change needs it, raise it; don't decide alone.
- **Never hard-code a colour.** Use `var(--lg-ink)`, `var(--lg-accent)`, `var(--lg-rule)` and the rest of
  the `--lg-*` tokens, so both themes work. A new colour is a new token in `app.css` under
  `.v-theme--ledgerLight` and `.v-theme--ledgerDark`, kept in step with the two palettes in `vuetify.js`.
- Prefer a Vuetify prop over hand-written CSS when one exists.
- Layout is mobile-first, measured at 320px and 390px with no horizontal overflow. There is deliberately
  no `overflow-x: hidden` guard, so a regression shows up instead of being masked.
- The look, "Ledger": a ruled document, hairline bands, an orange dot before each section heading
  (`.lg-dot`), 14px cards with a soft inset line (`.lg-card`), pill buttons, all in a 56rem column
  (`.lg-inner`). The dot and card classes live in `app.css` since #101; reuse them, don't restyle per page.
  Archivo for display, Public Sans for prose, JetBrains Mono for labels and figures. Since 2026-12-14 the
  palette is deep blue, matching the LinkedIn banner and GitHub profile: a blue accent, an orange
  `--lg-accent-2` for small highlights, two soft page glows (`--lg-glow-*`, `App.vue`) and a nearly opaque
  app bar. The Home hero carries the owner's photo and the seeded dot network of `HeroNet.vue`.
- The router uses `createWebHistory`. Every route path must be **extensionless**: the edge treats a last
  segment with a dot as a file (`infra/CLAUDE.md`).

## Where content lives

Adding a news post or a project is a data edit, and needs all three languages.

- **News** → `src/components/news/news.json`. The component reverses the array: keep `id` ascending and
  unique. `title` and `description_text` are `{ en, de, it }`; `description_text` renders through `v-html`.
  A post has no image field: its cover is a hand-drawn SVG in `news/illustrations.js`, keyed by `id`,
  showing what the post says. **A new post needs a drawing there**, or it falls back to the dot network.
  Same rules as the project drawings below, except the 16:9 card shows the whole viewBox. Each drawing
  needs at least one `circle` or `rect`: `tests/e2e/covers.spec.js` counts them.
- **Projects** → `src/components/projectInfos/project_infos.json`. `description` and `role_name` are
  `{ en, de, it }`, as are `client`, `lang`, `Name` and `company_name` where they are words, not names.
  `client` is the end customer, not the employer (`company_name`); leave it out where no source states it.
  `year` is the one year the card shows, the year the project started: start and end dates were dropped
  on 2026-12-15 because they were hard to keep right.
  Every project needs `group`: `"own"` (the owner's own projects, shown first) or `"work"` (client and
  employer projects). It is set by hand, never inferred from `company_name`; a project without a valid
  one shows in neither section of the Work page (#170, 2026-12-16). `"volunteer": true` (freunde-sag.org)
  shows a Volunteer tag in place of the client or company.
  The `featured` flag has had no reader since Home dropped "Selected work" (#100, 2026-12-14). A project
  has no image field: its cover is a hand-drawn SVG in `projectInfos/illustrations.js`, keyed by `id`,
  showing what the project text describes. **A new project needs a drawing there**: without one it falls
  back to the generated graph the owner rejected. Same style: `--lg-*` classes only, no text, content
  within x 40–280 of the 320×180 viewBox (the 16:10 card crops the sides).
- **Blog posts** → one markdown file each, `src/blog/<slug>.md` (slug: lowercase letters, digits,
  hyphens), starting with front matter `title`, `date` (YYYY-MM-DD) and `summary`. **English only**: the
  one exception to the trilingual rule, an owner decision in #124. `blogPlugin` in `blog.js` (a Vite
  plugin, wired in `vite.config.mjs`) builds them into `posts/index.json` and `posts/<slug>.json`: into
  `dist/` on `build`, and on each request in `serve`; a page fetches one file per view, so the CDN logs count reads. Its small markdown converter
  supports what the comment at the top of `blog.js` lists (an indented line continues a list item, and a
  code span may sit in a link label; reference-style links are not supported) and escapes all HTML, so a post's `v-html` carries only
  that markup. A bad post stops the build. **An image** (#141) goes on its own line as
  `![alt text](photo.jpg)`, or `![alt text](photo.jpg "Caption")` for a caption under it. Put the file in
  `public/images/blog/<slug>/` and name only the file: the converter adds the path, with the staging base
  in front. The build stops when the file is missing, the alt text is empty or the image is a URL: a
  post loads nothing from another server. The image is lazy-loaded and never wider than the text. A post's cover is a drawing in `src/blog/illustrations.js`,
  keyed by slug, same rules as the notes; without one it falls back to the dot network.
  **Every post ends with a list of its links**, an owner decision of 2026-12-30: `blog.js` collects the
  links of the text into `links` in `posts/<slug>.json` (each URL once, under its first label) and
  `BlogPost.vue` draws the list. Never write a "Links" section by hand; give a link a label that makes
  sense on its own, because the list shows it without the sentence around it.
  The reading time beside a post's date (#192) is `readingMinutes`, computed by the build from the text;
  never write it in the front matter. Its label is the one blog text in three languages, `formatReadingTime` in `src/blog/posts.js`.
  The plugin also writes **`blog/<slug>/index.html`** and **`feed.xml`** (#197). Link-preview crawlers
  (LinkedIn, Bluesky, Slack) run no JavaScript, so a shared article needs its own head tags: each post
  page is the built `index.html` with the post's title, summary, canonical URL and `og:type` `article`.
  The build stops if `index.html` loses one of the tags it replaces. `feed.xml` is RSS 2.0 for readers
  and cross-posting tools. Both use absolute URLs on the production origin, `SITE` in `blog.js`, on
  staging too. CloudFront sends `/blog/<slug>` to the post page (`infra/CLAUDE.md`).
- **Images** → local under `public/img/`, credited in `public/img/CREDITS.md`. Notes and projects need
  none: since #113 (2026-12-15) their covers are drawn by `src/components/CoverArt.vue`, seeded by `id`.
- **Certificates** → an entry in `qualifications` needs `filename` (a PDF in `public/data/`), `issuer`,
  `year`, `group`, and a thumbnail at `public/img/certs/<name>.jpg`. Render it with
  `magick -density 72 "data/X.pdf[0]" -background white -alpha remove -resize 520x -quality 76 img/certs/X.jpg`.
  Check both files exist: a typo renders a broken tile. `group` is an English filter key; translate only
  its heading.
- **Work history, education** → `ROLES` in `src/components/CV/roles.js` and `STEPS` in
  `src/components/CV/educationSteps.js`. They sit outside the components so `tests/e2e/content.spec.js` reads
  the same lists the page renders. The file is not `education.js`: beside `Education.vue`, on a disk that
  ignores case (macOS), webpack resolved the import `CV/Education` to it and the build failed (#133,
  2026-12-16). `tests/e2e/source-names.spec.js` keeps such pairs out of `src/`.
- **Bio, languages** → the `COPY` blocks and lists in `src/components/CV/*.vue`.

## Verifying

Run `lint -- --no-fix` and `npm --prefix frontend test`, and `build` for any change to config, imports, the router or `i18n.js`. The Vite
build does not lint (vue-cli's did, until #151), so `lint` is the only eslint check.
For a visible change, look at the page in **all three languages**, German at 320, 390 and 1280px (it runs
longest), with no `[i18n]` fallback warning in the dev console.

## Staging build

`npm run build:staging` builds the copy that `dev` publishes to https://colla69.github.io/CVHost/
(`DEPLOYMENT.md`, Staging). Three settings, made only there:

- `--base /CVHost/`: the site lives under a subpath. Vite adds the base to `url()` in CSS and to
  `index.html` (write `%BASE_URL%` there). A root-relative path to `public/` in a script, a template or
  a JSON file in `src/` (`'/img/…'`, `'/data/' + name`, `'/posts/'`) is rewritten at build time by
  `stagingPaths()` in `vite.config.mjs`, which knows only `img`, `fonts`, `data`, `posts` and `images`.
  **A new folder in `public/` needs adding there**, or it breaks on staging only.
- `VITE_STAGING=true`: no indexing, and the "staging" pill: the markup between `<!-- staging -->` and
  `<!-- /staging -->` in `index.html`, which every other build drops. Don't read `import.meta` in a
  module the tests import (`src/i18n.js`, `src/nav.js`, `src/blog/comments.js` and the data files):
  Playwright loads those in Node, where it fails.
- `VITE_FAKE_API=true`: **`/api` exists only behind CloudFront**, so staging uses an in-browser fake
  of it instead (#146), in `src/fakeApi.js`. `.env.development` sets the same flag for `npm run serve`;
  `playwright.config.js` sets it to `false`, because the e2e tests answer `/api` themselves. The fake keeps
  everything in module variables, lost on reload and on every redeploy, and never in storage or cookies.
  Comments: a few made-up samples per post. A sent comment shows at once unless the Lambda's rules
  hold it (#213): the fake imports `infra/lambda/api/moderation.mjs` itself, which `server.fs.allow` in
  `vite.config.mjs` lets the dev server read, and puts a held one in the admin page's pending list.
  It applies `MAX_NAME`, `MAX_TEXT` and the honeypot like the Lambda. A note above the form says the
  comments are a demo. Tracking: each beacon is logged with `console.info('[fake /api]', …)` instead of
  sent. **Anything new that calls `/api` must go through the fake when the flag is set.** Spell out
  `process.env.VITE_FAKE_API === 'true'` in the `if` and `import()` the fake inside it, as
  `src/blog/comments.js` and `src/tracking.js` do. `define` in `vite.config.mjs` turns it into a
  constant in every build (`'false'` when unset), so the build drops the fake from the production
  bundle, which `tests/e2e/fake-api.spec.js` checks against the `dist/` that CI builds. It is
  `process.env`, not `import.meta.env`, because the tests load `comments.js` in Node.

`tests/staging/` checks the staging build as Pages serves it: `npx playwright test -c
playwright.staging.config.js` after `build:staging`. `npm test` does not run it; CI does, in
`staging.yml`.

## Gotchas

- Vuetify 2 names and slots no longer exist (`v-list-item-content`, `v-expansion-panel-header`, `.sync`),
  nor do Vue 2 idioms (`$listeners`, `$children`, `filters`, `slot=`). The migration is finished, so one in
  a diff is new code repeating an old mistake.
- Vuetify 4 (#163) puts all its CSS in cascade layers, so any site rule beats it, scoped or not:
  - A utility class (`mt-2`, `pa-4`) loses to a site rule that sets the same property. Write the
    spacing in the component's scoped CSS instead.
  - A site rule now also beats Vuetify's state rules. `.card-toggle`'s `min-height` hid the 64px of an
    open panel until `projectInfos.vue` restated it.
  - `main.js` imports the Vuetify plugin before `App.vue`. The first file that names a layer fixes the
    layer order, and with `App.vue` first the reset outranked `.v-btn`.
  - Vuetify 4 dropped part of Vuetify 3's reset. `app.css` restores it in the `vuetify-core.reset`
    layer. Keep it there, or it outranks the components.
  - `tests/e2e/vuetify.spec.js` checks each of these.
- A `COPY` key that no template uses, and content that sits in both a JSON file and a template.
- `this` in an arrow function inside an Options API method. `v-for` without a stable `:key`. `v-model` on
  `v-expansion-panel`: it belongs on `v-expansion-panels`.
- A link with `target="_blank"` needs `rel="noopener"`.
- The site repeats card and list markup across `CV/`, `news/` and `projectInfos/`. Point at the existing
  copy; don't invent an abstraction for two occurrences.
- Don't add oversized files to `public/`.
