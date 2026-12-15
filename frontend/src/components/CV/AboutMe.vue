<template>
  <div class="lg-page">
    <div class="lg-inner">
      <header class="page-head">
        <p class="lg-eyebrow">{{ t.eyebrow }}</p>
        <h1 class="lg-heading page-title">{{ t.heading }}</h1>
      </header>

      <section class="intro">
        <img
          src="/img/portrait.jpg"
          alt="Andrea Colarieti Tosti"
          class="portrait"
          width="200"
          height="200"
        >
        <div class="bio">
          <p class="lg-prose bio-lead">{{ t.bioLead }}</p>
          <p class="lg-prose">{{ t.bioHabit }}</p>
          <p class="lg-prose">{{ t.bioClients }}</p>
          <p class="lg-prose">{{ t.bioStack }}</p>
          <!-- Hand-authored copy from COPY below; never external input. -->
          <p class="lg-prose" v-html="t.bioAi"></p>
          <p class="lg-prose">{{ t.bioLeading }}</p>
          <p class="lg-prose">{{ t.bioOrigin }}</p>
        </div>
      </section>

      <section class="section">
        <h2 class="section-head lg-heading lg-dot">{{ t.skillsHeading }}</h2>
        <div class="skills">
          <div v-for="group in skills" :key="$tr(group.name)" class="skill-group">
            <h3 class="skill-name lg-eyebrow">{{ $tr(group.name) }}</h3>
            <p class="skill-items">{{ $tr(group.items) }}</p>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="split">
          <PersonalInfo></PersonalInfo>
          <Languages></Languages>
        </div>
      </section>
    </div>
  </div>
</template>

<script>
import { pick } from '@/i18n'
import PersonalInfo from '@/components/CV/PersonalInfo'
import Languages from '@/components/CV/Languages'

