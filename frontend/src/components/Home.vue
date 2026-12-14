<template>
  <div class="home">

    <!-- ── Who I am ──────────────────────────────────────────── -->
    <section class="hero lg-page">
      <HeroNet />
      <div class="lg-inner hero-grid">
        <img class="face" src="/img/portrait.jpg" width="200" height="200" alt="Andrea Colarieti Tosti">
        <div>
        <p class="lg-eyebrow">{{ t.eyebrow }}</p>
        <h1 class="lg-display hero-name">Andrea Colarieti&nbsp;Tosti</h1>
        <p class="lg-prose hero-pitch">{{ t.introLead(yearsEngineering) }}</p>
        <p class="lg-prose hero-ai">{{ t.introPast }}</p>
        <p class="lg-prose hero-ai">{{ t.introGames }}</p>
        <p class="lg-prose hero-ai">{{ t.introNow }}</p>
        <p class="lg-prose hero-seeking">{{ t.motto }}</p>
        </div>
      </div>
    </section>

    <!-- ── Now ───────────────────────────────────────────────── -->
    <section class="band lg-page">
      <div class="lg-inner">
        <div class="band-head">
          <h2 class="lg-heading">{{ t.nowHeading }}</h2>
        </div>
        <p class="lg-prose now-intro">{{ t.nowIntro }}</p>

        <ul class="nowlist">
          <li v-for="item in now" :key="item.name" class="now">
            <a v-if="item.href" :href="item.href" target="_blank" rel="noopener noreferrer" class="now-name">{{ $tr(item.label || item.name) }}</a>
            <span v-else class="now-name">{{ $tr(item.label || item.name) }}</span>
            <span class="now-text">{{ $tr(item.text) }}</span>
          </li>
        </ul>
      </div>
    </section>

    <!-- ── Work ──────────────────────────────────────────────── -->
    <section class="band lg-page">
      <div class="lg-inner">
        <div class="band-head">
          <h2 class="lg-heading">{{ t.workHeading }}</h2>
        </div>
        <p class="lg-prose work-intro">{{ t.workIntro(yearsConsulting) }}</p>
      </div>
    </section>

    <!-- ── Clients ───────────────────────────────────────────── -->
    <section class="strip lg-page">
      <div class="lg-inner strip-inner">
        <span class="strip-label">{{ t.deliveredFor }}</span>
        <span v-for="client in clients" :key="$tr(client)" class="strip-item">{{ $tr(client) }}</span>
      </div>
    </section>

    <!-- ── Figures ───────────────────────────────────────────── -->
    <section class="figures lg-page">
      <div class="lg-inner figures-grid">
        <div v-for="figure in figures" :key="figure.label" class="figure">
          <b class="lg-tnum">{{ figure.value }}</b>
          <span>{{ figure.label }}</span>
        </div>
      </div>
    </section>

    <!-- ── Selected work ─────────────────────────────────────── -->
    <section class="band lg-page">
      <div class="lg-inner">
        <div class="band-head">
          <h2 class="lg-heading">{{ t.selectedWork }}</h2>
          <router-link to="/projectInfos" class="band-more">
            {{ t.allProjects(projectCount) }}
            <v-icon icon="mdi-arrow-right" size="16"></v-icon>
          </router-link>
        </div>

        <ul class="worklist">
          <li v-for="project in featured" :key="project.id" class="work">
            <span class="work-title">{{ $tr(project.Name) }}</span>
            <span class="work-client">{{ $tr(project.client || project.company_name) }}</span>
            <span class="work-stack">{{ $tr(project.lang) }}</span>
            <span class="work-years lg-tnum">{{ years(project) }}</span>
          </li>
        </ul>
      </div>
    </section>

    <!-- ── Notes ─────────────────────────────────────────────── -->
    <section class="band lg-page">
      <div class="lg-inner">
        <div class="band-head">
          <h2 class="lg-heading">{{ t.latestNotes }}</h2>
          <router-link to="/news" class="band-more">
            {{ t.allNotes }}
            <v-icon icon="mdi-arrow-right" size="16"></v-icon>
          </router-link>
        </div>

        <div class="notes">
          <article v-for="item in latestNotes" :key="item.id" class="note">
            <v-img :src="item.img_link" :alt="$tr(item.title)" height="150" cover class="note-img"></v-img>
            <p class="note-date lg-tnum">{{ noteDate(item.release_date) }}</p>
            <h3 class="note-title">{{ $tr(item.title) }}</h3>
          </article>
        </div>
      </div>
    </section>

    <!-- ── Close ─────────────────────────────────────────────── -->
    <section class="closer lg-page">
      <div class="lg-inner closer-inner">
        <div>
          <h2 class="lg-heading">{{ t.closerHeading }}</h2>
          <p class="lg-prose closer-text">{{ t.closerText }}</p>
        </div>
        <div class="hero-cta">
          <v-btn :href="$lang.language.cv" download size="large" variant="flat" color="primary">
            {{ t.downloadCv }}
          </v-btn>
          <v-btn to="/contact" size="large" variant="outlined" class="btn-quiet">
            {{ $tr(contactLabel) }}
          </v-btn>
        </div>
      </div>
    </section>

  </div>
