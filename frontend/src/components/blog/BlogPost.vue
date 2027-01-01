<template>
  <!-- English only, in every site language: an owner decision in #124. -->
  <div class="lg-page" lang="en">
    <div class="lg-inner">
      <router-link to="/blog" class="back lg-eyebrow">← All posts</router-link>

      <article v-if="post" class="article">
        <header class="article-head">
          <p class="article-date lg-tnum">
            {{ formatPostDate(post.date) }} · <span :lang="$lang.code">{{ formatReadingTime(post.readingMinutes) }}</span>
          </p>
          <h1 class="lg-heading article-title">{{ post.title }}</h1>
          <p class="lg-prose article-summary">{{ post.summary }}</p>
        </header>
        <CoverArt :seed="post.slug" kind="post" class="article-cover" />
        <!-- Built from the owner's own markdown in src/blog/ (blog.js); never external input. -->
        <div class="article-text lg-prose" @click="followSiteLink" v-html="post.html"></div>
        <!-- Every link of the text once more, collected by blog.js: the owner asked for it on 2026-12-30. -->
        <section v-if="links.length" class="article-links" aria-labelledby="article-links-title">
          <h2 id="article-links-title" class="links-title"><span class="lg-dot"></span>Links</h2>
          <ol class="links-list" @click="followSiteLink">
            <li v-for="(link, index) in links" :key="link.url">
              <a class="link" :href="link.url" :target="link.outside ? '_blank' : null" :rel="link.outside ? 'noopener' : null">
                <span class="link-number lg-tnum">{{ String(index + 1).padStart(2, '0') }}</span>
                <span class="link-text">
                  <span class="link-label">{{ link.label }}</span>
                  <span class="link-address">{{ link.address }}</span>
                </span>
                <span class="link-arrow" aria-hidden="true">{{ link.outside ? '↗' : '→' }}</span>
              </a>
            </li>
          </ol>
        </section>
      </article>
      <BlogComments v-if="post" :slug="post.slug" />

      <p v-if="missing" class="lg-prose missing">There is no post at this address.</p>
      <p v-else-if="failed" class="lg-prose missing">The post could not be loaded. Please try again later.</p>
    </div>
  </div>
</template>

<script>
import CoverArt from '@/components/CoverArt.vue'
import BlogComments from '@/components/blog/BlogComments.vue'
import { SITE_NAME } from '@/nav'
import { fetchPost, formatPostDate, formatReadingTime } from '@/blog/posts'

const OUTSIDE = /^https?:\/\//

export default {
  name: 'BlogPost',
  components: { CoverArt, BlogComments },
  data () {
    return {
      post: null,
      missing: false,
      failed: false
    }
  },
  computed: {
    // A post built before the list existed has no `links`. An outside link opens in a new tab and shows
    // its address without the scheme; a link to a page of this site goes through the router.
    links () {
      return (this.post.links || []).map(({ label, url }) => {
        const outside = OUTSIDE.test(url)
        return { label, url, outside, address: outside ? url.replace(OUTSIDE, '').replace(/\/$/, '') : url }
      })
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
    formatReadingTime,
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

/* The links of the text as a ruled list, like the rows of a ledger: a number, the label with its
   address under it, and an arrow. The 1rem it moves up is taken from the 3rem under the text. */
.article-links {
  margin-top: -1rem;
  padding-bottom: 3rem;
}

.links-title {
  font-family: var(--lg-display);
  font-size: 1.25rem;
  letter-spacing: -0.02em;
  color: var(--lg-ink);
  margin: 0 0 0.75rem;
}

.links-list {
  list-style: none;
  margin: 0;
  padding: 0;
  border-top: 1px solid var(--lg-rule);
}

.link {
  display: flex;
  align-items: baseline;
  gap: 0.875rem;
  padding: 0.75rem 0.25rem;
  border-bottom: 1px solid var(--lg-rule);
  color: var(--lg-ink);
  text-decoration: none;
  transition: background-color 0.15s ease;
}

.link:hover,
.link:focus-visible {
  background: var(--lg-accent-soft);
}

.link-number,
.link-address {
  font-family: var(--lg-mono);
  font-size: 0.75rem;
  color: var(--lg-faint);
}

/* min-width: 0 lets a long address wrap inside the row instead of widening the page at 320px. */
.link-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  overflow-wrap: anywhere;
}

.link-label {
  font-weight: 600;
}

.link-arrow {
  color: var(--lg-accent);
  transition: transform 0.15s ease;
}

.link:hover .link-arrow,
.link:focus-visible .link-arrow {
  transform: translateX(2px);
}

.missing {
  padding: 2rem 0 4rem;
}
</style>
