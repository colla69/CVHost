// Visitor analytics (#122): one enter beacon when a page view starts and one exit beacon when it
// ends, sent to the CvHostApi Lambda at /api/visit/*. What may be sent, and what may not be read
// from the browser, is the field list in infra/CLAUDE.md: the id lives only in this module's memory,
// nothing is stored on the device, and the referrer goes out as a host name only.
//
// A view ends on a route change, when the tab is hidden, or on pagehide, whichever comes first. The
// Lambda accepts one exit per view, so a tab that comes back into view starts a new view. That way
// visibleMs is the time the page was really in front.
//
// A visit is one page load (owner decision of 2026-12-16, #189): the dashboard had counted every
// click as a new visitor. visitId is made once when this module loads, kept in its memory only and
// sent with every enter beacon, so the views of one page load are grouped. A reload or a new tab
// starts a new visit. Nothing is stored on the device for it: no sessionStorage, no localStorage,
// no cookie.
//
// On a blog post the exit beacon also carries maxScroll (#207, owner decision of 2026-12-21): how far
// down the article the reader got, as 0, 25, 50, 75 or 100. It is measured against the <article>, not
// the page, so the comments and the footer below it do not count, and it is kept in the view's
// variable only, like the id.
//
// The owner's own visits stay out: localStorage key 'lg-notrack' set means nothing is sent. A sign-in
// to /admin sets it on that browser (#188); elsewhere the owner sets it by hand in the console.
// Automated browsers (navigator.webdriver) send nothing either. The staging copy and the dev server
// have no /api: there the beacons go to the in-browser fake (#146, frontend/CLAUDE.md, Staging build).

export const NO_TRACK_KEY = 'lg-notrack'
const ENDPOINT = '/api/visit/'
const BLOG_POST = /^\/blog\/[^/]+$/

// Guarded, because an old browser without randomUUID must still load the module; trackingPossible
// then turns tracking off.
const visitId = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : undefined
let view = null
// Sent with the first view only: later views come from this site.
let referrer
// The ?from= tag of a link the owner shared (#215, owner decision of 2026-12-21), first view only,
// like the referrer. Every other query parameter is still dropped.
let source

export default function trackVisits (router) {
  if (!trackingPossible()) return
  referrer = safely(referrerHost)()
  source = safely(sourceTag)()
  router.afterEach(safely((to, from, failure) => {
    if (failure || (view && view.path === to.path)) return
    endView()
    startView(to.path)
  }))
  document.addEventListener('visibilitychange', safely(() => {
    if (document.visibilityState === 'hidden') endView()
    else if (!view) startView(router.currentRoute.value.path)
  }))
  window.addEventListener('pagehide', safely(endView))
  window.addEventListener('scroll', safely(measureScroll), { passive: true })
}

function trackingPossible () {
  return !navigator.webdriver &&
    typeof navigator.sendBeacon === 'function' && typeof crypto.randomUUID === 'function'
}

// A tab opened in the background (a middle-click from another site) starts its view only when it
// first comes to the front, so its hidden time never counts as visible.
function startView (path) {
  if (document.visibilityState === 'hidden') return
  view = { id: crypto.randomUUID(), path, visibleSince: performance.now() }
  view.blogPost = BLOG_POST.test(path)
  send('enter', { id: view.id, visitId, path, referrer, from: source })
  referrer = undefined
  source = undefined
}

function endView () {
  if (!view) return
  const visibleMs = Math.round(performance.now() - view.visibleSince)
  // Measured once more here: a post shorter than the window is read without a single scroll.
  measureScroll()
  send('exit', { id: view.id, visibleMs, maxScroll: view.maxScroll })
  view = null
}

// The share of the article above the bottom of the window, rounded down to a quarter. JSON drops
// maxScroll while it is undefined: other pages, and a post that never showed (an unknown slug, a
// failed fetch, a reader who left before it loaded), send none, so 0 always means a post was seen.
function measureScroll () {
  if (!view || !view.blogPost) return
  const article = document.querySelector('article')
  if (!article) return
  const box = article.getBoundingClientRect()
  const seen = box.height > 0 ? (window.innerHeight - box.top) / box.height : 0
  const quarter = Math.floor(Math.min(Math.max(seen, 0), 1) * 4) * 25
  view.maxScroll = Math.max(view.maxScroll ?? 0, quarter)
}

// Read at every send, so setting the key takes effect without a reload.
function send (kind, body) {
  if (localStorage.getItem(NO_TRACK_KEY) !== null) return
  // Spelled out, not a constant of this module: vite.config.mjs defines it, so the build leaves the
  // fake out of the production bundle.
  if (process.env.VITE_FAKE_API === 'true') {
    import('@/fakeApi').then(api => api.sendBeacon(ENDPOINT + kind, body), () => {})
    return
  }
  navigator.sendBeacon(ENDPOINT + kind, JSON.stringify(body))
}

// Only an outside site counts: a reload of this site names itself as the referrer.
function referrerHost () {
  if (!document.referrer) return undefined
  const host = new URL(document.referrer).hostname.toLowerCase()
  return host === location.hostname ? undefined : host
}

// The same pattern as SOURCE in infra/lambda/api/app.mjs. Any other value sends nothing, so a link
// cannot carry free text into the table.
function sourceTag () {
  const tag = new URLSearchParams(location.search).get('from')
  return tag !== null && /^[a-z0-9-]{1,32}$/.test(tag) ? tag : undefined
}

// Tracking must never break a page: any error in it is dropped.
function safely (handler) {
  return (...args) => {
    try {
      return handler(...args)
    } catch (error) {}
  }
}
