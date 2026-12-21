import * as cdk from 'aws-cdk-lib'
import * as budgets from 'aws-cdk-lib/aws-budgets'
import * as cognito from 'aws-cdk-lib/aws-cognito'
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb'
import * as events from 'aws-cdk-lib/aws-events'
import * as targets from 'aws-cdk-lib/aws-events-targets'
import * as lambda from 'aws-cdk-lib/aws-lambda'
import * as nodejs from 'aws-cdk-lib/aws-lambda-nodejs'
import * as logs from 'aws-cdk-lib/aws-logs'
import * as sns from 'aws-cdk-lib/aws-sns'
import * as subscriptions from 'aws-cdk-lib/aws-sns-subscriptions'
import { Construct } from 'constructs'
import * as path from 'path'

export interface ApiStackProps extends cdk.StackProps {
  /** Throttles a flood of requests instead of billing it (infra/CLAUDE.md, cost guards). */
  reservedConcurrency: number
  /** Monthly cost, in USD, above which AWS Budgets emails the owner. It warns; it stops nothing. */
  monthlyBudgetUsd: number
  /** Where the managed login sends the owner back after sign-in and sign-out: the /admin page (#173). */
  adminUrls: string[]
  /** The live /admin page, linked from the daily mail about held comments (#213). */
  adminPageUrl: string
  /** The Cognito prefix domain, <prefix>.auth.<region>.amazoncognito.com. Unique per region. */
  adminLoginPrefix: string
}

