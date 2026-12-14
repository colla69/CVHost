<template>
  <div class="home">

    <!-- ── Who I am ──────────────────────────────────────────── -->
    <section class="hero lg-page">
      <HeroNet />
      <div class="column hero-grid">
        <img class="face" src="/img/portrait.jpg" width="200" height="200" alt="Andrea Colarieti Tosti">
        <div>
          <h1 class="hero-name">{{ t.greeting }}</h1>
          <!-- v-html renders the owner's own COPY string, for its bold phrase. -->
          <p class="hero-sub" v-html="t.subline"></p>
        </div>
      </div>
    </section>

    <section class="lg-page">
      <div class="column">
        <p class="lg-prose intro">{{ t.introPast(yearsEngineering) }}</p>
        <p class="lg-prose intro">{{ t.introNow }}</p>
      </div>
    </section>

    <!-- ── Now ───────────────────────────────────────────────── -->
    <section class="band lg-page">
      <div class="column">
        <h2 class="lg-heading lg-dot dot">{{ t.nowHeading }}</h2>
        <div class="cards">
          <component
            :is="item.href ? 'a' : 'div'"
            v-for="item in now"
            :key="item.name"
            :href="item.href"
            :target="item.href && '_blank'"
            :rel="item.href && 'noopener noreferrer'"
            class="lg-card now-card"
          >
            <b>{{ $tr(item.label || item.name) }}</b>
            {{ $tr(item.text) }}
          </component>
        </div>
        <p class="now-also">{{ t.nowAlso }}</p>
      </div>
    </section>

    <!-- ── Work ──────────────────────────────────────────────── -->
    <section class="band lg-page">
      <div class="column">
        <h2 class="lg-heading lg-dot dot">{{ t.workHeading }}</h2>
        <p class="lg-prose work-intro">{{ t.workIntro(yearsConsulting) }}</p>
        <div class="buttons">
          <v-btn :href="$lang.language.cv" download class="work-cv" rounded="pill" variant="flat" color="primary">
            {{ t.downloadCv }}
          </v-btn>
          <v-btn to="/projectInfos" rounded="pill" variant="outlined" color="primary">
            {{ t.seeProjects }}
          </v-btn>
        </div>
      </div>
    </section>

    <!-- ── Say hello ─────────────────────────────────────────── -->
    <section class="band lg-page">
      <div class="column">
        <div class="lg-card hello">
          <h2 class="lg-heading lg-dot dot">{{ t.helloHeading }}</h2>
          <p class="lg-prose hello-text">{{ t.helloText }}</p>
          <div class="buttons contact-buttons">
            <v-btn :href="email" rounded="pill" variant="flat" color="primary">{{ t.emailMe }}</v-btn>
            <v-btn :href="github" target="_blank" rel="noopener noreferrer" rounded="pill" variant="outlined" color="primary">GitHub</v-btn>
            <v-btn :href="linkedin" target="_blank" rel="noopener noreferrer" rounded="pill" variant="outlined" color="primary">LinkedIn</v-btn>
          </div>
          <!-- The CV in all three languages, each named in its own, like the language switcher.
               It took over from the Contact page, removed in #106 (2026-12-14). -->
          <p class="cv-text">{{ t.cvIntro }}</p>
          <div class="cv-pills">
            <v-btn
              v-for="language in languages"
              :key="language.code"
              :href="language.cv"
              :lang="language.code"
              download
              rounded="pill"
              variant="tonal"
              size="small"
              prepend-icon="mdi-file-download-outline"
            >
              {{ language.name }}
            </v-btn>
          </div>
        </div>
      </div>
    </section>

  </div>
</template>

<script>
import { LANGUAGES, pick } from '@/i18n'
import HeroNet from '@/components/HeroNet'

// Careers started in 2013, consulting in 2021. Deriving the figures keeps the
// page from quietly going stale the way the old hardcoded copy did.
const CAREER_START = 2013
const CONSULTING_START = 2021

