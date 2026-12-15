# Project texts, rewritten in colla's voice

Round 1, 2026-12-15. The `description.en` of each project in `project_infos.json`, written again
from its facts with `voice-colla`. Sober register, like Experience: short, concrete, first person.
Batch 1 is the ten newest (28 down to 19). Names, clients, dates, roles and the "Technologies used"
lists stay as they are, so they are left out here. Links and `<b>`/`<code>` stay where they are.
`[?]` marks what I don't know. Verdict: open.

---

## 28 · BabyToy

My kid sits on my lap and smashes the keyboard, so I built a native macOS app for exactly that.
Every key and the mouse throw fire, water, explosions and drops across the whole screen, with a soft
tone. My kid sees and hears what their hands do.

The harder half is keeping it closed. An event tap blocks the system keys: volume, Spotlight, app
switching. Smashing keys can't close the toy or leave it. Only an adult gets out: hold three modifier
keys and type B, Y, E. The drawing and the key logic sit in their own library with their own tests,
and I can render frames to PNG without opening a window.

## 27 · freunde-sag.org

In my free time I helped some friends: the site of the association supporting the St.-Anna-Gymnasium
in Munich. The old one was a fixed-width Adobe Muse export. A phone could barely show it, and the
footer links sat on top of the text.

I just had Claude move it to Vue 3, and put it back online on Strato myself. Same design, every word
kept. Now it works from 390px up, has real headings and a phone menu, the old URLs still work, and
every page is prerendered to static HTML. The first load on a phone went from about 1.4 MB to about
161 KB.

## 26 · makeMyTaxes

A local app that prepares my own German tax return. Expenses with their receipts, form modules that
show every value with its line and its evidence, ready to type into Mein ELSTER, and the tax laws
pinned per year, so each rule quotes the right wording. It only listens on localhost, keeps the data
in an encrypted SQLite database, and a commit hook stops personal data before it lands in the public
history.

It's also where I let agents do the whole job, <b>from issue to merge</b>. A worker writes the change
and the tests. A review agent checks it in a fresh session, a fix agent answers the findings, and a
script merges into <code>dev</code> once the exact commit is approved. I'm the product owner: I write
the issues, I try <code>dev</code>, and only I merge into <code>main</code>. The loop stops and asks me
after ten rounds, on a scan finding, or when a change touches its own guards.

Next: a RAG agent, as a helper in a chat and for an expenses feature.

## 25 · PlayCryptoWithAI

A trading bot for Binance spot markets: 37 pairs on 12h candles, several strategies that vote,
weighted by how sure they are, filters across timeframes, a gate for the market regime, and circuit
breakers for the whole portfolio. It runs on its own in Docker, with its own dashboard.

Honestly, the bot is the excuse. What I care about is the system around it: <b>eleven Claude
agents</b>, each with one job. Reviewers for risk, security, backtests, commits and the project, next
to a strategy designer, a developer and a tester. Plus rule files and skills that hold what must never
break. The reviewers can only read, and the ones with the most at stake run on the strongest model.

The reviewers come from real incidents. A price mark froze without a sound, and a position that
didn't exist showed up. Both got the live equity wrong. The fix wasn't only the patch: the cause
became a rule, and the risk reviewer checks it on every change since. Learned once, and it stays
learned.

I already rewrote the whole bot once. Partly because of my own mistakes, partly because by then I had
much better ideas for how to simulate and test it. And I keep making it better, the more live data
it collects and the more it trades.

The numbers here are the honest ones. An earlier headline figure could only be reproduced by accident, so I
replaced it with a lower one I can reproduce every time, and trust the bot to run on unattended:
90 days out of sample, +15.3%, Sharpe 3.04, max drawdown −4.4%.

## 24 · Objections and damages platform

A public-sector client in German healthcare has handled objection procedures (Widerspruchsverfahren)
and claims for sonstige Schäden from settlements in Excel for years. We replace that with a real web
app: Spring Boot in the back, Vue 3 with Pinia in the front, all of it on Kubernetes.

Team of four: an architect, me as senior developer, and two juniors. AI is part of the daily work
here: Copilot every day, agent workflows I built for the work that keeps coming back, and teaching
the two juniors to use both.

## 23 · BSI CRM customer platforms

Two customer platforms on BSI's own CRM software, for BSI, with Techem as the end customer. Both run
operations across Europe. In teams of two, I kept them running and up to date: maintenance,
dependency and platform updates, and features in the Spring and Oracle backends and the Angular front
end.

## 22 · Digital euro showcase

A showcase for the digital euro at Pioneer Investments: a payment app that stays in sync, a mobile app
next to it, and a tested client for the ECB's REST APIs. I ran the requirements with the business
department and wrote the process design and the docs for both sides: the client had to recognise
their process in it, and the developers had to build from it. Team of six, and two juniors were mine
to look after.

## 21 · GitLab runner migration

I moved the company's GitLab build agents into AWS, alone, while several teams kept building on them.
The hard part wasn't the tech, it was security and compliance: the setup had to fit the company's
standards first. What's left is a Terraform template the next runners are built from.

## 20 · IFRS 9 regulatory platform

An old regulatory codebase at Porsche Bank that my department looks after. I work on it next to other
projects, whenever it needs hands, in a team of three: refactoring, security updates, replacing
outdated dependencies, and making it run on more than one OS. The pipelines and DevOps processes are
mine, including moving them into AWS. Plus features and change requests.

## 19 · AWS microservices (VW FS)

More than 60 AWS backend microservices in the Volkswagen Financial Services cloud. They integrate and
calculate financing products, and I deployed and ran them. Some I migrated off the old platform, some
I designed and built new. I also advised the business department and wrote the effort estimates.
