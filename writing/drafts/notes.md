# The generated Notes, rewritten in colla's voice

Round 1, 2026-12-15. The 15 Notes posts Claude wrote between September and November 2026
(`news.json`, entries 15 and 17–30), written again from their facts with `voice-colla`.
The 16 handwritten posts (2018–2022) stay as they are. English only; German and Italian
follow once the English sounds right. Links, dates and HTML stay exactly as they are live.
Verdict: open.

---

## 15 · 2021-06-01 · New class unlocked: consultant

was: *A new adventure, and this time it is consulting*

First day at msgGillardonBSM AG in Ismaning, and my first day as a consultant ever.<br> The first project is already waiting: Mobih, a maintenance app for Porsche AG. Paper out, iPhone in, for the people in car production, built around the way they already work. The requirements come straight from the business department.. and that's exactly the part I was hoping for :)

## 17 · 2023-01-16 · Sixty microservices and counting

title unchanged

New project, and a whole different scale. More than 60 AWS backend microservices for Volkswagen Financial Services, and I deploy and run them. They calculate financing products inside the group cloud.<br> Some I migrated off the old platform, some are mine from the first commit. TypeScript and NestJS, Concourse CI on Fargate, and K6 when we want to know what really breaks, not what we think will. The surprise? I like sitting with the business department and turning a requirement into an estimate someone can actually plan with. Didn't see that one coming.

## 18 · 2024-01-08 · Same desk, new name on the door

title unchanged

My employer changed its name over New Year: msgGillardonBSM merged into msg for banking AG. Same work, same desk, and I am Senior IT Consultant now.<br> New project too: the IFRS 9 regulatory platform at Porsche Bank. An old Java EE codebase that needs a lot of love: refactoring, security updates, dependencies nobody has maintained for years. And the pipelines move to AWS. Old code that a lot of people quietly depend on.. it's its own kind of fun.

## 19 · 2024-05-20 · I am moving again! (Not my servers)

was: *Moving servers again, only this time they are not mine*. A callback to "I am moving soon! (Servers)" from 2019.

Five years ago I moved my own servers and wrote about it here. This time it's the company's GitLab build agents, into AWS, on a fixed date, while several teams kept building on them.<br> The hard part wasn't the tech. It was security and compliance: the setup has to make them happy before it makes me happy. We made the date. And what's left is a Terraform template the next runner can be built from, not a runbook nobody will ever read 😅

## 20 · 2025-01-20 · Paying with a euro that does not exist yet

title unchanged

New project: a showcase app for the digital euro at Pioneer Investments. A payment app that stays in sync, a mobile app next to it, and a tested client for the ECB's REST APIs.<br> Team of six, and this time two junior developers are mine to look after. I ran the requirements with the business department and wrote the process design and the docs for both sides: the client has to recognise their own process in it, and the developers have to build from it.

## 21 · 2025-08-18 · Out of Excel, into production

title unchanged

Two months on BSI's CRM customer platforms, Spring and Oracle with Angular on top, in teams of two. Now something with a longer horizon.<br> A public-sector client in German healthcare is replacing years of Excel with a real web app: objection procedures and damage claims from settlements. Spring Boot, Vue 3 with Pinia, everything on Kubernetes, team of four.<br><br>The fun part is how we build it. AI is part of the daily work here, not a side experiment: Copilot every day, agent workflows I built for the stuff that keeps coming back, and the part I really care about: getting our two juniors really good at both.

## 22 · 2026-04-21 · Still the architect

title unchanged, the callback to "I am the architect" from 2022

Recertified! AWS Certified Solutions Architect &ndash; Associate, valid until April 2029.<br> Three years and a bit since the first one, and the exam aged better than I expected. Most of what it asks is what I've been doing anyway: Lambda, DynamoDB, VPCs, Route 53, Fargate, and the pipelines that put it all there. Nice to have it in writing again :)

## 23 · 2026-09-08 · Same story, told properly this time

title unchanged

Confession: my CV and this website had drifted apart over the years. Different dates, different job titles, even a different school ^^ Now they tell the same story, and the CV exists in English, German and Italian.<br> Thirteen years, from Delphi at 3Points to AWS, pipelines and leading developers at msg for banking. And the project list here is finally up to date again.

## 24 · 2026-10-09 · The digital euro strikes back

was: *Back to the digital euro*

My department is going to help <a href="https://www.ppi-group.eu/en/digital-euro.html" target="_blank" rel="noopener noreferrer">PPI</a> build the digital euro. Next week I'm off to Hamburg to learn their system, TRAVIC.<br> My second round with the digital euro, after last year's showcase app for Pioneer Investments. Apparently it likes me :)

