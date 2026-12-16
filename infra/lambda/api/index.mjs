import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { createHandler } from './app.mjs'
import { dynamoStore } from './store.mjs'

const store = dynamoStore(new DynamoDBClient({}), {
  visitsTable: process.env.VISITS_TABLE,
  commentsTable: process.env.COMMENTS_TABLE
})

export const handler = createHandler({ store, now: () => new Date() })
