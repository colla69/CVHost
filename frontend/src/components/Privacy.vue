<template>
  <div class="lg-page">
    <div class="lg-inner">
      <header class="page-head">
        <p class="lg-eyebrow">{{ t.eyebrow }}</p>
        <h1 class="lg-heading page-title">{{ t.heading }}</h1>
        <p class="lg-prose lead">{{ t.lead }}</p>
      </header>

      <section class="section">
        <h2 class="section-head lg-heading lg-dot">{{ t.controllerHeading }}</h2>
        <p class="lg-prose">{{ t.controllerText }}</p>
        <p class="lg-prose contact">
          Andrea Colarieti Tosti<br>
          <a :href="'mailto:' + email">{{ email }}</a>
        </p>
      </section>

      <section class="section">
        <h2 class="section-head lg-heading lg-dot">{{ t.hostingHeading }}</h2>
        <p class="lg-prose">{{ t.hostingText }}</p>
        <p class="lg-prose">{{ t.hostingLogs }}</p>
        <p class="lg-prose">{{ t.hostingTransfer }}</p>
      </section>

      <section class="section">
        <h2 class="section-head lg-heading lg-dot">{{ t.analyticsHeading }}</h2>
        <p class="lg-prose">{{ t.analyticsIntro }}</p>
        <dl class="fields">
          <div v-for="field in storedFields" :key="field.id" class="field">
            <dt>{{ $tr(field.name) }}</dt>
            <dd>{{ $tr(field.detail) }}</dd>
          </div>
        </dl>
        <p class="lg-prose">{{ t.analyticsNotStored }}</p>
        <p class="lg-prose">{{ t.analyticsPurpose }}</p>
        <p class="lg-prose">{{ t.analyticsBasis }}</p>
        <p class="lg-prose">{{ t.analyticsRetention }}</p>
        <p class="lg-prose">{{ t.analyticsNoCookies }}</p>
      </section>

      <section class="section">
        <h2 class="section-head lg-heading lg-dot">{{ t.storageHeading }}</h2>
        <p class="lg-prose">{{ t.storageText }}</p>
      </section>

      <section class="section">
        <h2 class="section-head lg-heading lg-dot">{{ t.commentsHeading }}</h2>
        <p class="lg-prose">{{ t.commentsStored }}</p>
        <p class="lg-prose">{{ t.commentsModeration }}</p>
        <p class="lg-prose">{{ t.commentsBasis }}</p>
        <p class="lg-prose">{{ t.commentsDeletion }}</p>
      </section>

      <section class="section">
        <h2 class="section-head lg-heading lg-dot">{{ t.rightsHeading }}</h2>
        <p class="lg-prose">{{ t.rightsIntro }}</p>
        <ul class="rights">
          <li v-for="right in rights" :key="right.id" class="lg-prose">{{ $tr(right.text) }}</li>
        </ul>
        <p class="lg-prose">{{ t.rightsObject }}</p>
        <p class="lg-prose">{{ t.rightsIdentify }}</p>
        <p class="lg-prose">{{ t.rightsComplaint }}</p>
      </section>

      <p class="updated">{{ t.updated }}</p>
    </div>
  </div>
</template>

<script>
import { pick } from '@/i18n'

// The same address the footer and the Home "Say hello" card show: issue #126 asked for no new
// contact details about the owner.
const EMAIL = 'a.colarietitosti@googlemail.com'