## 25 · 2026-10-23 · Every project should start from what the last one learned

title unchanged

Every new project started from zero, and learned the same lessons all over again. Not anymore: I just released my <a href="https://github.com/colla69/personal-claude-plugin-marketplace" target="_blank" rel="noopener noreferrer">personal plugin marketplace</a> for Claude Code. Standards written once and reused everywhere, plus a steward that sets a repo up, builds its Plan, Do, Check workflow, and sends what the project learns back to the marketplace as pull requests.

## 26 · 2026-11-09 · New skill unlocked: benchmarking

was: *My marketplace taught me to benchmark*. A callback to "New skill unlocked!" from 2018.

Since I announced my <a href="https://github.com/colla69/personal-claude-plugin-marketplace" target="_blank" rel="noopener noreferrer">plugin marketplace</a> I changed pretty much everything about how it works, and it opened a door I'd never touched: benchmarking. Now a rule has to prove itself. Same test cases, with the skill and without, and the skill stays only if the difference beats the noise.<br><br>The results were.. humbling. My Java skill showed <b>no lift at all</b>: the model passed every case without it, and on plain prompts the skill loaded in 0 of 25 runs 😂 The Java, JavaScript, TypeScript and Swift skills: gone. Clean code shrank to the one rule that changed the result on its test: 0.50 without it, 1.00 with it.<br><br>What's left is smaller, and it's in real use: CVHost, PlayCryptoWithAI, makeMyTaxes and BabyToy all run on it now.

## 27 · 2026-11-09 · makeMyTaxes: from issue to merge, with agents

title unchanged

I became a father, and now I have to file a tax return. So I'm testing whether AI can make me independent: <a href="https://github.com/colla69/makeMyTaxes" target="_blank" rel="noopener noreferrer">makeMyTaxes</a> is a local app that prepares my own German tax return. I hope I don't get a fine 🙈😂<br><br>It's also where I jumped into a <b>fully automated agent workflow</b>. I write an issue and label it. A worker agent writes the change and the tests and opens a pull request. A review agent, in a fresh session, checks it, a fix agent answers the findings, and once the exact commit is approved a script merges it into <code>dev</code>. I stay the product owner: I try <code>dev</code>, and only I merge into <code>main</code>. The loop stops and asks me after ten rounds, on a privacy-scan finding, or when a change touches its own guards.<br><br>Next up: a RAG agent, as a helper in a chat and for an expenses feature.

## 28 · 2026-11-09 · A little help for my friends

was: *A website for friends, now usable on a phone*

In my free time I helped some friends with <a href="https://freunde-sag.org/" target="_blank" rel="noopener noreferrer">freunde-sag.org</a>, the site of the association supporting the St.-Anna-Gymnasium in Munich. The old page was a fixed-width Adobe Muse export, and a phone could barely show it.<br><br>I had it rebuilt in Vue 3. Same design, every word of the content kept, and now it works from 390px up, the old URLs still work, and the first load on a phone went from about 1.4 MB to about 161 KB. Not bad :)

## 29 · 2026-11-09 · Smash all the keys!

was: *A keyboard toy for very small hands*

My kid sits on my lap and smashes the keyboard. So I built <a href="https://github.com/colla69/BabyToy" target="_blank" rel="noopener noreferrer">BabyToy</a>, a small native macOS app for exactly that. Proud father, Swift edition ❤️ Every key and the mouse throw fire, water, explosions and drops across the whole screen, with a soft tone.<br><br>The real requirement is the opposite of the fun part: smashing keys must not close the toy or jump to another app. It blocks the system keys, and only an adult gets out: hold three modifier keys and type B, Y, E. Swift 6 with Core Graphics, and the tones are synthesised at start, so there are no audio files.

## 30 · 2026-11-19 · Release the minions!

was: *minion-army is out, and this site now runs on it*

I released <a href="https://github.com/colla69/minion-army" target="_blank" rel="noopener noreferrer">minion-army</a>, my loop where Claude Code agents take GitHub issues all the way to merged pull requests. I write an issue and label it <code>agent-ready</code>. A worker agent writes the change and the tests and opens a pull request into <code>dev</code>. A separate review agent, in a new session, reviews it, a fix agent fixes what the review asks for, and the script merges into <code>dev</code> only when the review approves the exact commit. I try <code>dev</code> and release it myself.<br><br>This site runs on it too. CVHost got a <code>dev</code> branch with a rule that requires CI, and a <code>.minion/</code> config. Build, deploy and secret-guarding files stay mine to merge, and a pre-review hook stops any pull request that adds a secret, because this repo is public. And this post? It's the first issue the minions worked on here ;)
