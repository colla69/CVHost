<template>
  <div class="lg-page">
    <div class="lg-inner">
      <header class="page-head">
        <p class="lg-eyebrow">{{ t.eyebrow(info.length) }}</p>
        <h1 class="lg-heading page-title">{{ t.heading }}</h1>
        <p class="lg-prose page-intro">{{ t.intro }}</p>
      </header>

      <section
        v-for="group in groups"
        :id="group.key"
        :key="group.key"
        class="group"
        :data-group="group.key"
      >
        <h2 class="group-head lg-heading lg-dot">{{ group.heading }}</h2>

        <div class="grid">
          <article v-for="item in group.items" :key="item.id" class="card lg-card">
            <CoverArt :seed="item.id" kind="project" class="card-cover" />

            <div class="card-body">
              <p v-if="item.volunteer" class="card-client card-volunteer">{{ t.volunteer }}</p>
              <p v-else class="card-client">{{ $tr(item.client || item.company_name) }}</p>
              <h3 class="card-title">{{ $tr(item.Name) }}</h3>

              <dl class="card-meta">
                <div>
                  <dt>{{ t.role }}</dt>
                  <dd>{{ $tr(item.role_name) }}</dd>
                </div>
                <div>
                  <dt>{{ t.year }}</dt>
                  <dd class="lg-tnum">{{ item.year }}</dd>
                </div>
              </dl>

              <p class="card-stack">{{ $tr(item.lang) }}</p>

              <v-expansion-panels flat class="card-panels">
                <v-expansion-panel elevation="0">
                  <v-expansion-panel-title class="card-toggle">{{ t.whatIDid }}</v-expansion-panel-title>
                  <v-expansion-panel-text>
                    <!-- Hand-authored copy from project_infos.json; never external input. -->
                    <div class="card-desc lg-prose" v-html="$tr(item.description)"></div>
                    <a
                      v-if="item.company_link"
                      :href="item.company_link"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="card-link"
                    >
                      {{ $tr(item.company_name) }}
                      <v-icon icon="$openInNew" size="14"></v-icon>
                    </a>
                  </v-expansion-panel-text>
                </v-expansion-panel>
              </v-expansion-panels>
            </div>
          </article>
        </div>
      </section>
    </div>
  </div>
</template>

<script>
import { pick } from '@/i18n'
import CoverArt from '@/components/CoverArt.vue'
import data from './project_infos.json'

// description and role_name are { en, de, it } maps, as are Name, client, lang
// and company_name wherever they hold ordinary words; product and company names
// stay plain strings. Render all six through $tr, which passes a plain string
// through.

// Copy before reversing: the JSON import is a module-level array shared with
// every other component that imports it.
const newestFirst = data.slice().reverse()

// Own projects come first: they are the newest, and they show the agent work
// (#170). Each entry names its group in the JSON; it is not inferred from
// company_name, because freunde-sag.org is volunteer work, not a client.
const GROUP_ORDER = ['own', 'work']

