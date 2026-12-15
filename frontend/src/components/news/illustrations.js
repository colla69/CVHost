// Hand-drawn covers for the Notes cards, one per post id, each showing what the post tells. The same
// rules as projectInfos/illustrations.js: SVG markup for a 320×180 viewBox, written by hand in this repo
// (so CoverArt.vue may render it with v-html), colours from the classes in CoverArt.vue, no text. A note
// card is 16:9, so nothing is cropped. A post without a drawing keeps the generated dot network.
export const NOTE_ILLUSTRATIONS = {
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