</template>

<script>
import { pick } from '@/i18n'
import { pageLabel } from '@/nav'
import projects from '@/components/projectInfos/project_infos.json'
import news from '@/components/news/news.json'
import HeroNet from '@/components/HeroNet'

// Careers started in 2013, consulting in 2021. Deriving the figures keeps the
// page from quietly going stale the way the old hardcoded copy did.
const CAREER_START = 2013
const CONSULTING_START = 2021

const COPY = {
  en: {
    eyebrow: 'Software engineer · builder · Munich',
    introLead: n => 'I build things, mostly because I want to know how they work. I have done it ' +
      'all my life; for the last ' + n + ' years it has also been my job. I never studied much: I ' +
      'learned the way I learned everything else, by building until it worked.',
    introPast: 'In the beginning there was triathlon. Then the mountains: year after year, friends ' +
      'and I built a treehouse out of scraps, each one better than the last. The final one had ' +
      'twenty square metres and lasted through the winters. Around it came skiing and ' +
      'snowboarding, longboard, BMX and rollerblades, and three years of gymnastics. Later, at ' +
      'university, a year of practice got a Rubik\'s cube under two minutes.',
    introGames: 'One thing has run through all of it: games and computers. I hopped from one Linux ' +
      'distribution to the next, because Linux gives a builder the freedom to take anything ' +
      'apart, and I gamed on it long before Steam made that easy.',
    introNow: 'Today most of what I build is software that grows on its own. Working with AI ' +
      'agents feels less like construction and more like gardening: you set up the conditions, ' +
      'watch what comes up, and prune.',
    motto: 'If you do something, do it well and aim high. Where is the fun otherwise?',
    nowHeading: 'What I am doing now',
    nowIntro: 'Raising a toddler, meditating again, and running more experiments with AI agents ' +
      'than is strictly reasonable, because I want to know what this technology can do and make ' +
      'it mine. Most of it lives on GitHub.',
    workHeading: 'Work',
    workIntro: n => 'Senior IT Consultant at msg for banking in Munich. ' + n + ' years as a ' +
      'consultant for Porsche, BMW Financial Services, Volkswagen Financial Services, Krones and ' +
      'a public-sector client in healthcare; before that, eight years of product development.',
    downloadCv: 'Download CV',
    deliveredFor: 'Delivered for',
    yearsEngineering: 'Years engineering',
    yearsConsulting: 'Years consulting',
    clientsAndTeams: 'Clients & teams',
    awsArchitect: 'AWS certified architect',
    selectedWork: 'Selected work',
    allProjects: n => 'All ' + n + ' projects',
    latestNotes: 'Latest notes',
    allNotes: 'All notes',
    closerHeading: 'Get in touch',
    closerText: 'The full CV is one download, in English, German or Italian. Certificates and ' +
      'references are on the site as well.'
  },
  de: {
    eyebrow: 'Softwareentwickler · Tüftler · München',
    introLead: n => 'Ich baue Dinge, meistens weil ich wissen will, wie sie funktionieren. Das ' +
      'mache ich mein ganzes Leben schon; seit ' + n + ' Jahren ist es auch mein Beruf. Viel ' +
      'gepaukt habe ich nie: Ich habe gelernt, wie ich alles andere gelernt habe, indem ich so ' +
      'lange gebaut habe, bis es funktionierte.',
    introPast: 'Am Anfang war der Triathlon. Dann die Berge: Jahr für Jahr haben Freunde und ich ' +
      'aus Resten ein Baumhaus gebaut, jedes besser als das vorige. Das letzte hatte zwanzig ' +
      'Quadratmeter und hat die Winter überstanden. Dazu kamen Skifahren und Snowboarden, ' +
      'Longboard, BMX und Inliner und drei Jahre Turnen. Später, an der Uni, hat mich ein ' +
      'Jahr Übung mit dem Zauberwürfel unter zwei Minuten gebracht.',
    introGames: 'Eines zieht sich durch alles: Spiele und Computer. Ich bin von einer ' +
      'Linux-Distribution zur nächsten gewechselt, weil Linux einem Tüftler die Freiheit gibt, ' +
      'alles auseinanderzunehmen, und ich habe darauf gespielt, lange bevor Steam das einfach ' +
      'gemacht hat.',
    introNow: 'Heute ist das meiste, was ich baue, Software, die von selbst wächst. Die Arbeit ' +
      'mit KI-Agenten fühlt sich weniger nach Bauen an und mehr nach Gärtnern: Man schafft die ' +
      'Bedingungen, schaut, was aufgeht, und schneidet zurück.',
    motto: 'Wenn man etwas macht, dann gut und mit hohen Zielen. Wo bliebe sonst der Spaß?',
    nowHeading: 'Was ich gerade mache',
    nowIntro: 'Ein Kleinkind großziehen, wieder meditieren und mehr Experimente mit KI-Agenten ' +
      'machen, als streng genommen vernünftig ist, weil ich wissen will, was diese Technologie ' +
      'kann, und sie mir zu eigen machen möchte. Das meiste davon liegt auf GitHub.',
    workHeading: 'Arbeit',
    workIntro: n => 'Senior IT Consultant bei msg for banking in München. ' + n + ' Jahre als ' +
      'Consultant für Porsche, BMW Financial Services, Volkswagen Financial Services, Krones und ' +
      'einen öffentlichen Auftraggeber im Gesundheitswesen; davor acht Jahre Produktentwicklung.',
    downloadCv: 'Lebenslauf herunterladen',
    deliveredFor: 'Projekte für',
    yearsEngineering: 'Jahre Entwicklung',
    yearsConsulting: 'Jahre Beratung',
    clientsAndTeams: 'Kunden & Teams',
    awsArchitect: 'AWS-zertifizierter Architekt',
    selectedWork: 'Ausgewählte Projekte',
    allProjects: n => 'Alle ' + n + ' Projekte',
    latestNotes: 'Neueste Notizen',
    allNotes: 'Alle Notizen',
    closerHeading: 'Kontakt aufnehmen',
    closerText: 'Den vollständigen Lebenslauf können Sie mit einem Klick auf Englisch, Deutsch oder Italienisch ' +
      'herunterladen. Zeugnisse und Zertifikate finden Sie ebenfalls hier auf der Website.'
  },
  it: {
    eyebrow: 'Sviluppatore software · smanettone · Monaco di Baviera',
    introLead: n => 'Costruisco cose, soprattutto perché voglio capire come funzionano. L’ho ' +
      'sempre fatto; da ' + n + ' anni è anche il mio lavoro. Non ho mai studiato molto: ho ' +
      'imparato come ho imparato tutto il resto, costruendo finché non funzionava.',
    introPast: 'All’inizio c’era il triathlon. Poi la montagna: anno dopo anno, con alcuni amici ' +
      'abbiamo costruito una casa sull’albero con materiale di recupero, ognuna migliore della ' +
      'precedente. L’ultima era di venti metri quadrati e ha retto agli inverni. Intorno sono ' +
      'arrivati sci e snowboard, longboard, BMX e rollerblade, e tre anni di ginnastica. ' +
      'Più tardi, all’università, un anno di pratica mi ha portato a risolvere il cubo di Rubik ' +
      'in meno di due minuti.',
    introGames: 'Una cosa ha attraversato tutto: i videogiochi e i computer. Sono passato da ' +
      'una distribuzione Linux all’altra, perché Linux dà a chi costruisce la libertà di ' +
      'smontare qualsiasi cosa, e ci giocavo molto prima che Steam lo rendesse facile.',
    introNow: 'Oggi gran parte di ciò che costruisco è software che cresce da solo. Lavorare con ' +
      'agenti IA somiglia meno a un cantiere e più al giardinaggio: si preparano le condizioni, ' +
      'si guarda che cosa spunta e si pota.',
    motto: 'Se si fa qualcosa, va fatta bene, puntando in alto. Altrimenti che gusto c’è?',
    nowHeading: 'Cosa sto facendo adesso',
    nowIntro: 'Crescere un bambino piccolo, tornare a meditare e fare più esperimenti con agenti ' +
      'IA di quanto sia strettamente ragionevole, perché voglio sapere che cosa sa fare questa ' +
      'tecnologia e farla mia. Quasi tutto è su GitHub.',
    workHeading: 'Lavoro',
    workIntro: n => 'Senior IT Consultant presso msg for banking a Monaco di Baviera. ' + n +
      ' anni come consulente per Porsche, BMW Financial Services, Volkswagen Financial ' +
      'Services, Krones e un committente pubblico nella sanità; prima ancora, otto anni di ' +
      'sviluppo prodotto.',
    downloadCv: 'Scarica il CV',
    deliveredFor: 'Progetti per',
    yearsEngineering: 'Anni di sviluppo',
    yearsConsulting: 'Anni di consulenza',
    clientsAndTeams: 'Clienti e team',
    awsArchitect: 'Architetto certificato AWS',
    selectedWork: 'Progetti selezionati',
    allProjects: n => 'Tutti i ' + n + ' progetti',
    latestNotes: 'Note recenti',
    allNotes: 'Tutte le note',
    closerHeading: 'Mi contatti',
    closerText: 'Può scaricare il CV completo con un clic in inglese, tedesco o italiano. Sul sito trova ' +
      'anche certificati e referenze.'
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
      projectCount: projects.length,
      contactLabel: pageLabel('/contact'),
      now: NOW,
      clients: [
        'Porsche',
        'BMW Financial Services',
        'Volkswagen Financial Services',
        'Krones',
        'Techem',
        'Schwarz IT',
        'Pioneer Investments',
        { en: 'Public sector · healthcare', de: 'Öffentlicher Sektor · Gesundheitswesen', it: 'Settore pubblico · sanità' }
      ],
      // Slice before reverse: the JSON import is a shared module-level array.
      featured: projects
        .filter(project => project.featured)
        .slice()
        .sort((a, b) => b.start_date.localeCompare(a.start_date)),
      latestNotes: news.slice(-3).reverse()
    }
  },
  computed: {
    t () {
      return pick(COPY)
    },
    figures () {
      return [
        { value: this.yearsEngineering, label: this.t.yearsEngineering },
        { value: this.yearsConsulting, label: this.t.yearsConsulting },
        { value: '20+', label: this.t.clientsAndTeams },
        { value: 'SA–A', label: this.t.awsArchitect }
      ]
    }
  },
  methods: {
    years (project) {
      const start = new Date(project.start_date).getFullYear()
      if (!project.end_date) return start + '—'
      const end = new Date(project.end_date).getFullYear()
      return start === end ? String(start) : start + '—' + String(end).slice(2)
    },
    noteDate (value) {
      return new Date(value).toLocaleDateString(this.$lang.language.dates, { year: 'numeric', month: 'short' })
    }
  }
}
</script>

