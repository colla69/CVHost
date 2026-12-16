// The blog's build step (#124). Each post is a markdown file in src/blog/<slug>.md that starts with
// front matter (title, date, summary). BlogPlugin turns them into posts/index.json (the list, newest
// first) and posts/<slug>.json (one article), emitted beside the app in both `serve` and `build`, so
// reading a post is one request and the CDN logs count it.
//
// The markdown converter is written here rather than pulled in as a library: the posts are the owner's
// own text, and this small subset covers them. Supported: paragraphs, ## and ### headings, - and 1.
// lists, > quotes, ``` code blocks, `code`, **bold**, *italic*, [links](url) and images. Everything
// else is text. All text is HTML-escaped, so a post cannot carry raw markup into the page's v-html.
//
// An image (#141) stands on its own line: ![alt text](photo.jpg), or ![alt text](photo.jpg "Caption")
// for a caption under it. Put the file in public/images/blog/<slug>/ and name only the file: the
// converter adds the path, with the staging base in front on GitHub Pages. The build stops when the
// file is missing, the alt text is empty, or the image is a URL: a post loads nothing from another server.
const fs = require('fs')
const path = require('path')

const POSTS_DIR = path.join(__dirname, 'src/blog')
const OUTPUT_DIR = 'posts'
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/
const DATE = /^\d{4}-\d{2}-\d{2}$/
const FIELDS = ['title', 'date', 'summary']
const IMAGES_DIR = path.join(__dirname, 'public/images/blog')
const IMAGES_URL = 'images/blog'
const IMAGE = /^!\[(.*)\]\((\S+)(?:\s+"(.*)")?\)$/
const EXTERNAL = /^([a-z][a-z0-9+.-]*:|\/\/)/i

class BlogPlugin {
  // `base` is the site's public path: '/' in production, '/CVHost/' on staging.
  constructor ({ base = '/' } = {}) {
    this.base = base
  }

  apply (compiler) {
    compiler.hooks.thisCompilation.tap('BlogPlugin', compilation => {
      const { RawSource } = compiler.webpack.sources
      compilation.hooks.processAssets.tap({ name: 'BlogPlugin', stage: compiler.webpack.Compilation.PROCESS_ASSETS_STAGE_ADDITIONAL }, () => {
        // Watched, so a post edited while `serve` runs is rebuilt.
        compilation.contextDependencies.add(POSTS_DIR)
        compilation.contextDependencies.add(IMAGES_DIR)
        const posts = readPosts(POSTS_DIR, { base: this.base })
        const index = posts.map(({ html, ...summary }) => summary)
        compilation.emitAsset(`${OUTPUT_DIR}/index.json`, new RawSource(JSON.stringify(index)))
        for (const post of posts) {
          compilation.emitAsset(`${OUTPUT_DIR}/${post.slug}.json`, new RawSource(JSON.stringify(post)))
        }
      })
    })
  }
}

// Every post in `dir`, newest first. Stops the build on a post it cannot read correctly.
// `options` says where the images are, { imagesDir, base }; the tests point it at a scratch folder.
function readPosts (dir, options) {
  return fs.readdirSync(dir)
    .filter(file => file.endsWith('.md'))
    .map(file => parsePost(file.slice(0, -3), fs.readFileSync(path.join(dir, file), 'utf8'), options))
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
}

