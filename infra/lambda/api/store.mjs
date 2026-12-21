import {
  ConditionalCheckFailedException,
  PutItemCommand,
  QueryCommand,
  UpdateItemCommand
} from '@aws-sdk/client-dynamodb'

const MAX_COMMENT_PAGES = 5

// The low-level client, not lib-dynamodb: the client ships in the Lambda Node runtime, so the bundle
// stays free of the SDK. The few attribute maps are written out by hand.
export function dynamoStore (client, { visitsTable, commentsTable }) {
  return {
    // False when the id exists already: a replayed enter beacon must not overwrite the first one.
    async putVisit (visit) {
      return conditional(client.send(new PutItemCommand({
        TableName: visitsTable,
        Item: toItem(visit),
        ConditionExpression: 'attribute_not_exists(id)'
      })))
    },

    // False when there is no visit with that id, or it was closed already.
    async exitVisit ({ id, exitAt, visibleMs, maxScroll }) {
      const values = { ':exitAt': { S: exitAt } }
      let update = 'SET exitAt = :exitAt'
      if (visibleMs !== undefined) {
        values[':visibleMs'] = { N: String(visibleMs) }
        update += ', visibleMs = :visibleMs'
      }
      if (maxScroll !== undefined) {
        values[':maxScroll'] = { N: String(maxScroll) }
        update += ', maxScroll = :maxScroll'
      }
      return conditional(client.send(new UpdateItemCommand({
        TableName: visitsTable,
        Key: { id: { S: id } },
        UpdateExpression: update,
        ConditionExpression: 'attribute_exists(id) AND attribute_not_exists(exitAt)',
        ExpressionAttributeValues: values
      })))
    },

    async putComment (comment) {
      await client.send(new PutItemCommand({ TableName: commentsTable, Item: toItem(comment) }))
    },

    // DynamoDB filters after it reads a page, so pending spam fills pages too: follow them, up to a
    // cap that keeps one request's reads bounded (each page is at most 1 MB).
    async approvedComments (slug) {
      const items = []
      let startKey
      for (let page = 0; page < MAX_COMMENT_PAGES; page++) {
        const result = await client.send(new QueryCommand({
          TableName: commentsTable,
          KeyConditionExpression: 'slug = :slug',
          FilterExpression: '#status = :approved',
          ExpressionAttributeNames: { '#status': 'status' },
          ExpressionAttributeValues: { ':slug': { S: slug }, ':approved': { S: 'approved' } },
          ExclusiveStartKey: startKey
        }))
        items.push(...(result.Items ?? []))
        startKey = result.LastEvaluatedKey
        if (!startKey) break
      }
      return items.map((item) => ({
        name: item.name.S,
        text: item.text.S,
        createdAt: item.createdAt.S
      }))
    },

    // One query per day on the byDay index, never a scan; the caller caps the number of days.
    async visitsOnDays (days) {
      const rows = []
      for (const day of days) {
        rows.push(...await queryAll({
          TableName: visitsTable,
          IndexName: 'byDay',
          KeyConditionExpression: '#day = :day',
          ExpressionAttributeNames: { '#day': 'day' },
          ExpressionAttributeValues: { ':day': { S: day } }
        }))
      }
      return rows.map(fromItem)
    },

    // The byStatus index, oldest first. Capped like approvedComments: one call reads at most
    // MAX_COMMENT_PAGES pages, so a flood of spam cannot make it slow.
    async commentsByStatus (status) {
      const items = await queryAll({
        TableName: commentsTable,
        IndexName: 'byStatus',
        KeyConditionExpression: '#status = :status',
        ExpressionAttributeNames: { '#status': 'status' },
        ExpressionAttributeValues: { ':status': { S: status } }
      }, MAX_COMMENT_PAGES)
      return items.map(fromItem)
    },

    // The daily digest's count (#213), on the byStatus index, never a scan. Select COUNT returns no
    // rows; every page is followed, because the count must be whole. Once a day, so the reads cost
    // next to nothing even with a flood of held spam.
    async countByStatus (status) {
      let count = 0
      let startKey
      do {
        const result = await client.send(new QueryCommand({
          TableName: commentsTable,
          IndexName: 'byStatus',
          KeyConditionExpression: '#status = :status',
          ExpressionAttributeNames: { '#status': 'status' },
          ExpressionAttributeValues: { ':status': { S: status } },
          Select: 'COUNT',
          ExclusiveStartKey: startKey
        }))
        count += result.Count ?? 0
        startKey = result.LastEvaluatedKey
      } while (startKey)
      return count
    },

    // False when there is no such comment: the condition keeps a mistyped id from creating a row
    // that holds only a status, as in scripts/comments.py.
    async setCommentStatus ({ slug, createdAt, status }) {
      return conditional(client.send(new UpdateItemCommand({
        TableName: commentsTable,
        Key: { slug: { S: slug }, createdAt: { S: createdAt } },
        UpdateExpression: 'SET #status = :status',
        ConditionExpression: 'attribute_exists(slug)',
        ExpressionAttributeNames: { '#status': 'status' },
        ExpressionAttributeValues: { ':status': { S: status } }
      })))
    }
  }

  async function queryAll (input, maxPages = Infinity) {
    const items = []
    let startKey
    for (let page = 0; page < maxPages; page++) {
      const result = await client.send(new QueryCommand({ ...input, ExclusiveStartKey: startKey }))
      items.push(...(result.Items ?? []))
      startKey = result.LastEvaluatedKey
      if (!startKey) break
    }
    return items
  }
}

// The reverse of toItem.
function fromItem (item) {
  const record = {}
  for (const [key, typed] of Object.entries(item)) {
    if ('BOOL' in typed) record[key] = typed.BOOL
    else if ('N' in typed) record[key] = Number(typed.N)
    else if ('S' in typed) record[key] = typed.S
  }
  return record
}

async function conditional (request) {
  try {
    await request
    return true
  } catch (error) {
    if (error instanceof ConditionalCheckFailedException) return false
    throw error
  }
}

// Strings, booleans and numbers only; undefined fields are left out of the item.
function toItem (record) {
  const item = {}
  for (const [key, value] of Object.entries(record)) {
    if (value === undefined) continue
    if (typeof value === 'boolean') item[key] = { BOOL: value }
    else if (typeof value === 'number') item[key] = { N: String(value) }
    else item[key] = { S: value }
  }
  return item
}
