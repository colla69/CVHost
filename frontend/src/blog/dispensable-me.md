---
title: "Dispensable Me: the rise of the minion army!"
date: 2026-12-30
summary: An issue goes in, a reviewed pull request comes out. How I rebuilt a dev team out of agents, and then slowly automated myself as well.
---

![Rows of small yellow robots in blue overalls standing in ranks, and one person in front of them.](army.svg)

As a programmer you start by wanting to play Lego. You build and think and build, you get new ideas, you try them out, you build those too. The best way I know is to get an idea of an architecture, put it down on paper, and then work yourself through it like a donkey: frame the single parts, make them, connect them, until you find something that works. Then you sit there, you start testing, and you go, okay, I built something. Does it actually do the thing I wanted it to do? Because my experience taught me that no plan is ever perfect.

And that is the good part. A tested idea turns into experience, the experience makes my next architecture decisions better, and better decisions open up new opportunities for growth.

There is no end to getting better.

AI is the perfect tool to assist me in doing that, time in life is very limited and delegating is a very important skill.
A crucial part of delegation is being able to explain your need, that counts for humans and AI alike.

## Honestly, nothing new

So first I had to create something similar to enterprise guidelines to streamline the work to be done in a way that is correct, comprehensive and not throwing money out of the window. That I realized as my own [marketplace of Claude Code plugins](https://github.com/colla69/personal-claude-plugin-marketplace), one set of standards that all my projects share now. The original idea was to have my imprint everywhere. That turned out to be a bad idea. And there are two catches to that. Those will get their own article in due time.

Then came the loop, and I didn't invent anything. Think about how software gets built in a company: roles, responsibilities, checks, safety rails. It works that way for a reason. People make errors. And human fallibility has to be accounted for, the same thing goes for agents. So we make things measurable and testable.

I just took that out of my everyday life and rebuilt the little details that I know to make a real difference.

This is [minion-army](https://github.com/colla69/minion-army). An issue gets the label `agent-ready`. A worker writes the change and its tests and opens a pull request. A reviewer that never saw the code checks it against the issue. A fixer does what the review asks. The script merges only what the review approved, and then I try it and release. All of it can run on Linux or Mac, depending on the needs.

![The loop: an issue labelled agent-ready goes to a worker, who opens a pull request. A reviewer checks it, a fixer does what the review asks, the script merges what was approved, and then I try it and release.](loop.svg "The loop")

Honestly, this is nothing new. It is just an automated representation of how a team of developers and testers works together.

## Time and money

I have worked for fifteen years in about ten different offices. The code was not necessarily bad. What I found in every one of them were architecture decisions that nobody ever overrides, because overriding them costs too much. Technical debt nobody looks at, everybody knows it is there, nobody has the courage or the will to speak about it. Often a problem pops up, gets written down, and stays there for years.

With the coding being automated, allowing for incredible test coverage, that reason is gone. A problem pops up and it gets solved. Simple as that.

Within a construct that is completely testable and measurable, letting things sort themselves out is completely okay.

What I didn't plan was how much I would let go of myself. I kept removing more and more of my own management from the loop, and the results kept getting better. For a while some pull requests were reviewed by nobody but me, and I let things go through too easily. I still review, gladly, but only after the minions have approved.

By now my work has evolved into discussing what I need with Claude until I have the feeling we are on the same page, then have the orchestrator distribute my wishes into GitHub issues and it works wonderfully.

The minions notify me about what is happening through Telegram. When there are questions or holdups, I just get a message. Same when things are ready to test.

## What I didn't expect

That orchestrator was never planned. Once the loop was running, it turned out I wasn't prepared to work with it myself 😅 The loop talks through issues. It asks its technical questions there. And soon I could not answer them without having Claude help me. At some point I gave up.. I review the discussions and the changes and question the whys like I would with any other person. But I don't stop it in its tracks anymore, it didn't pay off.

So I slowly automated myself as well. I didn't build a tool for that. Something just came to life. An orchestration skill that knows the loop, is learning me and how I work, and drives the minions for me.

It works a bit like the projects in Claude Desktop. The difference is that it's my own. I know how and why it works, so I get to make it better.

![Me and Claude discuss until we are on the same page. The orchestrator turns that into GitHub issues, each one runs through its own minions, and the approved pull requests come back to me.](orchestrator.svg "Me, Claude, the orchestrator and the minions")

And there are instances in which I would rather skip the issue. I create a pull request, set it to `needs-review` and forget it. The minions take care of the rest.

## Some numbers

The first minion pull request was opened on 18 November 2026. Six weeks later the minions have opened 389 pull requests in three of my repositories, each one for an issue, and 388 of them are merged.

Not bad for one despicable guy and his minions 🙂