// Every field the analytics backend stores, as decided in #120 (infra/CLAUDE.md, "What the
// analytics may store"). A field added to the backend must be added here in the same change.
const STORED_FIELDS = [
  {
    id: 'path',
    name: { en: 'Page' },
    detail: { en: 'The path of the page you opened, such as /news, without anything after a question mark.' }
  },
  {
    id: 'enter',
    name: { en: 'Arrival time' },
    detail: { en: 'When the server received the notice that the page was opened, by the server\'s own clock.' }
  },
  {
    id: 'exit',
    name: { en: 'Leaving time' },
    detail: { en: 'When the server received the notice that you left the page or closed the tab.' }
  },
  {
    id: 'visible',
    name: { en: 'Visible time' },
    detail: { en: 'How long the page was on screen, added up in your browser while the page is open and sent when you leave.' }
  },
  {
    id: 'referrer',
    name: { en: 'Referring site' },
    detail: { en: 'Only the domain of the site whose link brought you here, such as linkedin.com. Never the full address.' }
  },
  {
    id: 'browser',
    name: { en: 'Browser, operating system and device type' },
    detail: { en: 'Coarse classes such as Firefox, Android and mobile, read on the server from the header your browser sends with every request. The full header is not stored.' }
  },
  {
    id: 'language',
    name: { en: 'Browser language' },
    detail: { en: 'Only the main language code, such as de, read on the server from the header your browser sends with every request.' }
  },
  {
    id: 'country',
    name: { en: 'Country' },
    detail: { en: 'The country that Amazon CloudFront derives from your IP address. The IP address itself is not stored.' }
  },
  {
    id: 'view-id',
    name: { en: 'Page view number' },
    detail: { en: 'A random number made when the page loads, kept only in the page\'s memory and gone when you leave. It only links the arrival and the leaving notice of one page view. It is not saved in your browser and is different on every visit.' }
  }
]

const RIGHTS = [
  { id: 'access', text: { en: 'to know what data about you is stored, and to get a copy (Art. 15 GDPR)' } },
  { id: 'rectification', text: { en: 'to have wrong data corrected (Art. 16 GDPR)' } },
  { id: 'erasure', text: { en: 'to have data deleted (Art. 17 GDPR)' } },
  { id: 'restriction', text: { en: 'to have its use restricted (Art. 18 GDPR)' } },
  { id: 'portability', text: { en: 'to receive data you provided in a common, machine-readable format (Art. 20 GDPR)' } },
  { id: 'objection', text: { en: 'to object to its use (Art. 21 GDPR)' } }
]

