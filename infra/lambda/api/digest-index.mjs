import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { PublishCommand, SNSClient } from '@aws-sdk/client-sns'
import { createDigest } from './digest.mjs'
import { dynamoStore } from './store.mjs'

const store = dynamoStore(new DynamoDBClient({}), { commentsTable: process.env.COMMENTS_TABLE })
const sns = new SNSClient({})

const publish = ({ subject, body }) => sns.send(new PublishCommand({
  TopicArn: process.env.TOPIC_ARN,
  Subject: subject,
  Message: body
}))

const digest = createDigest({ store, publish, adminUrl: process.env.ADMIN_URL })

export async function handler () {
  const result = await digest()
  console.log(JSON.stringify({ msg: 'comment digest', ...result }))
  return result
}
