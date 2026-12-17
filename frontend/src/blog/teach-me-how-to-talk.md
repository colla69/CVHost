---
title: Sounds Like Me Spirit
date: 2026-12-16
summary: I taught Claude to write like me. A plugin, one markdown file of rules, and a lot of "no, that's not me".
---

When Claude helps me write, the text comes out clean, correct, and not mine. You can hear
it. Everything is "seamless", every paragraph ends in three bullet points, and nobody I know
talks like that. How many blogs out there read exactly like this? Close to infinite. I
didn't want mine to be one more.

So I tried to teach it. First I dug up everything I ever wrote myself: the old notes on this
site, the project texts, a big pile of my own messages to Claude, and some private notes
nobody will ever read (sorry ^^). Claude went through all of it and described my style and my
personality, so it could mimic both.

I ran some tests, and reading the results I was honestly flabbergasted. It still takes a lot of
work on my side to make it write what I want. Keeping it close to reality and pleasant to
read is still on me.

But I can get a very good result, even from voice notes.

## Before and after

I had Claude write this article's opening twice. First plain, no skill:

> As AI writing assistants become an integral part of how we work, one challenge keeps coming
> up: the output is polished and correct, but it rarely sounds like the person behind it.
> Generic phrasing, predictable structure and a uniform tone make AI-assisted text easy to
> spot, and they strip away the personality that makes writing worth reading.

Then with the skill, and my corrections on top:

> When Claude helps me write, the text comes out clean, correct, and not mine. You can hear
> it. Everything is "seamless", every paragraph ends in three bullet points, and nobody I know
> talks like that.

Same facts. Only one of them is me.

## What it actually is

The voice is a Claude Code plugin, [`language-voice-colla`](https://github.com/colla69/personal-claude-plugin-marketplace/tree/main/plugins/language-voice-colla), in my public
[plugin marketplace](https://github.com/colla69/personal-claude-plugin-marketplace). Inside is one skill, `voice-colla`, and that skill is
[one markdown file](https://github.com/colla69/personal-claude-plugin-marketplace/blob/main/plugins/language-voice-colla/skills/voice-colla/SKILL.md): who is talking, two registers (loose for articles, sober for
project texts), how a sentence goes, how an article is shaped, what a title looks like.

A few rules, straight from the file:

- Short sentences, often four or five words. Then a longer one that thinks out loud.
- `..` as a pause or a shrug, two or three per article at most. Never `…`.
- Plain verbs: built, broke, tried, gave up, got it working. Not leveraged, crafted,
  empowered.
- Report, then verdict: a long honest account, then one short dry line.
- Titles are a pun on a song, a film or a game. Never "5 lessons I learned about…".
- 250 to 600 words, shorter is better. My laziness is legendary ^^

It never loads by itself. The skill sets `disable-model-invocation: true`, so Claude can't
decide on its own that a text should sound like me. It runs only when a prompt starts with
`/language-voice-colla:voice-colla`. I want my voice in many places, but never by accident.

## How it feels

I am honestly ecstatic about this. Of everything I have built with AI so far, this might be
the biggest achievement. It's not a big thing. It's a small one. But the true difference is
made of small details, and this one sounds like me. I love it.

And it's only getting better. The marketplace has a way back in: every time I say "no,
that's not me", the correction goes back into the skill, and the voice gets
a little more me. I can't wait to see where it lands.

Did it work? Well.. you tell me. This article is the test 🙂

P.S. Out of curiosity, I ran some of the generated texts through AI detectors. They went
undetected 😅