const COPY = {
  en: {
    eyebrow: 'Privacy',
    heading: 'Privacy notice',
    lead: 'This page says what this site stores about you, why, and for how long. The short ' +
      'version: no cookies, no trackers from other companies, no IP addresses, and nothing ' +
      'that names you unless you write a comment.',
    controllerHeading: 'Who is responsible',
    controllerText: 'I run this site as a private person, and I am the controller under the ' +
      'GDPR. For any question about your data, or to use one of your rights below, write to me:',
    hostingHeading: 'Hosting',
    hostingText: 'The site is served by Amazon CloudFront, the content delivery network of ' +
      'Amazon Web Services (AWS). Its files are stored in Amazon S3 in the AWS region us-east-1 ' +
      '(North Virginia, USA). To deliver a page, CloudFront has to receive your request, ' +
      'including your IP address. AWS processes this data on my behalf as a processor ' +
      '(Art. 28 GDPR).',
    hostingLogs: 'CloudFront request logs are switched off for this site, so I do not keep a ' +
      'log of requests or IP addresses.',
    hostingTransfer: 'Because AWS is a US company and part of the site is stored in the USA, ' +
      'data can reach the USA. AWS takes part in the EU-US Data Privacy Framework, on which ' +
      'such transfers are based (Art. 45 GDPR).',
    analyticsHeading: 'Visitor statistics',
    analyticsIntro: 'To see which pages people read and how they find the site, the site sends ' +
      'a short notice to its own server when you open a page and when you leave it. The server ' +
      'is an AWS Lambda function in the region eu-central-1 (Frankfurt), and it stores the ' +
      'notices in an Amazon DynamoDB table in the same region. For each page view it stores ' +
      'exactly these fields:',
    analyticsNotStored: 'It does not store your IP address, the full user agent of your ' +
      'browser, your screen size, your time zone, or the full address of the page you came from.',
    analyticsPurpose: 'Purpose: to know how many people read which page, for how long, and ' +
      'where they came from, so I can improve the site.',
    analyticsBasis: 'Legal basis: my legitimate interest in measuring the reach of my own site ' +
      '(Art. 6(1)(f) GDPR). The data is kept as small as possible for that purpose. You can ' +
      'object to it at any time (see your rights below).',
    analyticsRetention: 'Retention: the rows are kept without a fixed end date. I review this ' +
      'and delete rows I no longer need.',
    analyticsNoCookies: 'The statistics use no cookies and store nothing in your browser. No ' +
      'other company receives the data, and no script, font or image from another company is ' +
      'loaded. The data stays in my AWS account.',
    storageHeading: 'Settings in your browser',
    storageText: 'When you pick a language or switch between the light and dark look, the site ' +
      'remembers that choice in your browser\'s local storage, so the next page opens the same ' +
      'way. It is saved only when you choose, it never leaves your browser, and you can delete ' +
      'it with your browser\'s site data.',
    commentsHeading: 'Comments',
    commentsStored: 'When you write a comment under a note, the site stores the name you enter, ' +
      'your text, the note you commented on, and the time the comment arrived. The name does not ' +
      'have to be your real one.',
    commentsModeration: 'Every comment waits until I have read it. I publish it or reject it. ' +
      'Only published comments are shown, together with the name you entered.',
    commentsBasis: 'Legal basis: my legitimate interest in letting readers discuss the notes ' +
      'and in keeping the comments free of spam (Art. 6(1)(f) GDPR). A published comment stays ' +
      'until you ask me to delete it.',
    commentsDeletion: 'To have a comment deleted, write to the address above and tell me which ' +
      'note it is under and the name you used. I delete it, whether it was published or not.',
    rightsHeading: 'Your rights',
    rightsIntro: 'Under the GDPR you have the right:',
    rightsObject: 'Because the statistics and the comments rest on legitimate interest, you can ' +
      'object to them for reasons that come from your particular situation (Art. 21 GDPR).',
    rightsIdentify: 'The statistics hold no name, no IP address and no id that stays with you ' +
      'from one visit to the next. So in most cases I cannot tell which rows belong to you, ' +
      'unless you give me details that point to them (Art. 11 GDPR).',
    rightsComplaint: 'You can also complain to a data protection supervisory authority, for ' +
      'example the one where you live, or the one responsible for me: the Bavarian Data ' +
      'Protection Authority (Bayerisches Landesamt für Datenschutzaufsicht) in Ansbach.',
    updated: 'Last updated: December 2026'
  }
}

export default {
  name: 'Privacy',
  data () {
    return {
      email: EMAIL,
      storedFields: STORED_FIELDS,
      rights: RIGHTS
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
  padding: 2.5rem 0 1rem;
}

.page-title {
  margin: 0.5rem 0 1rem;
}

.section {
  margin-top: 2.5rem;
}

.section-head {
  margin-bottom: 1rem;
}

.section .lg-prose {
  margin: 0 0 0.875rem;
}

.contact a {
  color: var(--lg-accent);
  overflow-wrap: anywhere;
}

.fields {
  margin: 1rem 0 1.25rem;
  border-top: 1px solid var(--lg-rule);
}

.field {
  padding: 0.75rem 0;
  border-bottom: 1px solid var(--lg-rule);
}

.field dt {
  font-weight: 600;
  color: var(--lg-ink);
}

.field dd {
  margin: 0.25rem 0 0;
  color: var(--lg-muted);
}

.rights {
  margin: 0 0 1rem;
  padding-left: 1.25rem;
}

.rights li {
  margin: 0 0 0.375rem;
}

.updated {
  margin: 2.5rem 0 0;
  font-family: var(--lg-mono);
  font-size: 0.8125rem;
  color: var(--lg-faint);
}
</style>