<style scoped>
/* ── Hero ─────────────────────────────────────────────────── */

.hero {
  position: relative;
  overflow: hidden;
  padding-top: clamp(2.5rem, 7vw, 5.5rem);
  padding-bottom: clamp(2rem, 5vw, 3.5rem);
}

.hero-grid {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.5rem;
}

@media (min-width: 760px) {
  .hero-grid {
    grid-template-columns: minmax(0, 1fr) 12rem;
    gap: 3rem;
  }

  .face {
    order: 1;
  }
}

.face {
  width: 7.5rem;
  height: 7.5rem;
  border-radius: 50%;
  object-fit: cover;
  object-position: 50% 30%;
  box-shadow: 0 0 0 4px var(--lg-surface), 0 0 50px 12px var(--lg-halo);
}

@media (min-width: 760px) {
  .face {
    width: 12rem;
    height: 12rem;
    margin-top: 2rem;
  }
}

.hero-name {
  font-size: clamp(2.5rem, 9vw, 5.5rem);
  margin: 0.5rem 0 1.25rem;
  max-width: 14ch;
}

.hero-pitch {
  font-size: clamp(1.0625rem, 2.2vw, 1.3125rem);
  margin: 0 0 1rem;
}

.hero-ai {
  font-size: clamp(0.9375rem, 1.9vw, 1.0625rem);
  margin: 0 0 1.25rem;
}

