# Release: Sounds Like Me Spirit

- **Post:** https://colarietitosti.info/blog/sounds-like-me-spirit (published 2026-12-16)
- **Released:** 2026-12-21, the day CVHost 2.3.0 went live with the `?from=` tag (#215)
- **Skipped:** AI Lounge. The post is mostly about Claude tooling, and where posts go there is
  not known yet.

| Site | Tag | Status |
|---|---|---|
| r/ClaudeAI | none (referral links are forbidden) | posted 2026-12-21, second try |
| Hacker News | `hn` | drafted |
| Discord, #agent-skills | `discord` | posted 2026-12-21 |
| LinkedIn | `linkedin` | posted 2026-12-21 |

Read the admin page's Sources table against this. Reddit traffic shows as the referrer host
`reddit.com`, or as direct from the Reddit app.

## r/ClaudeAI

The first post (a title, one line and the link) was removed by the Showcase modbot: no word on
how Claude helped build it, and the substance sat behind the blog link. This one went up:

```
Title: I built a Claude Code plugin that makes Claude write like me

Body:
When Claude helped me write, the text came out clean, correct, and not mine. Everything was "seamless", every paragraph ended in three bullet points. So I built a plugin to fix that, with Claude Code.

How Claude helped: I dug up everything I ever wrote myself (old notes from my site, project texts, a big pile of my own messages to Claude) and had Claude go through all of it and describe my style. That description became the rules. Then I tested it, said "no, that's not me" a lot, and every correction went back into the file.

What it is: one skill, voice-colla, and the skill is one markdown file. It says who is talking, two registers (loose for articles, sober for project texts), how a sentence goes, how an article is shaped, what a title looks like. It never loads by itself (disable-model-invocation: true), so it only runs when you call /language-voice-colla:voice-colla.

Free to try, it's a public repo:
/plugin marketplace add colla69/personal-claude-plugin-marketplace
/plugin install language-voice-colla@personal-claude-plugin-marketplace

Fair warning: it makes Claude sound like me, not you ^^ It's more useful as a template. Copy the SKILL.md and write your own rules.

Repo: https://github.com/colla69/personal-claude-plugin-marketplace/tree/main/plugins/language-voice-colla
Before and after, and how it went: https://colarietitosti.info/blog/sounds-like-me-spirit
```

## Hacker News

```
Show HN: A Claude Code plugin that makes Claude write like me
https://colarietitosti.info/blog/sounds-like-me-spirit?from=hn
```

First comment:

```
Claude's text always came out clean, correct, and not mine. So I gave it my old notes and my own messages and had it write my style down as rules. The whole voice is one markdown file in a public plugin marketplace, and it only runs when I call it by name. Every time I say "no, that's not me", the correction goes back into the file.
```

## Discord, #agent-skills

```
Title: voice-colla, a skill that makes Claude sound like me

Got tired of Claude text that sounds like everybody else's.. so I wrote my style down as one skill file. The post has a before and after, and the plugin is public 🙂
https://colarietitosti.info/blog/sounds-like-me-spirit?from=discord
```

## LinkedIn

```
Claude writes clean, correct text. Just not mine, so I taught it my voice.
https://colarietitosti.info/blog/sounds-like-me-spirit?from=linkedin
#ClaudeCode #AI
```