const COPY = {
  en: {
    eyebrow: n => n + ' projects · 2011 to today',
    heading: 'Work',
    intro: 'Every project since 2011, newest first. The oldest is a chess game in Delphi from my ' +
      'apprenticeship. After that came banks, car makers, regulatory platforms and a lot of AWS .. ' +
      'and lately a small army of agents working through my GitHub issues. I still build stuff at ' +
      'home too. Those are in here as well.',
    role: 'Role',
    year: 'Year',
    whatIDid: 'What I did',
    ownHeading: 'Own projects',
    workHeading: 'Work',
    volunteer: 'Volunteer'
  },
  de: {
    eyebrow: n => n + ' Projekte · 2011 bis heute',
    heading: 'Projekte',
    intro: 'Alle Projekte seit 2011, die neuesten zuerst. Das älteste ist ein Schachspiel in Delphi ' +
      'aus meiner Ausbildung. Danach kamen Banken, Autohersteller, Regulatorikplattformen und viel ' +
      'AWS .. und zuletzt eine kleine Armee von Agenten, die meine GitHub-Issues abarbeiten. Zu Hause ' +
      'baue ich auch noch Sachen. Die sind hier auch drin.',
    role: 'Rolle',
    year: 'Jahr',
    whatIDid: 'Was ich gemacht habe',
    ownHeading: 'Eigene Projekte',
    workHeading: 'Beruflich',
    volunteer: 'Ehrenamt'
  },
  it: {
    eyebrow: n => n + ' progetti · dal 2011 a oggi',
    heading: 'Progetti',
    intro: 'Tutti i progetti dal 2011, dal più recente. Il più vecchio è un gioco di scacchi in Delphi, ' +
      'scritto da apprendista. Poi sono arrivate banche, case automobilistiche, piattaforme ' +
      'regolamentari e tanto AWS .. e ultimamente un piccolo esercito di agenti che lavora sulle mie ' +
      'issue di GitHub. Costruisco ancora cose anche a casa. Ci sono pure quelle.',
    role: 'Ruolo',
    year: 'Anno',
    whatIDid: 'Cosa ho fatto',
    ownHeading: 'Progetti personali',
    workHeading: 'Lavoro',
    volunteer: 'Volontariato'
  }
}

export default {
  name: 'projectInfos',
  components: { CoverArt },
  data () {
    return {
      info: newestFirst
    }
  },
  computed: {
    t () {
      return pick(COPY)
    },
    groups () {
      const headings = { own: this.t.ownHeading, work: this.t.workHeading }
      return GROUP_ORDER.map(key => ({
        key,
        heading: headings[key],
        items: this.info.filter(item => item.group === key)
      }))
    }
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

.page-intro {
  margin: 0;
  font-size: 1.0625rem;
}

.group + .group {
  margin-top: 3rem;
}

.group-head {
  margin-bottom: 1.25rem;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr));
  gap: 1.75rem 1.5rem;
}

.card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.card-cover {
  aspect-ratio: 16 / 10;
  border-bottom: 1px solid var(--lg-rule);
}

.card-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 1.125rem 1.25rem 0.5rem;
}

.card-client {
  font-family: var(--lg-mono);
  font-size: 0.6875rem;
  letter-spacing: 0.11em;
  text-transform: uppercase;
  color: var(--lg-accent);
  margin: 0 0 0.5rem;
}

.card-title {
  font-family: var(--lg-display);
  font-weight: 700;
  font-size: 1.125rem;
  letter-spacing: -0.02em;
  line-height: 1.25;
  color: var(--lg-ink);
  margin: 0 0 0.875rem;
  text-wrap: balance;
}

.card-meta {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 0.5rem 1rem;
  margin: 0 0 0.75rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--lg-rule);
}

.card-meta dt {
  font-family: var(--lg-mono);
  font-size: 0.5625rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--lg-faint);
  margin-bottom: 0.125rem;
}

.card-meta dd {
  margin: 0;
  font-size: 0.8125rem;
  color: var(--lg-muted);
}

.card-meta div:last-child {
  text-align: right;
}

.card-stack {
  font-family: var(--lg-mono);
  font-size: 0.75rem;
  line-height: 1.55;
  color: var(--lg-faint);
  margin: 0;
  flex: 1;
}

.card-panels {
  margin: 0.75rem -1.25rem 0;
  background: transparent;
}

.card-toggle {
  font-family: var(--lg-mono);
  font-size: 0.6875rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--lg-accent);
  min-height: 44px;
}

/* Vuetify grows an open title to 64px. Its rule outranked the 44px above until Vuetify 4 moved its CSS
   into a cascade layer, where any site rule wins (#163), so it is restated here. */
.v-expansion-panel--active > .card-toggle {
  min-height: 64px;
}

.card-desc {
  font-size: 0.875rem;
}

.card-desc :deep(p) {
  margin: 0 0 0.75rem;
}

.card-desc :deep(p:last-child) {
  margin-bottom: 0;
}

.card-link {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  margin-top: 0.75rem;
  font-size: 0.8125rem;
  color: var(--lg-accent);
  text-decoration: none;
  border-bottom: 1px solid currentColor;
}
</style>
