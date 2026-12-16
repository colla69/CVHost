import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { createHandler } from './app.mjs'
import { adminVerifier } from './auth.mjs'
import { dynamoStore } from './store.mjs'

const store = dynamoStore(new DynamoDBClient({}), {
  visitsTable: process.env.VISITS_TABLE,
  commentsTable: process.env.COMMENTS_TABLE
})

const verifier = adminVerifier({
  userPoolId: process.env.ADMIN_USER_POOL_ID,
  clientId: process.env.ADMIN_CLIENT_ID
})

export const handler = createHandler({ store, now: () => new Date(), verifier })
