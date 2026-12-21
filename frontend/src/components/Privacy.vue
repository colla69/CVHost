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
        <p class="lg-prose">{{ t.storageAdmin }}</p>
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
    name: { en: 'Page', de: 'Seite', it: 'Pagina' },
    detail: {
      en: 'The path of the page you opened, such as /news, without anything after a question mark.',
      de: 'Der Pfad der Seite, die Sie geöffnet haben, etwa /news, ohne alles, was nach einem Fragezeichen folgt.',
      it: 'Il percorso della pagina che ha aperto, ad esempio /news, senza nulla di ciò che segue un punto interrogativo.'
    }
  },
  {
    id: 'enter',
    name: { en: 'Arrival time', de: 'Ankunftszeit', it: 'Ora di arrivo' },
    detail: {
      en: 'When the server received the notice that the page was opened, by the server\'s own clock. The date of that day is also stored on its own, to count views by day.',
      de: 'Wann der Server die Meldung erhalten hat, dass die Seite geöffnet wurde, nach der Uhr des Servers. Das Datum dieses Tages wird außerdem gesondert gespeichert, um Seitenaufrufe pro Tag zu zählen.',
      it: 'Quando il server ha ricevuto l’avviso che la pagina è stata aperta, secondo l’orologio del server stesso. Anche la data di quel giorno viene salvata a parte, per contare le visualizzazioni per giorno.'
    }
  },
  {
    id: 'exit',
    name: { en: 'Leaving time', de: 'Zeitpunkt des Verlassens', it: 'Ora di uscita' },
    detail: {
      en: 'When the server received the notice that the page view ended: you left the page, closed the tab, or switched to another tab or app. Coming back counts as a new view.',
      de: 'Wann der Server die Meldung erhalten hat, dass der Seitenaufruf beendet ist: Sie haben die Seite verlassen, den Tab geschlossen oder zu einem anderen Tab oder einer anderen App gewechselt. Wenn Sie zurückkehren, zählt das als neuer Seitenaufruf.',
      it: 'Quando il server ha ricevuto l’avviso che la visualizzazione della pagina è terminata: Lei ha lasciato la pagina, ha chiuso la scheda o ha cambiato scheda o app. Se torna, conta come una nuova visualizzazione.'
    }
  },
  {
    id: 'visible',
    name: { en: 'Visible time', de: 'Sichtbare Zeit', it: 'Tempo di visibilità' },
    detail: {
      en: 'How long the page was on screen, added up in your browser while the page is open and sent when you leave.',
      de: 'Wie lange die Seite auf dem Bildschirm zu sehen war, in Ihrem Browser aufsummiert, solange die Seite geöffnet ist, und beim Verlassen gesendet.',
      it: 'Per quanto tempo la pagina è stata sullo schermo, sommato nel Suo browser mentre la pagina è aperta e inviato quando Lei la lascia.'
    }
  },
  {
    id: 'scroll',
    name: { en: 'Scroll depth', de: 'Scrolltiefe', it: 'Profondità di scorrimento' },
    detail: {
      en: 'On a blog post only: how far down the post you scrolled, as 0, 25, 50, 75 or 100 percent, worked out in your browser and sent when you leave.',
      de: 'Nur bei einem Blogbeitrag: wie weit Sie im Beitrag nach unten gescrollt haben, als 0, 25, 50, 75 oder 100 Prozent, in Ihrem Browser ermittelt und beim Verlassen gesendet.',
      it: 'Solo per un articolo del blog: fin dove Lei ha fatto scorrere l’articolo, come 0, 25, 50, 75 o 100 per cento, calcolato nel Suo browser e inviato quando Lei lascia la pagina.'
    }
  },
  {
    id: 'referrer',
    name: { en: 'Referring site', de: 'Verweisende Website', it: 'Sito di provenienza' },
    detail: {
      en: 'Only the domain of the site whose link brought you here, such as linkedin.com. Never the full address.',
      de: 'Nur die Domain der Website, über deren Link Sie hierher gekommen sind, etwa linkedin.com. Nie die vollständige Adresse.',
      it: 'Solo il dominio del sito il cui link L’ha portata qui, ad esempio linkedin.com. Mai l’indirizzo completo.'
    }
  },
  {
    // #215. de and it: written by cv-strategist.
    id: 'source',
    name: { en: 'Link source tag', de: 'Herkunftskürzel des Links', it: 'Etichetta di origine del link' },
    detail: {
      en: 'When a link I shared ends in ?from= and a short tag, such as ?from=linkedin, that tag, on the first page you open only. Nothing else from the address is stored.',
      de: 'Wenn ein Link, den ich geteilt habe, auf ?from= und ein kurzes Kürzel endet, etwa ?from=linkedin: dieses Kürzel, nur auf der ersten Seite, die Sie öffnen. Sonst wird nichts aus der Adresse gespeichert.',
      it: 'Quando un link che ho condiviso termina con ?from= e una breve etichetta, ad esempio ?from=linkedin: quell’etichetta, solo sulla prima pagina che Lei apre. Nient’altro dell’indirizzo viene salvato.'
    }
  },
  {
    id: 'browser',
    name: { en: 'Browser, operating system and device type', de: 'Browser, Betriebssystem und Gerätetyp', it: 'Browser, sistema operativo e tipo di dispositivo' },
    detail: {
      en: 'Coarse classes such as Firefox, Android and mobile, read on the server from the header your browser sends with every request. The full header is not stored.',
      de: 'Grobe Klassen wie Firefox, Android und mobile, auf dem Server aus dem Header gelesen, den Ihr Browser mit jeder Anfrage sendet. Der vollständige Header wird nicht gespeichert.',
      it: 'Categorie generiche come Firefox, Android e mobile, ricavate sul server dall’header che il Suo browser invia con ogni richiesta. L’header completo non viene salvato.'
    }
  },
  {
    id: 'bot',
    name: { en: 'Bot', de: 'Bot', it: 'Bot' },
    detail: {
      en: 'Whether the visit came from a bot, such as a search engine, judged on the server from the header your browser sends with every request. For a bot, the part of that header that identified it is stored too, up to 64 characters.',
      de: 'Ob der Besuch von einem Bot kam, etwa einer Suchmaschine, auf dem Server anhand des Headers bestimmt, den Ihr Browser mit jeder Anfrage sendet. Bei einem Bot wird auch der Teil dieses Headers gespeichert, an dem er erkannt wurde, bis zu 64 Zeichen.',
      it: 'Se la visita proviene da un bot, ad esempio un motore di ricerca: lo stabilisce il server in base all’header che il Suo browser invia con ogni richiesta. Per un bot viene salvata anche la parte di quell’header che lo ha identificato, fino a 64 caratteri.'
    }
  },
  {
    id: 'language',
    name: { en: 'Browser language', de: 'Browsersprache', it: 'Lingua del browser' },
    detail: {
      en: 'Only the main language code, such as de, read on the server from the header your browser sends with every request.',
      de: 'Nur der Code der Hauptsprache, etwa de, auf dem Server aus dem Header gelesen, den Ihr Browser mit jeder Anfrage sendet.',
      it: 'Solo il codice della lingua principale, ad esempio de, ricavato sul server dall’header che il Suo browser invia con ogni richiesta.'
    }
  },
  {
    id: 'country',
    name: { en: 'Country', de: 'Land', it: 'Paese' },
    detail: {
      en: 'The country that Amazon CloudFront derives from your IP address. The IP address itself is not stored.',
      de: 'Das Land, das Amazon CloudFront aus Ihrer IP-Adresse ableitet. Die IP-Adresse selbst wird nicht gespeichert.',
      it: 'Il paese che Amazon CloudFront ricava dal Suo indirizzo IP. L’indirizzo IP in sé non viene salvato.'
    }
  },
  {
    id: 'view-id',
    name: { en: 'Page view number', de: 'Nummer des Seitenaufrufs', it: 'Numero della visualizzazione' },
    detail: {
      en: 'A random number made when the page loads, kept only in the page\'s memory and gone when you leave. It only links the arrival and the leaving notice of one page view. It is not saved in your browser, and every view gets a new one, also when you come back to a tab.',
      de: 'Eine Zufallszahl, die beim Laden der Seite erzeugt wird, nur im Speicher der Seite liegt und beim Verlassen verschwindet. Sie verbindet nur die Ankunfts- und die Verlassensmeldung eines Seitenaufrufs. Sie wird nicht in Ihrem Browser gespeichert, und jeder Seitenaufruf erhält eine neue, auch wenn Sie zu einem Tab zurückkehren.',
      it: 'Un numero casuale generato al caricamento della pagina, tenuto solo nella memoria della pagina e cancellato quando Lei la lascia. Serve solo a collegare l’avviso di arrivo e quello di uscita di una singola visualizzazione. Non viene salvato nel Suo browser e ogni visualizzazione ne riceve uno nuovo, anche quando Lei torna a una scheda.'
    }
  },
  {
    id: 'visit-id',
    name: { en: 'Visit number', de: 'Nummer des Besuchs', it: 'Numero della visita' },
    detail: {
      en: 'A second random number, made once when the site loads and kept only in the page\'s memory. It is sent with every page you open until you reload or close the tab, so that the pages of one visit can be counted as one visitor. It is not saved in your browser, and a reload or a new tab gets a new one.',
      de: 'Eine zweite Zufallszahl, die einmal beim Laden der Website erzeugt wird und nur im Speicher der Seite liegt. Sie wird mit jeder Seite gesendet, die Sie öffnen, bis Sie die Seite neu laden oder den Tab schließen, damit die Seiten eines Besuchs als ein Besucher gezählt werden. Sie wird nicht in Ihrem Browser gespeichert, und nach einem Neuladen oder in einem neuen Tab gibt es eine neue.',
      it: 'Un secondo numero casuale, generato una sola volta al caricamento del sito e tenuto solo nella memoria della pagina. Viene inviato con ogni pagina che Lei apre, finché non ricarica la pagina o chiude la scheda, così che le pagine di una visita contino come un solo visitatore. Non viene salvato nel Suo browser, e una pagina ricaricata o una nuova scheda ne ricevono uno nuovo.'
    }
  }
]

