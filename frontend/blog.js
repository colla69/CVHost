// The blog's build step (#124). Each post is a markdown file in src/blog/<slug>.md that starts with
// front matter (title, date, summary). blogPlugin turns them into posts/index.json (the list, newest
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
//
// Every post ends with the list of its links, which the post page draws from `links` in posts/<slug>.json.
// The owner asked for that on 2026-12-30: nobody writes the list by hand, so a post has no "Links" section.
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

// The production origin, for the absolute URLs of the feed and the share tags (#197). index.html writes
// the same origin in its canonical link and og: tags. Staging uses it too: a canonical link must point
// at production.
const SITE = 'https://colarietitosti.info'
const AUTHOR = 'Andrea Colarieti Tosti'
const FEED_FILE = 'feed.xml'
const POST_PAGE = /^blog\/[a-z0-9]+(-[a-z0-9]+)*\/index\.html$/
const CONTENT_TYPES = { '.json': 'application/json', '.xml': 'application/rss+xml', '.html': 'text/html' }

// The Vite plugin. `build` emits the files into dist/; `serve` builds them on each request, so a post
// edited while the dev server runs shows on the next reload. The base ('/' in production, '/CVHost/'
// on staging) comes from the Vite config and goes in front of the image paths in a post (#141).
//
// Besides the JSON the app reads, it writes feed.xml and one blog/<slug>/index.html per post (#197):
// the crawlers that build link previews run no JavaScript, so a shared article needs its own head tags.
function blogPlugin () {
  let base = '/'
  return {
    name: 'blog',
    configResolved (config) {
      base = config.base
    },
    generateBundle: {
      // Vite's HTML plugin emits index.html in its own generateBundle; 'post' runs this one after it.
      order: 'post',
      handler (options, bundle) {
        const indexHtml = bundle['index.html']
        if (!indexHtml) throw new Error('blog: index.html is not in the bundle yet, so the post pages cannot be built')
        const posts = readPosts(POSTS_DIR, { base })
        const files = { ...postFiles(posts), ...postPages(posts, String(indexHtml.source)) }
        for (const [fileName, source] of Object.entries(files)) {
          this.emitFile({ type: 'asset', fileName, source })
        }
      }
    },
    configureServer (server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url.split('?')[0]
        if (!url.startsWith(base)) return next()
        const name = url.slice(base.length)
        const isPage = POST_PAGE.test(name)
        if (!isPage && name !== FEED_FILE && !name.startsWith(`${OUTPUT_DIR}/`)) return next()
        let files
        try {
          const posts = readPosts(POSTS_DIR, { base })
          files = isPage ? postPages(posts, await devIndexHtml(server, url)) : postFiles(posts)
        } catch (error) {
          server.config.logger.error(error.message)
          res.statusCode = 500
          return res.end(error.message)
        }
        const source = files[name]
        if (source === undefined) return next()
        res.setHeader('Content-Type', CONTENT_TYPES[path.extname(name)])
        res.end(source)
      })
    }
  }
}

// index.html as the dev server serves it, so a post page in `serve` boots the app as the built one does.
async function devIndexHtml (server, url) {
  const source = fs.readFileSync(path.join(server.config.root, 'index.html'), 'utf8')
  return server.transformIndexHtml(url, source)
}

// The files built from the posts alone, by their path under the site root: posts/index.json,
// posts/<slug>.json and feed.xml.
function postFiles (posts) {
  const index = posts.map(({ html, links, ...summary }) => summary)
  const files = { [`${OUTPUT_DIR}/index.json`]: JSON.stringify(index), [FEED_FILE]: feed(posts) }
  for (const post of posts) files[`${OUTPUT_DIR}/${post.slug}.json`] = JSON.stringify(post)
  return files
}

// blog/<slug>/index.html for each post: the app's index.html with the post's share tags in its head.
function postPages (posts, indexHtml) {
  const files = {}
  for (const post of posts) files[`blog/${post.slug}/index.html`] = postPage(indexHtml, post)
  return files
}

function postPage (indexHtml, post) {
  const url = escapeHtml(postUrl(post))
  const title = escapeHtml(post.title)
  const summary = escapeHtml(post.summary)
  let html = indexHtml
  html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${title} — ${AUTHOR}</title>`)
  html = setMeta(html, 'name', 'description', summary)
  html = replaceOnce(html, /<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`)
  html = replaceOnce(html, /<meta property="og:type" content="[^"]*">/,
    `<meta property="og:type" content="article">\n    <meta property="article:published_time" content="${escapeHtml(post.date)}">`)
  html = setMeta(html, 'property', 'og:url', url)
  html = setMeta(html, 'property', 'og:title', title)
  html = setMeta(html, 'property', 'og:description', summary)
  html = setMeta(html, 'name', 'twitter:title', `${title} — ${AUTHOR}`)
  html = setMeta(html, 'name', 'twitter:description', summary)
  // An article is not a profile: og:type says so above, and these belong to og:type "profile" only.
  return html.replace(/[ \t]*<meta property="profile:[^"]*" content="[^"]*">\n/g, '')
}

