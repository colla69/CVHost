<template>
  <div class="lg-page">
    <div class="lg-inner">
      <header class="page-head">
        <p class="lg-eyebrow">{{ t.eyebrow }}</p>
        <h1 class="lg-heading page-title">{{ t.heading }}</h1>
        <p v-if="fake" class="lg-prose note">{{ t.demo }}</p>
        <p v-if="message" class="lg-prose note" role="alert">{{ message }}</p>
      </header>

      <section v-if="!signedIn" class="section">
        <p v-if="!configured" class="lg-prose">{{ t.notConfigured }}</p>
        <template v-else>
          <p class="lg-prose">{{ t.signInLead }}</p>
          <v-btn rounded="pill" variant="flat" color="primary" @click="signIn">{{ t.signIn }}</v-btn>
        </template>
      </section>

      <template v-else>
        <section class="section">
          <h2 class="section-head lg-heading lg-dot">{{ t.visitsHeading }}</h2>
          <form class="range" @submit.prevent="loadVisits">
            <label>{{ t.from }} <input v-model="from" type="date" required></label>
            <label>{{ t.to }} <input v-model="to" type="date" required></label>
            <v-btn type="submit" rounded="pill" variant="outlined" color="primary">{{ t.show }}</v-btn>
          </form>
          <p v-if="rangeProblem" class="lg-prose note" role="alert">{{ rangeProblem }}</p>
          <template v-if="stats">
            <p class="lg-prose total lg-tnum">{{ t.total(stats.visits, stats.views, stats.bots) }}</p>
            <div class="tables">
              <div v-for="table in tables" :key="table.id" class="lg-card stat-card" :data-table="table.id">
                <h3 class="lg-eyebrow card-head">{{ table.heading }}</h3>
                <p v-if="table.rows.length === 0" class="lg-prose empty">{{ t.none }}</p>
                <table v-else class="stat-table">
                  <tbody>
                    <tr v-for="row in table.rows" :key="row.key">
                      <th scope="row">{{ table.label(row.key) }}</th>
                      <td class="lg-tnum count">{{ row.count }}</td>
                      <td class="bar-cell">
                        <span class="bar" :style="{ width: barWidth(row.count, table.rows) }" />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </template>
        </section>

        <section v-if="reading" class="section">
          <h2 class="section-head lg-heading lg-dot">{{ t.readingHeading }}</h2>
          <p v-if="reading.length === 0" class="lg-prose">{{ t.noPostViews }}</p>
          <div class="tables">
            <div v-for="post in reading" :key="post.slug" class="lg-card stat-card" :data-post="post.slug">
              <h3 class="lg-eyebrow card-head post-path">/blog/{{ post.slug }}</h3>
              <dl class="figures">
                <dt>{{ t.views }}</dt>
                <dd class="lg-tnum" data-figure="views">{{ post.views }}</dd>
                <dt>{{ t.medianTime }}</dt>
                <dd class="lg-tnum" data-figure="median">{{ duration(post.medianMs) }} <span class="measured">{{ t.measured(post.measured) }}</span></dd>
                <dt>{{ t.readRate }}</dt>
                <dd class="lg-tnum" data-figure="read">{{ percent(post.readRate) }}</dd>
                <dt>{{ t.bounceRate }}</dt>
                <dd class="lg-tnum" data-figure="bounce">{{ percent(post.bounceRate) }}</dd>
                <dt>{{ t.reachedEnd }}</dt>
                <dd class="lg-tnum" data-figure="end">{{ percent(post.endRate) }} <span class="measured">{{ t.measured(post.scrollMeasured) }}</span></dd>
                <dt>{{ t.commentsAllTime }}</dt>
                <dd class="lg-tnum" data-figure="comments">{{ commentFigure(post.comments) }}</dd>
                <dt>{{ t.postReferrers }}</dt>
                <dd data-figure="referrers">{{ post.referrers.length ? post.referrers.map(r => r.key + ' ' + r.count).join(', ') : t.none }}</dd>
                <dt>{{ t.postSource }}</dt>
                <dd data-figure="source">{{ post.topSource ? post.topSource.key + ' ' + post.topSource.count : t.none }}</dd>
              </dl>
            </div>
          </div>
        </section>

        <section class="section">
          <h2 class="section-head lg-heading lg-dot">{{ t.commentsHeading }}</h2>
          <p v-if="comments && comments.length === 0" class="lg-prose">{{ t.noPending }}</p>
          <ul v-if="comments" class="comments">
            <li v-for="comment in comments" :key="comment.slug + comment.createdAt" class="lg-card comment">
              <!-- Names and texts come from strangers: plain text only, never v-html (#174). -->
              <p class="comment-meta">
                <span class="comment-name">{{ comment.name }}</span>
                <span class="lg-eyebrow comment-where">/blog/{{ comment.slug }} · {{ time(comment.createdAt) }}</span>
              </p>
              <p class="lg-prose comment-text">{{ comment.text }}</p>
              <!-- The rule that held the comment back (#213). Comments from before then have none. -->
              <p v-if="comment.holdReason" class="lg-eyebrow comment-reason">{{ t.heldFor(holdLabel(comment.holdReason)) }}</p>
              <div class="actions">
                <v-btn rounded="pill" variant="flat" color="primary" size="small" :disabled="busy" @click="decide('approve', comment)">{{ t.approve }}</v-btn>
                <v-btn rounded="pill" variant="outlined" color="primary" size="small" :disabled="busy" @click="decide('reject', comment)">{{ t.reject }}</v-btn>
              </div>
            </li>
          </ul>
        </section>

        <v-btn v-if="!fake" class="sign-out" rounded="pill" variant="text" color="primary" @click="signOut">{{ t.signOut }}</v-btn>
      </template>
    </div>
  </div>
</template>

<script>
import { pick } from '@/i18n'
import { accessToken, finishSignIn, forgetTokens, isConfigured, signIn, signOut } from '@/admin/auth'
import { Unauthorized, fetchComments, fetchVisits, moderate } from '@/admin/api'
import { MAX_VISIT_DAYS, commentCounts, dayCount, lastDays, readingByPost, summarize } from '@/admin/stats'
import { fetchPostIndex } from '@/blog/posts'
import { NO_TRACK_KEY } from '@/tracking'

// The holdReason values the Lambda writes (#213), and the COPY key of each.
const HOLD_REASONS = {
  link: 'reasonLink',
  'blocked-word': 'reasonBlockedWord',
  'repeated-character': 'reasonRepeatedCharacter',
  'non-letters': 'reasonNonLetters'
}

const COPY = {
  en: {
    eyebrow: 'Admin',
    heading: 'Visits and comments',
    demo: 'Demo: made-up data, kept in this tab only. There is no sign-in and nothing is sent.',
    notConfigured: 'Sign-in is not set up in this build.',
    signInLead: 'Sign in to see the visits and to moderate comments.',
    signIn: 'Sign in',
    signOut: 'Sign out',
    signInFailed: 'The sign-in did not work. Please try again.',
    expired: 'The session has ended. Please sign in again.',
    loadFailed: 'Loading failed. Please try again.',
    visitsHeading: 'Visits',
    from: 'From',
    to: 'To',
    show: 'Show',
    badRange: n => 'Choose a range of 1 to ' + n + ' days.',
    total: (visits, views, bots) => visits + ' visits, ' + views + ' page views, not counting ' + bots + ' from bots',
    perDay: 'Per day',
    perPage: 'Per page',
    referrers: 'Top referring sites',
    sources: 'Sources (?from= tag)',
    countries: 'Country',
    browsers: 'Browser',
    devices: 'Device',
    none: 'None',
    readingHeading: 'Reading, per blog post',
    noPostViews: 'No blog post was viewed in this range.',
    views: 'Views',
    medianTime: 'Median time in front',
    measured: n => '(' + n + ' measured)',
    readRate: 'Read',
    bounceRate: 'Left within 10 s',
    reachedEnd: 'Reached the end',
    postReferrers: 'Top referrers',
    postSource: 'Top source',
    commentsAllTime: 'Comments, all time',
    pendingCount: n => '(+' + n + ' pending)',
    commentsHeading: 'Comments waiting',
    noPending: 'No comment is waiting.',
    heldFor: reason => 'Held back: ' + reason,
    reasonLink: 'a link',
    reasonBlockedWord: 'a blocked word',
    reasonRepeatedCharacter: 'mostly one character',
    reasonNonLetters: 'mostly not letters',
    approve: 'Approve',
    reject: 'Reject'
  },
  de: {
    eyebrow: 'Admin',
    heading: 'Besuche und Kommentare',
    demo: 'Demo: erfundene Daten, nur in diesem Tab gespeichert. Es gibt keine Anmeldung, und nichts wird gesendet.',
    notConfigured: 'Die Anmeldung ist in diesem Build nicht eingerichtet.',
    signInLead: 'Melden Sie sich an, um die Besuche zu sehen und Kommentare zu moderieren.',
    signIn: 'Anmelden',
    signOut: 'Abmelden',
    signInFailed: 'Die Anmeldung hat nicht geklappt. Bitte versuchen Sie es erneut.',
    expired: 'Die Sitzung ist abgelaufen. Bitte melden Sie sich erneut an.',
    loadFailed: 'Das Laden ist fehlgeschlagen. Bitte versuchen Sie es erneut.',
    visitsHeading: 'Besuche',
    from: 'Von',
    to: 'Bis',
    show: 'Anzeigen',
    badRange: n => 'Wählen Sie einen Zeitraum von 1 bis ' + n + ' Tagen.',
    total: (visits, views, bots) => visits + ' Besuche, ' + views + ' Seitenaufrufe, ohne die ' + bots + ' von Bots',
    perDay: 'Pro Tag',
    perPage: 'Pro Seite',
    referrers: 'Häufigste verweisende Websites',
    sources: 'Quellen (?from=-Kürzel)',
    countries: 'Land',
    browsers: 'Browser',
    devices: 'Gerät',
    none: 'Keine',
    readingHeading: 'Lektüre pro Blogbeitrag',
    noPostViews: 'In diesem Zeitraum wurde kein Blogbeitrag aufgerufen.',
    views: 'Aufrufe',
    medianTime: 'Mediane Zeit im Vordergrund',
    measured: n => '(' + n + ' gemessen)',
    readRate: 'Gelesen',
    bounceRate: 'Innerhalb von 10 s verlassen',
    reachedEnd: 'Bis zum Ende gescrollt',
    postReferrers: 'Häufigste verweisende Websites',
    postSource: 'Häufigste Quelle',
    commentsAllTime: 'Kommentare insgesamt',
    pendingCount: n => '(+' + n + ' wartend)',
    commentsHeading: 'Wartende Kommentare',
    noPending: 'Kein Kommentar wartet.',
    heldFor: reason => 'Zurückgehalten: ' + reason,
    reasonLink: 'ein Link',
    reasonBlockedWord: 'ein gesperrtes Wort',
    reasonRepeatedCharacter: 'fast nur ein Zeichen',
    reasonNonLetters: 'fast keine Buchstaben',
    approve: 'Freigeben',
    reject: 'Ablehnen'
  },
  it: {
    eyebrow: 'Admin',
    heading: 'Visite e commenti',
    demo: 'Demo: dati inventati, conservati solo in questa scheda. Non c’è alcun accesso e non viene inviato nulla.',
    notConfigured: 'L’accesso non è configurato in questa build.',
    signInLead: 'Acceda per vedere le visite e moderare i commenti.',
    signIn: 'Accedi',
    signOut: 'Esci',
    signInFailed: 'L’accesso non è riuscito. Riprovi, per favore.',
    expired: 'La sessione è scaduta. Acceda di nuovo, per favore.',
    loadFailed: 'Il caricamento non è riuscito. Riprovi, per favore.',
    visitsHeading: 'Visite',
    from: 'Dal',
    to: 'Al',
    show: 'Mostra',
    badRange: n => 'Scelga un intervallo da 1 a ' + n + ' giorni.',
    total: (visits, views, bots) => visits + ' visite, ' + views + ' pagine viste, senza contare le ' + bots + ' dei bot',
    perDay: 'Per giorno',
    perPage: 'Per pagina',
    referrers: 'Principali siti di provenienza',
    sources: 'Fonti (etichetta ?from=)',
    countries: 'Paese',
    browsers: 'Browser',
    devices: 'Dispositivo',
    none: 'Nessuno',
    readingHeading: 'Lettura per articolo del blog',
    noPostViews: 'Nessun articolo del blog è stato visto in questo intervallo.',
    views: 'Visualizzazioni',
    medianTime: 'Tempo mediano in primo piano',
    measured: n => '(' + n + ' misurate)',
    readRate: 'Lette',
    bounceRate: 'Uscite entro 10 s',
    reachedEnd: 'Arrivate alla fine',
    postReferrers: 'Principali siti di provenienza',
    postSource: 'Fonte principale',
    commentsAllTime: 'Commenti in totale',
    pendingCount: n => '(+' + n + ' in attesa)',
    commentsHeading: 'Commenti in attesa',
    noPending: 'Nessun commento in attesa.',
    heldFor: reason => 'Trattenuto: ' + reason,
    reasonLink: 'un link',
    reasonBlockedWord: 'una parola bloccata',
    reasonRepeatedCharacter: 'quasi solo un carattere',
    reasonNonLetters: 'quasi nessuna lettera',
    approve: 'Approva',
    reject: 'Rifiuta'
  }
}

export default {
  name: 'Admin',
  data () {
    const { from, to } = lastDays()
    return {
      fake: process.env.VITE_FAKE_API === 'true',
      configured: isConfigured(),
      signedIn: process.env.VITE_FAKE_API === 'true' || Boolean(accessToken()),
      from,
      to,
      loaded: null,
      comments: null,
      approved: null,
      message: '',
      rangeProblem: '',
      busy: false
    }
  },
  computed: {
    t () {
      return pick(COPY)
    },
    stats () {
      return this.loaded && summarize(this.loaded.rows, this.loaded.from, this.loaded.to)
    },
    reading () {
      // The pending list is the one the page moderates, so a decision updates the counts at once.
      const counts = this.approved && this.comments && commentCounts(this.approved, this.comments)
      return this.loaded && readingByPost(this.loaded.rows, this.loaded.posts, counts)
    },
    tables () {
      const plain = key => key
      return [
        { id: 'day', heading: this.t.perDay, rows: this.stats.byDay, label: day => this.day(day) },
        { id: 'page', heading: this.t.perPage, rows: this.stats.byPage, label: plain },
        { id: 'referrer', heading: this.t.referrers, rows: this.stats.byReferrer, label: plain },
        { id: 'source', heading: this.t.sources, rows: this.stats.bySource, label: plain },
        { id: 'country', heading: this.t.countries, rows: this.stats.byCountry, label: plain },
        { id: 'browser', heading: this.t.browsers, rows: this.stats.byBrowser, label: plain },
        { id: 'device', heading: this.t.devices, rows: this.stats.byDevice, label: plain }
      ]
    }
  },
  async mounted () {
    const { code, state } = this.$route.query
    if (code && !this.fake) await this.finishSignIn(code, state)
    if (this.signedIn) this.optOutOfTracking()
    if (this.signedIn) await Promise.all([this.loadVisits(), this.loadComments(), this.loadApproved()])
  },
  methods: {
    signIn,
    signOut,
    async finishSignIn (code, state) {
      try {
        this.signedIn = await finishSignIn({ code, state })
        if (!this.signedIn) this.message = this.t.signInFailed
      } catch {
        this.message = this.t.signInFailed
      }
      // The code is single use: keep it out of the address bar and the history.
      this.$router.replace('/admin')
    },
    // On 2026-12-16 the owner signed in here on the live site and their visits were still counted:
    // the opt-out was a console command only. A sign-in, or a load with a valid token, now sets it on
    // this browser. Blocked storage throws; the page must still work.
    optOutOfTracking () {
      try {
        localStorage.setItem(NO_TRACK_KEY, '1')
      } catch {}
    },
    async loadVisits () {
      const days = dayCount(this.from, this.to)
      this.rangeProblem = days < 1 || days > MAX_VISIT_DAYS ? this.t.badRange(MAX_VISIT_DAYS) : ''
      if (this.rangeProblem) return
      const range = { from: this.from, to: this.to }
      await this.guard(async () => {
        // The range is kept with its rows, so editing the dates does not relabel the shown tables.
        // Without the post index only the read rate is missing (#206), so its failure stops nothing.
        const [rows, posts] = await Promise.all([fetchVisits(range.from, range.to), fetchPostIndex().catch(() => [])])
        this.loaded = { ...range, rows, posts }
      })
    },
    async loadComments () {
      await this.guard(async () => {
        this.comments = await fetchComments('pending')
      })
    },
    // Only for the counts in the reading table (#211). It is loaded apart, so that its failure leaves
    // the pending list working.
    async loadApproved () {
      await this.guard(async () => {
        this.approved = await fetchComments('approved')
      })
    },
    async decide (decision, comment) {
      this.busy = true
      await this.guard(async () => {
        await moderate(decision, comment)
        this.comments = this.comments.filter(c => c !== comment)
        if (decision === 'approve' && this.approved) this.approved = [...this.approved, comment]
      })
      this.busy = false
    },
    // A 401 drops the tokens and asks for a new sign-in; any other failure is only reported.
    async guard (work) {
      try {
        this.message = ''
        await work()
      } catch (error) {
        if (error instanceof Unauthorized) {
          forgetTokens()
          this.signedIn = false
          this.message = this.t.expired
        } else {
          this.message = this.t.loadFailed
        }
      }
    },
    day (day) {
      return new Date(day + 'T00:00:00Z').toLocaleDateString(this.$lang.language.dates, { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' })
    },
    // A rule name from infra/lambda/api/moderation.mjs; a name this page does not know shows as it is.
    holdLabel (reason) {
      const key = HOLD_REASONS[reason]
      return key ? this.t[key] : reason
    },
    time (createdAt) {
      return new Date(createdAt.split('#')[0]).toLocaleString(this.$lang.language.dates, { dateStyle: 'medium', timeStyle: 'short' })
    },
    // m:ss, which reads the same in every language. A dash when no view has a time.
    duration (ms) {
      if (ms === null) return '–'
      const seconds = Math.round(ms / 1000)
      return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
    },
    // `4 (+1 pending)`; a dash while the comments are not loaded.
    commentFigure (counts) {
      if (!counts) return '–'
      return counts.pending ? counts.approved + ' ' + this.t.pendingCount(counts.pending) : String(counts.approved)
    },
    percent (rate) {
      return rate === null ? '–' : rate.toLocaleString(this.$lang.language.dates, { style: 'percent' })
    },
    barWidth (count, rows) {
      const most = Math.max(...rows.map(row => row.count))
      return most ? (count / most * 100) + '%' : '0%'
    }
  }
}
</script>

<style scoped>
.page-head {
  padding: 2.5rem 0 1rem;
}

.page-title {
  margin: 0.5rem 0 1rem;
}

.note {
  margin: 0 0 0.5rem;
  color: var(--lg-accent);
}

.section {
  margin-top: 2rem;
}

.section-head {
  margin-bottom: 1rem;
}

.range {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 1rem;
  align-items: end;
}

.range label {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-family: var(--lg-mono);
  font-size: 0.75rem;
  color: var(--lg-faint);
}

.range input {
  padding: 0.375rem 0.5rem;
  border: 1px solid var(--lg-rule-strong);
  border-radius: 8px;
  background: var(--lg-surface);
  color: var(--lg-ink);
  font: inherit;
  font-size: 0.875rem;
}

.total {
  margin: 1rem 0;
}

.tables {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 16rem), 1fr));
  gap: 1rem;
}

.stat-card {
  padding: 1rem;
  min-width: 0;
}

.card-head {
  margin-bottom: 0.5rem;
}

.empty {
  margin: 0;
}

.stat-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
  table-layout: fixed;
}

