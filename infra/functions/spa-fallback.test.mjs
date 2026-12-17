import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

// The function is a plain script for the CloudFront runtime, with two placeholders that SiteStack
// fills at synth time. Fill them the same way and take out `handler`.
const source = readFileSync(new URL('./spa-fallback.js', import.meta.url), 'utf8')
  .replace('__SITE_DOMAIN__', 'cv.example.com')
  .replace('__REDIRECT_HOSTS__', JSON.stringify(['example.com']))
const handler = new Function(`${source}\nreturn handler`)()

function rewrite (uri) {
  return handler({ request: { uri, headers: { host: { value: 'cv.example.com' } } } }).uri
}

test('a blog post goes to its own page, with or without a trailing slash (#197)', () => {
  assert.equal(rewrite('/blog/a-post'), '/blog/a-post/index.html')
  assert.equal(rewrite('/blog/a-post/'), '/blog/a-post/index.html')
  assert.equal(rewrite('/blog/post2'), '/blog/post2/index.html')
})

test('the blog list and paths that are not a slug still get the app shell', () => {
  assert.equal(rewrite('/blog'), '/index.html')
  assert.equal(rewrite('/blog/'), '/index.html')
  assert.equal(rewrite('/blog/Not_A_Slug'), '/index.html')
  assert.equal(rewrite('/blog/a-post/more'), '/index.html')
  assert.equal(rewrite('/news'), '/index.html')
})

test('files keep their path', () => {
  assert.equal(rewrite('/feed.xml'), '/feed.xml')
  assert.equal(rewrite('/blog/a-post/index.html'), '/blog/a-post/index.html')
  assert.equal(rewrite('/posts/index.json'), '/posts/index.json')
})

test('the apex still redirects to the CV host', () => {
  const response = handler({ request: { uri: '/blog/a-post', headers: { host: { value: 'example.com' } } } })
  assert.equal(response.statusCode, 301)
  assert.equal(response.headers.location.value, 'https://cv.example.com/blog/a-post')
})
