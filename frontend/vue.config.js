const { BlogPlugin } = require('./blog')

// PUBLIC_PATH is set only by the staging workflow (.github/workflows/staging.yml),
// which serves the site under https://colla69.github.io/CVHost/. Without it the
// build is the production one at '/', unchanged.
const publicPath = process.env.PUBLIC_PATH || '/'

module.exports = {
  assetsDir: 'static',
  publicPath,
  configureWebpack: {
    // The base goes in front of the image paths in a post, which no loader sees (#141).
    plugins: [new BlogPlugin({ base: publicPath })]
  },
  devServer: {
    allowedHosts: 'all'
  },
  chainWebpack (config) {
    if (publicPath === '/') return
    config.module.rule('staging-public-paths')
      .test(/\.(vue|js|json|css)$/)
      .include.add(require('path').resolve(__dirname, 'src')).end()
      .enforce('pre')
      .use('staging-public-paths')
      .loader(require.resolve('./staging-paths-loader'))
      .options({ base: publicPath })
  },
  css: {
    loaderOptions: {
      css: {
        // Root-relative urls point at public/ (fonts, images) and are served
        // as-is. Without this css-loader tries to resolve them through webpack
        // and fails. Relative urls still go through the normal asset pipeline.
        url: {
          filter: url => !url.startsWith('/')
        }
      }
    }
  }
}
