import * as cdk from 'aws-cdk-lib'
import * as budgets from 'aws-cdk-lib/aws-budgets'
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb'
import * as lambda from 'aws-cdk-lib/aws-lambda'
import * as nodejs from 'aws-cdk-lib/aws-lambda-nodejs'
import * as logs from 'aws-cdk-lib/aws-logs'
import { Construct } from 'constructs'
import * as path from 'path'

export interface ApiStackProps extends cdk.StackProps {
  /** Throttles a flood of requests instead of billing it (infra/CLAUDE.md, cost guards). */
  reservedConcurrency: number
  /** Monthly cost, in USD, above which AWS Budgets emails the owner. It warns; it stops nothing. */
  monthlyBudgetUsd: number
}

/**
 * Stack 3 of 3: the /api backend for visitor analytics and blog comments (#120, #121).
 *
 *   CloudFront /api/*  ->  Lambda function URL  ->  DynamoDB (Visits, Comments)
 *
 * In eu-central-1, so the data stays in the EU (the owner's decision 3 in infra/CLAUDE.md). The
 * CloudFront behaviour lives in CvHostSite in us-east-1 and reaches this stack through the function
 * URL's hostname, copied into cdk.json as apiOriginDomain after the first deploy. A plain string
 * instead of a cross-region reference keeps CDK's SSM custom resources out of both stacks.
 *
 * The function URL is public (auth NONE). CloudFront's origin access control would sign the origin
 * request, but for a POST it needs the browser to send a SHA-256 of the body in
 * x-amz-content-sha256, which navigator.sendBeacon cannot set. Whoever finds the URL can call it
 * directly. Reserved concurrency caps calls running at once, not calls per second: a sustained
 * flood of a few hundred valid requests a second would still be billed (README.md, Cost). Only a
 * rate limit, such as an AWS WAF rate-based rule on the distribution, would cap that.
 */
export class ApiStack extends cdk.Stack {
  constructor (scope: Construct, id: string, props: ApiStackProps) {
    super(scope, id, props)

    // One row per page view, keyed by the in-memory id the page sends with its enter and exit
    // beacons. The two indexes answer the later dashboard's questions without a scan: "views of one
    // page over a date range" and "all views on one day". No TTL: the owner keeps the raw rows
    // (decision 4). RETAIN, because a stack delete must never take the history with it.
    const visits = new dynamodb.TableV2(this, 'Visits', {
      partitionKey: { name: 'id', type: dynamodb.AttributeType.STRING },
      billing: dynamodb.Billing.onDemand(),
      removalPolicy: cdk.RemovalPolicy.RETAIN,
      globalSecondaryIndexes: [
        {
          indexName: 'byPath',
          partitionKey: { name: 'path', type: dynamodb.AttributeType.STRING },
          sortKey: { name: 'enterAt', type: dynamodb.AttributeType.STRING }
        },
        {
          indexName: 'byDay',
          partitionKey: { name: 'day', type: dynamodb.AttributeType.STRING },
          sortKey: { name: 'enterAt', type: dynamodb.AttributeType.STRING }
        }
      ]
    })

    // Sort key: the ISO time plus a short random suffix, so the comments of one article come back
    // in order. The moderation status is an attribute (pending | approved | rejected), filtered on
    // read across at most five query pages (lambda/api/store.mjs).
    const comments = new dynamodb.TableV2(this, 'Comments', {
      partitionKey: { name: 'slug', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'createdAt', type: dynamodb.AttributeType.STRING },
      billing: dynamodb.Billing.onDemand(),
      removalPolicy: cdk.RemovalPolicy.RETAIN
    })

    // Not forever: the function logs errors only, and a month is enough to read them.
    const logGroup = new logs.LogGroup(this, 'ApiLogs', {
      retention: logs.RetentionDays.ONE_MONTH,
      removalPolicy: cdk.RemovalPolicy.DESTROY
    })

    const api = new nodejs.NodejsFunction(this, 'ApiFunction', {
      description: 'CVHost /api: visit beacons and blog comments',
      entry: path.join(__dirname, '..', 'lambda', 'api', 'index.mjs'),
      handler: 'handler',
      runtime: lambda.Runtime.NODEJS_22_X,
      architecture: lambda.Architecture.ARM_64,
      memorySize: 128,
      timeout: cdk.Duration.seconds(5),
      reservedConcurrentExecutions: props.reservedConcurrency,
      logGroup,
      environment: {
        VISITS_TABLE: visits.tableName,
        COMMENTS_TABLE: comments.tableName
      },
      // The AWS SDK ships in the runtime and stays out of the bundle; isbot goes in.
      bundling: {
        format: nodejs.OutputFormat.ESM,
        minify: true,
        externalModules: ['@aws-sdk/*']
      }
    })

    visits.grant(api, 'dynamodb:PutItem', 'dynamodb:UpdateItem')
    comments.grant(api, 'dynamodb:PutItem', 'dynamodb:Query')

    const url = api.addFunctionUrl({ authType: lambda.FunctionUrlAuthType.NONE })

    // Budgets are account-wide whatever region the stack is in. The address comes in as a
    // parameter so that it never lands in this public repo:
    //   cdk deploy CvHostApi --parameters CvHostApi:BudgetEmail=<address>
    // Later deploys reuse the stored value.
    const budgetEmail = new cdk.CfnParameter(this, 'BudgetEmail', {
      type: 'String',
      description: 'Address that AWS Budgets emails when the monthly cost crosses the limit',
      noEcho: true
    })

    const subscribers = [{ subscriptionType: 'EMAIL', address: budgetEmail.valueAsString }]
    new budgets.CfnBudget(this, 'MonthlyBudget', {
      budget: {
        budgetName: 'CVHost-monthly',
        budgetType: 'COST',
        timeUnit: 'MONTHLY',
        budgetLimit: { amount: props.monthlyBudgetUsd, unit: 'USD' }
      },
      notificationsWithSubscribers: [
        {
          notification: { notificationType: 'ACTUAL', comparisonOperator: 'GREATER_THAN', threshold: 100, thresholdType: 'PERCENTAGE' },
          subscribers
        },
        {
          notification: { notificationType: 'FORECASTED', comparisonOperator: 'GREATER_THAN', threshold: 100, thresholdType: 'PERCENTAGE' },
          subscribers
        }
      ]
    })

    new cdk.CfnOutput(this, 'ApiOriginDomain', {
      // https://<id>.lambda-url.eu-central-1.on.aws/ -> <id>.lambda-url.eu-central-1.on.aws
      value: cdk.Fn.select(2, cdk.Fn.split('/', url.url)),
      description: 'Copy into infra/cdk.json as apiOriginDomain, then deploy CvHostSite'
    })

    new cdk.CfnOutput(this, 'VisitsTableName', { value: visits.tableName })
    new cdk.CfnOutput(this, 'CommentsTableName', {
      value: comments.tableName,
      description: 'Approve a comment by setting its status to approved'
    })
  }
}
