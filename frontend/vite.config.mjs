import { fileURLToPath } from 'url'
import { defineConfig, loadEnv, searchForWorkspaceRoot } from 'vite'
import vue from '@vitejs/plugin-vue'
import vuetify from 'vite-plugin-vuetify'
import { blogPlugin } from './blog.js'

const SRC = fileURLToPath(new URL('./src', import.meta.url))
const MODERATION = fileURLToPath(new URL('../infra/lambda/api/moderation.mjs', import.meta.url))

// `build:staging` sets both (#129): the GitHub Pages copy lives under /CVHost/ and carries the staging
// marks of index.html. Without them the build is the production one at '/'.
const STAGING = Boolean(process.env.VITE_STAGING)

export default defineConfig(({ mode }) => ({
  define: {
    // The in-browser fake of /api (#146): on for staging and `npm run serve` (.env.development), off
    // otherwise. A constant in every build, so the `if` around each `import('@/fakeApi')` folds away
    // and production holds no fake. Read through process.env, not import.meta.env, because the tests
    // load src/blog/comments.js in Node, where import.meta fails and process.env lacks the key.
    'process.env.VITE_FAKE_API': JSON.stringify(loadEnv(mode, process.cwd(), 'VITE_').VITE_FAKE_API || 'false')
  },
  plugins: [
    // Leave '/img/…' in a template as a plain path to public/, as vue-cli did. By default the plugin
    // turns it into an import, which then cannot find the path stagingPaths() wrote.
    vue({ template: { transformAssetUrls: { includeAbsolute: false } } }),
    // Imports each Vuetify component and directive a template uses, and only those (#152): the full
    // import in src/plugins/vuetify.js shipped every component. A component created only in a render
    // function or by a string name would not be found; none is.
    vuetify({ autoImport: true }),
    blogPlugin(),
    stagingPaths(),
    stagingMarks()
  ],
  resolve: {
    alias: { '@': SRC },
    // The extensions vue-cli tried, so '@/components/Menu' still finds Menu.vue.
    // tests/e2e/source-names.spec.js lists the same ones.
    extensions: ['.mjs', '.js', '.jsx', '.vue', '.json']
  },
  build: {
    // scripts/deploy.sh uploads static/ as immutable, hashed files and everything else as it is.
    assetsDir: 'static',
    sourcemap: true,
    // The libraries in their own file, as vue-cli built them: they change less often than the
    // site, so a returning visitor keeps them cached across a content deploy.
    rolldownOptions: {
      output: {
        codeSplitting: { groups: [{ name: 'chunk-vendors', test: /node_modules/ }] }
      }
    }
  },
  server: {
    port: 8080,
    allowedHosts: true,
    // The default list, plus the one file outside frontend/ that src/fakeApi.js imports (#213): the
    // comment rules of the Lambda. Not the whole repo, so the dev server serves nothing else from it.
    fs: { allow: [searchForWorkspaceRoot(process.cwd()), MODERATION] }
  }
}))

// Staging builds only (#129). The source points at public/ files with root-relative paths ('/img/…',
// '/data/' + name, '/posts/'), which miss under /CVHost/. Vite adds the base to url() in CSS and to
// index.html, but not to a string in a script or a template, so this prefixes those. The production
// build never runs it. A new folder in public/ needs adding to PUBLIC_DIRS.
const PUBLIC_DIRS = /(['"(])\/(img|fonts|data|posts|images)\//g

function stagingPaths () {
  let base = '/'
  return {
    name: 'staging-paths',
    enforce: 'pre',
    configResolved (config) {
      base = config.base
    },
    transform (code, id) {
      if (base === '/' || !id.startsWith(SRC) || !/\.(vue|js|json)$/.test(id)) return null
      return { code: code.replace(PUBLIC_DIRS, (match, quote, dir) => quote + base + dir + '/'), map: null }
    }
  }
}

// index.html wraps the staging-only markup in <!-- staging --> … <!-- /staging -->. Every other build
// drops it, so production's index.html has none of it.
function stagingMarks () {
  return {
    name: 'staging-marks',
    transformIndexHtml (html) {
      if (STAGING) return html.replace(/<!-- \/?staging -->\n?/g, '')
      return html.replace(/[ \t]*<!-- staging -->[\s\S]*?<!-- \/staging -->\n?/g, '')
    }
  }
}
