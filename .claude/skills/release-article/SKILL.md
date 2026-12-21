---
name: release-article
description: Help the owner release a blog post. Read the post, say what it is about, propose which sites from sites.md fit it, and draft a link plus one catchy line for each site the owner picks, in the owner's voice. Use when the owner says "release the article", "where should I post this", "promote the new post", "share the blog post", or names a post slug to release. Drafts only; never posts anything.
---

# Release a blog post

The owner shares each new post as **a link and one catchy line**, never the full text (r/ClaudeAI is the one exception, see `sites.md`), so that
readers land on the site and the analytics count them. You draft; the owner posts. Never post,
log in, or contact anyone yourself.

The site list and each site's rules are in `sites.md` next to this file. Read it first.

## Steps

1. **Find the post.** The owner names a slug, or take the newest one by `date` in
   `frontend/src/blog/*.md` on `dev`. Read the whole file.
2. **Check it is live.** `curl -s -o /dev/null -w '%{http_code}' https://colarietitosti.info/blog/<slug>`
   must print `200`, and `https://colarietitosti.info/posts/index.json` must list the slug. If the post
   is not live, say so and stop: a link that 404s on launch day wastes the post.
3. **Say what it is about**, in three lines at most: the topic, who would care, and the one thing
   a reader takes away. Name any public thing a reader can try (a repo, a tool): it changes how
   some sites take the post, for example Show HN in `sites.md`.
4. **Propose the sites.** Go through every site in `sites.md`. For each, say **fits** or **skip**
   with one reason, based on that site's audience and rules. Don't propose a site because it is
   big: a Claude post on a general site, or a personal story on a link aggregator, gets ignored or
   flagged. Ask the owner which ones to draft. Ask once, with the whole list.
5. **Draft one message per chosen site** in the owner's voice, with the `language-voice-colla:voice-colla`
   skill. It sets `disable-model-invocation: true`, so neither Claude nor this skill can load it,
   even by naming it (tried on 2026-12-21). Ask the owner to type
   `/language-voice-colla:voice-colla release drafts for <slug>`, and write the drafts once it has
   loaded. Never imitate the voice without it. Each draft has:
   - the link, built as `https://colarietitosti.info/blog/<slug>?from=<tag>`, with the site's tag from
     `sites.md` (a site with no tag gets the plain link). Without the tag, visits from apps that send no referrer count as direct (CVHost #215);
   - the text in the site's format: a title only, or a title plus a line, or one short post;
   - no marketing words, no hashtag pile, no emoji unless the site's rules allow them. If a line could
     come from any AI-written promo post, rewrite it.
   Give each draft in its own code block so the owner can copy it.
6. **Write the release log** to `writing/releases/<slug>.md`: the date, the chosen sites with their
   tags, and the final drafts. Later the admin page's Sources table (#215) can be read against it.
   The repo is public, so write nothing in it that the owner would not post publicly.

## What not to do

- Don't draft for the GitHub profile README: an Action in `colla69/colla69` updates its "Latest
  writing" section every day from `posts/index.json`. It uses the first sentence of the post's
  `summary`, so if that sentence doesn't work alone, tell the owner.
- Don't repost the full text anywhere (dev.to, Medium): the owner wants readers on the site.
- Don't add a UTM parameter. The analytics drop every query parameter except `from`.
