import {
  ConditionalCheckFailedException,
  PutItemCommand,
  QueryCommand,
  UpdateItemCommand
} from '@aws-sdk/client-dynamodb'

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
    async exitVisit ({ id, exitAt, visibleMs }) {
      const values = { ':exitAt': { S: exitAt } }
      let update = 'SET exitAt = :exitAt'
      if (visibleMs !== undefined) {
        values[':visibleMs'] = { N: String(visibleMs) }
        update += ', visibleMs = :visibleMs'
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

    async approvedComments (slug) {
      const result = await client.send(new QueryCommand({
        TableName: commentsTable,
        KeyConditionExpression: 'slug = :slug',
        FilterExpression: '#status = :approved',
        ExpressionAttributeNames: { '#status': 'status' },
        ExpressionAttributeValues: { ':slug': { S: slug }, ':approved': { S: 'approved' } },
        Limit: 200
      }))
      return (result.Items ?? []).map((item) => ({
        name: item.name.S,
        text: item.text.S,
        createdAt: item.createdAt.S
      }))
    }
  }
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