.stat-table th {
  width: 50%;
  padding: 0.25rem 0.5rem 0.25rem 0;
  text-align: left;
  font-weight: 400;
  color: var(--lg-ink);
  overflow-wrap: anywhere;
}

.stat-table .count {
  width: 3rem;
  padding: 0.25rem 0.5rem 0.25rem 0;
  text-align: right;
  font-family: var(--lg-mono);
  color: var(--lg-muted);
}

.bar {
  display: block;
  height: 0.5rem;
  border-radius: 4px;
  background: var(--lg-accent);
}

/* A path is case-sensitive: the eyebrow's capitals would misquote it. */
.post-path {
  text-transform: none;
  letter-spacing: 0.04em;
  overflow-wrap: anywhere;
}

.figures {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.25rem 0.75rem;
  margin: 0;
  font-size: 0.875rem;
}

.figures dt {
  color: var(--lg-muted);
}

.figures dd {
  margin: 0;
  color: var(--lg-ink);
  overflow-wrap: anywhere;
}

.measured {
  color: var(--lg-faint);
}

.comments {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 1rem;
}

.comment {
  padding: 1rem;
}

.comment-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 0.75rem;
  align-items: baseline;
  margin: 0 0 0.5rem;
}

.comment-name {
  font-weight: 600;
  color: var(--lg-ink);
  overflow-wrap: anywhere;
}

/* A path is case-sensitive: the eyebrow's capitals would misquote it. */
.comment-where {
  text-transform: none;
  letter-spacing: 0.04em;
}

.comment-reason {
  margin: 0 0 0.75rem;
  color: var(--lg-accent-2);
}

.comment-text {
  margin: 0 0 0.75rem;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.actions {
  display: flex;
  gap: 0.5rem;
}

.sign-out {
  margin-top: 2rem;
}
</style>
