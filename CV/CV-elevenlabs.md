> Tailored CV for ElevenLabs, "Internal Developer Experience Engineer"
> (https://jobs.ashbyhq.com/ElevenLabs/3de30992-2ee2-442e-9f9d-67955eb1e104). First draft, 2026-12-11,
> from CV/CV.md, the owner's public repos and the history interview. CV/CV.md stays the superset.
> Every `>` line goes before this is sent.
>
> Positioning (owner, 2026-12-11): lead with what the owner built for other engineers and why. Tools only
> where they are part of that story, no keyword lists. Stories and figures stay for the interview: the
> ~200 issues minion-army has taken to merged pull requests are deliberately not in the text.
>
> Facts from the interview that the draft relies on:
> - Private repos may appear as skills, without names, links or subject matter.
> - Healthcare project: the owner does not run the Kubernetes platform. The agent workflows were used by
>   the team for a while, then rebuilt by a colleague.
> - GitLab runners: used by "a couple" of teams. VWFS: operated by the team the owner was in (the "BUS
>   team"). Mobih: the CDK pipeline existed before the owner joined; first project as a senior.
> - Argo CD at BSI: used, already set up. Helm: used, place not remembered.
> - Presentation to the bank IT department at msg, 2026-10-22: the idea behind the plugin marketplace.
> - 3Points: release automation built for the whole company, which was slow to adopt it; it still runs
>   as far as the owner knows. In the Delphi years the owner built their own logging, a data layer with
>   entity storage and a message queue modelled on RabbitMQ.
>
> Open, for the owner:
> - The logging, data layer and message queue are placed under the broadcasting-rights system ("built
>   the framework"). Right project?
> - The healthcare line says the team adopted the agent workflows. Say also that a colleague later
>   rebuilt them, or leave that for the interview?

# Andrea Colarieti Tosti

**Senior Software Engineer · Developer tooling, CI/CD and coding agents**

Munich, Germany · a.colarietitosti@googlemail.com · [github.com/colla69](https://github.com/colla69) ·
[linkedin.com/in/andrea-colarieti](https://www.linkedin.com/in/andrea-colarieti-662032197/)

---

## Profile

Thirteen years of building software, and the part that keeps drawing the work is the part other
engineers stand on. In the Delphi years that meant an own logging, data layer and message queue, built
inside tooling that offered little of either. Then an automated release system that replaced hand-assembled
releases; then pipelines and build infrastructure, including a migration of the company's GitLab runners
into AWS. Since 2026, the same work for coding agents: a loop that takes issues to merged pull requests,
and a set of shared engineering standards that are kept only while a measurement shows they change what
the agents do.

Works in Java and TypeScript professionally, writes own tooling in Python, Node and shell, and picks the
tool that fits the task rather than the familiar one. Holds that good software keeps the cost of watching it
low, and builds it that way. Thirteen years in teams of two to eleven, five as a consultant for Porsche,
BMW Financial Services, Volkswagen Financial Services, Krones and a public-sector client in healthcare.
AWS Certified Solutions Architect – Associate. Native Italian, fluent German and English.

---

## Developer tooling and coding agents

**minion-army** — issue-to-merge loop for Claude Code agents · 2026 – present ·
[github.com/colla69/minion-army](https://github.com/colla69/minion-army)
A working loop on the owner's machine that takes GitHub issues to merged pull requests in every
repository that opts in. A worker agent writes the change and its tests and waits for CI; a separate
review agent, in a new session, approves the exact commit it read; a fix agent answers requested changes;
the script merges to `dev` and promotes releases with a version tag. Built around its guards: agents
cannot merge their own work or change the rules that check them, each run has a tool list and a budget,
loops end after a fixed number of rounds and come back to a person. In use on the owner's private
projects and still being improved.
**Stack:** Bash, systemd, git worktrees, GitHub CLI and labels, Claude Code, a ~1,000-line loop test

**personal-claude-plugin-marketplace** — shared standards for coding agents · 2026 – present ·
[github.com/colla69/personal-claude-plugin-marketplace](https://github.com/colla69/personal-claude-plugin-marketplace)
Engineering standards written once and installed into every project as Claude Code plugins. Each rule
comes with test tasks run with and without it, graded, and stored; a rule stays only while it measurably
changes the result. Corrections made in any project come back as issues and return to every project as
a measured change. The idea was first presented inside msg for banking in 10/2026.
**Stack:** Node.js, Claude Code plugins and skills, model-graded evals

**makeMyTaxes** — an application built end to end by agents · 2026 ·
[github.com/colla69/makeMyTaxes](https://github.com/colla69/makeMyTaxes)
A local app for German income tax returns, developed through the loop above: a Playwright test for every
feature a user can see, CI, and a commit hook that stops personal data and secrets.
**Stack:** Java 25, Spring Boot, htmx, encrypted SQLite, Playwright

Also built for personal use, in use and still being improved: Python tooling that restricts what an
agent may run (PreToolUse hooks with their own tests, keeping reviewing agents read-only), and a
full-text and graph search index over a document archive (SQLite FTS5). Earlier: PlayCryptoWithAI,
a trading bot developed by eleven specialised agents whose rules come from real incidents.

---

## Professional Experience

### msg for banking AG — Ismaning · Senior IT Consultant · 2024 – present

**GitLab runner migration to AWS** — internal · 05/2024 – 07/2024 · sole engineer
Moved the company's GitLab build agents into AWS against a fixed cut-over date while the teams that
built on them kept working. Aligned the setup with corporate security and compliance standards, and left
a reusable Terraform template for the runners after it.
**Stack:** Terraform, EKS, VPC, VPN, Route 53

**IFRS 9 regulatory platform** — Porsche Bank · 01/2024 – present · team of 3
Owns the pipelines and DevOps processes, including their move into AWS, alongside the modernisation of a
long-lived Java EE codebase.
**Stack:** Java EE, Hibernate, WildFly, GitLab CI, SonarQube

**Objections and damages case platform** — public-sector client in healthcare · 08/2025 – present ·
team of 4
Replacing Excel-based processes with a web application running on Kubernetes. Built agentic workflows for
the team's recurring engineering work, which the team took up, and coaches two junior developers on
Copilot and agent-assisted development.
**Stack:** Java, Spring Boot, Vue 3, TypeScript, Kubernetes, GitHub Copilot

**Digital euro showcase** — Pioneer Investments · 01/2025 – 05/2025 · team of 6
Requirements with the business department, process design and documentation, and responsibility for two
junior developers: code reviews, pairing, splitting the work.
**Stack:** TypeScript, React, Express, Prisma, PostgreSQL, Docker, Jest, Cypress

**BSI CRM customer platforms** — BSI, end customer Techem · 06/2025 – 07/2025
Maintenance, platform updates and feature work, deployed through Argo CD.
**Stack:** Java, Spring, Oracle, Angular, Argo CD

### msgGillardonBSM AG — Ismaning · IT Consultant · 06/2021 – 2023

**Microservice platform for financing products** — Volkswagen Financial Services · 2023 · team of 6
Part of the team that operated and deployed more than 60 AWS backend microservices; migrated legacy
services and designed new ones.
**Stack:** TypeScript, Java, NestJS, Concourse CI, AWS Fargate, K6 load testing

**HEIDI sales portal** — BMW Financial Services · 2022 · team of 11
Feature work, production log analysis and maintenance of the Jenkins pipelines.

**Mobih maintenance app** — Porsche AG · 2021 – 2022 · team of 6
First project as a senior: features and tests, cloud deployment through AWS CDK, and mentoring of junior
developers on the client side.

### Device Insight GmbH (now KUKA Digital) — Munich · Software Engineer · 2020 – 2021
IoT platforms for Schwarz IT and Krones: Java and Spring backends, Azure AD / SAML and AWS Cognito
logins, GitLab CI. Helped introduce Scrum.

### msgGillardon AG · DevOps working student · 2018 – 2019
HEIDI replatforming for BMW Financial Services: Jenkins pipelines, Flyway schema evolution, test and
defect management.

### 3Points Software GmbH · Junior to Senior Application Developer · 2013 – 2018

**Release automation** — internal · 2016 – 2017
Releases were assembled by hand and came with recurring errors and hotfixes. Designed and built a
delivery system in Bamboo and Jira that branched, recombined and packaged releases on its own, built for
the whole company.
**Stack:** Bamboo configuration as code (Groovy DSL), Jira, shell, PowerShell

**Broadcasting rights management system** — Red Arrow International · 2013 – 2018 · team of 2
Ground-up rebuild in Delphi. Built the framework underneath it, including its own logging, a data layer
with entity storage and a message queue modelled on RabbitMQ, and the revenue and invoicing modules with
an SAP interface.
**Stack:** Delphi XE, MS SQL Server

---

## Skills

Java, TypeScript, Python, Node.js, shell · Spring Boot, NestJS, React, Vue, Angular · AWS, Terraform, CDK ·
Docker, Kubernetes, Helm, Argo CD · GitLab CI, Jenkins, Bamboo, Concourse · Claude Code agents, plugins,
hooks and evals; GitHub Copilot

## Education, certification, languages

Fachinformatiker für Anwendungsentwicklung (IHK), 2013 · AWS Certified Solutions Architect – Associate,
valid until 04/2029 · Italian native, German and English fluent