.hero-seeking {
  font-size: clamp(0.9375rem, 1.8vw, 1.0625rem);
  margin: 0 0 2rem;
  padding-left: 1rem;
  border-left: 2px solid var(--lg-accent);
}

.hero-cta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.btn-quiet {
  border-color: var(--lg-rule-strong);
  color: var(--lg-ink);
}

/* ── Now ──────────────────────────────────────────────────── */

.now-intro,
.work-intro {
  margin: 0 0 1.5rem;
  max-width: 62ch;
}

.nowlist {
  list-style: none;
  margin: 0;
  padding: 0;
}

.now {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.25rem;
  padding: 1rem 0;
  border-top: 1px solid var(--lg-rule);
}

.now:first-child {
  border-top: none;
}

@media (min-width: 800px) {
  .now {
    grid-template-columns: minmax(0, 14rem) minmax(0, 1fr);
    gap: 1.5rem;
    align-items: baseline;
  }
}

.now-name {
  font-weight: 600;
  color: var(--lg-ink);
  font-size: 1.0625rem;
  overflow-wrap: anywhere;
}

a.now-name {
  color: var(--lg-accent);
  text-decoration: none;
}

a.now-name:hover {
  opacity: 0.72;
}

.now-text {
  color: var(--lg-muted, inherit);
  font-size: 0.9375rem;
  line-height: 1.55;
}