// One key per bio paragraph, so each falls back to English on its own.
// bioAi is HTML (rendered with v-html); the rest is plain text.
const COPY = {
  en: {
    eyebrow: 'Rome → Munich',
    heading: 'About',
    bioLead: 'Thirteen years in, and I keep doing the same thing. I learn a system until I can ' +
      'see how it\'s built, then I write that down once, so nobody has to do it by hand or ' +
      'babysit it again.',
    bioHabit: 'Releases that someone put together by hand became an automated pipeline. A cloud ' +
      'migration that was supposed to happen once left a template behind, and every migration ' +
      'after it started from there. Work that kept coming back went to a bunch of agents, and ' +
      'they do it now. Honestly, I\'ve been at this since I was eleven, drawing motion paths in ' +
      'PowerPoint because it felt like programming.',
    bioClients: 'Five of those years I was a consultant: Porsche, BMW Financial Services, ' +
      'Volkswagen Financial Services, Krones, a European asset manager, and a public-sector ' +
      'client in healthcare.',
    bioStack: 'I work across the whole stack. Java and Jakarta EE in the back, React, Angular ' +
      'and TypeScript in the front, and AWS, Terraform and CI/CD underneath all of it. The part ' +
      'I like most sits in between business and code: I take a requirement straight from the ' +
      'business department and turn it into a process, an estimate and docs that a developer ' +
      'can actually build from.',
    bioAi: 'Since 2025 AI is just part of how I work, not an experiment anymore: Copilot every ' +
      'day, agent workflows I built for the stuff that repeats, and a team that knows how to use ' +
      'both. In my own time I push it further: with the agent tools on the home page, and with ' +
      '<a href="https://github.com/colla69/PlayCryptoWithAI" target="_blank" ' +
      'rel="noopener noreferrer">PlayCryptoWithAI</a>, a trading bot I already rewrote from ' +
      'scratch once. Partly because of my own mistakes, partly because by then I had much ' +
      'better ideas for how to simulate and test it.',
    bioLeading: 'I\'ve had technical responsibility for small teams, on the consultancy side ' +
      'and on the client side, and I\'ve looked after junior developers on both. I just like watching ' +
      'the young ones learn.',
    bioOrigin: 'Born in Rome, in Munich since 2008. Italian is my first language, and I work in ' +
      'German and English every day.',
    skillsHeading: 'What I work with'
  },
  de: {
    eyebrow: 'Rom → München',
    heading: 'Über mich',
    bioLead: 'Nach dreizehn Jahren mache ich immer noch dasselbe. Ich lerne ein System, bis ich ' +
      'sehe, wie es gebaut ist, dann schreibe ich das einmal auf, damit es niemand mehr von Hand ' +
      'machen oder babysitten muss.',
    bioHabit: 'Releases, die jemand von Hand zusammengestellt hat, wurden zu einer ' +
      'automatisierten Pipeline. Eine Cloud-Migration, die eigentlich nur einmal passieren ' +
      'sollte, hat eine Vorlage hinterlassen, und jede Migration danach hat dort angefangen. ' +
      'Arbeit, die immer wiederkam, ging an einen Haufen Agenten, und die machen sie jetzt. ' +
      'Ehrlich gesagt mache ich das, seit ich elf war und in PowerPoint Animationspfade ' +
      'gezeichnet habe, weil es sich wie Programmieren angefühlt hat.',
    bioClients: 'Fünf dieser Jahre war ich Consultant: Porsche, BMW Financial Services, ' +
      'Volkswagen Financial Services, Krones, ein europäischer Asset Manager und ein ' +
      'öffentlicher Auftraggeber im Gesundheitswesen.',
    bioStack: 'Ich arbeite über den ganzen Stack. Java und Jakarta EE im Backend, React, Angular ' +
      'und TypeScript im Frontend, und unter allem AWS, Terraform und CI/CD. Am liebsten mag ' +
      'ich den Teil zwischen Fachbereich und Code: Ich hole mir eine Anforderung direkt beim ' +
      'Fachbereich ab und mache daraus einen Prozess, eine Schätzung und eine Doku, nach der ' +
      'ein Entwickler wirklich bauen kann.',
    bioAi: 'Seit 2025 ist KI einfach Teil meiner Arbeit, kein Experiment mehr: Copilot jeden ' +
      'Tag, Agenten-Workflows, die ich für das Zeug gebaut habe, das sich wiederholt, und ein ' +
      'Team, das mit beidem umgehen kann. In meiner Freizeit treibe ich es weiter: mit den ' +
      'Agenten-Werkzeugen auf der Startseite und mit ' +
      '<a href="https://github.com/colla69/PlayCryptoWithAI" target="_blank" ' +
      'rel="noopener noreferrer">PlayCryptoWithAI</a>, einem Trading-Bot, den ich schon einmal ' +
      'von Grund auf neu geschrieben habe. Zum Teil wegen meiner eigenen Fehler, zum Teil, weil ' +
      'ich da schon viel bessere Ideen hatte, wie man ihn simuliert und testet.',
    bioLeading: 'Ich hatte die fachliche Verantwortung für kleine Teams, auf Beraterseite und ' +
      'auf Kundenseite, und habe mich auf beiden Seiten um Juniorentwickler gekümmert. Ich sehe ' +
      'einfach gern zu, wie die Jüngeren lernen.',
    bioOrigin: 'Geboren in Rom, seit 2008 in München. Italienisch ist meine Muttersprache, und ' +
      'ich arbeite jeden Tag auf Deutsch und Englisch.',
    skillsHeading: 'Womit ich arbeite'
  },
  it: {
    eyebrow: 'Roma → Monaco di Baviera',
    heading: 'Chi sono',
    bioLead: 'Dopo tredici anni faccio ancora la stessa cosa. Studio un sistema finché non vedo ' +
      'come è fatto, poi lo metto per iscritto una volta sola, così nessuno deve più farlo a mano ' +
      'o stargli dietro.',
    bioHabit: 'Le release che qualcuno metteva insieme a mano sono diventate una pipeline ' +
      'automatica. Una migrazione cloud che doveva capitare una volta sola ha lasciato dietro di ' +
      'sé un template, e ogni migrazione successiva è partita da lì. Il lavoro che continuava a ' +
      'tornare è passato a un gruppetto di agenti, e adesso lo fanno loro. Sinceramente lo ' +
      'faccio da quando avevo undici anni e disegnavo percorsi di animazione in PowerPoint, ' +
      'perché mi sembrava di programmare.',
    bioClients: 'Per cinque di quegli anni ho fatto il consulente: Porsche, BMW Financial ' +
      'Services, Volkswagen Financial Services, Krones, un asset manager europeo e un ' +
      'committente pubblico nella sanità.',
    bioStack: 'Lavoro su tutto lo stack. Java e Jakarta EE nel backend, React, Angular e ' +
      'TypeScript nel frontend, e sotto a tutto AWS, Terraform e CI/CD. La parte che mi piace ' +
      'di più sta a metà tra business e codice: prendo un requisito direttamente dall’unità di ' +
      'business e lo trasformo in un processo, una stima e una documentazione su cui uno ' +
      'sviluppatore può davvero costruire.',
    bioAi: 'Dal 2025 l’IA è semplicemente parte del mio lavoro, non più un esperimento: Copilot ' +
      'tutti i giorni, workflow con agenti che ho costruito per le cose che si ripetono, e un ' +
      'team che sa usare entrambi. Nel tempo libero mi spingo più in là: con gli strumenti per ' +
      'agenti nella pagina iniziale, e con ' +
      '<a href="https://github.com/colla69/PlayCryptoWithAI" target="_blank" ' +
      'rel="noopener noreferrer">PlayCryptoWithAI</a>, un bot di trading che ho già riscritto ' +
      'da zero una volta. In parte per colpa dei miei errori, in parte perché nel frattempo ' +
      'avevo idee molto migliori su come simularlo e testarlo.',
    bioLeading: 'Ho avuto la responsabilità tecnica di piccoli team, lato consulenza e lato ' +
      'cliente, e da entrambe le parti mi sono occupato degli sviluppatori junior. Mi piace ' +
      'proprio vedere i più giovani imparare.',
    bioOrigin: 'Nato a Roma, a Monaco di Baviera dal 2008. L’italiano è la mia lingua madre, e ' +
      'lavoro ogni giorno in tedesco e in inglese.',
    skillsHeading: 'Con cosa lavoro'
  }
}

