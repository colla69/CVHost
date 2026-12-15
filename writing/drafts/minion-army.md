# Despicable me: I built a minion army

I wanted to build a tax app. Then I wanted to build a game. And I noticed I was spending
more time babysitting Claude than building either of them: write the issue, start the
session, wait, read the diff, ask for a fix, wait again. That's not programming, that's
being a very slow message queue.

So I built the queue instead.

minion-army is a loop that runs on my machine and turns GitHub issues into merged pull
requests. I write an issue and label it `agent-ready`. A worker agent picks it up in its
own worktree, writes the change and the tests, and opens a pull request. A reviewer
agent starts in a fresh session, one that never saw the code being written, and either
approves or asks for changes. A fixer agent handles the changes. When the review approves
the exact commit it read, a script merges it into `dev`. The agents can't merge anything
themselves. I try `dev`, and I decide what gets released.

It started as a loop inside the tax app. On 18 November I ported it into its own repo,
and since then any project of mine can opt in with a config file.

It did not work the first time. It did not work the fifth time either 😅 Workers ran the
full test suite after every single turn and the machine ran out of memory. A closed pull
request left a worktree behind, and that one leftover blocked a whole project's queue
while three of four slots sat there doing nothing. Every fix turned up the next thing,
and every one of those went into the loop as a rule or a test. Errors are fine. The same
error twice is not.

What I have now:

- slots for workers, fixers and reviewers, so corrections don't wait behind new work
- a round every minute, and a round with nothing to do stops before it calls Claude, so
  idle costs nothing
- a budget per agent run
- a Telegram bot that pings me when the loop stops and needs me [? still true?]
- after 10 rounds without an approval, the pull request comes to me

My job changed. I write issues, I answer questions, I test what lands on `dev`. Most of
the time that's the fun part anyway. [? one concrete number here: issues merged, PRs per
day, anything you'd stand behind?]

Is it faster? Yes. Is it finished? Never, the minions find new ways to break things every
week. But that's kinda the point: each break makes the loop a little smarter, and I get
to watch my little yellow army work while I drink my coffee 🙂
