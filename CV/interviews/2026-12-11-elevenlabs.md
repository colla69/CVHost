# History interview, 2026-12-11: ElevenLabs application

The record of a cloud session (Claude Code) between the owner and Claude, saved at the owner's request
("save this whole conversation … especially the interview"). It feeds `CV/CV-elevenlabs.md`. The owner's
words are quoted verbatim; Claude's turns are condensed to what was asked and concluded.

Left out on purpose, because this repo is public:
- one remark about the current employer's clients, in round 1, answer 5;
- what the private repositories are about. They appear only as unnamed skills, which is the owner's rule.

The session began as the scheduled job-scout sweep `2026-12-11T0111Z`, committed as `fa15d48` (one
shortlisted, Taskdesk). Everything below came after it.

## The job

ElevenLabs, Internal Developer Experience Engineer:
https://jobs.ashbyhq.com/ElevenLabs/3de30992-2ee2-442e-9f9d-67955eb1e104 (read via the Ashby posting
API). A team of four that owns CI, releases, local dev tooling, the services platform and cloud coding
agents for 100+ engineers, moving from a monolith release to per-service releases. Asks for: a strong
backend (Python ideal; Go, TypeScript welcome), Kubernetes, Terraform, CI/CD, rolling out changes across
teams you don't manage, enabling work, ownership and written communication. Bonus: Helm or Argo CD, GCP,
monorepo tooling, observability, tools for coding agents. "Remote, can be executed globally", but the
location list (London, Dublin, Croatia, Spain, Hungary, Switzerland, Poland, Czechia) doesn't name Germany,
and no salary is given.

## The conversation

**Owner:** "ok honestly i really like the elevenlabs job .. i would like to write to them .. how do you
think my cv is in regard to that job? should we make it more fine tuned to the job ? no lies.. everything
from the real me .. what do you think? also if you decide to look at my repositories .. not all of them
are public so get access yourself or ask .. arhatship is a good test"

**Claude:** Good fit, wrong order. Proposed a separate `CV/CV-elevenlabs.md`, leaving `CV.md` as it is.
- Strong: enabling work (3Points release automation, the GitLab runner migration, the Porsche Bank
  pipelines); Kubernetes, Terraform, CI/CD; tools for coding agents.
- Medium: rolling out across teams; the CV doesn't show adoption.
- Weak: Python, which appears professionally only in 2018.
- Gaps on the CV: GCP, Helm/Argo CD, monorepo tooling, observability.
- arhatship (private) is about 7,800 lines of stdlib Python: a search index (SQLite FTS5 plus a graph),
  CLI tools, tests, a git hook, agents and skills, and a hook that restricts what one agent may run.
- Caveats: Germany isn't on the location list; competing against people who write Python every day.

**Owner:** "if you see arhatship then you have full access .."

**Owner:** "there is more in my github that is probably more fitting"

**Claude:** Read minion-army, personal-claude-plugin-marketplace, makeMyTaxes, PcHelper and arhatship.
- **minion-army** (public): Claude agents take GitHub issues to merged pull requests. Worker, separate
  review agent approving the exact commit it read, fix agent, merge to `dev`, release promotion with tags.
  Guards: agents can't merge or change the rules that check them; 10-round limit; per-run budgets and
  slots. About 1,000 lines of loop tests. The closest thing to the ElevenLabs job.
- **personal-claude-plugin-marketplace** (public): shared engineering standards as Claude Code plugins;
  a rule stays only while evals (with and without the skill, model-graded, stored) show it changes the
  result; corrections come back from projects as issues.
- **makeMyTaxes** (public): Java 25 / Spring Boot app built end to end by agents, a Playwright test per
  visible feature, CI, a commit hook against personal data and secrets.
- **PcHelper**, **arhatship** (private): tested Python PreToolUse hooks that keep agents read-only; the
  Python search index. The only Python evidence.
- Asked: (1) adoption across teams you didn't manage? (2) how many PRs has minion-army merged? (3) may
  private repos be mentioned? (4) Helm, Argo CD, monitoring?

**Owner:**
> 1 yes , and there is only push back if youu don't talk to people .. this question is stupid
> 2 roughly 200 for now.. but its all private unreleased software
> 3 private repos can be listed in the form of skills .. to say "i did build something like that before ,
> and for personal use" and have been using it and making it better aquiring experience
> 4 helm yes.. dont remember when or where .. BSI had ARGO CD ,, monitoring tools yes a lot .. i do a lot
> of dev ops .. do you think that is possible blindly?
>
> i am starting to think you dont understand me or my history ..
>
> later you should grill me to get a better picture ..

