/**
 * The daily mail about held comments (#213). It runs once a day from an EventBridge rule, counts the
 * pending comments on the byStatus index, and publishes to an SNS topic with the owner's email
 * subscription. It sends nothing when no comment waits. The mail carries the count and a link to
 * /admin, and never a comment's text: that came from strangers.
 *
 *   const digest = createDigest({ store: dynamoStore(client, tables), publish, adminUrl })
 *   await digest() // { pending: 2, sent: true }
 */
export function createDigest ({ store, publish, adminUrl }) {
  return async function digest () {
    const pending = await store.countByStatus('pending')
    if (pending === 0) return { pending, sent: false }
    await publish(digestMessage(pending, adminUrl))
    return { pending, sent: true }
  }
}

export function digestMessage (pending, adminUrl) {
  const comments = pending === 1 ? '1 comment is' : `${pending} comments are`
  return {
    subject: `CVHost: ${comments} waiting for review`,
    body: `${comments} waiting for review on the blog.\n\nApprove or reject them at ${adminUrl}\n`
  }
}