const RIGHTS = [
  {
    id: 'access',
    text: {
      en: 'to know what data about you is stored, and to get a copy (Art. 15 GDPR)',
      de: 'zu erfahren, welche Daten über Sie gespeichert sind, und eine Kopie davon zu erhalten (Art. 15 DSGVO)',
      it: 'di sapere quali dati che La riguardano sono conservati e di riceverne una copia (art. 15 GDPR)'
    }
  },
  {
    id: 'rectification',
    text: {
      en: 'to have wrong data corrected (Art. 16 GDPR)',
      de: 'falsche Daten berichtigen zu lassen (Art. 16 DSGVO)',
      it: 'di far correggere i dati errati (art. 16 GDPR)'
    }
  },
  {
    id: 'erasure',
    text: {
      en: 'to have data deleted (Art. 17 GDPR)',
      de: 'Daten löschen zu lassen (Art. 17 DSGVO)',
      it: 'di far cancellare i dati (art. 17 GDPR)'
    }
  },
  {
    id: 'restriction',
    text: {
      en: 'to have its use restricted (Art. 18 GDPR)',
      de: 'ihre Verarbeitung einschränken zu lassen (Art. 18 DSGVO)',
      it: 'di farne limitare il trattamento (art. 18 GDPR)'
    }
  },
  {
    id: 'portability',
    text: {
      en: 'to receive data you provided in a common, machine-readable format (Art. 20 GDPR)',
      de: 'Daten, die Sie bereitgestellt haben, in einem gängigen, maschinenlesbaren Format zu erhalten (Art. 20 DSGVO)',
      it: 'di ricevere i dati da Lei forniti in un formato di uso comune e leggibile da dispositivo automatico (art. 20 GDPR)'
    }
  },
  {
    id: 'objection',
    text: {
      en: 'to object to its use (Art. 21 GDPR)',
      de: 'ihrer Verarbeitung zu widersprechen (Art. 21 DSGVO)',
      it: 'di opporsi al loro trattamento (art. 21 GDPR)'
    }
  }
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
    analyticsRetention: 'Retention: the rows are kept without a fixed end date.',
    analyticsNoCookies: 'The statistics use no cookies and store nothing in your browser. No ' +
      'other company receives the data, and no script, font or image from another company is ' +
      'loaded. The data stays in my AWS account.',
    storageHeading: 'Settings in your browser',
    storageText: 'When you pick a language or switch between the light and dark look, the site ' +
      'remembers that choice in your browser\'s local storage, so the next page opens the same ' +
      'way. It is saved only when you choose, it never leaves your browser, and you can delete ' +
      'it with your browser\'s site data.',
    storageAdmin: 'The site has one page for me alone, where I sign in to read the statistics and ' +
      'moderate comments. My sign-in there keeps its login data in the session storage of that ' +
      'browser tab, until I sign out or close the tab. Nothing of this is stored for visitors.',
    commentsHeading: 'Comments',
    commentsStored: 'When you write a comment under a note, the site stores the name you enter, ' +
      'your text, the note you commented on, and the time the comment arrived. The name does not ' +
      'have to be your real one.',
    commentsModeration: 'A comment is published at once, unless a simple rule holds it back: for ' +
      'example, when it contains a link or certain words. The rules run in the site’s own backend at ' +
      'AWS, and no other service reads your comment. A comment held back waits until I have read it, ' +
      'and the site stores which rule held it. I publish it or reject it. Only published comments ' +
      'are shown, together with the name you entered.',
    commentsBasis: 'Legal basis: my legitimate interest in letting readers discuss the notes ' +
      'and in keeping the comments free of spam (Art. 6(1)(f) GDPR). A published comment stays ' +
      'until you ask me to delete it. Comments I have not published yet, and comments I reject, are ' +
      'also kept, without a fixed end date.',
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
  },
  de: {
    eyebrow: 'Datenschutz',
    heading: 'Datenschutzerklärung',
    lead: 'Diese Seite erklärt, was diese Website über Sie speichert, warum und wie lange. Kurz ' +
      'gesagt: keine Cookies, keine Tracker anderer Unternehmen, keine IP-Adressen und nichts, ' +
      'was Sie namentlich nennt, außer Sie schreiben einen Kommentar.',
    controllerHeading: 'Verantwortlicher',
    controllerText: 'Ich betreibe diese Website als Privatperson und bin Verantwortlicher im ' +
      'Sinne der DSGVO. Bei Fragen zu Ihren Daten oder um eines Ihrer unten genannten Rechte ' +
      'auszuüben, schreiben Sie mir:',
    hostingHeading: 'Hosting',
    hostingText: 'Die Website wird über Amazon CloudFront ausgeliefert, das Content Delivery ' +
      'Network von Amazon Web Services (AWS). Ihre Dateien liegen in Amazon S3 in der AWS-Region ' +
      'us-east-1 (Nord-Virginia, USA). Um eine Seite auszuliefern, muss CloudFront Ihre Anfrage ' +
      'empfangen, einschließlich Ihrer IP-Adresse. AWS verarbeitet diese Daten in meinem Auftrag ' +
      'als Auftragsverarbeiter (Art. 28 DSGVO).',
    hostingLogs: 'Die Zugriffsprotokolle von CloudFront sind für diese Website abgeschaltet. Ich ' +
      'führe also kein Protokoll über Anfragen oder IP-Adressen.',
    hostingTransfer: 'Da AWS ein US-Unternehmen ist und ein Teil der Website in den USA ' +
      'gespeichert ist, können Daten in die USA gelangen. AWS nimmt am EU-US Data Privacy ' +
      'Framework teil, auf dem solche Übermittlungen beruhen (Art. 45 DSGVO).',
    analyticsHeading: 'Besucherstatistik',
    analyticsIntro: 'Um zu sehen, welche Seiten gelesen werden und wie Besucher die Website ' +
      'finden, sendet die Website eine kurze Meldung an ihren eigenen Server, wenn Sie eine Seite ' +
      'öffnen und wenn Sie sie verlassen. Der Server ist eine AWS-Lambda-Funktion in der Region ' +
      'eu-central-1 (Frankfurt) und speichert die Meldungen in einer Amazon-DynamoDB-Tabelle in ' +
      'derselben Region. Pro Seitenaufruf speichert er genau diese Felder:',
    analyticsNotStored: 'Nicht gespeichert werden Ihre IP-Adresse, der vollständige User-Agent ' +
      'Ihres Browsers, Ihre Bildschirmgröße, Ihre Zeitzone und die vollständige Adresse der ' +
      'Seite, von der Sie gekommen sind.',
    analyticsPurpose: 'Zweck: zu wissen, wie viele Menschen welche Seite wie lange lesen und ' +
      'woher sie kommen, damit ich die Website verbessern kann.',
    analyticsBasis: 'Rechtsgrundlage: mein berechtigtes Interesse daran, die Reichweite meiner ' +
      'eigenen Website zu messen (Art. 6 Abs. 1 lit. f DSGVO). Die Daten sind dafür so knapp wie ' +
      'möglich gehalten. Sie können jederzeit widersprechen (siehe Ihre Rechte unten).',
    analyticsRetention: 'Speicherdauer: Die Einträge werden ohne festes Enddatum aufbewahrt.',
    analyticsNoCookies: 'Die Statistik verwendet keine Cookies und speichert nichts in Ihrem ' +
      'Browser. Kein anderes Unternehmen erhält die Daten, und es wird kein Skript, keine Schrift ' +
      'und kein Bild eines anderen Unternehmens geladen. Die Daten bleiben in meinem AWS-Konto.',
    storageHeading: 'Einstellungen in Ihrem Browser',
    storageText: 'Wenn Sie eine Sprache wählen oder zwischen hellem und dunklem Erscheinungsbild ' +
      'wechseln, merkt sich die Website diese Wahl im lokalen Speicher Ihres Browsers, damit die ' +
      'nächste Seite genauso öffnet. Sie wird nur gespeichert, wenn Sie eine Wahl treffen, sie ' +
      'verlässt Ihren Browser nie, und Sie können sie mit den Websitedaten Ihres Browsers löschen.',
    storageAdmin: 'Die Website hat eine Seite nur für mich, auf der ich mich anmelde, um die ' +
      'Statistik zu lesen und Kommentare zu moderieren. Meine Anmeldedaten liegen dort im ' +
      'Sitzungsspeicher (Session Storage) dieses Browser-Tabs, bis ich mich abmelde oder den ' +
      'Tab schließe. Für Besucher wird davon nichts gespeichert.',
    commentsHeading: 'Kommentare',
    commentsStored: 'Wenn Sie unter einer Notiz einen Kommentar schreiben, speichert die Website ' +
      'den Namen, den Sie eingeben, Ihren Text, die kommentierte Notiz und den Zeitpunkt, zu dem ' +
      'der Kommentar eingegangen ist. Der Name muss nicht Ihr echter sein.',
    commentsModeration: 'Ein Kommentar wird sofort veröffentlicht, außer eine einfache Regel hält ' +
      'ihn zurück: zum Beispiel, wenn er einen Link oder bestimmte Wörter enthält. Die Regeln laufen ' +
      'im eigenen Backend der Website bei AWS, und kein anderer Dienst liest Ihren Kommentar. Ein ' +
      'zurückgehaltener Kommentar wartet, bis ich ihn gelesen habe, und die Website speichert, ' +
      'welche Regel ihn zurückgehalten hat. Ich veröffentliche ihn oder lehne ihn ab. Angezeigt ' +
      'werden nur veröffentlichte Kommentare, zusammen mit dem Namen, den Sie eingegeben haben.',
    commentsBasis: 'Rechtsgrundlage: mein berechtigtes Interesse daran, Lesern die Diskussion der ' +
      'Notizen zu ermöglichen und die Kommentare frei von Spam zu halten (Art. 6 Abs. 1 lit. f ' +
      'DSGVO). Ein veröffentlichter Kommentar bleibt bestehen, bis Sie mich bitten, ihn zu löschen. ' +
      'Kommentare, die ich noch nicht veröffentlicht habe, und Kommentare, die ich ablehne, werden ' +
      'ebenfalls aufbewahrt, ohne festes Enddatum.',
    commentsDeletion: 'Um einen Kommentar löschen zu lassen, schreiben Sie an die oben genannte ' +
      'Adresse und nennen Sie mir die Notiz, unter der er steht, und den Namen, den Sie verwendet ' +
      'haben. Ich lösche ihn, ob er veröffentlicht wurde oder nicht.',
    rightsHeading: 'Ihre Rechte',
    rightsIntro: 'Nach der DSGVO haben Sie das Recht:',
    rightsObject: 'Da die Statistik und die Kommentare auf berechtigtem Interesse beruhen, können ' +
      'Sie ihnen aus Gründen, die sich aus Ihrer besonderen Situation ergeben, widersprechen ' +
      '(Art. 21 DSGVO).',
    rightsIdentify: 'Die Statistik enthält keinen Namen, keine IP-Adresse und keine Kennung, die ' +
      'Ihnen von einem Besuch zum nächsten zugeordnet bleibt. Deshalb kann ich in den meisten ' +
      'Fällen nicht erkennen, welche Einträge zu Ihnen gehören, es sei denn, Sie geben mir ' +
      'Angaben, die auf sie hinweisen (Art. 11 DSGVO).',
    rightsComplaint: 'Sie können sich außerdem bei einer Datenschutz-Aufsichtsbehörde beschweren, ' +
      'zum Beispiel bei der an Ihrem Wohnort oder bei der für mich zuständigen, dem ' +
      'Bayerischen Landesamt für Datenschutzaufsicht in Ansbach.',
    updated: 'Stand: Dezember 2026'
  },
  it: {
    eyebrow: 'Privacy',
    heading: 'Informativa sulla privacy',
    lead: 'Questa pagina spiega che cosa questo sito conserva su di Lei, perché e per quanto ' +
      'tempo. In breve: niente cookie, niente tracker di altre aziende, niente indirizzi IP e ' +
      'nulla che La identifichi per nome, a meno che Lei non scriva un commento.',
    controllerHeading: 'Titolare del trattamento',
    controllerText: 'Gestisco questo sito come persona privata e sono il titolare del trattamento ' +
      'ai sensi del GDPR. Per qualsiasi domanda sui Suoi dati, o per esercitare uno dei diritti ' +
      'elencati più sotto, mi scriva:',
    hostingHeading: 'Hosting',
    hostingText: 'Il sito è distribuito tramite Amazon CloudFront, la rete di distribuzione dei ' +
      'contenuti di Amazon Web Services (AWS). I suoi file sono conservati in Amazon S3 nella ' +
      'regione AWS us-east-1 (Virginia del Nord, USA). Per consegnare una pagina, CloudFront deve ' +
      'ricevere la Sua richiesta, compreso il Suo indirizzo IP. AWS tratta questi dati per mio ' +
      'conto in qualità di responsabile del trattamento (art. 28 GDPR).',
    hostingLogs: 'I log delle richieste di CloudFront sono disattivati per questo sito, quindi non ' +
      'conservo alcun registro delle richieste né degli indirizzi IP.',
    hostingTransfer: 'Poiché AWS è un’azienda statunitense e una parte del sito è conservata negli ' +
      'USA, i dati possono arrivare negli USA. AWS aderisce all’EU-US Data Privacy Framework, su ' +
      'cui si basano tali trasferimenti (art. 45 GDPR).',
    analyticsHeading: 'Statistiche sui visitatori',
    analyticsIntro: 'Per sapere quali pagine vengono lette e come le persone trovano il sito, il ' +
      'sito invia un breve avviso al proprio server quando Lei apre una pagina e quando la lascia. ' +
      'Il server è una funzione AWS Lambda nella regione eu-central-1 (Francoforte) e conserva gli ' +
      'avvisi in una tabella Amazon DynamoDB nella stessa regione. Per ogni visualizzazione di ' +
      'pagina conserva esattamente questi campi:',
    analyticsNotStored: 'Non conserva il Suo indirizzo IP, lo user agent completo del Suo browser, ' +
      'le dimensioni del Suo schermo, il Suo fuso orario né l’indirizzo completo della pagina da ' +
      'cui proviene.',
    analyticsPurpose: 'Finalità: sapere quante persone leggono quale pagina, per quanto tempo e da ' +
      'dove arrivano, così da poter migliorare il sito.',
    analyticsBasis: 'Base giuridica: il mio legittimo interesse a misurare la portata del mio sito ' +
      '(art. 6, par. 1, lett. f) GDPR). I dati sono ridotti al minimo necessario per questa ' +
      'finalità. Lei può opporsi in qualsiasi momento (vedi i Suoi diritti più sotto).',
    analyticsRetention: 'Conservazione: i record sono conservati senza una scadenza fissa.',
    analyticsNoCookies: 'Le statistiche non usano cookie e non salvano nulla nel Suo browser. ' +
      'Nessun’altra azienda riceve i dati, e non viene caricato alcuno script, font o immagine di ' +
      'altre aziende. I dati restano nel mio account AWS.',
    storageHeading: 'Impostazioni nel Suo browser',
    storageText: 'Quando sceglie una lingua o passa dall’aspetto chiaro a quello scuro, il sito ' +
      'memorizza questa scelta nella memoria locale (local storage) del Suo browser, così la ' +
      'pagina successiva si apre allo stesso modo. Viene salvata solo quando Lei sceglie, non ' +
      'lascia mai il Suo browser e può cancellarla insieme ai dati dei siti del Suo browser.',
    storageAdmin: 'Il sito ha una pagina riservata a me, in cui accedo per leggere le statistiche ' +
      'e moderare i commenti. I miei dati di accesso restano nella memoria di sessione (session ' +
      'storage) di quella scheda del browser, finché non esco o non chiudo la scheda. Per ' +
      'i visitatori non viene salvato nulla di tutto questo.',
    commentsHeading: 'Commenti',
    commentsStored: 'Quando scrive un commento sotto una nota, il sito conserva il nome che ' +
      'inserisce, il Suo testo, la nota commentata e l’ora in cui il commento è arrivato. Il nome ' +
      'non deve per forza essere quello vero.',
    commentsModeration: 'Un commento viene pubblicato subito, a meno che una regola semplice non ' +
      'lo trattenga: per esempio, quando contiene un link o certe parole. Le regole girano nel ' +
      'backend del sito stesso presso AWS, e nessun altro servizio legge il Suo commento. Un ' +
      'commento trattenuto resta in attesa finché non l’ho letto, e il sito conserva quale regola ' +
      'lo ha trattenuto. Lo pubblico o lo rifiuto. Vengono mostrati solo i commenti pubblicati, ' +
      'insieme al nome che ha inserito.',
    commentsBasis: 'Base giuridica: il mio legittimo interesse a permettere ai lettori di ' +
      'discutere le note e a tenere i commenti liberi dallo spam (art. 6, par. 1, lett. f) GDPR). ' +
      'Un commento pubblicato resta finché Lei non mi chiede di cancellarlo. Anche i commenti che ' +
      'non ho ancora pubblicato e quelli che rifiuto vengono conservati, senza una scadenza fissa.',
    commentsDeletion: 'Per far cancellare un commento, scriva all’indirizzo indicato sopra e mi ' +
      'dica sotto quale nota si trova e quale nome ha usato. Lo cancello, che sia stato pubblicato ' +
      'o no.',
    rightsHeading: 'I Suoi diritti',
    rightsIntro: 'Ai sensi del GDPR Lei ha il diritto:',
    rightsObject: 'Poiché le statistiche e i commenti si basano sul legittimo interesse, Lei può ' +
      'opporsi per motivi connessi alla Sua situazione particolare (art. 21 GDPR).',
    rightsIdentify: 'Le statistiche non contengono nomi, indirizzi IP né identificativi che La ' +
      'seguano da una visita all’altra. Per questo nella maggior parte dei casi non sono in grado ' +
      'di capire quali record La riguardano, a meno che Lei non mi fornisca elementi che vi ' +
      'rimandino (art. 11 GDPR).',
    rightsComplaint: 'Può anche presentare reclamo a un’autorità di controllo per la protezione dei ' +
      'dati, ad esempio quella del luogo in cui vive o quella competente per me: l’autorità ' +
      'bavarese per la protezione dei dati (Bayerisches Landesamt für Datenschutzaufsicht) di ' +
      'Ansbach.',
    updated: 'Ultimo aggiornamento: dicembre 2026'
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

/* German legal words run long ("Datenschutzerklärung" overflowed 320px in the heading). */
.lg-inner {
  hyphens: auto;
  overflow-wrap: break-word;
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