export default {
  name: 'aboutMe',
  components: { Languages, PersonalInfo },
  data () {
    return {
      // Lists made only of product names stay plain strings; anything with
      // words in it is a { en, de, it } map.
      skills: [
        {
          name: { en: 'Backend / JVM', de: 'Backend / JVM', it: 'Backend / JVM' },
          items: 'Java · Spring · Spring Boot · Jakarta EE · Hibernate · WildFly · Payara'
        },
        {
          name: { en: 'AI-assisted engineering', de: 'KI-gestützte Entwicklung', it: 'Sviluppo assistito dall’IA' },
          items: {
            en: 'GitHub Copilot · Claude · agentic development workflows · prompt patterns · ' +
              'tool-assisted refactoring and test generation · enabling a team to work this way',
            de: 'GitHub Copilot · Claude · agentische Entwicklungs-Workflows · Prompt-Patterns · ' +
              'werkzeuggestütztes Refactoring und Testerstellung · Anleitung des Teams',
            it: 'GitHub Copilot · Claude · workflow di sviluppo agentici · prompt pattern · ' +
              'refactoring e generazione di test assistiti · affiancamento del team'
          }
        },
        {
          name: { en: 'Frontend', de: 'Frontend', it: 'Frontend' },
          items: 'TypeScript · React · Angular · RxJS · Vue.js · Pinia · JSF 2.0 · Vaadin · Material UI'
        },
        {
          name: { en: 'Node / APIs', de: 'Node / APIs', it: 'Node / API' },
          items: {
            en: 'NestJS · Express · Prisma · REST · backend-for-frontend architectures',
            de: 'NestJS · Express · Prisma · REST · Backend-for-Frontend-Architekturen',
            it: 'NestJS · Express · Prisma · REST · architetture backend-for-frontend'
          }
        },
        {
          name: { en: 'Cloud & IaC', de: 'Cloud & IaC', it: 'Cloud & IaC' },
          items: 'AWS (Lambda, DynamoDB, SNS, SQS, EKS, Fargate, Cognito, VPC, Route 53, ' +
            'CodePipeline, CodeArtifact) · Terraform · AWS CDK · Azure AD / SAML'
        },
        {
          name: { en: 'Containers & ops', de: 'Container & Betrieb', it: 'Container & operations' },
          items: 'Docker · Kubernetes · Linux · nginx'
        },
        {
          name: { en: 'CI/CD', de: 'CI/CD', it: 'CI/CD' },
          items: 'GitLab CI · Jenkins · Bamboo · Concourse CI · GitHub'
        },
        {
          name: { en: 'Data & messaging', de: 'Daten & Messaging', it: 'Dati & messaging' },
          items: 'PostgreSQL · Oracle · MS SQL Server · DynamoDB · Kafka · SQL'
        },
        {
          name: { en: 'Testing & quality', de: 'Test & Qualität', it: 'Test & qualità' },
          items: 'JUnit · Jest · Cypress · Supertest · Cucumber · Selenium · SonarQube · K6'
        },
        {
          name: { en: 'Ways of working', de: 'Arbeitsweise', it: 'Metodo di lavoro' },
          items: {
            en: 'Technical responsibility for teams of 2–3 · mentoring juniors · requirements ' +
              'workshops · effort estimation · release planning · Scrum · DevSecOps',
            de: 'Fachliche Verantwortung für Teams von 2–3 · Betreuung von Junioren · ' +
              'Anforderungsworkshops · Aufwandsschätzung · Release-Planung · Scrum · DevSecOps',
            it: 'Responsabilità tecnica su team di 2–3 persone · affiancamento di junior · workshop ' +
              'sui requisiti · stime di effort · pianificazione delle release · Scrum · DevSecOps'
          }
        }
      ]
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
.page-head {
  padding-top: clamp(2rem, 5vw, 3.5rem);
  padding-bottom: 1.5rem;
  border-bottom: 2px solid var(--lg-ink);
  margin-bottom: 2rem;
}

.page-title {
  font-size: clamp(2rem, 6vw, 3.25rem);
  margin: 0.375rem 0 0;
}

.intro {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.75rem;
  margin-bottom: var(--lg-band);
}

@media (min-width: 800px) {
  .intro {
    grid-template-columns: minmax(0, 12rem) minmax(0, 1fr);
    gap: 3rem;
    align-items: start;
  }
}

.portrait {
  display: block;
  width: 100%;
  /* The same photo and round frame as the Home hero (2026-12-14). It is 200px, so it is never shown
     larger than 12rem. */
  max-width: 12rem;
  height: auto;
  aspect-ratio: 1;
  object-fit: cover;
  object-position: 50% 30%;
  border-radius: 50%;
  box-shadow: 0 0 0 4px var(--lg-surface), 0 0 50px 12px var(--lg-halo);
}

.bio-lead {
  font-size: clamp(1.0625rem, 2.2vw, 1.25rem);
  color: var(--lg-ink);
  font-weight: 400;
}

.bio p + p {
  margin-top: 1rem;
}

.bio p {
  margin-bottom: 0;
}

.section {
  margin-bottom: var(--lg-band);
}

.section-head {
  font-size: clamp(1.375rem, 3.4vw, 1.875rem);
  margin: 0 0 1.5rem;
}

.skills {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
  gap: 1.5rem 2rem;
}

.skill-group {
  border-top: 1px solid var(--lg-rule);
  padding-top: 0.75rem;
}

.skill-name {
  color: var(--lg-accent);
  margin-bottom: 0.5rem;
}

.skill-items {
  margin: 0;
  font-size: 0.9375rem;
  color: var(--lg-muted);
  line-height: 1.65;
  font-weight: 300;
}

.split {
  display: grid;
  grid-template-columns: 1fr;
  gap: 2.5rem;
}

@media (min-width: 800px) {
  .split {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 3rem;
  }
}
</style>