/* ── Client strip ─────────────────────────────────────────── */

.strip {
  border-top: 1px solid var(--lg-rule);
  border-bottom: 1px solid var(--lg-rule);
  padding-top: 1.125rem;
  padding-bottom: 1.125rem;
}

.strip-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.5rem 1.75rem;
  font-family: var(--lg-mono);
  font-size: 0.75rem;
  letter-spacing: 0.13em;
  text-transform: uppercase;
}

.strip-label {
  color: var(--lg-accent);
  font-weight: 500;
}

.strip-item {
  color: var(--lg-faint);
}

/* ── Figures ──────────────────────────────────────────────── */

.figures {
  border-bottom: 1px solid var(--lg-rule);
}

.figures-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

@media (min-width: 760px) {
  .figures-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.figure {
  padding: 1.5rem 1.25rem 1.75rem;
  border-left: 1px solid var(--lg-rule);
  border-top: 1px solid var(--lg-rule);
}

/* Only the leftmost cell of each row loses its left rule. */
.figure:nth-child(odd) {
  border-left: none;
  padding-left: 0;
}

.figure:nth-child(-n + 2) {
  border-top: none;
}

@media (min-width: 760px) {
  .figure:nth-child(odd) {
    border-left: 1px solid var(--lg-rule);
    padding-left: 1.25rem;
  }

  .figure:first-child {
    border-left: none;
    padding-left: 0;
  }

  .figure {
    border-top: none;
  }
}

.figure b {
  display: block;
  font-family: var(--lg-display);
  font-size: clamp(2.25rem, 5vw, 3.25rem);
  font-weight: 700;
  letter-spacing: -0.045em;
  line-height: 1;
  color: var(--lg-accent);
}

.figure span {
  display: block;
  margin-top: 0.625rem;
  font-family: var(--lg-mono);
  font-size: 0.6875rem;
  letter-spacing: 0.11em;
  text-transform: uppercase;
  color: var(--lg-faint);
  line-height: 1.5;
  /* German compounds outgrow the narrow figure cells at 320px. */
  hyphens: auto;
}

/* ── Bands ────────────────────────────────────────────────── */

.band {
  padding-top: var(--lg-band);
}

.band-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.75rem;
  border-top: 2px solid var(--lg-ink);
  padding-top: 0.875rem;
  margin-bottom: 1.5rem;
}

