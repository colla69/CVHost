import assert from 'node:assert/strict'
import { generateKeyPairSync, sign } from 'node:crypto'
import { describe, it } from 'node:test'
import { createHandler, MAX_VISIT_BODY, MAX_VISIT_DAYS } from './app.mjs'
import { adminVerifier } from './auth.mjs'
import { hasBlockedWord, hasLink, holdReason, isMostlyNonLetters, isMostlyOneCharacter } from './moderation.mjs'

const FIREFOX = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0'
const IPHONE_SAFARI = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1'
const GOOGLEBOT = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'

function fakeStore () {
  const visits = new Map()
  const comments = []
  const queriedDays = []
  return {
    visits,
    comments,
    queriedDays,
    async visitsOnDays (days) {
      queriedDays.push(...days)
      return [...visits.values()].filter((v) => days.includes(v.day))
    },
    async commentsByStatus (status) {
      return comments.filter((c) => c.status === status)
    },
    async setCommentStatus ({ slug, createdAt, status }) {
      const comment = comments.find((c) => c.slug === slug && c.createdAt === createdAt)
      if (!comment) return false
      comment.status = status
      return true
    },
    async putVisit (visit) {
      if (visits.has(visit.id)) return false
      visits.set(visit.id, visit)
      return true
    },
    async exitVisit ({ id, exitAt, visibleMs, maxScroll }) {
      const visit = visits.get(id)
      if (!visit || visit.exitAt) return false
      Object.assign(visit, { exitAt, visibleMs, maxScroll })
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
    const res = await handler(post('/api/visit/enter', { id: 'view-0001', path: '/news?q=secret', referrer: 'Example.org', from: 'reddit-claudeai' }, {
      'accept-language': 'de-DE,de;q=0.9,en;q=0.8',
      'cloudfront-viewer-country': 'DE'
    }))

    assert.equal(res.statusCode, 204)
    assert.deepEqual(store.visits.get('view-0001'), {
      id: 'view-0001',
      visitId: 'view-0001',
      path: '/news',
      enterAt: '2026-12-16T10:00:00.000Z',
      day: '2026-12-16',
      referrer: 'example.org',
      source: 'reddit-claudeai',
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

  it('stores no source when the beacon has no from tag', async () => {
    const { store, handler } = setup()
    await handler(post('/api/visit/enter', { id: 'view-0010', path: '/' }))

    assert.equal(store.visits.get('view-0010').source, undefined)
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
      { id: 'view-0005', path: '/', from: 'HN' },
      { id: 'view-0005', path: '/', from: 'hn tag' },
      { id: 'view-0005', path: '/', from: 'a'.repeat(33) },
      { id: 'view-0005', path: '/', from: 7 },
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

  it('stores the visit id that groups the views of one page load', async () => {
    const { store, handler } = setup()
    await handler(post('/api/visit/enter', { id: 'view-0007', visitId: 'visit-0001', path: '/' }))
    const res = await handler(post('/api/visit/enter', { id: 'view-0008', visitId: 'visit-0001', path: '/news' }))

    assert.equal(res.statusCode, 204)
    assert.equal(store.visits.get('view-0007').visitId, 'visit-0001')
    assert.equal(store.visits.get('view-0008').visitId, 'visit-0001')
  })

  // A bundle cached from before #189 sends no visitId: its view counts as a visit of its own.
  it('stores the view id as the visit id when the beacon has none', async () => {
    const { store, handler } = setup()
    const res = await handler(post('/api/visit/enter', { id: 'view-0009', path: '/' }))

    assert.equal(res.statusCode, 204)
    assert.equal(store.visits.get('view-0009').visitId, 'view-0009')
  })

  it('rejects a malformed visit id with 400', async () => {
    const { store, handler } = setup()
    for (const visitId of ['short', 'visit id with spaces', 'v'.repeat(65), 42, '']) {
      const res = await handler(post('/api/visit/enter', { id: 'view-0012', visitId, path: '/' }))
      assert.equal(res.statusCode, 400, JSON.stringify(visitId))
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

  it('records the scroll depth of a blog post view', async () => {
    const { store, handler } = setup()
    await handler(post('/api/visit/enter', { id: 'view-0013', path: '/blog/first-post' }))
    const res = await handler(post('/api/visit/exit', { id: 'view-0013', visibleMs: 90000, maxScroll: 75 }))

    assert.equal(res.statusCode, 204)
    assert.equal(store.visits.get('view-0013').maxScroll, 75)
  })

  it('accepts only 0, 25, 50, 75 or 100 as the scroll depth', async () => {
    const { store, handler } = setup()
    await handler(post('/api/visit/enter', { id: 'view-0014', path: '/blog/first-post' }))
    for (const maxScroll of [-25, 30, 125, 50.5, '50', null]) {
      assert.equal((await handler(post('/api/visit/exit', { id: 'view-0014', maxScroll }))).statusCode, 400, String(maxScroll))
    }
    assert.equal(store.visits.get('view-0014').exitAt, undefined)
    assert.equal((await handler(post('/api/visit/exit', { id: 'view-0014', maxScroll: 0 }))).statusCode, 204)
  })
})

describe('comment rules (#213)', () => {
  it('passes an ordinary comment', () => {
    assert.equal(holdReason({ name: 'Erika Muster', text: 'Nice article. I use Vue.js and Node.js too, e.g. at work.' }), undefined)
    assert.equal(holdReason({ name: 'Mario', text: 'Grazie, è molto utile!' }), undefined)
    assert.equal(holdReason({ name: 'Max', text: 'Wow' }), undefined)
  })

  it('finds a link in the text or the name', () => {
    for (const value of ['see http://spam.example', 'HTTPS://x', 'go to www.spam', 'cheap-pills.com today', 'visit shop.de']) {
      assert.equal(hasLink(value), true, value)
    }
    for (const value of ['Vue.js is fine', 'the end.Then more', 'z.B. so', 'a.computer']) {
      assert.equal(hasLink(value), false, value)
    }
    assert.equal(holdReason({ name: 'spam.com', text: 'Hello there' }), 'link')
  })

  it('finds a blocked word at the start of a word, in any case', () => {
    assert.equal(hasBlockedWord('Best CASINOS online'), true)
    assert.equal(hasBlockedWord('Che cazzo'), true)
    assert.equal(hasBlockedWord('Du Arschloch'), true)
    assert.equal(hasBlockedWord('I like Casablanca'), false)
    assert.equal(holdReason({ name: 'Viagra', text: 'Hello there' }), 'blocked-word')
  })

  it('finds a text that is mostly one character', () => {
    assert.equal(isMostlyOneCharacter('aaaaaab'), true)
    assert.equal(isMostlyOneCharacter('!!!!!!!!'), true)
    assert.equal(isMostlyOneCharacter('Hmm'), false)
    assert.equal(isMostlyOneCharacter('Thanks a lot'), false)
    assert.equal(holdReason({ name: 'Max', text: 'zzzzzzzz' }), 'repeated-character')
  })

  it('finds a text that is mostly not letters', () => {
    assert.equal(isMostlyNonLetters('$$$ 100 % 2024 !!'), true)
    assert.equal(isMostlyNonLetters('Größe 42, très bien'), false)
    assert.equal(holdReason({ name: 'Max', text: '12345 67890' }), 'non-letters')
  })
})

describe('/api/comments', () => {
  it('publishes an ordinary comment at once, and stores nothing from the request', async () => {
    const { store, handler } = setup()
    const res = await handler(post('/api/comments', { slug: 'first-post', name: ' Erika ', text: 'Nice article.' }))

    assert.equal(res.statusCode, 202)
    assert.deepEqual(JSON.parse(res.body), { status: 'approved' })
    assert.equal(store.comments.length, 1)
    assert.equal(store.comments[0].status, 'approved')
    assert.equal(store.comments[0].holdReason, undefined)
    assert.equal(store.comments[0].name, 'Erika')
    assert.doesNotMatch(JSON.stringify(store.comments), /192\.0\.2\.1/)
  })

  it('holds a comment a rule matches as pending, with the rule', async () => {
    const { store, handler } = setup()
    const res = await handler(post('/api/comments', { slug: 'first-post', name: 'Erika', text: 'Look at www.spam.example' }))

    assert.equal(res.statusCode, 202)
    assert.deepEqual(JSON.parse(res.body), { status: 'pending' })
    assert.equal(store.comments[0].status, 'pending')
    assert.equal(store.comments[0].holdReason, 'link')
  })

  it('serves a held comment only once the owner approves it', async () => {
    const { store, handler } = setup()
    await handler(post('/api/comments', { slug: 'first-post', name: 'Erika', text: 'Look at www.spam.example' }))
    assert.deepEqual(JSON.parse((await handler(get('/api/comments', { slug: 'first-post' }))).body), [])

    await store.setCommentStatus({ ...store.comments[0], status: 'approved' })
    assert.equal(JSON.parse((await handler(get('/api/comments', { slug: 'first-post' }))).body).length, 1)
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

describe('/api/admin', () => {
  const POOL = 'eu-central-1_TestPool1'
  const CLIENT = 'test-admin-client'
  const KID = 'test-key'
  const signingKey = generateKeyPairSync('rsa', { modulusLength: 2048 })
  const otherKey = generateKeyPairSync('rsa', { modulusLength: 2048 })

  // A fake JWKS, so the real aws-jwt-verify check runs without fetching anything from AWS.
  function adminSetup () {
    const verifier = adminVerifier({ userPoolId: POOL, clientId: CLIENT })
    verifier.cacheJwks({ keys: [{ ...signingKey.publicKey.export({ format: 'jwk' }), kid: KID, alg: 'RS256', use: 'sig' }] })
    const store = fakeStore()
    const handler = createHandler({ store, now: () => new Date('2026-12-16T10:00:00.000Z'), verifier })
    return { store, handler }
  }

  // Test-only signing, to make tokens the way Cognito does: RS256 over header.payload.
  function token (claims = {}, key = signingKey.privateKey) {
    const nowSeconds = Math.floor(Date.now() / 1000)
    const encode = (part) => Buffer.from(JSON.stringify(part)).toString('base64url')
    const unsigned = `${encode({ alg: 'RS256', kid: KID })}.${encode({
      sub: 'admin-sub',
      iss: `https://cognito-idp.eu-central-1.amazonaws.com/${POOL}`,
      client_id: CLIENT,
      token_use: 'access',
      scope: 'openid email',
      iat: nowSeconds - 60,
      exp: nowSeconds + 3600,
      ...claims
    })}`
    return `${unsigned}.${sign('RSA-SHA256', Buffer.from(unsigned), key).toString('base64url')}`
  }

  function withToken (event, value) {
    event.headers = { ...event.headers, authorization: `Bearer ${value}` }
    return event
  }

  const visitsRequest = () => get('/api/admin/visits', { from: '2026-12-01', to: '2026-12-02' })

  it('refuses no token, a bad, an expired, another client\'s and an id token with 401', async () => {
    const { handler } = adminSetup()
    const refused = [
      visitsRequest(),
      withToken(visitsRequest(), 'not-a-jwt'),
      withToken(visitsRequest(), token({}, otherKey.privateKey)),
      withToken(visitsRequest(), token({ exp: Math.floor(Date.now() / 1000) - 60 })),
      withToken(visitsRequest(), token({ client_id: 'some-other-client' })),
      withToken(visitsRequest(), token({ token_use: 'id', aud: CLIENT }))
    ]
    for (const event of refused) {
      const res = await handler(event)
      assert.equal(res.statusCode, 401, event.headers.authorization)
      assert.equal(res.body, '{"error":"unauthorized"}')
    }
  })

  it('refuses every admin route without a token', async () => {
    const { store, handler } = adminSetup()
    store.comments.push({ slug: 'first-post', createdAt: '2026-12-02T08:00:00.000Z#def456', name: 'Spam', text: 'Pending', status: 'pending' })
    const events = [
      get('/api/admin/comments', { status: 'pending' }),
      post('/api/admin/comments/approve', { slug: 'first-post', createdAt: '2026-12-02T08:00:00.000Z#def456' }),
      post('/api/admin/comments/reject', { slug: 'first-post', createdAt: '2026-12-02T08:00:00.000Z#def456' })
    ]
    for (const event of events) assert.equal((await handler(event)).statusCode, 401, event.rawPath)
    assert.equal(store.comments[0].status, 'pending')
  })

  it('returns the visits of each day in the range with a valid token', async () => {
    const { store, handler } = adminSetup()
    store.visits.set('a', { id: 'a', day: '2026-11-30', path: '/' })
    store.visits.set('b', { id: 'b', day: '2026-12-01', path: '/' })
    store.visits.set('c', { id: 'c', visitId: 'visit-b', day: '2026-12-02', path: '/news' })
    const res = await handler(withToken(visitsRequest(), token()))

    assert.equal(res.statusCode, 200)
    assert.deepEqual(JSON.parse(res.body).map((v) => v.id), ['b', 'c'])
    assert.equal(JSON.parse(res.body)[1].visitId, 'visit-b')
    assert.deepEqual(store.queriedDays, ['2026-12-01', '2026-12-02'])
  })

  it(`caps the range at ${MAX_VISIT_DAYS} days and checks the dates`, async () => {
    const { store, handler } = adminSetup()
    const ask = (from, to) => handler(withToken(get('/api/admin/visits', { from, to }), token()))

    assert.equal((await ask('2026-12-01', '2026-12-31')).statusCode, 200)
    assert.equal(store.queriedDays.length, MAX_VISIT_DAYS)
    const bad = [['2026-12-01', '2027-01-01'], ['2026-12-02', '2026-12-01'], ['2026-02-30', '2026-03-01'], ['2026-12-01', undefined], ['1 Dec', '2026-12-02']]
    for (const [from, to] of bad) {
      assert.equal((await ask(from, to)).statusCode, 400, `${from} ${to}`)
    }
  })

  it('lists comments by status, pending by default, with their full id', async () => {
    const { store, handler } = adminSetup()
    store.comments.push(
      { slug: 'first-post', createdAt: '2026-12-01T08:00:00.000Z#abc123', name: 'Max', text: 'Approved', status: 'approved' },
      { slug: 'first-post', createdAt: '2026-12-02T08:00:00.000Z#def456', name: 'Spam', text: 'Pending', status: 'pending' }
    )
    const pending = await handler(withToken(get('/api/admin/comments'), token()))
    const approved = await handler(withToken(get('/api/admin/comments', { status: 'approved' }), token()))
    const unknown = await handler(withToken(get('/api/admin/comments', { status: 'all' }), token()))

    assert.deepEqual(JSON.parse(pending.body).map((c) => c.createdAt), ['2026-12-02T08:00:00.000Z#def456'])
    assert.deepEqual(JSON.parse(approved.body).map((c) => c.name), ['Max'])
    assert.equal(unknown.statusCode, 400)
  })

  it('approves and rejects a comment by slug and createdAt, and answers 404 for an unknown one', async () => {
    const { store, handler } = adminSetup()
    store.comments.push(
      { slug: 'first-post', createdAt: '2026-12-02T08:00:00.000Z#aaa111', name: 'Erika', text: 'Nice', status: 'pending' },
      { slug: 'first-post', createdAt: '2026-12-02T09:00:00.000Z#bbb222', name: 'Spam', text: 'Buy', status: 'pending' }
    )
    const moderate = (action, createdAt, extra = {}) =>
      handler(withToken(post(`/api/admin/comments/${action}`, { slug: 'first-post', createdAt, ...extra }), token()))

    assert.equal((await moderate('approve', '2026-12-02T08:00:00.000Z#aaa111')).statusCode, 204)
    assert.equal((await moderate('reject', '2026-12-02T09:00:00.000Z#bbb222')).statusCode, 204)
    assert.equal((await moderate('approve', '2026-12-03T09:00:00.000Z#ccc333')).statusCode, 404)
    assert.equal((await moderate('approve', '2026-12-02T09:00:00.000Z#bbb222', { status: 'pending' })).statusCode, 400)
    assert.deepEqual(store.comments.map((c) => c.status), ['approved', 'rejected'])
  })
})
