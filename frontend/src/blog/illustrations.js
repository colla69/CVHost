// Hand-drawn covers for the blog posts, one per slug, each showing what the post tells. The same rules
// as news/illustrations.js: SVG markup for a 320×180 viewBox, written by hand in this repo (so
// CoverArt.vue may render it with v-html), colours from the classes in CoverArt.vue, no text. A post
// card is 16:9, so nothing is cropped. A post without a drawing gets the generated dot network.
export const BLOG_ILLUSTRATIONS = {
  // Sounds Like Me Spirit: a person speaks in their own wavy line, and a robot learns to write it on its
  // page, line for line, with a check mark for the one that sounds right.
  'sounds-like-me-spirit': `
    <path class="paper" d="M56 44h80a8 8 0 0 1 8 8v52a8 8 0 0 1-8 8H84l-14 14v-14H56a8 8 0 0 1-8-8V52a8 8 0 0 1 8-8z"/>
    <path class="accent-line" d="M60 66c6-8 12 8 18 0s12 8 18 0 12 8 18 0 12 8 18 0"/>
    <path class="muted-line" d="M60 86h64M60 98h40"/>
    <circle class="paper" cx="70" cy="146" r="10"/>
    <path class="ink-line" d="M54 172c4-12 28-12 32 0"/>
    <path class="muted-line dashed" d="M150 80h24"/>
    <path class="ink-line" d="M170 74l6 6-6 6"/>
    <path class="accent-line" d="M220 40v-8"/>
    <circle class="hot" cx="220" cy="29" r="3"/>
    <rect class="bot" x="196" y="40" width="48" height="38" rx="9"/>
    <g class="eyes"><circle cx="210" cy="58" r="4"/><circle cx="230" cy="58" r="4"/></g>
    <rect class="paper" x="184" y="92" width="80" height="56" rx="4"/>
    <path class="accent-line" d="M194 108c6-8 12 8 18 0s12 8 18 0 12 8 18 0"/>
    <path class="muted-line" d="M194 122h56M194 134h34"/>
    <path class="hot-line" d="M236 134l5 5 9-10"/>
  `,
  // Dispensable Me: the owner wanted the post's army picture itself as the cover (2026-12-30), not a
  // second drawing of it. So this one is the picture file, which is 16:9 like the cover, and the post's
  // text does not show it again. The rect is what shows until the picture has loaded.
  'dispensable-me': `
    <rect class="soft" x="0" y="0" width="320" height="180" stroke="none"/>
    <image href="/images/blog/dispensable-me/army.svg" x="0" y="0" width="320" height="180"/>
  `
}
