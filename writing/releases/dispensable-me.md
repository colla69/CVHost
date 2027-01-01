# Release: Dispensable Me

- **Post:** https://colarietitosti.info/blog/dispensable-me (published 2026-12-30)
- **Released:** not yet. Live since 2027-01-01 with CVHost 2.4.0, drafts saved the same day
- **Skipped:** AI Lounge, because where posts go there is still not known.

| Site | Tag | Status |
|---|---|---|
| LinkedIn | `linkedin` | drafted |
| Discord, #built-with-claude | `discord` | drafted |
| Hacker News | `hn` | drafted |
| r/ClaudeAI | none (referral links are forbidden) | drafted |

The drafts say "more than 450 merged pull requests in six weeks" across four repos. Counted on
2027-01-01: 461 opened from `issue-N` branches, 460 merged, 1 closed without a merge. The article
says 388 merged, because it was written earlier and covers three repos. If the posts go out much
later, count again and check that "six weeks" (since 2026-11-18) still holds.

## LinkedIn

```
For fifteen years I watched technical debt get written down and left there. Now my minions open the pull requests, and I review what they approved.
https://colarietitosti.info/blog/dispensable-me?from=linkedin
#ClaudeCode #AI
```

## Discord, #built-with-claude

```
Title: minion-army, a small dev team made of agents

An issue goes in, a reviewed pull request comes out. One minion writes it, another one that never saw the code reviews it, a third fixes what the review asks. More than 450 merged pull requests in six weeks, and then I kinda automated myself as well 😅
https://colarietitosti.info/blog/dispensable-me?from=discord
```

## Hacker News

```
I rebuilt a dev team out of agents, then automated myself
https://colarietitosti.info/blog/dispensable-me?from=hn
```

First comment, to be put into the owner's own words before posting:

```
I didn't invent anything here. It's how a company builds software: one writes, another one reviews, somebody fixes, and only approved work gets merged. People make errors, agents too, so the checks matter more than the coding. More than 450 merged pull requests in six weeks across four of my repos, and only one closed without a merge. That number says they got through the review, not that they were all good. For a while I was the only reviewer on some of them, and I let things through too easily. Now I look after the minions have approved.

Repo (MIT): https://github.com/colla69/minion-army
```

## r/ClaudeAI

```
Title: I built a loop where Claude agents turn GitHub issues into reviewed pull requests

Body:
I wanted to delegate more, so I rebuilt what I know from fifteen years in dev teams: roles, checks, safety rails. It's called minion-army, and I built it with Claude Code.

What it does: an issue gets the label agent-ready. A worker writes the change and the tests and opens a pull request. A reviewer that never saw the code checks it against the issue. A fixer does what the review asks. The agents can't merge. A script does that, and only for the exact commit the review approved. Then I try it and release.

How Claude helped build it: Claude Code wrote it with me, nearly every commit has it as co-author. I had a loop working in one project first, then we pulled it out into something any repo can use. After that it was mostly running it, watching it get stuck, and fixing that. Two minions wanting the same branch, a review waiting forever for CI, that kind of stuff.

How it's going: more than 450 merged pull requests in six weeks across four of my repos, and only one that got closed without a merge. The part I didn't plan is the orchestrator. The minions asked technical questions in the issues, and soon I couldn't answer them without Claude. So now a skill drives the minions for me. Yes, I automated myself 😅

Free to try (MIT), on Linux or Mac. You need Claude Code and the gh CLI, both logged in:
git clone https://github.com/colla69/minion-army
Then follow "Set up the machine" and "Add a project" in the README. It runs on your own Claude account, so start with one small repo.

Repo: https://github.com/colla69/minion-army
How it went, with pictures: https://colarietitosti.info/blog/dispensable-me
```