**Claude:** Agreed it had read the owner only through the CV, and that the CV doesn't show the DevOps
work. Offered an interview, one employer per round.

**Owner:** "i am not sure if everything should be said.. as a person i like to keep a shroud of mistery ..
people like to imagine things greater as they actually are if you let them :D"

**Claude:** Suggested the tool names on the CV, the stories for the interview, because a keyword filter
imagines nothing.

**Owner:** "writing all known technology is impossible .. if this is the case "Neither of them imagines
anything. If "Argo CD" or "Helm" isn't written down, they assume you don't have it." then they have stupid
people working there and i don't need to work there .."

**Owner:** "i know about 5 to 10 alternative tools for each task that development has to offer .. does
that not suffice? i eat tools like that for breakfast .. and the job itself about creating such tools ..
you are thinking i a badly created context box , you keep contradicting yourself for me"

**Claude:** Settled on one position: for a tool-building job, the story is what the owner built for
other engineers. The CV leads with that, and tools come in only where they're part of the story. No
list to tick boxes.

**Owner:** "ok"

### Round 1: msg for banking (2024 – now)

Questions: (1) what part of the healthcare project's Kubernetes platform is the owner's? (2) did the
agent workflows built for that team get used? (3) who used the migrated GitLab runners? (4) which
monitoring tools? (5) anything at msg the CV leaves out?

**Owner:**
> 1 none actually
> 2 for some time than somebody rebuilt it
> 3 a couple
> 4 all but dynatrace
> 5 not really .. [remark about the job left out]

**Owner:** "5 actually i did one good presentation. out of that idea the marketplace was born"

**Owner:** "presentation was on the 22.10 .. nothing came out of it .. yet"

### Round 2: msgGillardon (2021–2023)

Questions: (1) who was the presentation for? (2) VWFS: did the owner operate the 60+ microservices?
(3) Porsche Mobih: did the owner build the CDK pipeline? (4) which project used monitoring most?

**Owner:**
> 1 the it bank department
> 2 me and others in a team .. we were called the BUS team
> 3 no not me .. someone before me .. it was my first project as a senior btw
> 4 projects dont use monitoring ^^ do they.. they offer monitoring possibilities.. good software makes
> monitoring effort low

**Claude:** The master CV's Mobih line ("ran cloud deployment through infrastructure-as-code") still
holds; the tailored version mustn't suggest the owner built the pipeline.

### Round 3: BSI, Pioneer, 3Points

Questions: (1) BSI: deployed through Argo CD, or set it up? (2) Pioneer: how did the owner work with the
two juniors (reviews, pairing, splitting the work)? (3) 3Points: who used the release automation, and
did it outlive the owner's time there? (4) any observability built in by hand?

**Owner:**
> 1 dont really remember .. i used it .. it was already set up ..
> 2 yes all the listed
> 3 the whole company should have used it .. but they are not prone to change :D
> 4 yes a lot of time .. you know .. when i started programming.. it was more about that kind of
> observability within bad tools than anything else.... pepperridge farm remembers

**Claude:** Asked for one concrete example from the Delphi years.

**Owner:** "what i built still works as far as i know .. own logging .. own data layers with entity
storage.. a copy of rabbit mq"

## What the draft does with it

`CV/CV-elevenlabs.md`, first draft 2026-12-11:
- Headline "Senior Software Engineer · Developer tooling, CI/CD and coding agents"; the profile follows
  one thread, the part other engineers stand on (Delphi framework, release automation, runner migration,
  agent infrastructure).
- "Developer tooling and coding agents" comes before the work history: minion-army, the marketplace,
  makeMyTaxes, the private tools as unnamed skills, PlayCryptoWithAI in one line.
- Left out: the ~200 PRs (kept for the interview), address and phone, tool lists, the licence portal.

## Still open

- Are the logging, data layer and message queue part of the broadcasting-rights system's framework?
- Healthcare: say that a colleague rebuilt the agent workflows, or keep it for the interview?
- Where Helm was used.
- How far adoption of the 3Points release automation got.
- Next: a short cover note, possibly a German version, and asking ElevenLabs early whether Germany is
  possible.
