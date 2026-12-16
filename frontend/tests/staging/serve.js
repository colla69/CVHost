// Serves dist/ the way GitHub Pages serves the staging site (#129): every file
// under /CVHost/, and for any path that is not a file, 404.html with status
// 404. Pages has no SPA fallback, so that 404.html is what a deep link gets.
const http = require('http')
const fs = require('fs')
const path = require('path')

const BASE = '/CVHost/'
const DIST = path.resolve(__dirname, '../../dist')
const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain'
}

function fileFor (urlPath) {
  if (!urlPath.startsWith(BASE)) return null
  let file = path.join(DIST, decodeURIComponent(urlPath.slice(BASE.length)))
  if (!file.startsWith(DIST)) return null
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html')
  return fs.existsSync(file) ? file : null
}

const port = Number(process.argv[2])
http.createServer((req, res) => {
  const file = fileFor(new URL(req.url, 'http://localhost').pathname)
  const served = file || path.join(DIST, '404.html')
  res.writeHead(file ? 200 : 404, { 'Content-Type': TYPES[path.extname(served)] || 'application/octet-stream' })
  fs.createReadStream(served).pipe(res)
}).listen(port)
