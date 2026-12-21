<template>
  <!-- In the site language, unlike the English post above it: the form is site text (#125). -->
  <section class="comments" :lang="$lang.code" aria-labelledby="comments-heading">
    <h2 id="comments-heading" class="lg-heading comments-heading">{{ t.heading }}</h2>

    <!-- A visitor's name and text come from outside the repo: plain text only, never v-html. -->
    <ol v-if="comments.length" class="comment-list">
      <li v-for="comment in comments" :key="comment.createdAt + comment.name" class="comment">
        <p class="comment-meta lg-tnum">
          <span class="comment-name">{{ comment.name }}</span>
          <span class="comment-date">{{ formatDate(comment.createdAt) }}</span>
        </p>
        <p class="comment-text lg-prose">{{ comment.text }}</p>
      </li>
    </ol>
    <p v-else-if="loadFailed" class="lg-prose comments-note">{{ t.loadFailed }}</p>
    <p v-else-if="loaded" class="lg-prose comments-note">{{ t.none }}</p>

    <!-- Staging and the dev server talk to the in-browser fake of /api (#146), not to the Lambda. -->
    <p v-if="demo" class="lg-prose comments-note comments-demo">{{ t.demo }}</p>
    <p v-if="sent" class="lg-prose comments-sent" role="status">{{ sent === 'approved' ? t.published : t.held }}</p>
    <form v-else class="comment-form" @submit.prevent="send">
      <label class="field">
        <span class="field-label">{{ t.name }}</span>
        <input v-model="name" name="name" class="field-input" required :maxlength="maxName" autocomplete="name">
      </label>
      <label class="field">
        <span class="field-label">{{ t.text }}</span>
        <textarea v-model="text" name="text" class="field-input" required :maxlength="maxText" rows="5"></textarea>
      </label>
      <!-- The honeypot: hidden from people and screen readers, so only a bot fills it in. -->
      <div class="honeypot" aria-hidden="true">
        <label>Website <input v-model="website" name="website" tabindex="-1" autocomplete="off"></label>
      </div>
      <p class="lg-prose comments-note">{{ t.moderated }}</p>
      <p v-if="sendFailed" class="lg-prose comments-error" role="alert">{{ t.sendFailed }}</p>
      <button type="submit" class="send" :disabled="sending">{{ t.send }}</button>
    </form>
  </section>
</template>

<script>
import { pick } from '@/i18n'
import { MAX_NAME, MAX_TEXT, fetchComments, sendComment } from '@/blog/comments'

// The posts are English only (#124), but the form is site text in all three languages (#125).
const COPY = {
  en: {
    heading: 'Comments',
    none: 'No comments yet.',
    loadFailed: 'The comments could not be loaded.',
    name: 'Name',
    text: 'Comment',
    moderated: 'Most comments appear at once. A comment with a link or certain words waits until I have read it.',
    send: 'Send',
    published: 'Thank you. Your comment is published.',
    held: 'Thank you. Your comment is waiting for review, and will appear here once I have approved it.',
    sendFailed: 'Your comment could not be sent. Please try again later.',
    demo: 'This is a demo: comments here go nowhere, and they vanish when you reload the page.'
  },
  de: {
    heading: 'Kommentare',
    none: 'Noch keine Kommentare.',
    loadFailed: 'Die Kommentare konnten nicht geladen werden.',
    name: 'Name',
    text: 'Kommentar',
    moderated: 'Die meisten Kommentare erscheinen sofort. Ein Kommentar mit einem Link oder bestimmten Wörtern wartet, bis ich ihn gelesen habe.',
    send: 'Senden',
    published: 'Danke. Ihr Kommentar ist veröffentlicht.',
    held: 'Danke. Ihr Kommentar wartet auf Prüfung und erscheint hier, sobald ich ihn freigegeben habe.',
    sendFailed: 'Ihr Kommentar konnte nicht gesendet werden. Bitte versuchen Sie es später noch einmal.',
    demo: 'Dies ist eine Demo: Kommentare werden hier nirgendwohin gesendet und verschwinden, wenn Sie die Seite neu laden.'
  },
  it: {
    heading: 'Commenti',
    none: 'Ancora nessun commento.',
    loadFailed: 'Non è stato possibile caricare i commenti.',
    name: 'Nome',
    text: 'Commento',
    moderated: 'La maggior parte dei commenti appare subito. Un commento con un link o con certe parole resta in attesa finché non l’ho letto.',
    send: 'Invia',
    published: 'Grazie. Il Suo commento è pubblicato.',
    held: 'Grazie. Il Suo commento è in attesa di revisione e apparirà qui non appena l’avrò approvato.',
    sendFailed: 'Non è stato possibile inviare il Suo commento. Riprovi più tardi.',
    demo: 'Questa è una demo: qui i commenti non vanno da nessuna parte e scompaiono quando ricarica la pagina.'
  }
}

export default {
  name: 'BlogComments',
  props: {
    slug: { type: String, required: true }
  },
  data () {
    return {
      comments: [],
      loaded: false,
      loadFailed: false,
      name: '',
      text: '',
      website: '',
      sending: false,
      sent: false,
      sendFailed: false,
      maxName: MAX_NAME,
      maxText: MAX_TEXT,
      demo: process.env.VITE_FAKE_API === 'true'
    }
  },
  computed: {
    t () { return pick(COPY) }
  },
  watch: {
    slug: { immediate: true, handler: 'load' }
  },
  methods: {
    async load (slug) {
      Object.assign(this, { comments: [], loaded: false, loadFailed: false, sent: false, sendFailed: false })
      try {
        const comments = await fetchComments(slug)
        if (slug === this.slug) this.comments = comments
      } catch (error) {
        if (slug === this.slug) this.loadFailed = true
      }
      if (slug === this.slug) this.loaded = true
    },
    async send () {
      this.sending = true
      this.sendFailed = false
      const slug = this.slug
      try {
        // 'approved' or 'pending' (#213): the server publishes a comment at once unless a rule holds it.
        this.sent = await sendComment({ slug, name: this.name, text: this.text, website: this.website })
        this.name = ''
        this.text = ''
      } catch (error) {
        this.sendFailed = true
      }
      this.sending = false
      // The list from the server, not a local copy: a comment the honeypot dropped must not show.
      if (this.sent === 'approved') await this.reload(slug)
    },
    async reload (slug) {
      try {
        const comments = await fetchComments(slug)
        if (slug === this.slug) this.comments = comments
      } catch (error) {
        // The comment is sent; the old list stays until the next load.
      }
    },
    formatDate (createdAt) {
      return new Date(createdAt).toLocaleDateString(this.$lang.language.dates, { year: 'numeric', month: 'long', day: 'numeric' })
    }
  }
}
</script>

<style scoped>
.comments {
  max-width: 42rem;
  border-top: 1px solid var(--lg-rule);
  padding: 2rem 0 4rem;
}

.comments-heading {
  font-size: 1.5rem;
  margin: 0 0 1.25rem;
}

.comment-list {
  list-style: none;
  padding: 0;
  margin: 0 0 2rem;
}

.comment {
  padding: 1rem 0;
  border-bottom: 1px solid var(--lg-rule);
}

.comment-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 0.75rem;
  margin: 0 0 0.375rem;
}

.comment-name {
  font-weight: 600;
  color: var(--lg-ink);
  overflow-wrap: anywhere;
}

.comment-date {
  font-family: var(--lg-mono);
  font-size: 0.75rem;
  color: var(--lg-faint);
}

.comment-text {
  margin: 0;
  /* Keeps the visitor's line breaks, and wraps a long word instead of widening the page. */
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.comments-note {
  margin: 0 0 1rem;
  color: var(--lg-faint);
}

.comments-error {
  margin: 0 0 1rem;
  color: var(--lg-accent-2);
}

.comment-form {
  display: grid;
  gap: 1rem;
}

.field {
  display: grid;
  gap: 0.375rem;
}

.field-label {
  font-family: var(--lg-mono);
  font-size: 0.6875rem;
  letter-spacing: 0.11em;
  text-transform: uppercase;
  color: var(--lg-faint);
}

.field-input {
  width: 100%;
  font: inherit;
  color: var(--lg-ink);
  background: var(--lg-sunk);
  border: 1px solid var(--lg-rule);
  border-radius: 3px;
  padding: 0.5rem 0.75rem;
}

.field-input:focus-visible {
  outline: 2px solid var(--lg-accent);
  outline-offset: 1px;
}

.honeypot {
  position: absolute;
  left: -10000px;
  width: 1px;
  height: 1px;
  overflow: hidden;
}

.send {
  justify-self: start;
  font: inherit;
  font-weight: 600;
  color: var(--lg-accent);
  border: 1px solid currentColor;
  border-radius: 999px;
  padding: 0.375rem 1.25rem;
  cursor: pointer;
}

.send:disabled {
  opacity: 0.6;
  cursor: default;
}
</style>