function setMeta (html, attribute, key, content) {
  return replaceOnce(html, new RegExp(`<meta ${attribute}="${key}" content="[^"]*">`), `<meta ${attribute}="${key}" content="${content}">`)
}

// Stops the build when index.html no longer has the tag, so a post page never ships the home page's tags.
function replaceOnce (html, pattern, replacement) {
  if (!pattern.test(html)) throw new Error(`blog: index.html has no tag matching ${pattern}, so the post pages cannot be built`)
  return html.replace(pattern, () => replacement)
}

// RSS 2.0, newest first, as readPosts sorts them. XML needs the same escapes as HTML here.
function feed (posts) {
  const items = posts.map(post => {
    const url = escapeHtml(postUrl(post))
    return [
      '    <item>',
      `      <title>${escapeHtml(post.title)}</title>`,
      `      <link>${url}</link>`,
      `      <guid isPermaLink="true">${url}</guid>`,
      `      <pubDate>${new Date(`${post.date}T00:00:00Z`).toUTCString()}</pubDate>`,
      `      <description>${escapeHtml(post.summary)}</description>`,
      '    </item>'
    ].join('\n')
  })
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0">',
    '  <channel>',
    `    <title>${AUTHOR} — Blog</title>`,
    `    <link>${SITE}/blog</link>`,
    `    <description>Articles by ${AUTHOR}, a senior IT consultant in Munich.</description>`,
    '    <language>en</language>',
    ...items,
    '  </channel>',
    '</rss>',
    ''
  ].join('\n')
}

function postUrl (post) {
  return `${SITE}/blog/${post.slug}`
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
  return {
    slug,
    title: meta.title,
    date: meta.date,
    summary: meta.summary,
    words: wordCount(match[2]),
    readingMinutes: readingMinutes(match[2]),
    html: markdownToHtml(match[2], images),
    links: postLinks(match[2])
  }
}

const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g

// [{ label, url }]: the links of the text in the order they appear, each URL once under its first label.
// Like the word count, it skips code blocks and image lines. The label is plain text: the page shows it
// through {{ }}, so the marks for code, bold and italic come off.
function postLinks (markdown) {
  const links = new Map()
  for (const line of textLines(markdown)) {
    for (const [, label, url] of line.matchAll(LINK)) {
      if (!links.has(url)) links.set(url, { label: label.replace(/[`*]/g, ''), url })
    }
  }
  return [...links.values()]
}

// The lines that are text: not inside a code block, and not an image.
function textLines (markdown) {
  const text = []
  let inCode = false
  for (const line of markdown.split(/\r?\n/)) {
    if (line.startsWith('```')) inCode = !inCode
    else if (!inCode && !line.startsWith('![')) text.push(line)
  }
  return text
}

// On 2026-12-16 (#192) the owner asked for a reading time beside each post's date. 200 words a minute
// is the slow end of the usual figures for reading on a screen, so the label never promises a shorter
// read than it is. Only the text counts: code blocks and images are skipped, and a link counts by its
// label, not its URL. A word is a run with a letter or digit in it, so "##", "-" and ">" do not count.
const WORDS_PER_MINUTE = 200

function readingMinutes (markdown) {
  return Math.max(1, Math.ceil(wordCount(markdown) / WORDS_PER_MINUTE))
}

// The words of the text, counted as readingMinutes counts them. index.json carries the count too, so
// the admin page can tell a read from a glance (#206).
function wordCount (markdown) {
  const words = textLines(markdown).join(' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .split(/\s+/)
    .filter(word => /[\p{L}\p{N}]/u.test(word))
  return words.length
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
      while (i < lines.length && marker.test(lines[i])) {
        // An indented line under an item continues it, as when a long item wraps in the editor.
        const item = [lines[i].replace(marker, '')]
        for (i++; i < lines.length && /^\s+\S/.test(lines[i]); i++) item.push(lines[i].trim())
        items.push(`<li>${inline(item.join(' '))}</li>`)
      }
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

// Code spans are set aside behind a marker first, so their content is not read as bold, italic or a
// link, and put back last, so a code span can still sit inside a link label (#179).
function inline (text) {
  const codes = []
  // The marker is a private-use character, which no post text contains.
  const marked = text.replace(/`([^`]+)`/g, (all, code) => `${codes.push(`<code>${escapeHtml(code)}</code>`) - 1}`)
  return escapeHtml(marked)
    .replace(LINK, (all, label, href) => `<a href="${href}">${label}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/(\d+)/g, (all, index) => codes[index])
}

function escapeHtml (text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

module.exports = { blogPlugin, readPosts, parsePost, markdownToHtml, postPage, feed, POSTS_DIR }
