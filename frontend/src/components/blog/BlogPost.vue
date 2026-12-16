<template>
  <!-- English only, in every site language: an owner decision in #124. -->
  <div class="lg-page" lang="en">
    <div class="lg-inner">
      <router-link to="/blog" class="back lg-eyebrow">← All posts</router-link>

      <article v-if="post" class="article">
        <header class="article-head">
          <p class="article-date lg-tnum">{{ formatPostDate(post.date) }}</p>
          <h1 class="lg-heading article-title">{{ post.title }}</h1>
          <p class="lg-prose article-summary">{{ post.summary }}</p>
        </header>
        <CoverArt :seed="post.slug" kind="post" class="article-cover" />
        <!-- Built from the owner's own markdown in src/blog/ (blog.js); never external input. -->
        <div class="article-text lg-prose" @click="followSiteLink" v-html="post.html"></div>
      </article>
      <BlogComments v-if="post && commentsEnabled" :slug="post.slug" />

      <p v-if="missing" class="lg-prose missing">There is no post at this address.</p>
      <p v-else-if="failed" class="lg-prose missing">The post could not be loaded. Please try again later.</p>
    </div>
  </div>
</template>

<script>
import CoverArt from '@/components/CoverArt.vue'
import BlogComments from '@/components/blog/BlogComments.vue'
import { SITE_NAME } from '@/nav'
import { fetchPost, formatPostDate } from '@/blog/posts'

export default {
  name: 'BlogPost',
  components: { CoverArt, BlogComments },
  data () {
    return {
      // /api exists only behind CloudFront: the staging copy on GitHub Pages has none, so it shows no
      // comments and sends nothing (frontend/CLAUDE.md, Staging build). Read here, not in
      // src/blog/comments.js, because the tests load that file in Node, where import.meta fails.
      commentsEnabled: !import.meta.env.VITE_STAGING,
      post: null,
      missing: false,
      failed: false
    }
  },
  watch: {
    '$route.params.slug': {
      immediate: true,
      handler (slug) {
        if (slug) this.load(slug)
      }
    }
  },
  methods: {
    formatPostDate,
    async load (slug) {
      this.post = null
      this.missing = false
      this.failed = false
      let post
      try {
        post = await fetchPost(slug)
      } catch (error) {
        if (slug === this.$route.params.slug) this.failed = true
        return
      }
      if (slug !== this.$route.params.slug) return
      this.post = post
      this.missing = !post
      if (post) document.title = post.title + ' — ' + SITE_NAME
    },
    // A link in a post is a plain <a> from v-html, which would reload the whole app. A link to a page
    // of this site goes through the router instead; anything else, or a modified click, is left alone.
    followSiteLink (event) {
      const link = event.target.closest('a')
      if (!link || link.origin !== window.location.origin || link.target) return
      // A file such as /data/x.pdf is not a page: the router would send it to the catch-all.
      if (/\.[^/]*$/.test(link.pathname)) return
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      this.$router.push(link.pathname + link.search + link.hash)
    }
  }
}
</script>

<style scoped>
.back {
  display: inline-block;
  margin-top: clamp(1.5rem, 4vw, 2.5rem);
  color: var(--lg-accent);
  text-decoration: none;
}

.article {
  max-width: 42rem;
}

.article-head {
  padding: 1rem 0 1.5rem;
}

.article-date {
  font-family: var(--lg-mono);
  font-size: 0.6875rem;
  letter-spacing: 0.11em;
  text-transform: uppercase;
  color: var(--lg-faint);
  margin: 0 0 0.375rem;
}

.article-title {
  font-size: clamp(1.75rem, 5.5vw, 2.75rem);
  margin: 0 0 0.75rem;
  text-wrap: balance;
}

.article-summary {
  margin: 0;
  font-size: 1.0625rem;
}

.article-cover {
  aspect-ratio: 16 / 9;
  border: 1px solid var(--lg-rule);
  border-radius: 3px;
  margin-bottom: 2rem;
}

.article-text {
  font-size: 1.0625rem;
  padding-bottom: 3rem;
  overflow-wrap: anywhere;
}

.article-text :deep(h2),
.article-text :deep(h3) {
  font-family: var(--lg-display);
  color: var(--lg-ink);
  letter-spacing: -0.02em;
  margin: 2rem 0 0.75rem;
}

.article-text :deep(p),
.article-text :deep(ul),
.article-text :deep(ol) {
  margin: 0 0 1rem;
}

.article-text :deep(ul),
.article-text :deep(ol) {
  padding-left: 1.5rem;
}

.article-text :deep(a) {
  color: var(--lg-accent);
  text-decoration: none;
  border-bottom: 1px solid currentColor;
}

.article-text :deep(blockquote) {
  margin: 0 0 1rem;
  padding-left: 1rem;
  border-left: 3px solid var(--lg-accent);
}

.article-text :deep(code) {
  font-family: var(--lg-mono);
  font-size: 0.875em;
}

.article-text :deep(pre) {
  background: var(--lg-sunk);
  border: 1px solid var(--lg-rule);
  border-radius: 3px;
  padding: 0.75rem 1rem;
  margin: 0 0 1rem;
  /* Wrapped, not scrolled: a long line would otherwise stick out of the page at 320px. */
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

/* Never wider than the text, in its own proportions; framed like the cover (#141). */
.article-text :deep(figure) {
  margin: 1.5rem 0;
}

.article-text :deep(figure img) {
  display: block;
  max-width: 100%;
  height: auto;
  border: 1px solid var(--lg-rule);
  border-radius: 3px;
}

.article-text :deep(figcaption) {
  margin-top: 0.5rem;
  font-size: 0.875rem;
  color: var(--lg-faint);
}

.missing {
  padding: 2rem 0 4rem;
}
</style>
