<template>
  <!-- English only, in every site language: an owner decision in #124. -->
  <div class="lg-page" lang="en">
    <div class="lg-inner">
      <header class="page-head">
        <p class="lg-eyebrow">Blog · in English</p>
        <h1 class="lg-heading page-title">Blog</h1>
        <p class="lg-prose page-intro">Longer pieces than the notes: what I think about, written out.</p>
      </header>

      <p v-if="failed" class="lg-prose state">The posts could not be loaded. Please try again later.</p>

      <div class="feed">
        <router-link v-for="post in posts" :key="post.slug" :to="'/blog/' + post.slug" class="post lg-card">
          <CoverArt :seed="post.slug" kind="post" class="post-cover" />

          <div class="post-body">
            <p class="post-date lg-tnum">
              {{ formatPostDate(post.date) }} · <span :lang="$lang.code">{{ formatReadingTime(post.readingMinutes) }}</span>
            </p>
            <h2 class="post-title">{{ post.title }}</h2>
            <p class="post-summary lg-prose">{{ post.summary }}</p>
          </div>
        </router-link>
      </div>
    </div>
  </div>
</template>

<script>
import CoverArt from '@/components/CoverArt.vue'
import { fetchPostIndex, formatPostDate, formatReadingTime } from '@/blog/posts'

export default {
  name: 'BlogList',
  components: { CoverArt },
  data () {
    return {
      posts: [],
      failed: false
    }
  },
  async created () {
    try {
      this.posts = await fetchPostIndex()
    } catch (error) {
      this.failed = true
    }
  },
  methods: {
    formatPostDate,
    formatReadingTime
  }
}
</script>

<style scoped>
.page-head {
  padding-top: clamp(2rem, 5vw, 3.5rem);
  padding-bottom: 1.5rem;
  border-bottom: 2px solid var(--lg-ink);
  margin-bottom: 2rem;
}

.page-title {
  font-size: clamp(2rem, 6vw, 3.25rem);
  margin: 0.375rem 0 0.75rem;
}

.page-intro,
.state {
  margin: 0;
  font-size: 1.0625rem;
}

.feed {
  display: grid;
  grid-template-columns: 1fr;
  gap: 2rem 1.75rem;
}

@media (min-width: 900px) {
  .feed {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.post {
  display: flex;
  flex-direction: column;
  padding: 1rem;
  color: inherit;
  text-decoration: none;
}

.post:hover .post-title {
  color: var(--lg-accent);
}

/* CoverArt's root carries the class "post" too (its kind), so the card's padding above reached the
   cover and drew it 1rem smaller on every side. A cover that is a picture showed that on 2026-12-30. */
.post-cover {
  padding: 0;
  aspect-ratio: 16 / 9;
  border: 1px solid var(--lg-rule);
  border-radius: 3px;
}

.post-body {
  padding-top: 1rem;
}

.post-date {
  font-family: var(--lg-mono);
  font-size: 0.6875rem;
  letter-spacing: 0.11em;
  text-transform: uppercase;
  color: var(--lg-faint);
  margin: 0 0 0.375rem;
}

.post-title {
  font-family: var(--lg-display);
  font-weight: 700;
  font-size: clamp(1.125rem, 2.4vw, 1.375rem);
  letter-spacing: -0.02em;
  line-height: 1.25;
  color: var(--lg-ink);
  margin: 0 0 0.75rem;
  text-wrap: balance;
}

.post-summary {
  font-size: 0.9375rem;
  margin: 0;
}
</style>
