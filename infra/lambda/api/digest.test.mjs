import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { createDigest, digestMessage } from './digest.mjs'

const ADMIN = 'https://site.example/admin'

function setup (pending) {
  const published = []
  const counted = []
  const store = { async countByStatus (status) { counted.push(status); return pending } }
  const digest = createDigest({ store, publish: async (message) => { published.push(message) }, adminUrl: ADMIN })
  return { digest, published, counted }
}

describe('the daily comment digest (#213)', () => {
  it('sends nothing when no comment waits', async () => {
    const { digest, published, counted } = setup(0)
    assert.deepEqual(await digest(), { pending: 0, sent: false })
    assert.deepEqual(published, [])
    assert.deepEqual(counted, ['pending'])
  })

  it('sends one mail with the count and the link to /admin', async () => {
    const { digest, published } = setup(3)
    assert.deepEqual(await digest(), { pending: 3, sent: true })
    assert.equal(published.length, 1)
    assert.match(published[0].subject, /3 comments are waiting/)
    assert.match(published[0].body, /3 comments are waiting/)
    assert.ok(published[0].body.includes(ADMIN))
  })

  it('says "1 comment is" for one', () => {
    assert.match(digestMessage(1, ADMIN).subject, /1 comment is waiting/)
  })
})
