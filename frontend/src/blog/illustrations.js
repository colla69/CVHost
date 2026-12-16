// Hand-drawn covers for the blog posts, one per slug, each showing what the post tells. The same rules
// as news/illustrations.js: SVG markup for a 320×180 viewBox, written by hand in this repo (so
// CoverArt.vue may render it with v-html), colours from the classes in CoverArt.vue, no text. A post
// card is 16:9, so nothing is cropped. A post without a drawing gets the generated dot network.
export const BLOG_ILLUSTRATIONS = {
  // A placeholder post: an empty page waiting for its first lines.
  placeholder: `
    <rect class="paper" x="100" y="30" width="120" height="124" rx="6"/>
    <path class="muted-line dashed" d="M116 56h88M116 74h88M116 92h88M116 110h60"/>
    <path class="accent-line" d="M116 56h34"/>
    <rect class="accent" x="152" y="50" width="3" height="12" rx="1"/>
    <path class="ink-line" d="M236 132l30-30 8 8-30 30-12 4z"/>
    <circle class="hot" cx="236" cy="140" r="3"/>
  `
}
