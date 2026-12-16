import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { createHandler, MAX_VISIT_BODY } from './app.mjs'

const FIREFOX = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0'
const IPHONE_SAFARI = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1'
const GOOGLEBOT = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'

function fakeStore () {
  const visits = new Map()
  const comments = []
  return {
    visits,
    comments,
    async putVisit (visit) {
      if (visits.has(visit.id)) return false
      visits.set(visit.id, visit)
      return true
    },
    async exitVisit ({ id, exitAt, visibleMs }) {
      const visit = visits.get(id)
      if (!visit || visit.exitAt) return false
      Object.assign(visit, { exitAt, visibleMs })
      return true
    },
    async putComment (comment) { comments.push(comment) },
    async approvedComments (slug) {
      return comments.filter((c) => c.slug === slug && c.status === 'approved')
    }
  }
}

function setup () {
  const store = fakeStore()
  const handler = createHandler({ store, now: () => new Date('2026-12-16T10:00:00.000Z') })
  return { store, handler }
}

function post (path, body, headers = {}) {
  return {
    rawPath: path,
    requestContext: { http: { method: 'POST', sourceIp: '192.0.2.1' } },
    headers: { 'user-agent': FIREFOX, 'x-forwarded-for': '192.0.2.1', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
    isBase64Encoded: false
  }
}

function get (path, query) {
  return { rawPath: path, requestContext: { http: { method: 'GET' } }, headers: {}, queryStringParameters: query }
}

describe('POST /api/visit/enter', () => {
  it('stores the coarse visitor fields and nothing that identifies the visitor', async () => {
    const { store, handler } = setup()
    const res = await handler(post('/api/visit/enter', { id: 'view-0001', path: '/news?q=secret', referrer: 'Example.org' }, {
      'accept-language': 'de-DE,de;q=0.9,en;q=0.8',
      'cloudfront-viewer-country': 'DE'
    }))

    assert.equal(res.statusCode, 204)
    assert.deepEqual(store.visits.get('view-0001'), {
      id: 'view-0001',
      path: '/news',
      enterAt: '2026-12-16T10:00:00.000Z',
      day: '2026-12-16',
      referrer: 'example.org',
      browser: 'Firefox',
      os: 'Windows',
      device: 'desktop',
      lang: 'de',
      country: 'DE',
      bot: false
    })
    assert.doesNotMatch(JSON.stringify([...store.visits.values()]), /192\.0\.2\.1|Gecko/)
  })

  it('marks a crawler as a bot and still stores it', async () => {
    const { store, handler } = setup()
    await handler(post('/api/visit/enter', { id: 'view-0002', path: '/' }, { 'user-agent': GOOGLEBOT }))

    const visit = store.visits.get('view-0002')
    assert.equal(visit.bot, true)
    // isbot reports the part of the user agent its pattern matched.
    assert.ok(visit.botReason && GOOGLEBOT.includes(visit.botReason), visit.botReason)
  })

  it('marks a request without a user agent as a bot', async () => {
    const { store, handler } = setup()
    await handler(post('/api/visit/enter', { id: 'view-0003', path: '/' }, { 'user-agent': '' }))

    assert.deepEqual([store.visits.get('view-0003').bot, store.visits.get('view-0003').botReason], [true, 'empty user agent'])
  })

  it('classifies an iPhone as iOS Safari on mobile', async () => {
    const { store, handler } = setup()
    await handler(post('/api/visit/enter', { id: 'view-0004', path: '/' }, { 'user-agent': IPHONE_SAFARI }))

    const { browser, os, device } = store.visits.get('view-0004')
    assert.deepEqual({ browser, os, device }, { browser: 'Safari', os: 'iOS', device: 'mobile' })
  })

  it('rejects an unknown field, a full referrer URL, a bad path and an oversized body', async () => {
    const { store, handler } = setup()
    const bodies = [
      { id: 'view-0005', path: '/', screen: '1920x1080' },
      { id: 'view-0005', path: '/', referrer: 'https://example.org/private?mail=x' },
      { id: 'view-0005', path: '/', referrer: 1 },
      { id: 'view-0005', path: 'news' },
      { id: 'view-0005', path: '/' + 'a'.repeat(MAX_VISIT_BODY) },
      '[]',
      'not json'
    ]
    for (const body of bodies) {
      const res = await handler(post('/api/visit/enter', body))
      assert.equal(res.statusCode, 400, JSON.stringify(body))
    }
    assert.equal(store.visits.size, 0)
  })

  it('refuses to overwrite a visit with the same id', async () => {
    const { handler } = setup()
    await handler(post('/api/visit/enter', { id: 'view-0006', path: '/' }))
    const res = await handler(post('/api/visit/enter', { id: 'view-0006', path: '/other' }))

    assert.equal(res.statusCode, 409)
  })
})

describe('POST /api/visit/exit', () => {
  it('records the exit time and visible time from a text/plain beacon', async () => {
    const { store, handler } = setup()
    await handler(post('/api/visit/enter', { id: 'view-0010', path: '/' }))
    const res = await handler(post('/api/visit/exit', '{"id":"view-0010","visibleMs":4200}', { 'content-type': 'text/plain;charset=UTF-8' }))

    assert.equal(res.statusCode, 204)
    assert.equal(store.visits.get('view-0010').exitAt, '2026-12-16T10:00:00.000Z')
    assert.equal(store.visits.get('view-0010').visibleMs, 4200)
  })

  it('reads a base64-encoded body', async () => {
    const { store, handler } = setup()
    await handler(post('/api/visit/enter', { id: 'view-0011', path: '/' }))
    const event = post('/api/visit/exit', '')
    event.body = Buffer.from('{"id":"view-0011"}').toString('base64')
    event.isBase64Encoded = true

    assert.equal((await handler(event)).statusCode, 204)
    assert.ok(store.visits.get('view-0011').exitAt)
  })

  it('rejects a negative visible time and answers 404 for an unknown visit', async () => {
    const { handler } = setup()
    assert.equal((await handler(post('/api/visit/exit', { id: 'view-0012', visibleMs: -1 }))).statusCode, 400)
    assert.equal((await handler(post('/api/visit/exit', { id: 'view-0012' }))).statusCode, 404)
  })
})

describe('/api/comments', () => {
  it('stores a new comment as pending', async () => {
    const { store, handler } = setup()
    const res = await handler(post('/api/comments', { slug: 'first-post', name: ' Erika ', text: 'Nice article.' }))

    assert.equal(res.statusCode, 202)
    assert.equal(store.comments.length, 1)
    assert.equal(store.comments[0].status, 'pending')
    assert.equal(store.comments[0].name, 'Erika')
    assert.doesNotMatch(JSON.stringify(store.comments), /192\.0\.2\.1/)
  })

  it('answers a filled honeypot like a real comment, and stores nothing', async () => {
    const { store, handler } = setup()
    const spam = await handler(post('/api/comments', { slug: 'first-post', name: 'Bot', text: 'Buy now', website: 'https://spam.example' }))
    const real = await handler(post('/api/comments', { slug: 'first-post', name: 'Erika', text: 'Nice article.', website: '' }))

    assert.deepEqual(spam, real)
    assert.equal(store.comments.length, 1)
    assert.equal(store.comments[0].name, 'Erika')
  })

  it('rejects a comment that tries to set its own status', async () => {
    const { store, handler } = setup()
    const res = await handler(post('/api/comments', { slug: 'first-post', name: 'Max', text: 'Hi', status: 'approved' }))

    assert.equal(res.statusCode, 400)
    assert.equal(store.comments.length, 0)
  })

  it('rejects an empty name and a text over 2000 characters', async () => {
    const { handler } = setup()
    assert.equal((await handler(post('/api/comments', { slug: 'first-post', name: '  ', text: 'Hi' }))).statusCode, 400)
    assert.equal((await handler(post('/api/comments', { slug: 'first-post', name: 'Max', text: 'x'.repeat(2001) }))).statusCode, 400)
  })

  it('lists approved comments only, without the sort-key suffix', async () => {
    const { store, handler } = setup()
    store.comments.push(
      { slug: 'first-post', createdAt: '2026-12-01T08:00:00.000Z#abc123', name: 'Max', text: 'Approved', status: 'approved' },
      { slug: 'first-post', createdAt: '2026-12-02T08:00:00.000Z#def456', name: 'Spam', text: 'Pending', status: 'pending' }
    )
    const res = await handler(get('/api/comments', { slug: 'first-post' }))

    assert.equal(res.statusCode, 200)
    assert.deepEqual(JSON.parse(res.body), [{ name: 'Max', text: 'Approved', createdAt: '2026-12-01T08:00:00.000Z' }])
  })

  it('needs a valid slug to list', async () => {
    const { handler } = setup()
    assert.equal((await handler(get('/api/comments', { slug: '../x' }))).statusCode, 400)
  })
})

it('answers 404 for any other route or method', async () => {
  const { handler } = setup()
  assert.equal((await handler(get('/api/visit/enter'))).statusCode, 404)
  assert.equal((await handler(post('/api/other', {}))).statusCode, 404)
})
