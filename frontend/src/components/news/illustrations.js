// Hand-drawn covers for the Notes cards, one per post id, each showing what the post tells. The same
// rules as projectInfos/illustrations.js: SVG markup for a 320×180 viewBox, written by hand in this repo
// (so CoverArt.vue may render it with v-html), colours from the classes in CoverArt.vue, no text. A note
// card is 16:9, so nothing is cropped. A post without a drawing keeps the generated dot network.
export const NOTE_ILLUSTRATIONS = {
  // I am proud to announce to you the News!: a ticker that keeps you posted.
  1: `
    <rect class="paper" x="70" y="40" width="120" height="100" rx="6"/>
    <rect class="soft" x="84" y="54" width="92" height="26" rx="3"/>
    <path class="muted-line" d="M84 94h92M84 106h92M84 118h60"/>
    <path class="accent" d="M206 76l40-22v72l-40-22z"/>
    <rect class="hot" x="196" y="76" width="12" height="28" rx="3"/>
    <path class="accent-line" d="M256 70c8 6 8 34 0 40M266 62c14 10 14 46 0 56"/>
  `,
  // A new start, who let the snakes out!?: a snake that answers to the voice.
  2: `
    <path class="accent-line" style="stroke-width:10;stroke-linecap:round" d="M70 130c20 0 20-40 40-40s20 40 40 40 20-40 40-40"/>
    <circle class="accent" cx="198" cy="88" r="12"/>
    <circle class="paper" cx="202" cy="85" r="3"/>
    <path class="hot-line" d="M210 90l10 2m-10-2l10-4"/>
    <rect class="paper" x="236" y="54" width="20" height="36" rx="10"/>
    <path class="ink-line" d="M228 78a18 18 0 0 0 36 0M246 96v12M236 108h20"/>
  `,
  // Hey Mycroft, turn up the volume!: a speaker turned up, one bar after the other.
  3: `
    <path class="paper" d="M80 76h22l30-24v76l-30-24H80z"/>
    <path class="accent-line" d="M146 74c8 8 8 24 0 32M158 64c14 14 14 38 0 52M170 54c20 20 20 52 0 72"/>
    <g class="accent"><rect x="200" y="112" width="12" height="16" rx="2"/><rect x="218" y="98" width="12" height="30" rx="2"/>
      <rect x="236" y="84" width="12" height="44" rx="2"/></g>
    <rect class="hot" x="254" y="68" width="12" height="60" rx="2"/>
  `,
  // New skill unlocked! Wordpress administration: a new blog moves in beside this site.
  4: `
    <rect class="paper" x="60" y="40" width="130" height="100" rx="6"/>
    <path class="ink-line" d="M60 56h130"/>
    <g class="hot"><circle cx="70" cy="48" r="3"/><circle cx="80" cy="48" r="3"/></g>
    <rect class="soft" x="72" y="66" width="44" height="34" rx="3"/>
    <path class="muted-line" d="M126 70h50M126 82h50M126 94h34M72 112h104M72 124h80"/>
    <rect class="paper" x="214" y="60" width="50" height="76" rx="4"/>
    <path class="muted-line" d="M222 78h34M222 96h34M222 114h34"/>
    <g class="accent"><circle cx="254" cy="78" r="3"/><circle cx="254" cy="96" r="3"/><circle cx="254" cy="114" r="3"/></g>
  `,
  // I am not that bad ..: three exams, three cleared.
  5: `
    <g class="paper"><rect x="64" y="46" width="52" height="68" rx="4"/><rect x="134" y="46" width="52" height="68" rx="4"/>
      <rect x="204" y="46" width="52" height="68" rx="4"/></g>
    <path class="muted-line" d="M74 62h32M74 74h24M144 62h32M144 74h24M214 62h32M214 74h24"/>
    <g class="accent"><circle cx="90" cy="128" r="12"/><circle cx="160" cy="128" r="12"/><circle cx="230" cy="128" r="12"/></g>
    <path class="paper-line" d="M84 128l4 4 8-8M154 128l4 4 8-8M224 128l4 4 8-8"/>
    <path class="hot" d="M278 58l4 8 8 1-6 6 2 8-8-4-8 4 2-8-6-6 8-1z"/>
  `,
  // The new plan is on fire!: a server of my own, four cores, warmed up and ready.
  7: `
    <rect class="paper" x="100" y="70" width="120" height="74" rx="6"/>
    <path class="ink-line" d="M100 100h120M100 122h120"/>
    <g class="accent"><rect x="112" y="80" width="12" height="12" rx="2"/><rect x="130" y="80" width="12" height="12" rx="2"/>
      <rect x="148" y="80" width="12" height="12" rx="2"/><rect x="166" y="80" width="12" height="12" rx="2"/></g>
    <circle class="hot" cx="206" cy="111" r="3"/><circle class="hot" cx="206" cy="133" r="3"/>
    <path class="hot" d="M160 64c-16 0-22-14-14-26 2 8 8 10 10 6-4-10 4-18 12-22-2 10 8 14 8 26 0 10-8 16-16 16z"/>
  `,
  // Announcement! the new docker system is online!: media, cloud storage, office and admin, all running.
  8: `
    <circle class="accent" cx="160" cy="90" r="16"/>
    <path class="accent-line" d="M146 80l-40-24M174 80l40-24M146 100l-40 24M174 100l40 24"/>
    <rect class="paper" x="70" y="34" width="44" height="34" rx="5"/><path class="hot" d="M86 42l12 9-12 9z"/>
    <rect class="paper" x="206" y="34" width="44" height="34" rx="5"/><path class="soft" d="M216 60a7 7 0 0 1 2-13 10 10 0 0 1 19 0 7 7 0 0 1 2 13z"/>
    <rect class="paper" x="70" y="112" width="44" height="34" rx="5"/><path class="muted-line" d="M80 122h24M80 130h24M80 138h16"/>
    <rect class="paper" x="206" y="112" width="44" height="34" rx="5"/>
    <g class="soft"><rect x="214" y="128" width="6" height="12"/><rect x="224" y="122" width="6" height="18"/><rect x="234" y="118" width="6" height="22"/></g>
  `,
  // Release: localMusicPlayerSkill for Mycroft AI!: ask for a song and it plays.
  9: `
    <path class="paper" d="M60 50h110a8 8 0 0 1 8 8v44a8 8 0 0 1-8 8H96l-18 16v-16H60a8 8 0 0 1-8-8V58a8 8 0 0 1 8-8z"/>
    <path class="muted-line" d="M70 70h84M70 86h60"/>
    <path class="accent-line" d="M222 54v58M256 46v58M222 54l34-8M222 66l34-8"/>
    <circle class="accent" cx="212" cy="114" r="10"/>
    <circle class="hot" cx="246" cy="106" r="10"/>
  `,
  // Django unchained: a broken chain, and a web page of useful links.
  11: `
    <rect class="paper" x="54" y="70" width="44" height="22" rx="11"/>
    <rect class="paper" x="88" y="70" width="44" height="22" rx="11" transform="rotate(-24 110 81)"/>
    <path class="hot-line" d="M140 56l6 8M148 50l2 10M136 64l10 2"/>
    <rect class="paper" x="152" y="92" width="44" height="22" rx="11" transform="rotate(18 174 103)"/>
    <rect class="paper" x="214" y="44" width="66" height="92" rx="5"/>
    <path class="ink-line" d="M214 58h66"/>
    <path class="accent-line" d="M224 72h42M224 88h34M224 104h42M224 120h26"/>
  `,
  // The Walking web: a little crawler bot, walking the web.
  12: `
    <g class="muted-line"><path d="M160 90L60 30M160 90L260 30M160 90L40 120M160 90L280 120M160 90V170"/>
      <path d="M120 66l-28 30 50 30 52-4 24-36-30-30z"/><path d="M140 78l-18 16 30 18 30-2 12-20-18-18z"/></g>
    <rect class="bot" x="196" y="104" width="40" height="30" rx="8"/>
    <g class="eyes"><circle cx="208" cy="118" r="4"/><circle cx="224" cy="118" r="4"/></g>
    <path class="ink-line" d="M204 134l-6 12M216 134v12M228 134l6 12"/>
    <circle class="accent" cx="160" cy="90" r="5"/><circle class="hot" cx="92" cy="96" r="4"/>
  `,
  // Plex Media Player Alpha release: say the word and the film starts.
  13: `
    <rect class="paper" x="100" y="40" width="140" height="88" rx="6"/>
    <path class="accent" d="M156 66l34 18-34 18z"/>
    <path class="ink-line" d="M150 128v14M190 128v14M136 142h68"/>
    <rect class="paper" x="56" y="70" width="16" height="30" rx="8"/>
    <path class="ink-line" d="M50 90a14 14 0 0 0 28 0M64 104v10"/>
    <path class="hot-line" d="M82 78c4 4 4 12 0 16M90 72c8 8 8 20 0 28"/>
  `,
  // I am helping!: a new face on the contributors page.
  14: `
    <rect class="paper" x="70" y="36" width="180" height="110" rx="6"/>
    <g class="soft"><circle cx="104" cy="74" r="14"/><circle cx="144" cy="74" r="14"/><circle cx="184" cy="74" r="14"/>
      <circle cx="104" cy="114" r="14"/><circle cx="144" cy="114" r="14"/></g>
    <circle class="accent" cx="184" cy="114" r="14"/>
    <circle class="hot" cx="224" cy="74" r="10"/>
    <path class="paper-line" d="M219 74h10M224 69v10"/>
  `,
  // Let's begin a new adventure: a first day, a path up the hill, a flag at the top.
  15: `
    <path class="soft" d="M40 150l70-80 40 40 40-60 90 100z"/>
    <path class="accent-line dashed" d="M60 150c30-10 40-30 80-30s40-50 50-60"/>
    <path class="ink-line" d="M190 50V22"/>
    <path class="hot" d="M190 22h24l-6 8 6 8h-24z"/>
    <circle class="accent" cx="60" cy="150" r="6"/>
  `,
  // New class unlocked: consultant: paper out, iPhone in, on the production line.
  16: `
    <rect class="paper" x="56" y="44" width="70" height="90" rx="4"/>
    <path class="muted-line" d="M66 62h50M66 78h50M66 94h50M66 110h30"/>
    <path class="hot-line" d="M60 48l62 82M122 48l-62 82"/>
    <path class="accent-line" d="M140 90h36M168 82l8 8-8 8"/>
    <rect class="paper" x="196" y="34" width="62" height="112" rx="10"/>
    <g class="accent"><circle cx="212" cy="62" r="5"/><circle cx="212" cy="86" r="5"/><circle cx="212" cy="110" r="5"/></g>
    <path class="muted-line" d="M224 62h24M224 86h24M224 110h18"/>
    <path class="ink-line" d="M218 134h18"/>
  `,
  // I am the architect: a blueprint, and the exam passed.
  17: `
    <rect class="soft" x="60" y="36" width="160" height="110" rx="4"/>
    <path class="accent-line dashed" d="M60 66h160M60 96h160M60 126h160M100 36v110M140 36v110M180 36v110"/>
    <path class="ink-line" d="M90 126V84l50-30 50 30v42zM126 126v-24h28v24"/>
    <circle class="accent" cx="236" cy="126" r="20"/>
    <path class="paper-line" d="M226 126l7 7 13-13"/>
    <path class="hot" d="M226 144l-6 20 16-8 16 8-6-20z"/>
  `,
  // Sixty microservices and counting: sixty small services, all mine to deploy and run.
  18: `
    <g class="soft"><rect x="70" y="48" width="9" height="9" rx="2"/><rect x="85" y="48" width="9" height="9" rx="2"/><rect x="100" y="48" width="9" height="9" rx="2"/><rect x="115" y="48" width="9" height="9" rx="2"/><rect x="130" y="48" width="9" height="9" rx="2"/><rect x="145" y="48" width="9" height="9" rx="2"/><rect x="160" y="48" width="9" height="9" rx="2"/><rect x="175" y="48" width="9" height="9" rx="2"/><rect x="190" y="48" width="9" height="9" rx="2"/><rect x="205" y="48" width="9" height="9" rx="2"/><rect x="220" y="48" width="9" height="9" rx="2"/><rect x="235" y="48" width="9" height="9" rx="2"/><rect x="70" y="64" width="9" height="9" rx="2"/><rect x="85" y="64" width="9" height="9" rx="2"/><rect x="100" y="64" width="9" height="9" rx="2"/><rect x="115" y="64" width="9" height="9" rx="2"/><rect x="130" y="64" width="9" height="9" rx="2"/><rect x="145" y="64" width="9" height="9" rx="2"/><rect x="160" y="64" width="9" height="9" rx="2"/><rect x="175" y="64" width="9" height="9" rx="2"/><rect x="190" y="64" width="9" height="9" rx="2"/><rect x="205" y="64" width="9" height="9" rx="2"/><rect x="220" y="64" width="9" height="9" rx="2"/><rect x="235" y="64" width="9" height="9" rx="2"/><rect x="70" y="80" width="9" height="9" rx="2"/><rect x="85" y="80" width="9" height="9" rx="2"/><rect x="100" y="80" width="9" height="9" rx="2"/><rect x="115" y="80" width="9" height="9" rx="2"/><rect x="130" y="80" width="9" height="9" rx="2"/><rect x="145" y="80" width="9" height="9" rx="2"/><rect x="160" y="80" width="9" height="9" rx="2"/><rect x="175" y="80" width="9" height="9" rx="2"/><rect x="190" y="80" width="9" height="9" rx="2"/><rect x="205" y="80" width="9" height="9" rx="2"/><rect x="220" y="80" width="9" height="9" rx="2"/><rect x="235" y="80" width="9" height="9" rx="2"/><rect x="70" y="96" width="9" height="9" rx="2"/><rect x="85" y="96" width="9" height="9" rx="2"/><rect x="100" y="96" width="9" height="9" rx="2"/><rect x="115" y="96" width="9" height="9" rx="2"/><rect x="130" y="96" width="9" height="9" rx="2"/><rect x="145" y="96" width="9" height="9" rx="2"/><rect x="160" y="96" width="9" height="9" rx="2"/><rect x="175" y="96" width="9" height="9" rx="2"/><rect x="190" y="96" width="9" height="9" rx="2"/><rect x="205" y="96" width="9" height="9" rx="2"/><rect x="220" y="96" width="9" height="9" rx="2"/><rect x="235" y="96" width="9" height="9" rx="2"/><rect x="70" y="112" width="9" height="9" rx="2"/><rect x="85" y="112" width="9" height="9" rx="2"/><rect x="100" y="112" width="9" height="9" rx="2"/><rect x="115" y="112" width="9" height="9" rx="2"/><rect x="130" y="112" width="9" height="9" rx="2"/><rect x="145" y="112" width="9" height="9" rx="2"/><rect x="160" y="112" width="9" height="9" rx="2"/><rect x="175" y="112" width="9" height="9" rx="2"/><rect x="190" y="112" width="9" height="9" rx="2"/><rect x="205" y="112" width="9" height="9" rx="2"/><rect x="220" y="112" width="9" height="9" rx="2"/><rect x="235" y="112" width="9" height="9" rx="2"/></g>
    <g class="accent"><rect x="70" y="48" width="9" height="9" rx="2"/><rect x="160" y="80" width="9" height="9" rx="2"/>
      <rect x="235" y="112" width="9" height="9" rx="2"/></g>
    <path class="accent-line" d="M60 140h200"/>
    <circle class="hot" cx="262" cy="140" r="6"/>
  `,
  // Same desk, new name on the door: the old nameplate comes off, the new one goes up.
  19: `
    <rect class="paper" x="110" y="28" width="100" height="140" rx="4"/>
    <circle class="ink-line" cx="194" cy="100" r="5"/>
    <rect class="accent" x="126" y="52" width="68" height="20" rx="3"/>
    <path class="paper-line" d="M134 62h52"/>
    <rect class="paper dashed" x="226" y="94" width="68" height="20" rx="3" transform="rotate(14 260 104)"/>
    <path class="hot-line" d="M232 98l56 14"/>
    <path class="muted-line" d="M40 168h240"/>
  `,
  // Paying with a euro that does not exist yet: a euro still drawn in dashes, a phone that pays with it.
  21: `
    <circle class="soft dashed" cx="110" cy="90" r="46"/>
    <path class="accent-line" d="M128 66a28 28 0 1 0 0 48M78 82h34M78 98h34"/>
    <path class="accent-line dashed" d="M166 90h30"/>
    <rect class="paper" x="208" y="40" width="58" height="104" rx="10"/>
    <rect class="soft" x="218" y="56" width="38" height="44" rx="3"/>
    <rect class="hot" x="218" y="112" width="38" height="14" rx="7"/>
  `,
  // Out of Excel, into production: a spreadsheet becomes a real web app.
  22: `
    <rect class="paper" x="46" y="44" width="100" height="92" rx="4"/>
    <path class="muted-line" d="M46 64h100M46 82h100M46 100h100M46 118h100M76 44v92M106 44v92"/>
    <rect class="hot" x="76" y="82" width="30" height="18"/>
    <path class="accent-line" d="M156 90h26M174 82l8 8-8 8"/>
    <rect class="paper" x="192" y="44" width="90" height="92" rx="6"/>
    <path class="ink-line" d="M192 60h90"/>
    <rect class="soft" x="202" y="70" width="70" height="14" rx="3"/><rect class="soft" x="202" y="90" width="70" height="14" rx="3"/>
    <rect class="accent" x="232" y="114" width="40" height="12" rx="6"/>
  `,
  // Still the architect: the same badge, renewed.
  23: `
    <path class="accent-line" d="M108 90a52 52 0 0 1 92-34M212 90a52 52 0 0 1-92 34"/>
    <path class="accent-line" d="M196 42l6 14-15 2M124 138l-6-14 15-2"/>
    <circle class="accent" cx="160" cy="90" r="30"/>
    <circle class="paper" cx="160" cy="90" r="20"/>
    <path class="hot" d="M160 76l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z"/>
  `,
  // Same story, told properly this time: the CV and the site, line for line the same.
  24: `
    <rect class="paper" x="60" y="34" width="80" height="110" rx="4"/>
    <path class="muted-line" d="M72 52h56M72 68h56M72 84h40M72 100h56M72 116h30"/>
    <rect class="paper" x="180" y="34" width="90" height="110" rx="6"/>
    <path class="ink-line" d="M180 48h90"/>
    <path class="muted-line" d="M192 60h66M192 76h66M192 92h46M192 108h66M192 124h36"/>
    <path class="accent-line dashed" d="M132 68h56M116 92h70M106 116h80"/>
    <g class="accent"><rect x="146" y="58" width="16" height="4" rx="2"/><rect x="146" y="66" width="16" height="4" rx="2"/></g>
  `,
  // The digital euro strikes back: back to the digital euro for a second round.
  26: `
    <circle class="accent" cx="160" cy="90" r="38"/>
    <path class="paper-line" d="M176 70a24 24 0 1 0 0 40M130 84h30M130 98h30"/>
    <path class="hot-line" d="M98 60a72 72 0 0 1 124-6M222 120a72 72 0 0 1-124 6"/>
    <path class="hot-line" d="M216 40l6 14-14 2M104 140l-6-14 14-2"/>
  `,
  // Every project should start from what the last one learned: one shelf of standards, reused by every repo.
  27: `
    <rect class="paper" x="120" y="34" width="80" height="54" rx="6"/>
    <g class="accent"><rect x="132" y="46" width="14" height="30" rx="2"/><rect x="150" y="46" width="14" height="30" rx="2"/></g>
    <rect class="hot" x="168" y="46" width="14" height="30" rx="2"/>
    <path class="accent-line" d="M140 88l-56 40M160 88v40M180 88l56 40"/>
    <g class="soft"><rect x="56" y="128" width="56" height="30" rx="4"/><rect x="132" y="128" width="56" height="30" rx="4"/>
      <rect x="208" y="128" width="56" height="30" rx="4"/></g>
  `,
  // New skill unlocked: benchmarking: with the skill and without it, side by side.
  28: `
    <path class="ink-line" d="M160 40v100M120 150h80M90 60h140"/>
    <path class="muted-line" d="M100 60l-20 40M100 60l20 40M220 60l-20 40M220 60l20 40"/>
    <path class="soft" d="M74 100h52a26 14 0 0 1-52 0z"/>
    <path class="accent" d="M194 100h52a26 14 0 0 1-52 0z"/>
    <g class="accent"><rect x="206" y="80" width="10" height="20"/><rect x="220" y="72" width="10" height="28"/></g>
    <rect class="hot" x="94" y="86" width="10" height="14"/>
  `,
  // makeMyTaxes: from issue to merge, with agents: a tax form, filled in by an agent.
  29: `
    <rect class="paper" x="70" y="30" width="110" height="130" rx="4"/>
    <g class="paper"><rect x="82" y="48" width="12" height="12" rx="2"/><rect x="82" y="72" width="12" height="12" rx="2"/>
      <rect x="82" y="96" width="12" height="12" rx="2"/></g>
    <path class="accent-line" d="M84 54l4 4 6-8M84 78l4 4 6-8"/>
    <path class="muted-line" d="M102 54h62M102 78h62M102 102h62M82 128h82"/>
    <rect class="bot" x="200" y="80" width="46" height="36" rx="9"/>
    <g class="eyes"><circle cx="214" cy="98" r="4"/><circle cx="232" cy="98" r="4"/></g>
    <path class="ink-line" d="M223 80v-10"/><circle class="hot" cx="223" cy="66" r="4"/>
    <path class="accent-line" d="M200 104l-32-2"/>
  `,
  // A little help for my friends: a page too wide for a phone, rebuilt to fit one.
  30: `
    <rect class="paper" x="30" y="50" width="150" height="80" rx="4"/>
    <path class="muted-line" d="M40 66h130M40 80h130M40 94h90"/>
    <rect class="hot-line dashed" x="70" y="40" width="44" height="100" rx="8"/>
    <path class="accent-line" d="M188 90h22M202 82l8 8-8 8"/>
    <rect class="paper" x="222" y="36" width="56" height="108" rx="10"/>
    <rect class="soft" x="232" y="52" width="36" height="20" rx="2"/>
    <path class="accent-line" d="M232 84h36M232 98h36M232 112h24"/>
  `,
  // Smash all the keys!: a keyboard, and every key throws something across the screen.
  31: `
    <rect class="paper" x="60" y="104" width="200" height="56" rx="6"/>
    <g class="soft"><rect x="72" y="114" width="20" height="14" rx="2"/><rect x="98" y="114" width="20" height="14" rx="2"/>
      <rect x="124" y="114" width="20" height="14" rx="2"/><rect x="176" y="114" width="20" height="14" rx="2"/>
      <rect x="202" y="114" width="20" height="14" rx="2"/><rect x="228" y="114" width="20" height="14" rx="2"/>
      <rect x="98" y="136" width="124" height="14" rx="2"/></g>
    <rect class="accent" x="150" y="114" width="20" height="14" rx="2"/>
    <path class="hot" d="M160 30l8 22 22-4-16 16 14 18-22-6-6 22-6-22-22 6 14-18-16-16 22 4z"/>
    <g class="accent"><circle cx="90" cy="50" r="6"/><circle cx="236" cy="44" r="8"/></g><circle class="hot" cx="250" cy="82" r="4"/>
    <path class="accent-line" d="M100 76c6-10 14-10 20 0"/>
  `,
  // I am moving soon!: the servers packed into a moving box, bound for docker containers.
  6: `
    <path class="soft" d="M50 92h96v62H50z"/>
    <path class="ink-line" d="M50 92l-10-18h96l10 18M146 92l14-18"/>
    <rect class="paper" x="66" y="48" width="64" height="58" rx="4"/>
    <path class="muted-line" d="M74 62h40M74 76h40M74 90h40"/>
    <g class="hot"><circle cx="122" cy="62" r="3"/><circle cx="122" cy="76" r="3"/><circle cx="122" cy="90" r="3"/></g>
    <path class="soft" d="M50 106h96v48H50z"/>
    <path class="accent-line" d="M98 106v48"/>
    <path class="accent-line dashed" d="M160 120c30 0 36-40 66-40"/>
    <path class="accent-line" d="M218 74l8 6-8 6"/>
    <g class="paper">
      <rect x="232" y="52" width="24" height="20" rx="2"/><rect x="258" y="52" width="24" height="20" rx="2"/>
      <rect x="232" y="74" width="24" height="20" rx="2"/><rect x="258" y="74" width="24" height="20" rx="2"/>
      <rect x="232" y="96" width="24" height="20" rx="2"/>
    </g>
    <rect class="accent" x="258" y="96" width="24" height="20" rx="2"/>
  `,
  // User of the month!: a community badge, awarded.
  10: `
    <path class="soft" d="M140 104l-22 54 18-8 10 16 16-46z"/>
    <path class="soft" d="M180 104l22 54-18-8-10 16-16-46z"/>
    <circle class="accent" cx="160" cy="80" r="44"/>
    <circle class="paper" cx="160" cy="80" r="32"/>
    <path class="hot" d="M160 58l6.5 13.2 14.5 2.1-10.5 10.2 2.5 14.5-13-6.8-13 6.8 2.5-14.5-10.5-10.2 14.5-2.1z"/>
    <g class="hot"><circle cx="84" cy="44" r="4"/><circle cx="236" cy="52" r="5"/><circle cx="96" cy="128" r="3"/>
      <circle cx="226" cy="122" r="4"/></g>
    <path class="accent-line" d="M70 76h12M76 70v12M244 90h12M250 84v12"/>
  `,
  // Release the minions!: a whole army of small agents, marching to work.
  32: `
    <g class="bot">
      <rect x="60" y="56" width="34" height="28" rx="7"/><rect x="110" y="56" width="34" height="28" rx="7"/>
      <rect x="160" y="56" width="34" height="28" rx="7"/><rect x="210" y="56" width="34" height="28" rx="7"/>
      <rect x="84" y="104" width="34" height="28" rx="7"/><rect x="134" y="104" width="34" height="28" rx="7"/>
      <rect x="184" y="104" width="34" height="28" rx="7"/>
    </g>
    <g class="eyes">
      <circle cx="71" cy="69" r="3"/><circle cx="83" cy="69" r="3"/><circle cx="121" cy="69" r="3"/><circle cx="133" cy="69" r="3"/>
      <circle cx="171" cy="69" r="3"/><circle cx="183" cy="69" r="3"/><circle cx="221" cy="69" r="3"/><circle cx="233" cy="69" r="3"/>
      <circle cx="95" cy="117" r="3"/><circle cx="107" cy="117" r="3"/><circle cx="145" cy="117" r="3"/><circle cx="157" cy="117" r="3"/>
      <circle cx="195" cy="117" r="3"/><circle cx="207" cy="117" r="3"/>
    </g>
    <path class="muted-line" d="M77 84v8M127 84v8M177 84v8M227 84v8M101 132v8M151 132v8M201 132v8"/>
    <path class="ink-line" d="M264 140V34"/>
    <path class="hot" d="M264 34h34l-8 12 8 12h-34z"/>
    <path class="accent-line" d="M40 150h200M228 144l12 6-12 6"/>
  `
}
