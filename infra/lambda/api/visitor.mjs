import { isbotMatch } from 'isbot'

// Turns the request headers into the coarse fields infra/CLAUDE.md allows. The raw user agent and the
// IP are read here and never returned, so nothing downstream can store them by mistake.
export function describeVisitor (headers) {
  const userAgent = headers['user-agent'] ?? ''
  return {
    browser: browserOf(userAgent),
    os: osOf(userAgent),
    device: deviceOf(userAgent),
    lang: languageOf(headers['accept-language']),
    country: countryOf(headers['cloudfront-viewer-country']),
    ...botVerdict(userAgent)
  }
}

// Marked, never dropped (#121): a later dashboard decides whether to hide the rows.
function botVerdict (userAgent) {
  if (userAgent.trim() === '') return { bot: true, botReason: 'empty user agent' }
  const match = isbotMatch(userAgent)
  return match ? { bot: true, botReason: match.slice(0, 64) } : { bot: false }
}

// Order matters: Edge and Opera carry "Chrome", and Chrome carries "Safari".
const BROWSERS = [
  ['Edge', /Edg(e|A|iOS)?\//],
  ['Opera', /OPR\/|Opera/],
  ['Samsung Internet', /SamsungBrowser\//],
  ['Firefox', /Firefox\/|FxiOS\//],
  ['Chrome', /Chrome\/|CriOS\//],
  ['Safari', /Safari\//]
]

// iOS before macOS, Android before Linux: each later pattern also matches the earlier platform.
const SYSTEMS = [
  ['Windows', /Windows/],
  ['iOS', /iPhone|iPad|iPod/],
  ['macOS', /Mac OS X|Macintosh/],
  ['Android', /Android/],
  ['ChromeOS', /CrOS/],
  ['Linux', /Linux/]
]

function browserOf (userAgent) {
  return firstMatch(BROWSERS, userAgent)
}

function osOf (userAgent) {
  return firstMatch(SYSTEMS, userAgent)
}

function firstMatch (table, userAgent) {
  const found = table.find(([, pattern]) => pattern.test(userAgent))
  return found ? found[0] : 'other'
}

function deviceOf (userAgent) {
  if (/iPad|Tablet/.test(userAgent) || (/Android/.test(userAgent) && !/Mobile/.test(userAgent))) return 'tablet'
  if (/Mobi|iPhone|iPod/.test(userAgent)) return 'mobile'
  return 'desktop'
}

// The primary tag of the first language only ("de-DE,de;q=0.9" -> "de").
function languageOf (acceptLanguage) {
  const tag = (acceptLanguage ?? '').split(',')[0].split(';')[0].split('-')[0].trim().toLowerCase()
  return /^[a-z]{2,3}$/.test(tag) ? tag : undefined
}

function countryOf (header) {
  return /^[A-Z]{2}$/.test(header ?? '') ? header : undefined
}
