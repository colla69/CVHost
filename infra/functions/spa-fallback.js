// CloudFront Function, viewer-request, runtime cloudfront-js-2.0.
//
// Two jobs, in this order, because a cache behaviour takes only one
// viewer-request function:
//
// 1. Redirect. cv. and www. answer with a 301 to the site's host, the apex since
//    2026-12-18 (#201), keeping the path, so there is one canonical URL and the
//    old cv. links still land on the same page. Only the hosts listed in REDIRECT_HOSTS redirect,
//    so the distribution's own *.cloudfront.net name keeps serving the site, which
//    is how a fresh build gets checked before a cutover. The query string is
//    dropped, except a valid ?from= tag (#215): the analytics read it, and a
//    shared link on cv. would lose it otherwise.
//
// 2. SPA fallback. vue-router runs in createWebHistory mode, so /qualifications
//    is a real URL that S3 has no object for. Without this the edge returns S3's
//    403 and a refresh or a shared deep link dies -- which is exactly the bug the
//    Strato nginx had.
//
//    Only extensionless paths are rewritten. A genuinely missing /data/foo.pdf
//    still fails instead of being answered with the SPA shell and a misleading
//    200, which is what a blanket 403-to-index.html error page would do.
//
// 3. Article pages (#197, 2026-12-17). Link-preview crawlers run no JavaScript,
//    so each blog post has its own copy of the shell with the post's share tags,
//    built to /blog/<slug>/index.html. A /blog/<slug> path goes there instead of
//    to /index.html; /blog itself still gets the shell. A function cannot ask S3
//    whether the object exists, so an unknown slug answers with S3's 403 and an
//    error page, not the app's "no such post". Accepted: article links come from
//    the post list, so a wrong slug is a typo, not a link the site hands out.
//
// SiteStack fills in both placeholders at synth time, from bin/cvhost.ts, and
// refuses to synth if either is left in.
var SITE_DOMAIN = '__SITE_DOMAIN__'
var REDIRECT_HOSTS = __REDIRECT_HOSTS__
// The slug rule of frontend/blog.js; a trailing slash is allowed.
var BLOG_POST = /^\/blog\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/
// SOURCE in infra/lambda/api/app.mjs and the check in frontend/src/tracking.js.
var SOURCE = /^[a-z0-9-]{1,32}$/

function handler(event) {
  var request = event.request
  var host = request.headers.host ? request.headers.host.value.toLowerCase() : ''

  if (REDIRECT_HOSTS.indexOf(host) !== -1) {
    var from = request.querystring && request.querystring.from ? request.querystring.from.value : ''
    var query = SOURCE.test(from) ? '?from=' + from : ''
    return {
      statusCode: 301,
      statusDescription: 'Moved Permanently',
      headers: { location: { value: 'https://' + SITE_DOMAIN + request.uri + query } }
    }
  }

  var uri = request.uri

  var post = uri.match(BLOG_POST)
  if (post) {
    request.uri = '/blog/' + post[1] + '/index.html'
    return request
  }

  if (uri.endsWith('/')) {
    request.uri = '/index.html'
    return request
  }

  var last = uri.substring(uri.lastIndexOf('/') + 1)
  if (last.indexOf('.') === -1) {
    request.uri = '/index.html'
  }

  return request
}
