# Where a post can go

One section per site. To add a site, copy a section and fill it in. `tag` is the `?from=` value and
must match `^[a-z0-9-]{1,32}$` (CVHost #215). The rules come from the owner's choices of
2026-12-21 and general knowledge of each site, not from checking each site's current rules: when a
site's own rules page says otherwise, it wins.

## Hacker News

- **tag:** `hn`
- **Audience:** developers and founders, sceptical, allergic to hype.
- **Fits:** technical posts with a real insight or something to try. Skip personal or career posts
  without a technical core.
- **Format:** a title only, at most 80 characters, no marketing words, no clickbait, no emoji.
  Use "Show HN: …" only when the post links something people can try right now (a public repo or
  tool). Then also draft a first comment from the owner: two to four sentences on why the owner
  built it and what they learned.
- **Note:** one shot per post. A weekday morning, US Eastern time, gets the most readers.

## Reddit, r/ClaudeAI

- **tag:** none. The subreddit forbids referral links, and its mods counted `?from=` as one
  (2026-12-21). Post the plain blog link: a visit from reddit.com in a browser still shows up by its
  referrer host; one from the Reddit app counts as direct.
- **Audience:** people who use Claude every day, from hobbyists to developers.
- **Fits:** anything the owner built with Claude, Claude Code, plugins or skills. Skip posts where
  Claude is not the subject.
- **Format:** the one exception to "a link and one line". A project post falls under the Showcase
  rule, and its modbot removed a short post on 2026-12-21. The post must say that the owner built
  it, that it was built with Claude or Claude Code (or for Claude), what it does, **how Claude
  helped build it**, and that it is free to try and how (an install command). Little marketing
  language, no job-seeking. Link the project itself (the repo) first; the blog post goes last, as
  the write-up. A title that is a plain statement, and a post flair: suggest one.
- **Note:** after a removal, wait an hour before posting again. Reddit dislikes accounts that only
  post their own links.

## Discord, the official Claude server

- **tag:** `discord`
- **Audience:** Claude users, about 150,000 members (2026-12-21). Discord apps often send no
  referrer, so the tag is the only way this traffic shows up.
- **Channels:** pick **one** per post by its content, never several (cross-posting reads as spam).
  The list comes from the owner's screenshot of 2026-12-21. The forum channels need a post title
  and a body; the chat channels take a message.
  - `#built-with-claude` (Projects, forum): something the owner built with Claude that people can
    look at or try. The default for project posts.
  - `#agent-skills` (Projects, forum): posts about skills, plugins or agent setups. It looked greyed
    out in the screenshot, so it may be muted or read-only: ask the owner before choosing it.
  - `#mcp` (Projects, forum): posts about MCP servers.
  - `#claude-code-lounge` (Claude Code, chat): Claude Code posts that are a story or a lesson, not a
    project to try.
  - `#ai-discussion` (Community, chat): opinion or thinking about AI in general.
  - Never post in a questions or help channel (`#claude-questions`, `#community-help`,
    `#claude-code-questions`, `#api-cli-questions`), nor in `#general-chat` or `#claude-lounge`.
- **Format:** a forum post gets a plain title (what it is, not hype) and two or three casual lines
  plus the link. A chat message gets two or three casual lines and the link.

## LinkedIn

- **tag:** `linkedin`
- **Audience:** colleagues, recruiters, people in banking and consulting IT.
- **Fits:** most posts, as long as they say something about how the owner works.
- **Format:** one catchy line, at most two short sentences, then the link. No hashtag pile: two
  hashtags at most.
- **Note:** the owner is job hunting (see `jobs/`), so a post here doubles as a work sample.

## AI Lounge

- **tag:** `ailounge`
- **Where:** https://ai.lounge.ai, a community of AI founders and builders (about 20,000 members on
  2026-12-21, by its front page). Posting needs the owner's login, so its posting format was not
  seen: ask the owner where on the site the post goes (the feed, a profile, news) and write it here.
- **Audience:** founders and builders shipping AI products. They care about what was built, what it
  does for its users, and what it taught the builder, not about the tooling for its own sake.
- **Fits:** posts about building something with AI agents, or lessons from shipping. Skip posts that
  only interest Claude users.
- **Format:** until the owner says otherwise, one catchy line on what was built or learned, then the
  link. No hype: the front page is full of revenue figures, and the owner has none to show, so don't
  play that game.
