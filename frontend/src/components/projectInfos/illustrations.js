// Hand-drawn covers for the Work cards, one per project id, each showing what its text describes.
// SVG markup for a 320×180 viewBox, written by hand in this repo, so CoverArt.vue may render it with
// v-html. Colours come from classes styled in CoverArt.vue, so both themes work. No text in a picture:
// it would need three languages.
export const ILLUSTRATIONS = {
  // Plugin marketplace: a shelf of standards, each one plugged into several projects.
  30: `
    <rect class="paper" x="40" y="34" width="70" height="112" rx="8"/>
    <g class="soft">
      <rect x="50" y="46" width="50" height="18" rx="4"/><rect x="50" y="70" width="50" height="18" rx="4"/>
      <rect x="50" y="118" width="50" height="18" rx="4"/>
    </g>
    <rect class="hot" x="50" y="94" width="50" height="18" rx="4"/>
    <g class="accent"><circle cx="60" cy="55" r="3"/><circle cx="60" cy="79" r="3"/><circle cx="60" cy="127" r="3"/></g>
    <path class="accent-line" d="M114 103c22 0 22-53 44-53M114 103c22 0 22-13 44-13M114 103c22 0 22 27 44 27"/>
    <g class="paper"><rect x="168" y="36" width="112" height="28" rx="6"/><rect x="168" y="76" width="112" height="28" rx="6"/><rect x="168" y="116" width="112" height="28" rx="6"/></g>
    <g class="hot"><rect x="160" y="44" width="16" height="12" rx="2"/><rect x="160" y="84" width="16" height="12" rx="2"/><rect x="160" y="124" width="16" height="12" rx="2"/></g>
    <path class="muted-line" d="M188 46h70M188 54h48M188 86h62M188 94h40M188 126h74M188 134h44"/>
  `,
  // minion-army: an issue goes to a worker agent, a separate agent reviews the pull request, it merges into dev.
  29: `
    <rect class="paper" x="40" y="40" width="50" height="62" rx="5"/>
    <path class="muted-line" d="M50 56h30M50 66h22M50 76h28"/>
    <rect class="hot" x="50" y="86" width="26" height="8" rx="4"/>
    <path class="accent-line" d="M94 70h14M102 64l6 6-6 6"/>
    <rect class="bot" x="114" y="50" width="40" height="34" rx="8"/>
    <g class="eyes"><circle cx="126" cy="66" r="4"/><circle cx="142" cy="66" r="4"/></g>
    <path class="ink-line" d="M134 50v-8"/><circle class="accent" cx="134" cy="40" r="3"/>
    <path class="accent-line" d="M158 70h14M166 64l6 6-6 6"/>
    <rect class="bot" x="178" y="50" width="40" height="34" rx="8"/>
    <g class="eyes"><circle cx="190" cy="66" r="4"/><circle cx="206" cy="66" r="4"/></g>
    <path class="ink-line" d="M198 50v-8"/><circle class="hot" cx="198" cy="40" r="3"/>
    <circle class="accent" cx="236" cy="84" r="10"/>
    <path class="paper-line" d="M231 84l4 4 7-7"/>
    <path class="muted-line" d="M56 140h208"/>
    <path class="accent-line" d="M236 96v18c0 14-12 26-26 26"/>
    <g class="accent"><circle cx="76" cy="140" r="6"/><circle cx="136" cy="140" r="6"/><circle cx="196" cy="140" r="6"/></g>
    <circle class="hot" cx="264" cy="140" r="7"/>
  `,
  // ChessGame: a board and a king, the first real program.
  1: `
    <rect class="paper" x="56" y="34" width="112" height="112"/>
    <g class="soft">
      <rect x="56" y="34" width="28" height="28"/><rect x="112" y="34" width="28" height="28"/>
      <rect x="84" y="62" width="28" height="28"/><rect x="140" y="62" width="28" height="28"/>
      <rect x="56" y="90" width="28" height="28"/><rect x="112" y="90" width="28" height="28"/>
      <rect x="84" y="118" width="28" height="28"/><rect x="140" y="118" width="28" height="28"/>
    </g>
    <rect class="ink-line" x="56" y="34" width="112" height="112"/>
    <path class="accent" d="M216 150h52l-6-12h-40zM226 138l4-46h20l4 46zM222 92h36l-6-12h-24z"/>
    <path class="ink-line" d="M240 80V62M232 70h16"/>
    <circle class="hot" cx="126" cy="76" r="8"/>
  `,
  // Askozia: a desk phone and a voicemail tape, with the call going out.
  2: `
    <rect class="paper" x="70" y="76" width="110" height="70" rx="8"/>
    <path class="accent" d="M64 64c0-14 122-14 122 0v10a6 6 0 0 1-6 6h-18a6 6 0 0 1-6-6v-4c-20-4-40-4-60 0v4a6 6 0 0 1-6 6H70a6 6 0 0 1-6-6z"/>
    <g class="soft">
      <rect x="86" y="92" width="16" height="10" rx="2"/><rect x="108" y="92" width="16" height="10" rx="2"/>
      <rect x="130" y="92" width="16" height="10" rx="2"/><rect x="86" y="108" width="16" height="10" rx="2"/>
      <rect x="108" y="108" width="16" height="10" rx="2"/><rect x="130" y="108" width="16" height="10" rx="2"/>
      <rect x="86" y="124" width="16" height="10" rx="2"/><rect x="108" y="124" width="16" height="10" rx="2"/>
      <rect x="130" y="124" width="16" height="10" rx="2"/>
    </g>
    <circle class="hot" cx="164" cy="100" r="6"/>
    <rect class="paper" x="206" y="96" width="74" height="44" rx="6"/>
    <circle class="soft" cx="228" cy="118" r="10"/><circle class="soft" cx="258" cy="118" r="10"/>
    <path class="ink-line" d="M228 128h30"/>
    <path class="accent-line" d="M206 52a20 20 0 0 1 0 24M218 44a32 32 0 0 1 0 40M230 36a44 44 0 0 1 0 56"/>
  `,
  // SHA512: a password turned into a hash that opens the console.
  3: `
    <rect class="paper" x="40" y="72" width="92" height="30" rx="6"/>
    <g class="accent"><circle cx="56" cy="87" r="4"/><circle cx="70" cy="87" r="4"/><circle cx="84" cy="87" r="4"/>
      <circle cx="98" cy="87" r="4"/><circle cx="112" cy="87" r="4"/></g>
    <path class="accent-line" d="M140 87h22M156 81l6 6-6 6"/>
    <g class="soft">
      <rect x="172" y="50" width="14" height="14" rx="2"/><rect x="190" y="50" width="14" height="14" rx="2"/>
      <rect x="208" y="50" width="14" height="14" rx="2"/><rect x="172" y="68" width="14" height="14" rx="2"/>
      <rect x="208" y="68" width="14" height="14" rx="2"/><rect x="172" y="86" width="14" height="14" rx="2"/>
      <rect x="190" y="86" width="14" height="14" rx="2"/><rect x="208" y="104" width="14" height="14" rx="2"/>
      <rect x="172" y="104" width="14" height="14" rx="2"/>
    </g>
    <g class="accent"><rect x="190" y="68" width="14" height="14" rx="2"/><rect x="208" y="86" width="14" height="14" rx="2"/>
      <rect x="190" y="104" width="14" height="14" rx="2"/></g>
    <path class="ink-line" d="M246 92v-12a12 12 0 0 1 24 0v12"/>
    <rect class="hot" x="238" y="90" width="40" height="32" rx="5"/>
    <circle class="paper" cx="258" cy="104" r="4"/>
  `,
  // Copy/Update tool: a series tree, values pushed from the top node down to every leaf.
  4: `
    <g class="muted-line"><path d="M160 46v18M160 64H88v18M160 64v18M160 64h72v18M88 104v14M68 118h40M68 118v8M108 118v8
      M160 104v22M232 104v14M212 118h40M212 118v8M252 118v8"/></g>
    <rect class="hot" x="138" y="22" width="44" height="24" rx="5"/>
    <g class="soft">
      <rect x="66" y="82" width="44" height="22" rx="5"/><rect x="138" y="82" width="44" height="22" rx="5"/>
      <rect x="210" y="82" width="44" height="22" rx="5"/>
    </g>
    <g class="paper">
      <rect x="54" y="126" width="28" height="20" rx="4"/><rect x="94" y="126" width="28" height="20" rx="4"/>
      <rect x="146" y="126" width="28" height="20" rx="4"/><rect x="198" y="126" width="28" height="20" rx="4"/>
      <rect x="238" y="126" width="28" height="20" rx="4"/>
    </g>
    <g class="hot"><circle cx="68" cy="136" r="4"/><circle cx="108" cy="136" r="4"/><circle cx="160" cy="136" r="4"/>
      <circle cx="212" cy="136" r="4"/><circle cx="252" cy="136" r="4"/></g>
    <path class="accent-line" d="M282 30v116M276 140l6 8 6-8"/>
  `,
  // Role based access control: groups of people, and a grid of what each role may read, write or administer.
  5: `
    <g class="soft">
      <circle cx="66" cy="54" r="12"/><path d="M44 92a22 22 0 0 1 44 0z"/>
      <circle cx="66" cy="114" r="10"/><path d="M48 148a18 18 0 0 1 36 0z"/>
    </g>
    <g class="accent"><circle cx="100" cy="84" r="10"/><path d="M82 118a18 18 0 0 1 36 0z"/></g>
    <rect class="paper" x="146" y="34" width="134" height="112" rx="6"/>
    <path class="muted-line" d="M146 62h134M146 90h134M146 118h134M190 34v112M236 34v112"/>
    <g class="accent"><circle cx="168" cy="48" r="6"/><circle cx="213" cy="48" r="6"/><circle cx="258" cy="48" r="6"/>
      <circle cx="168" cy="76" r="6"/><circle cx="213" cy="76" r="6"/><circle cx="168" cy="104" r="6"/>
      <circle cx="168" cy="132" r="6"/><circle cx="213" cy="132" r="6"/></g>
    <circle class="hot" cx="258" cy="76" r="6"/>
    <g class="soft"><circle cx="258" cy="104" r="6"/><circle cx="213" cy="104" r="6"/><circle cx="258" cy="132" r="6"/></g>
  `,
  // mfXE13 base modules: the desktop application for licensing, with a film strip of titles.
  6: `
    <rect class="paper" x="40" y="28" width="240" height="126" rx="6"/>
    <path class="ink-line" d="M40 44h240"/>
    <g class="hot"><circle cx="50" cy="36" r="2.5"/><circle cx="58" cy="36" r="2.5"/></g>
    <rect class="soft" x="48" y="52" width="60" height="94" rx="3"/>
    <path class="accent-line" d="M56 64h40M56 76h32M64 88h32M64 100h28M56 112h40M64 124h30"/>
    <rect class="accent" x="118" y="52" width="154" height="42" rx="3"/>
    <g class="paper">
      <rect x="126" y="58" width="6" height="5"/><rect x="140" y="58" width="6" height="5"/><rect x="154" y="58" width="6" height="5"/>
      <rect x="168" y="58" width="6" height="5"/><rect x="182" y="58" width="6" height="5"/><rect x="196" y="58" width="6" height="5"/>
      <rect x="126" y="83" width="6" height="5"/><rect x="140" y="83" width="6" height="5"/><rect x="154" y="83" width="6" height="5"/>
      <rect x="168" y="83" width="6" height="5"/><rect x="182" y="83" width="6" height="5"/><rect x="196" y="83" width="6" height="5"/>
    </g>
    <rect class="hot" x="214" y="60" width="50" height="26" rx="2"/>
    <path class="muted-line" d="M118 106h154M118 120h120M118 134h140"/>
  `,
  // mfXE13 revenue module: revenues coming in, and the controlling view for the managers.
  7: `
    <rect class="paper" x="40" y="32" width="160" height="116" rx="6"/>
    <path class="muted-line" d="M56 132h128M56 52v80"/>
    <g class="soft"><rect x="66" y="104" width="18" height="28"/><rect x="92" y="92" width="18" height="40"/>
      <rect x="118" y="80" width="18" height="52"/></g>
    <rect class="accent" x="144" y="60" width="18" height="72"/>
    <path class="hot-line" d="M66 96l26-14 26-10 30-22"/>
    <g class="hot">
      <ellipse cx="244" cy="136" rx="26" ry="8"/><ellipse cx="244" cy="124" rx="26" ry="8"/>
      <ellipse cx="244" cy="112" rx="26" ry="8"/><ellipse cx="244" cy="100" rx="26" ry="8"/>
    </g>
    <g class="paper-line"><path d="M222 104a26 8 0 0 0 44 0M222 116a26 8 0 0 0 44 0M222 128a26 8 0 0 0 44 0"/></g>
    <ellipse class="accent" cx="244" cy="70" rx="18" ry="6"/>
    <path class="accent-line" d="M244 46v10M238 52l6 6 6-6"/>
  `,
  // Webavail "Sell It All": the filters of a web dashboard narrowing a catalogue.
  8: `
    <rect class="paper" x="40" y="28" width="240" height="126" rx="6"/>
    <path class="ink-line" d="M40 44h240"/>
    <path class="soft" d="M54 56h64l-24 30v28l-16 8v-36z"/>
    <path class="muted-line" d="M54 132h64M54 142h48"/>
    <g class="soft">
      <rect x="134" y="56" width="40" height="40" rx="4"/><rect x="182" y="56" width="40" height="40" rx="4"/>
      <rect x="230" y="56" width="40" height="40" rx="4"/><rect x="134" y="104" width="40" height="40" rx="4"/>
      <rect x="230" y="104" width="40" height="40" rx="4"/>
    </g>
    <rect class="accent" x="182" y="104" width="40" height="40" rx="4"/>
    <circle class="hot" cx="86" cy="62" r="5"/>
  `,
  // Bamboo release automation: features and configs through fixed stages into one release.
  9: `
    <g class="soft"><rect x="34" y="44" width="34" height="22" rx="4"/><rect x="34" y="78" width="34" height="22" rx="4"/>
      <rect x="34" y="112" width="34" height="22" rx="4"/></g>
    <path class="muted-line" d="M68 55c18 0 18 34 36 34M68 89h36M68 123c18 0 18-34 36-34"/>
    <path class="accent-line" d="M104 89h132"/>
    <g class="accent"><circle cx="120" cy="89" r="12"/><circle cx="166" cy="89" r="12"/><circle cx="212" cy="89" r="12"/></g>
    <g class="paper-line"><path d="M114 89l4 4 8-8M160 89l4 4 8-8M206 89l4 4 8-8"/></g>
    <path class="hot" d="M244 72l22-10 22 10v32l-22 12-22-12z"/>
    <path class="paper-line" d="M244 72l22 10 22-10M266 82v34"/>
  `,
  // mfXE13 invoice module: invoices checked against revenues, sent to SAP and archived.
  10: `
    <path class="paper" d="M60 26h66l18 18v110H60z"/>
    <path class="ink-line" d="M126 26v18h18"/>
    <path class="muted-line" d="M72 56h40M72 72h60M72 84h60M72 96h60M72 108h60"/>
    <path class="ink-line" d="M96 128h36"/>
    <rect class="hot" x="96" y="134" width="36" height="8" rx="2"/>
    <path class="accent-line" d="M156 70h38M188 64l6 6-6 6M156 116h38M188 110l6 6-6 6"/>
    <rect class="accent" x="206" y="44" width="66" height="44" rx="6"/>
    <path class="paper-line" d="M218 60h42M218 72h28"/>
    <rect class="soft" x="206" y="100" width="66" height="44" rx="4"/>
    <path class="accent-line" d="M206 114h66M232 124h14"/>
  `,
  // HEIDI replatforming: a pre-2000 platform moved to a current stack, test phase after test phase.
  11: `
    <rect class="paper" x="36" y="40" width="88" height="72" rx="10"/>
    <rect class="soft" x="46" y="50" width="68" height="50" rx="6"/>
    <path class="accent-line" d="M54 62h30M54 72h40M54 82h22"/>
    <path class="ink-line" d="M64 112l-6 18h44l-6-18M50 130h60"/>
    <path class="accent-line" d="M136 80h32M162 74l6 6-6 6"/>
    <rect class="paper" x="184" y="40" width="96" height="62" rx="5"/>
    <rect class="soft" x="192" y="48" width="80" height="46" rx="2"/>
    <path class="ink-line" d="M174 110h116l-8 8H182z"/>
    <g class="hot"><circle cx="204" cy="140" r="6"/><circle cx="232" cy="140" r="6"/><circle cx="260" cy="140" r="6"/></g>
    <path class="accent-line" d="M200 62h56M200 72h40M200 82h48"/>
  `,
  // Licence sales portal: looking up licences on a tablet at a trade fair, and a flyer for the visitor.
  12: `
    <rect class="paper" x="48" y="30" width="150" height="120" rx="10"/>
    <rect class="soft" x="58" y="40" width="130" height="100" rx="3"/>
    <g class="paper">
      <rect x="66" y="48" width="34" height="38" rx="3"/><rect x="106" y="48" width="34" height="38" rx="3"/>
      <rect x="146" y="48" width="34" height="38" rx="3"/><rect x="66" y="94" width="34" height="38" rx="3"/>
      <rect x="146" y="94" width="34" height="38" rx="3"/>
    </g>
    <rect class="accent" x="106" y="94" width="34" height="38" rx="3"/>
    <path class="accent-line dashed" d="M198 100h26"/>
    <path class="paper" d="M224 56h50v92h-50z" transform="rotate(6 249 102)"/>
    <rect class="hot" x="232" y="64" width="34" height="24" rx="2" transform="rotate(6 249 102)"/>
    <path class="muted-line" d="M230 98h34M230 108h28M230 118h34" transform="rotate(6 249 102)"/>
  `,
  // Personal DynDNS: the home server, always reachable from the internet under the same name.
  13: `
    <path class="soft" d="M44 96l52-42 52 42v52H44z"/>
    <path class="ink-line" d="M36 102l60-50 60 50"/>
    <rect class="paper" x="78" y="104" width="36" height="40" rx="3"/>
    <path class="accent-line" d="M84 114h24M84 124h24"/>
    <g class="hot"><circle cx="104" cy="134" r="3"/></g>
    <circle class="paper" cx="232" cy="88" r="44"/>
    <g class="accent-line"><ellipse cx="232" cy="88" rx="18" ry="44"/><path d="M188 88h88M194 66h76M194 110h76M232 44v88"/></g>
    <path class="hot-line" d="M156 110c20 0 24-26 44-30"/>
    <path class="hot-line" d="M194 74l8 6-8 8"/>
  `,
  // Speech controlled music player: a voice command, and the music that answers.
  14: `
    <circle class="soft" cx="110" cy="92" r="52"/>
    <rect class="accent" x="96" y="56" width="28" height="48" rx="14"/>
    <path class="ink-line" d="M86 92a24 24 0 0 0 48 0M110 116v14M98 130h24"/>
    <path class="accent-line" d="M176 70a26 26 0 0 1 0 44M190 58a42 42 0 0 1 0 68"/>
    <path class="hot" d="M228 60l42-10v62a12 10 0 1 1-6-9V68l-30 7v47a12 10 0 1 1-6-9z"/>
  `,
  // Remote service systems: a bottling line, reached from far away through a secure login.
  15: `
    <path class="ink-line" d="M30 138h170"/>
    <g class="ink-line"><circle cx="46" cy="146" r="6"/><circle cx="114" cy="146" r="6"/><circle cx="182" cy="146" r="6"/></g>
    <g class="soft">
      <path d="M48 136v-40l6-8v-10h10v10l6 8v40z"/><path d="M84 136v-40l6-8v-10h10v10l6 8v40z"/>
      <path d="M156 136v-40l6-8v-10h10v10l6 8v40z"/>
    </g>
    <path class="accent" d="M120 136v-40l6-8v-10h10v10l6 8v40z"/>
    <path class="hot-line dashed" d="M206 76c18-18 30-18 40 0"/>
    <rect class="paper" x="232" y="86" width="56" height="40" rx="4"/>
    <path class="ink-line" d="M224 132h72"/>
    <path class="ink-line" d="M252 102v-6a8 8 0 0 1 16 0v6"/>
    <rect class="hot" x="248" y="100" width="24" height="18" rx="3"/>
  `,
  // Energy management systems: power for stores and warehouses, watched and reported on.
  16: `
    <path class="ink-line" d="M64 150l18-110 18 110M70 112h24M74 84h16M56 40h52"/>
    <path class="muted-line" d="M56 40c50 20 100 20 150 10M108 40c40 14 70 14 98 10"/>
    <path class="soft" d="M180 150V90l40-22 40 22v60z"/>
    <rect class="paper" x="206" y="116" width="28" height="34"/>
    <path class="hot" d="M226 72l-20 30h14l-8 24 24-34h-14l10-20z"/>
    <circle class="paper" cx="138" cy="116" r="26"/>
    <path class="accent-line" d="M118 124a22 22 0 0 1 40 0M138 116l12-14"/>
    <circle class="accent" cx="138" cy="116" r="4"/>
  `,
  // Mobih: the paper maintenance list in car production, replaced by an iOS app.
  17: `
    <path class="soft" d="M36 132h112v-16l-22-6-18-20H72l-24 20-12 4z"/>
    <g class="paper"><circle cx="64" cy="134" r="12"/><circle cx="124" cy="134" r="12"/></g>
    <g class="accent"><circle cx="64" cy="134" r="5"/><circle cx="124" cy="134" r="5"/></g>
    <rect class="paper" x="162" y="34" width="66" height="96" rx="4" transform="rotate(-8 195 82)"/>
    <path class="muted-line" d="M174 56h42M174 70h42M174 84h42M174 98h30" transform="rotate(-8 195 82)"/>
    <path class="hot-line" d="M166 40l64 84" />
    <rect class="paper" x="226" y="42" width="58" height="104" rx="10"/>
    <rect class="soft" x="234" y="54" width="42" height="80" rx="3"/>
    <g class="accent"><circle cx="244" cy="68" r="4"/><circle cx="244" cy="84" r="4"/><circle cx="244" cy="100" r="4"/></g>
    <path class="accent-line" d="M254 68h16M254 84h16M254 100h16"/>
    <circle class="hot" cx="244" cy="116" r="4"/>
  `,
  // HEIDI sales portal: leasing and financing a car, sold through a web portal.
  18: `
    <rect class="paper" x="40" y="28" width="156" height="120" rx="6"/>
    <path class="ink-line" d="M40 42h156"/>
    <path class="soft" d="M56 106h124v-14l-20-5-16-17H92l-20 17-16 4z"/>
    <g class="accent"><circle cx="82" cy="108" r="9"/><circle cx="154" cy="108" r="9"/></g>
    <path class="muted-line" d="M56 128h70M56 138h50"/>
    <rect class="accent" x="140" y="126" width="40" height="14" rx="7"/>
    <circle class="hot" cx="244" cy="74" r="24"/>
    <path class="paper-line" d="M234 86l20-24M236 66h0M252 82h0"/>
    <g class="paper"><circle cx="236" cy="66" r="4"/><circle cx="252" cy="82" r="4"/></g>
    <path class="accent-line" d="M218 128h52M218 116h40M218 140h46"/>
  `,
  // AWS microservices: more than sixty small services in one cloud, calculating financing products.
  19: `
    <path class="soft" d="M76 150a34 34 0 0 1-4-68a46 46 0 0 1 88-18a40 40 0 0 1 72 10a38 38 0 0 1 14 76z"/>
    <g class="muted-line"><path d="M110 104h100M110 104v26M160 104v26M210 104v26M135 104V84M185 104V84"/></g>
    <g class="paper">
      <rect x="98" y="122" width="24" height="16" rx="3"/><rect x="198" y="122" width="24" height="16" rx="3"/>
      <rect x="123" y="70" width="24" height="16" rx="3"/><rect x="173" y="70" width="24" height="16" rx="3"/>
      <rect x="98" y="96" width="24" height="16" rx="3"/><rect x="198" y="96" width="24" height="16" rx="3"/>
    </g>
    <rect class="accent" x="148" y="96" width="24" height="16" rx="3"/>
    <rect class="accent" x="148" y="122" width="24" height="16" rx="3"/>
    <circle class="hot" cx="160" cy="54" r="12"/>
    <path class="paper-line" d="M165 49a6 6 0 1 0 0 10M154 52h7M154 56h7"/>
  `,
  // IFRS 9 platform: an old regulatory codebase, kept secure and moved into AWS.
  20: `
    <rect class="soft" x="58" y="34" width="92" height="114" rx="4"/>
    <rect class="paper" x="48" y="42" width="92" height="114" rx="4"/>
    <path class="muted-line" d="M60 60h68M60 72h56M60 84h68M60 96h44M60 108h60"/>
    <path class="accent" d="M128 112l22 8v18c0 14-10 22-22 26c-12-4-22-12-22-26v-18z"/>
    <path class="paper-line" d="M118 138l7 7 13-14"/>
    <path class="accent-line" d="M156 96h22M172 90l6 6-6 6"/>
    <g transform="translate(-20 0)">
      <path class="soft" d="M226 124a22 22 0 0 1-2-44a30 30 0 0 1 56-6a22 22 0 0 1 2 50z"/>
      <circle class="hot" cx="250" cy="102" r="7"/>
    </g>
  `,
  // BSI CRM platforms: two customer platforms, running operations across Europe.
  23: `
    <rect class="paper" x="40" y="30" width="130" height="96" rx="6"/>
    <path class="ink-line" d="M40 44h130"/>
    <rect class="paper" x="120" y="62" width="130" height="96" rx="6"/>
    <path class="ink-line" d="M120 76h130"/>
    <g class="soft"><circle cx="66" cy="64" r="9"/><path d="M52 92a14 14 0 0 1 28 0z"/>
      <circle cx="146" cy="96" r="9"/><path d="M132 124a14 14 0 0 1 28 0z"/></g>
    <path class="muted-line" d="M92 58h60M92 70h46M92 82h56M172 90h60M172 102h46M172 114h56"/>
    <rect class="accent" x="172" y="134" width="40" height="12" rx="6"/>
    <g class="hot"><circle cx="268" cy="46" r="5"/><circle cx="284" cy="70" r="4"/><circle cx="262" cy="84" r="4"/>
      <circle cx="286" cy="104" r="5"/></g>
    <path class="hot-line dashed" d="M268 46l16 24-22 14 24 20"/>
  `,
  // GitLab runner migration: build agents moving from a rack into a locked cloud.
  21: `
    <rect class="paper" x="46" y="40" width="64" height="104" rx="5"/>
    <g class="soft">
      <rect x="54" y="50" width="48" height="18" rx="3"/><rect x="54" y="74" width="48" height="18" rx="3"/>
      <rect x="54" y="98" width="48" height="18" rx="3"/>
    </g>
    <g class="hot"><circle cx="92" cy="59" r="3"/><circle cx="92" cy="83" r="3"/><circle cx="92" cy="107" r="3"/></g>
    <path class="ink-line" d="M54 128h48"/>
    <path class="accent-line dashed" d="M122 92h36"/>
    <path class="accent-line" d="M152 84l10 8-10 8"/>
    <g transform="translate(-28 0)">
    <path class="soft" d="M206 128a24 24 0 0 1-2-48a32 32 0 0 1 60-8a24 24 0 0 1 14 56z"/>
    <g class="paper">
      <rect x="208" y="96" width="20" height="14" rx="2"/><rect x="232" y="96" width="20" height="14" rx="2"/>
      <rect x="220" y="76" width="20" height="14" rx="2"/>
    </g>
    <path class="ink-line" d="M262 94v-8a8 8 0 0 1 16 0v8"/>
    <rect class="hot" x="256" y="94" width="28" height="22" rx="4"/>
    </g>
  `,
  // Digital euro: a payment app and a phone, kept in sync.
  22: `
    <rect class="paper" x="44" y="34" width="134" height="100" rx="6"/>
    <path class="ink-line" d="M44 48h134"/>
    <g class="hot"><circle cx="54" cy="41" r="2.5"/><circle cx="62" cy="41" r="2.5"/></g>
    <circle class="soft" cx="92" cy="90" r="26"/>
    <path class="accent-line" d="M104 78a14 14 0 1 0 0 24M80 86h18M80 94h18"/>
    <path class="muted-line" d="M130 68h36M130 78h30M130 88h36M130 98h24"/>
    <rect class="accent" x="130" y="110" width="36" height="12" rx="6"/>
    <rect class="paper" x="226" y="44" width="56" height="104" rx="10"/>
    <rect class="soft" x="234" y="56" width="40" height="80" rx="3"/>
    <circle class="hot" cx="254" cy="84" r="14"/>
    <path class="paper-line" d="M261 77a8 8 0 1 0 0 14M248 82h10M248 87h10"/>
    <path class="muted-line" d="M240 110h28M240 118h20"/>
    <path class="accent-line" d="M186 74c12-10 24-10 34 0M186 108c12 10 24 10 34 0"/>
    <path class="accent-line" d="M214 66l6 8-9 2M192 116l-6-8 9-2"/>
  `,
  // Objections and damages: the old spreadsheet turned into a web app.
  24: `
    <rect class="paper" x="40" y="42" width="100" height="96" rx="3"/>
    <g class="muted-line">
      <path d="M40 60h100M40 78h100M40 96h100M40 114h100M70 42v96M100 42v96"/>
    </g>
    <rect class="hot" x="100" y="78" width="40" height="18"/>
    <path class="accent-line" d="M152 90h30M174 82l8 8-8 8"/>
    <rect class="paper" x="194" y="30" width="90" height="120" rx="6"/>
    <path class="ink-line" d="M194 44h90"/>
    <path class="muted-line" d="M206 58h36M206 82h30M206 106h40"/>
    <g class="soft">
      <rect x="206" y="64" width="66" height="10" rx="2"/><rect x="206" y="88" width="66" height="10" rx="2"/>
      <rect x="206" y="112" width="66" height="10" rx="2"/>
    </g>
    <rect class="accent" x="206" y="130" width="34" height="12" rx="6"/>
    <circle class="hot" cx="270" cy="136" r="10"/>
    <path class="paper-line" d="M265 136l4 4 6-8"/>
  `,
  // makeMyTaxes: a form filled line by line, a receipt as evidence, a lock, and the agents' loop.
  26: `
    <path class="paper" d="M40 58h50v84l-6-5-6 5-7-5-6 5-7-5-6 5-6-5-6 5z"/>
    <path class="muted-line" d="M48 72h34M48 82h26M48 92h34M48 112h34"/>
    <path class="ink-line" d="M66 122h16"/>
    <rect class="paper" x="102" y="28" width="96" height="124" rx="4"/>
    <rect class="accent" x="102" y="28" width="96" height="16" rx="4"/>
    <g class="muted-line"><path d="M112 58h40M112 76h34M112 94h40M112 112h30M112 130h38"/></g>
    <g class="soft">
      <rect x="160" y="52" width="28" height="12" rx="2"/><rect x="160" y="70" width="28" height="12" rx="2"/>
      <rect x="160" y="88" width="28" height="12" rx="2"/><rect x="160" y="106" width="28" height="12" rx="2"/>
    </g>
    <rect class="hot" x="160" y="124" width="28" height="12" rx="2"/>
    <path class="accent-line dashed" d="M90 92h12"/>
    <path class="ink-line" d="M226 118v-8a10 10 0 0 1 20 0v8"/>
    <rect class="hot" x="218" y="116" width="36" height="28" rx="5"/>
    <path class="accent-line" d="M252 62a18 18 0 1 1-6-20"/>
    <path class="accent-line" d="M248 32l-1 11-11-2"/>
  `,
  // BabyToy:a keyboard that throws fire, water and bursts across the screen.
  28: `
    <path class="soft" d="M58 118h204a6 6 0 0 1 6 6v38a6 6 0 0 1-6 6H58a6 6 0 0 1-6-6v-38a6 6 0 0 1 6-6z"/>
    <g class="paper">
      <rect x="62" y="124" width="18" height="12" rx="2"/><rect x="84" y="124" width="18" height="12" rx="2"/>
      <rect x="106" y="124" width="18" height="12" rx="2"/><rect x="128" y="124" width="18" height="12" rx="2"/>
      <rect x="150" y="124" width="18" height="12" rx="2"/><rect x="172" y="124" width="18" height="12" rx="2"/>
      <rect x="194" y="124" width="18" height="12" rx="2"/><rect x="216" y="124" width="18" height="12" rx="2"/>
      <rect x="238" y="124" width="18" height="12" rx="2"/>
      <rect x="72" y="142" width="18" height="12" rx="2"/><rect x="94" y="142" width="18" height="12" rx="2"/>
      <rect x="116" y="142" width="88" height="12" rx="2"/><rect x="208" y="142" width="18" height="12" rx="2"/>
      <rect x="230" y="142" width="18" height="12" rx="2"/>
    </g>
    <rect class="hot" x="150" y="124" width="18" height="12" rx="2"/>
    <path class="hot" d="M98 22c14 16 22 28 18 44a17 17 0 0 1-34 0c-2-11 6-18 9-27c3 9 7 12 7 12c2-8 1-15 0-29z"/>
    <path class="accent" d="M160 30c0 0-16 22-16 33a16 16 0 0 0 32 0c0-11-16-33-16-33z"/>
    <circle class="accent" cx="186" cy="38" r="4"/><circle class="accent" cx="138" cy="44" r="3"/>
    <g class="hot-line">
      <path d="M226 54v-16M226 70v16M210 62h-16M242 62h16M215 51l-9-9M237 51l9-9M215 73l-9 9M237 73l9 9"/>
    </g>
    <circle class="hot" cx="226" cy="62" r="6"/>
    <path class="accent-line" d="M120 84l20 30M160 84v30M206 86l-20 28"/>
  `,
  // freunde-sag.org: the school's association, its site now fitting a phone.
  27: `
    <path class="soft" d="M50 80l70-36 70 36z"/>
    <rect class="paper" x="58" y="80" width="124" height="70"/>
    <g class="ink-line">
      <path d="M50 80l70-36 70 36M76 92v46M98 92v46M142 92v46M164 92v46M50 150h140"/>
    </g>
    <path class="accent" d="M110 150v-26a10 10 0 0 1 20 0v26z"/>
    <path class="ink-line" d="M120 44V26"/><path class="hot" d="M120 26h16l-4 5 4 5h-16z"/>
    <rect class="paper" x="212" y="34" width="62" height="118" rx="10"/>
    <rect class="soft" x="220" y="46" width="46" height="94" rx="3"/>
    <path class="ink-line" d="M226 54h14M226 59h14M226 64h14"/>
    <rect class="accent" x="226" y="74" width="34" height="8" rx="2"/>
    <path class="muted-line" d="M226 92h34M226 100h28M226 108h34M226 116h22"/>
    <rect class="hot" x="226" y="124" width="18" height="8" rx="4"/>
  `,
  // PlayCryptoWithAI: a candle chart in the middle, a ring of agents around it, each with one job.
  25: `
    <g class="accent-line dashed">
      <path d="M160 90L62 40M160 90L62 140M160 90L258 40M160 90L258 140M160 90V22M160 90V160"/>
    </g>
    <rect class="paper" x="108" y="52" width="104" height="76" rx="6"/>
    <path class="ink-line" d="M126 80v40M146 70v36M166 64v40M186 76v34M200 60v34"/>
    <rect class="accent" x="121" y="88" width="10" height="22" rx="1"/>
    <rect class="hot" x="141" y="76" width="10" height="20" rx="1"/>
    <rect class="accent" x="161" y="70" width="10" height="24" rx="1"/>
    <rect class="hot" x="181" y="82" width="10" height="18" rx="1"/>
    <rect class="accent" x="195" y="64" width="10" height="20" rx="1"/>
    <g class="bot">
      <rect x="44" y="28" width="36" height="26" rx="7"/><rect x="44" y="126" width="36" height="26" rx="7"/>
      <rect x="240" y="28" width="36" height="26" rx="7"/><rect x="240" y="126" width="36" height="26" rx="7"/>
      <rect x="142" y="4" width="36" height="24" rx="7"/><rect x="142" y="150" width="36" height="24" rx="7"/>
    </g>
    <g class="eyes">
      <circle cx="56" cy="41" r="3"/><circle cx="68" cy="41" r="3"/>
      <circle cx="56" cy="139" r="3"/><circle cx="68" cy="139" r="3"/>
      <circle cx="252" cy="41" r="3"/><circle cx="264" cy="41" r="3"/>
      <circle cx="252" cy="139" r="3"/><circle cx="264" cy="139" r="3"/>
      <circle cx="154" cy="16" r="3"/><circle cx="166" cy="16" r="3"/>
      <circle cx="154" cy="162" r="3"/><circle cx="166" cy="162" r="3"/>
    </g>
  `
}