// The layout and the English follow the owner's sketch in issue #100 (2026-12-14).
const COPY = {
  en: {
    greeting: 'Hi, I\'m Andrea.',
    subline: 'Software engineer in Munich. <b>I build things to find out how they work</b>, and ' +
      'lately I build them with AI agents.',
    introPast: n => 'I have done it all my life; for the last ' + n + ' years it has also been my ' +
      'job. Before software there was triathlon, a treehouse rebuilt every year in the mountains, ' +
      'and every board sport I could find. Games and Linux ran through all of it.',
    introNow: 'Today most of what I build is software that grows on its own. Working with AI ' +
      'agents feels less like construction and more like gardening: you set up the conditions, ' +
      'watch what comes up, and prune.',
    nowHeading: 'Now',
    nowAlso: 'Also: a video game, a toddler, and meditating again.',
    workHeading: 'Work',
    workIntro: n => 'Senior IT Consultant at msg for banking. ' + n + ' years as a consultant for ' +
      'Porsche, BMW Financial Services, Volkswagen Financial Services and Krones; before that, ' +
      'eight years of product development.',
    downloadCv: 'Download CV',
    seeProjects: 'See projects',
    helloHeading: 'Say hello',
    helloText: 'Happy to talk, about work or about anything above.',
    emailMe: 'Email me',
    cvIntro: 'My CV in three languages, with the personal details I keep off this public page: ' +
      'address, phone number and date of birth.'
  },
  de: {
    greeting: 'Hallo, ich bin Andrea.',
    subline: 'Softwareentwickler in München. <b>Ich baue Dinge, um herauszufinden, wie sie ' +
      'funktionieren</b>, und in letzter Zeit baue ich sie mit KI-Agenten.',
    introPast: n => 'Das mache ich mein ganzes Leben schon; seit ' + n + ' Jahren ist es auch mein ' +
      'Beruf. Vor der Software gab es Triathlon, ein Baumhaus in den Bergen, das jedes Jahr neu ' +
      'gebaut wurde, und jeden Brettsport, den ich finden konnte. Spiele und Linux zogen sich ' +
      'durch alles.',
    introNow: 'Heute ist das meiste, was ich baue, Software, die von selbst wächst. Die Arbeit ' +
      'mit KI-Agenten fühlt sich weniger nach Bauen an und mehr nach Gärtnern: Man schafft die ' +
      'Bedingungen, schaut, was aufgeht, und schneidet zurück.',
    nowHeading: 'Jetzt',
    nowAlso: 'Außerdem: ein Videospiel, ein Kleinkind und wieder Meditation.',
    workHeading: 'Arbeit',
    workIntro: n => 'Senior IT Consultant bei msg for banking. ' + n + ' Jahre als Consultant für ' +
      'Porsche, BMW Financial Services, Volkswagen Financial Services und Krones; davor acht Jahre ' +
      'Produktentwicklung.',
    downloadCv: 'Lebenslauf herunterladen',
    seeProjects: 'Projekte ansehen',
    helloHeading: 'Sagen Sie Hallo',
    helloText: 'Ich spreche gern mit Ihnen, über die Arbeit oder über alles, was oben steht.',
    emailMe: 'E-Mail schreiben',
    cvIntro: 'Mein Lebenslauf in drei Sprachen, mit den persönlichen Angaben, die ich auf dieser ' +
      'öffentlichen Seite bewusst weglasse: Adresse, Telefonnummer und Geburtsdatum.'
  },
  it: {
    greeting: 'Ciao, sono Andrea.',
    subline: 'Sviluppatore software a Monaco di Baviera. <b>Costruisco cose per capire come ' +
      'funzionano</b>, e ultimamente le costruisco con agenti IA.',
    introPast: n => 'L’ho sempre fatto; da ' + n + ' anni è anche il mio lavoro. Prima del ' +
      'software c’erano il triathlon, una casa sull’albero in montagna ricostruita ogni anno e ' +
      'ogni sport su tavola che riuscivo a trovare. Videogiochi e Linux hanno attraversato tutto.',
    introNow: 'Oggi gran parte di ciò che costruisco è software che cresce da solo. Lavorare con ' +
      'agenti IA somiglia meno a un cantiere e più al giardinaggio: si preparano le condizioni, ' +
      'si guarda che cosa spunta e si pota.',
    nowHeading: 'Adesso',
    nowAlso: 'E poi: un videogioco, un bambino piccolo e di nuovo la meditazione.',
    workHeading: 'Lavoro',
    workIntro: n => 'Senior IT Consultant presso msg for banking. ' + n + ' anni come consulente ' +
      'per Porsche, BMW Financial Services, Volkswagen Financial Services e Krones; prima ancora, ' +
      'otto anni di sviluppo prodotto.',
    downloadCv: 'Scarica il CV',
    seeProjects: 'Vedi i progetti',
    helloHeading: 'Mi contatti',
    helloText: 'Parlo volentieri con Lei, di lavoro o di tutto ciò che c’è qui sopra.',
    emailMe: 'Mi scriva un’e-mail',
    cvIntro: 'Il mio CV in tre lingue, con i dati personali che tengo fuori da questa pagina ' +
      'pubblica: indirizzo, numero di telefono e data di nascita.'
  }
}