function parsePost (slug, source, { imagesDir = IMAGES_DIR, base = '/' } = {}) {
  if (!SLUG.test(slug)) throw new Error(`blog: "${slug}.md" is not a valid slug (lowercase letters, digits, hyphens)`)
  const match = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  if (!match) throw new Error(`blog: ${slug}.md has no front matter between --- lines`)
  const meta = {}
  for (const line of match[1].split('\n')) {
    const field = line.match(/^(\w+):\s*(.*)$/)
    if (field) meta[field[1]] = field[2].trim().replace(/^(['"])(.*)\1$/, '$2')
  }
  for (const field of FIELDS) {
    if (!meta[field]) throw new Error(`blog: ${slug}.md has no "${field}" in its front matter`)
  }
  if (!DATE.test(meta.date)) throw new Error(`blog: ${slug}.md has date "${meta.date}"; write it as YYYY-MM-DD`)
  const images = { slug, dir: path.join(imagesDir, slug), url: `${base}${IMAGES_URL}/${slug}/` }
  return { slug, title: meta.title, date: meta.date, summary: meta.summary, html: markdownToHtml(match[2], images) }
}

// `images` is the post's image folder, { slug, dir, url }. Without it, an image stops the build.
function markdownToHtml (markdown, images) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  const blocks = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) {
      i++
    } else if (line.startsWith('```')) {
      const code = []
      for (i++; i < lines.length && !lines[i].startsWith('```'); i++) code.push(lines[i])
      i++
      blocks.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`)
    } else if (/^#{2,3} /.test(line)) {
      const level = line.indexOf(' ')
      blocks.push(`<h${level}>${inline(line.slice(level + 1))}</h${level}>`)
      i++
    } else if (/^(- |\d+\. )/.test(line)) {
      const ordered = /^\d/.test(line)
      const marker = ordered ? /^\d+\. / : /^- /
      const items = []
      for (; i < lines.length && marker.test(lines[i]); i++) items.push(`<li>${inline(lines[i].replace(marker, ''))}</li>`)
      const tag = ordered ? 'ol' : 'ul'
      blocks.push(`<${tag}>${items.join('')}</${tag}>`)
    } else if (line.startsWith('>')) {
      const quote = []
      for (; i < lines.length && lines[i].startsWith('>'); i++) quote.push(lines[i].replace(/^> ?/, ''))
      blocks.push(`<blockquote>${markdownToHtml(quote.join('\n'), images)}</blockquote>`)
    } else if (line.startsWith('![')) {
      blocks.push(image(line.trim(), images))
      i++
    } else {
      const text = []
      for (; i < lines.length && lines[i].trim() && !/^(```|#{2,3} |- |\d+\. |>|!\[)/.test(lines[i]); i++) text.push(lines[i].trim())
      blocks.push(`<p>${inline(text.join(' '))}</p>`)
    }
  }
  return blocks.join('\n')
}

function image (line, images) {
  const where = images ? `${images.slug}.md` : 'a post'
  const match = line.match(IMAGE)
  if (!match) throw new Error(`blog: ${where} has "${line}"; write an image on its own line as ![alt text](file.jpg "Caption")`)
  const [, alt, file, caption] = match
  if (EXTERNAL.test(file)) throw new Error(`blog: ${where} loads the image "${file}" from another server; put the file in public/images/blog/<slug>/`)
  if (!alt.trim()) throw new Error(`blog: ${where} has the image "${file}" with no alt text; describe the image between ![ and ]`)
  if (!images) throw new Error(`blog: ${where} has an image but no image folder`)
  if (!hasFile(images.dir, file)) {
    throw new Error(`blog: ${where} shows the image "${file}", which is not in ${path.relative(__dirname, images.dir)}/; name only the file`)
  }
  const img = `<img src="${escapeHtml(images.url + file)}" alt="${escapeHtml(alt)}" loading="lazy">`
  return `<figure>${img}${caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ''}</figure>`
}

// The exact name, not fs.existsSync: the Mac's disk ignores case and S3 does not, so "Photo.JPG" for
// "photo.jpg" would build on the Mac and break in production. Also refuses "..", "." and subfolders.
function hasFile (dir, name) {
  return fs.existsSync(dir) && fs.readdirSync(dir, { withFileTypes: true }).some(entry => entry.isFile() && entry.name === name)
}

// Code spans first, so their content is not read as bold, italic or a link.
function inline (text) {
  return text.split(/(`[^`]+`)/).map(part => {
    if (/^`[^`]+`$/.test(part)) return `<code>${escapeHtml(part.slice(1, -1))}</code>`
    return escapeHtml(part)
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (all, label, href) => `<a href="${href}">${label}</a>`)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
  }).join('')
}

function escapeHtml (text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

module.exports = { BlogPlugin, readPosts, parsePost, markdownToHtml, POSTS_DIR }