.band-head h2 {
  font-size: clamp(1.375rem, 3.4vw, 1.875rem);
  margin: 0;
}

.band-more {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  font-family: var(--lg-mono);
  font-size: 0.6875rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--lg-accent);
  text-decoration: none;
  white-space: nowrap;
}

.band-more:hover {
  opacity: 0.72;
}

/* ── Selected work ────────────────────────────────────────── */

.worklist {
  list-style: none;
  margin: 0;
  padding: 0;
}

.work {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.125rem;
  padding: 1rem 0;
  border-top: 1px solid var(--lg-rule);
}

.work:first-child {
  border-top: none;
}

@media (min-width: 800px) {
  .work {
    grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr) minmax(0, 1.2fr) auto;
    gap: 1.5rem;
    align-items: baseline;
  }
}

.work-title {
  font-weight: 600;
  color: var(--lg-ink);
  font-size: 1.0625rem;
}

.work-client {
  color: var(--lg-accent);
  font-size: 0.9375rem;
}

.work-stack {
  color: var(--lg-faint);
  font-size: 0.8125rem;
  font-family: var(--lg-mono);
  line-height: 1.5;
}

.work-years {
  font-family: var(--lg-mono);
  font-size: 0.8125rem;
  color: var(--lg-faint);
  white-space: nowrap;
}

/* ── Notes ────────────────────────────────────────────────── */

.notes {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
}

@media (min-width: 700px) {
  .notes {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.note-img {
  border: 1px solid var(--lg-rule);
  border-radius: 3px;
  background: var(--lg-sunk);
}

.note-date {
  font-family: var(--lg-mono);
  font-size: 0.6875rem;
  letter-spacing: 0.11em;
  text-transform: uppercase;
  color: var(--lg-faint);
  margin: 0.875rem 0 0.25rem;
}

.note-title {
  font-family: var(--lg-display);
  font-weight: 600;
  font-size: 1.0625rem;
  letter-spacing: -0.015em;
  line-height: 1.3;
  color: var(--lg-ink);
  margin: 0;
}

/* ── Closer ───────────────────────────────────────────────── */

.closer {
  margin-top: var(--lg-band);
  border-top: 2px solid var(--lg-ink);
  padding-top: 2rem;
}

.closer-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1.5rem;
}

.closer-text {
  margin: 0.5rem 0 0;
  max-width: 46ch;
}
</style>
