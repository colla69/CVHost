// Staging builds only (#129). The source points at public/ files with
// root-relative paths ('/img/…', url('/fonts/…'), '/data/' + name, '/posts/'). GitHub
// Pages serves the staging copy under /CVHost/, where those paths miss. This
// loader prefixes them at build time, so the production build never runs it
// and stays byte-for-byte what it was.
const PUBLIC_DIRS = /(['"(])\/(img|fonts|data|posts)\//g

module.exports = function (source) {
  const base = this.getOptions().base
  return source.replace(PUBLIC_DIRS, (match, quote, dir) => quote + base + dir + '/')
}