/**
 * Stack 3 of 3: the /api backend for visitor analytics and blog comments (#120, #121), and the
 * Cognito pool that guards its /api/admin routes (#173).
 *
 *   CloudFront /api/*  ->  Lambda function URL  ->  DynamoDB (Visits, Comments)
 *                          /api/admin/* checks a Cognito access token first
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
    // beacons. The indexes answer the dashboard's questions without a scan: "views of one page over
    // a date range", "all views on one day" and "the views of one visit". No TTL: the owner keeps the raw rows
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
        },
        // The views of one page load, in order (#189). DynamoDB adds one index per update, so a
        // fourth one needs a deploy of its own.
        {
          indexName: 'byVisit',
          partitionKey: { name: 'visitId', type: dynamodb.AttributeType.STRING },
          sortKey: { name: 'enterAt', type: dynamodb.AttributeType.STRING }
        }
      ]
    })

    // Sort key: the ISO time plus a short random suffix, so the comments of one article come back
    // in order. The moderation status is an attribute (pending | approved | rejected), filtered on
    // read across at most five query pages (lambda/api/store.mjs).
    // byStatus lets the admin list "all pending comments" across every article without a scan (#173).
    const comments = new dynamodb.TableV2(this, 'Comments', {
      partitionKey: { name: 'slug', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'createdAt', type: dynamodb.AttributeType.STRING },
      billing: dynamodb.Billing.onDemand(),
      removalPolicy: cdk.RemovalPolicy.RETAIN,
      globalSecondaryIndexes: [
        {
          indexName: 'byStatus',
          partitionKey: { name: 'status', type: dynamodb.AttributeType.STRING },
          sortKey: { name: 'createdAt', type: dynamodb.AttributeType.STRING }
        }
      ]
    })

    // The admin login (#173): one user, the owner, created by hand with the CLI (infra/CLAUDE.md).
    // Essentials tier with TOTP only, because Essentials is free up to 10,000 monthly users and SMS
    // or email codes would be billed through SNS or SES. RETAIN, so a stack delete keeps the login.
    const adminPool = new cognito.UserPool(this, 'AdminPool', {
      userPoolName: 'cvhost-admin',
      featurePlan: cognito.FeaturePlan.ESSENTIALS,
      selfSignUpEnabled: false,
      signInAliases: { email: true },
      mfa: cognito.Mfa.REQUIRED,
      mfaSecondFactor: { sms: false, otp: true, email: false },
      passwordPolicy: {
        minLength: 16,
        requireLowercase: true,
        requireUppercase: true,
        requireDigits: true,
        requireSymbols: true,
        tempPasswordValidity: cdk.Duration.days(3)
      },
      // Cognito's own sender, not SES: a reset mail a year is far inside its free quota.
      accountRecovery: cognito.AccountRecovery.EMAIL_ONLY,
      removalPolicy: cdk.RemovalPolicy.RETAIN
    })

    // The classic hosted UI on a Cognito prefix domain: no certificate, and no branding resource
    // to keep, which the newer managed login pages need before they render.
    adminPool.addDomain('AdminLogin', { cognitoDomain: { domainPrefix: props.adminLoginPrefix } })

    // Public client for a browser page: no secret, authorization code with PKCE. Cognito asks for
    // PKCE whenever the page sends a code_challenge; nothing to switch on here.
    const adminClient = adminPool.addClient('AdminClient', {
      generateSecret: false,
      authFlows: {},
      supportedIdentityProviders: [cognito.UserPoolClientIdentityProvider.COGNITO],
      oAuth: {
        flows: { authorizationCodeGrant: true },
        scopes: [cognito.OAuthScope.OPENID, cognito.OAuthScope.EMAIL],
        callbackUrls: props.adminUrls,
        logoutUrls: props.adminUrls
      },
      accessTokenValidity: cdk.Duration.hours(1),
      idTokenValidity: cdk.Duration.hours(1),
      refreshTokenValidity: cdk.Duration.days(1),
      preventUserExistenceErrors: true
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
        COMMENTS_TABLE: comments.tableName,
        ADMIN_USER_POOL_ID: adminPool.userPoolId,
        ADMIN_CLIENT_ID: adminClient.userPoolClientId
      },
      // The AWS SDK ships in the runtime and stays out of the bundle; isbot and aws-jwt-verify go in.
      bundling: {
        format: nodejs.OutputFormat.ESM,
        minify: true,
        externalModules: ['@aws-sdk/*']
      }
    })

    // Query covers the indexes the admin routes read (byDay, byStatus); UpdateItem on Comments is
    // the admin's approve and reject.
    visits.grant(api, 'dynamodb:PutItem', 'dynamodb:UpdateItem', 'dynamodb:Query')
    comments.grant(api, 'dynamodb:PutItem', 'dynamodb:Query', 'dynamodb:UpdateItem')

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
    // No budgetName on purpose. A new address replaces the budget, and CloudFormation creates the
    // new one before it deletes the old one. On 2026-12-16 the fixed name 'CVHost-monthly' made
    // that replacement clash with the old budget, and the deploy rolled back (#184). A generated
    // name is unique for each replacement.
    new budgets.CfnBudget(this, 'MonthlyBudget', {
      budget: {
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

    // The daily mail about held comments (#213). Through SNS, not AWS Budgets like the alert above,
    // so it is new: after the first deploy SNS mails a confirmation link that the owner must click
    // once (README.md). Its own parameter, not BudgetEmail: the owner named a separate recipient on
    // #213, and changing BudgetEmail replaces the budget and moves the cost alerts too.
    //   cdk deploy CvHostApi --parameters CvHostApi:CommentAlertEmail=<address>
    const commentAlertEmail = new cdk.CfnParameter(this, 'CommentAlertEmail', {
      type: 'String',
      description: 'Address that gets the daily mail when blog comments wait for review',
      noEcho: true
    })
    const commentAlerts = new sns.Topic(this, 'CommentAlerts', {
      displayName: 'CVHost comments'
    })
    commentAlerts.addSubscription(new subscriptions.EmailSubscription(commentAlertEmail.valueAsString))

    // Its own small function, so the public API function gets no right to publish.
    const digestLogGroup = new logs.LogGroup(this, 'DigestLogs', {
      retention: logs.RetentionDays.ONE_MONTH,
      removalPolicy: cdk.RemovalPolicy.DESTROY
    })
    const digest = new nodejs.NodejsFunction(this, 'CommentDigestFunction', {
      description: 'CVHost: daily mail when blog comments wait for review',
      entry: path.join(__dirname, '..', 'lambda', 'api', 'digest-index.mjs'),
      handler: 'handler',
      runtime: lambda.Runtime.NODEJS_22_X,
      architecture: lambda.Architecture.ARM_64,
      memorySize: 128,
      // No reserved concurrency: it has no URL, and only the daily rule below invokes it.
      timeout: cdk.Duration.seconds(30),
      logGroup: digestLogGroup,
      environment: {
        COMMENTS_TABLE: comments.tableName,
        TOPIC_ARN: commentAlerts.topicArn,
        ADMIN_URL: props.adminPageUrl
      },
      bundling: {
        format: nodejs.OutputFormat.ESM,
        minify: true,
        externalModules: ['@aws-sdk/*']
      }
    })
    comments.grant(digest, 'dynamodb:Query')
    commentAlerts.grantPublish(digest)

    // 07:00 UTC, 08:00 or 09:00 in Berlin: one run a day.
    new events.Rule(this, 'CommentDigestSchedule', {
      description: 'Once a day: mail the owner when blog comments wait for review',
      schedule: events.Schedule.cron({ minute: '0', hour: '7' }),
      targets: [new targets.LambdaFunction(digest)]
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

    // For the /admin page. None of them is a secret: the browser sees all three.
    new cdk.CfnOutput(this, 'AdminUserPoolId', { value: adminPool.userPoolId })
    new cdk.CfnOutput(this, 'AdminClientId', { value: adminClient.userPoolClientId })
    new cdk.CfnOutput(this, 'AdminLoginDomain', {
      value: `${props.adminLoginPrefix}.auth.${this.region}.amazoncognito.com`
    })
  }
}