// What the owner is working on now, from the persona interview of 2026-12-11.
// Private repositories appear only as what they do, never by name (owner's rule).
// The owner wants this list and the project list in the GitHub profile README (repo colla69/colla69)
// kept in sync: change one, change the other (2026-12-14).
const NOW = [
  {
    name: 'minion-army',
    href: 'https://github.com/colla69/minion-army',
    text: {
      en: 'Claude agents that take GitHub issues to merged pull requests on my own projects. ' +
      'A separate agent reviews every change; none of them can merge its own work or change the ' +
      'rules that check it.',
      de: 'Claude-Agenten, die in meinen eigenen Projekten GitHub-Issues bis zum gemergten Pull ' +
      'Request bringen. Ein eigener Agent prüft jede Änderung; keiner von ihnen kann seine ' +
      'eigene Arbeit mergen oder die Regeln ändern, nach denen sie geprüft wird.',
      it: 'Agenti Claude che, nei miei progetti, portano le issue di GitHub fino al merge della ' +
      'pull request. Un agente separato revisiona ogni modifica; nessuno di loro può fare il ' +
      'merge del proprio lavoro né cambiare le regole che lo controllano.'
    }
  },
  {
    name: 'personal-claude-plugin-marketplace',
    label: { en: 'Plugin marketplace', de: 'Plugin-Marktplatz', it: 'Marketplace di plugin' },
    href: 'https://github.com/colla69/personal-claude-plugin-marketplace',
    text: {
      en: 'Engineering standards for coding agents, installed into every project as plugins. ' +
      'A rule stays only while a measurement shows it changes what the agents do.',
      de: 'Entwicklungsstandards für Coding-Agenten, als Plugins in jedes Projekt installiert. ' +
      'Eine Regel bleibt nur, solange eine Messung zeigt, dass sie verändert, was die Agenten tun.',
      it: 'Standard di sviluppo per agenti di coding, installati come plugin in ogni progetto. ' +
      'Una regola resta solo finché una misurazione mostra che cambia ciò che fanno gli agenti.'
    }
  },
  {
    name: 'makeMyTaxes',
    href: 'https://github.com/colla69/makeMyTaxes',
    text: {
      en: 'A local app for German income tax returns, built end to end by agents, with a ' +
      'browser test for every feature.',
      de: 'Eine lokale App für die deutsche Einkommensteuererklärung, von Anfang bis Ende von ' +
      'Agenten gebaut, mit einem Browsertest für jede Funktion.',
      it: 'Un’app locale per la dichiarazione dei redditi tedesca, costruita da cima a fondo da ' +
      'agenti, con un test nel browser per ogni funzionalità.'
    }
  },
  {
    name: 'seedborn',
    href: 'https://github.com/colla69/seedborn',
    text: {
      en: 'My first video game, made because I can, and because my agent tooling needs real ' +
      'work to get better on.',
      de: 'Mein erstes Videospiel, gemacht, weil ich es kann, und weil meine Agenten-Werkzeuge ' +
      'echte Arbeit brauchen, an der sie besser werden.',
      it: 'Il mio primo videogioco, fatto perché posso, e perché i miei strumenti per agenti hanno ' +
      'bisogno di lavoro vero su cui migliorare.'
    }
  },
  {
    name: 'PlayCryptoWithAI',
    href: 'https://github.com/colla69/PlayCryptoWithAI',
    text: {
      en: 'A crypto trading system and my first large agent project, since rewritten from scratch.',
      de: 'Ein Krypto-Handelssystem und mein erstes großes Agentenprojekt, inzwischen von Grund ' +
      'auf neu geschrieben.',
      it: 'Un sistema di trading di criptovalute e il mio primo grande progetto con agenti, nel ' +
      'frattempo riscritto da zero.'
    }
  },
  {
    name: 'tools',
    label: { en: 'Smaller tools', de: 'Kleinere Werkzeuge', it: 'Strumenti più piccoli' },
    text: {
      en: 'For my own use: hooks that keep reviewing agents read-only, a search index over ' +
      'my own archive, and whatever else at home I want automated.',
      de: 'Für den Eigenbedarf: Hooks, die prüfende Agenten auf Lesezugriff beschränken, ein ' +
      'Suchindex über mein eigenes Archiv und was ich zu Hause sonst noch automatisieren will.',
      it: 'Per uso personale: hook che tengono in sola lettura gli agenti di revisione, un indice ' +
      'di ricerca sul mio archivio e qualsiasi altra cosa che voglio automatizzare in casa.'
    }
  }
]

