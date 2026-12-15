// The work history on /experience, newest first. It lives outside the
// component so the browser tests can read the same list the page renders.
// A bare year range or company name stays a plain string; anything with
// words in it is a { en, de, it } map.
export const ROLES = [
  {
    period: { en: '2024 — today', de: '2024 — heute', it: '2024 — oggi' },
    title: { en: 'Senior IT Consultant', de: 'Senior IT Consultant', it: 'Senior IT Consultant' },
    company: 'msg for banking AG · Ismaning',
    detail: {
      en: 'Right now: a public-sector client in healthcare, where we replace Excel with a real ' +
        'web app for objection and damage cases. AI is part of the daily work there. Before ' +
        'that: the digital euro showcase for Pioneer Investments, BSI CRM platforms for Techem, ' +
        'and moving the GitLab runners into AWS. And whenever it needs hands, the IFRS 9 ' +
        'regulatory platform at Porsche Bank, which my department looks after.',
      de: 'Im Moment: ein öffentlicher Auftraggeber im Gesundheitswesen, bei dem wir Excel durch ' +
        'eine richtige Webanwendung für Widerspruchs- und Schadensfälle ersetzen. KI gehört dort ' +
        'zur täglichen Arbeit. Davor: die Showcase-Anwendung zum digitalen Euro für Pioneer ' +
        'Investments, BSI-CRM-Plattformen für Techem und der Umzug der GitLab-Runner nach AWS. ' +
        'Und wann immer dort jemand mit anpacken muss, die IFRS-9-Regulatorikplattform bei der ' +
        'Porsche Bank, die meine Abteilung betreut.',
      it: 'Adesso: un committente pubblico nella sanità, dove sostituiamo Excel con una vera ' +
        'applicazione web per ricorsi e danni. Lì l’IA fa parte del lavoro di tutti i giorni. ' +
        'Prima: l’applicazione showcase per l’euro digitale per Pioneer Investments, le ' +
        'piattaforme CRM BSI per Techem e il trasferimento dei GitLab runner su AWS. E ogni volta ' +
        'che serve una mano, la piattaforma regolamentare IFRS 9 per Porsche Bank, di cui si ' +
        'occupa il mio reparto.'
    }
  },
  {
    period: '2021 — 2023',
    title: { en: 'IT Consultant', de: 'IT Consultant', it: 'IT Consultant' },
    company: 'msgGillardonBSM AG · Ismaning',
    detail: {
      en: 'More than 60 AWS microservices at Volkswagen Financial Services. The HEIDI sales ' +
        'portal at BMW Financial Services. And Mobih, an iPhone app that took paper out of ' +
        'maintenance in Porsche\'s production.',
      de: 'Mehr als 60 AWS-Microservices bei Volkswagen Financial Services. Das ' +
        'HEIDI-Vertriebsportal bei BMW Financial Services. Und Mobih, eine iPhone-App, die in ' +
        'der Porsche-Produktion das Papier aus der Instandhaltung geholt hat.',
      it: 'Oltre 60 microservizi AWS per Volkswagen Financial Services. Il portale di vendita ' +
        'HEIDI per BMW Financial Services. E Mobih, un’app per iPhone che ha tolto la carta ' +
        'dalla manutenzione nella produzione Porsche.'
    }
  },
  {
    period: '2020 — 2021',
    title: { en: 'Software Engineer', de: 'Software-Ingenieur', it: 'Software Engineer' },
    company: {
      en: 'Device Insight GmbH (now KUKA Digital) · Munich',
      de: 'Device Insight GmbH (heute KUKA Digital) · München',
      it: 'Device Insight GmbH (oggi KUKA Digital) · Monaco di Baviera'
    },
    detail: {
      en: 'Energy monitoring and reporting for Schwarz IT. A remote service platform for Krones ' +
        'bottling lines, with login through Azure AD and AWS Cognito.',
      de: 'Energiemonitoring und Reporting für Schwarz IT. Eine Remote-Service-Plattform für ' +
        'die Abfüllanlagen von Krones, mit Login über Azure AD und AWS Cognito.',
      it: 'Monitoraggio energetico e reporting per Schwarz IT. Una piattaforma di teleassistenza ' +
        'per le linee di imbottigliamento Krones, con login tramite Azure AD e AWS Cognito.'
    }
  },
  {
    period: '2018 — 2019',
    title: { en: 'DevOps Werkstudent', de: 'DevOps-Werkstudent', it: 'DevOps Werkstudent (studente lavoratore)' },
    company: 'msgGillardon AG',
    detail: {
      en: 'The HEIDI replatforming at BMW Financial Services. Test and defect management, Java EE, ' +
        'and the Jenkins pipelines. Next to it, I was studying maths.',
      de: 'Das HEIDI-Replatforming bei BMW Financial Services. Test- und Defect-Management, ' +
        'Java EE und die Jenkins-Pipelines. Daneben lief mein Mathematikstudium.',
      it: 'Il replatforming di HEIDI per BMW Financial Services. Gestione di test e difetti, ' +
        'Java EE e le pipeline Jenkins. Intanto studiavo matematica.'
    }
  },
  {
    period: '2015 — 2018',
    title: { en: 'Senior Application Developer', de: 'Senior Application Developer', it: 'Senior Application Developer' },
    company: '3Points Software GmbH',
    detail: {
      en: 'Broadcasting rights management for Red Arrow Systems International. And the release ' +
        'system: releases used to be put together by hand, so I automated them with Bamboo ' +
        'and Jira.',
      de: 'Verwaltung von Ausstrahlungsrechten für Red Arrow Systems International. Und das ' +
        'Release-System: Releases wurden vorher von Hand zusammengestellt, also habe ich sie mit ' +
        'Bamboo und Jira automatisiert.',
      it: 'Gestione dei diritti di trasmissione per Red Arrow Systems International. E il sistema ' +
        'di release: prima le release si mettevano insieme a mano, così le ho automatizzate con ' +
        'Bamboo e Jira.'
    }
  },
  {
    period: '2013 — 2015',
    title: { en: 'Junior Application Developer', de: 'Junior Application Developer', it: 'Junior Application Developer' },
    company: '3Points Software GmbH',
    detail: {
      en: 'A rights management system, rebuilt from the ground up in Delphi XE and MS SQL Server. ' +
        'My first job after the apprenticeship there.',
      de: 'Ein System zur Rechteverwaltung, von Grund auf neu gebaut mit Delphi XE und MS SQL ' +
        'Server. Meine erste Stelle nach der Ausbildung dort.',
      it: 'Un sistema di gestione dei diritti, ricostruito da zero in Delphi XE e MS SQL Server. ' +
        'Il mio primo lavoro dopo la formazione professionale fatta lì.'
    }
  }
]