export default {
  name: 'Home',
  components: { HeroNet },
  data () {
    const thisYear = new Date().getFullYear()
    return {
      yearsEngineering: thisYear - CAREER_START,
      yearsConsulting: thisYear - CONSULTING_START,
      now: NOW,
      languages: LANGUAGES,
      email: 'mailto:a.colarietitosti@googlemail.com',
      github: 'https://github.com/colla69',
      linkedin: 'https://www.linkedin.com/in/actosti/'
    }
  },
  computed: {
    t () {
      return pick(COPY)
    }
  }
}
</script>

<style scoped>
.column {
  max-width: 56rem;
  margin: 0 auto;
}

/* ── Hero ─────────────────────────────────────────────────── */

.hero {
  position: relative;
  overflow: hidden;
  padding-top: clamp(2.5rem, 7vw, 5.5rem);
  padding-bottom: 1.5rem;
}

.hero-grid {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: center;
  gap: 1.5rem;
}

.face {
  width: 7.5rem;
  height: 7.5rem;
  border-radius: 50%;
  object-fit: cover;
  object-position: 50% 30%;
  box-shadow: 0 0 0 4px var(--lg-surface), 0 0 50px 12px var(--lg-halo);
}

@media (min-width: 640px) {
  .hero-grid {
    grid-template-columns: minmax(0, 1fr) 11rem;
    gap: 2.5rem;
  }

  .face {
    order: 1;
    width: 11rem;
    height: 11rem;
  }
}

.hero-name {
  font-family: var(--lg-display);
  font-weight: 700;
  font-size: clamp(2.1rem, 6vw, 2.9rem);
  line-height: 1.08;
  letter-spacing: -0.02em;
  color: var(--lg-ink);
  text-shadow: 0 0 28px var(--lg-halo);
  margin: 0 0 0.75rem;
}

.hero-sub {
  font-size: 1.1875rem;
  line-height: 1.5;
  color: var(--lg-muted);
  margin: 0;
}

.hero-sub :deep(b) {
  color: var(--lg-ink);
  font-weight: 600;
}

.intro {
  margin: 0 0 1rem;
}

/* ── Sections ─────────────────────────────────────────────── */

.band {
  padding-top: var(--lg-band);
}

.dot {
  font-size: clamp(1.375rem, 3.4vw, 1.75rem);
  margin: 0 0 1.25rem;
}

.cards {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
}

@media (min-width: 640px) {
  .cards {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.now-card {
  display: block;
  padding: 1.1rem 1.15rem;
  font-size: 0.9375rem;
  line-height: 1.55;
  color: var(--lg-muted);
  text-decoration: none;
  transition: transform 0.15s;
}

.now-card:hover {
  transform: translateY(-2px);
}

.now-card b {
  display: block;
  color: var(--lg-accent);
  font: 650 1rem var(--lg-display);
  margin-bottom: 0.35rem;
  overflow-wrap: anywhere;
}

.now-also {
  margin: 1rem 0 0;
  font-size: 0.875rem;
  color: var(--lg-faint);
}

.work-intro {
  margin: 0 0 1.5rem;
}

.buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.hello {
  border-radius: 18px;
  padding: 1.75rem;
  margin-bottom: var(--lg-band);
}

.hello-text {
  margin: 0 0 1.25rem;
}

.cv-text {
  margin: 1.5rem 0 0.75rem;
  font-size: 0.875rem;
  color: var(--lg-muted);
}

.cv-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
</style>
