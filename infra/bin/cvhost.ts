#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib'
import { ApiStack } from '../lib/api-stack'
import { DnsStack } from '../lib/dns-stack'
import { SiteStack } from '../lib/site-stack'

const app = new cdk.App()

const zoneDomain: string = app.node.tryGetContext('zoneDomain') ?? 'colarietitosti.info'
const siteDomain: string = app.node.tryGetContext('siteDomain') ?? zoneDomain
// The site moved from cv. to the apex on 2026-12-18 (#201): it is no longer only a CV page.
// The old cv. host and www answer with a 301 to it, so old links and rankings carry over.
const redirectDomains = [zoneDomain, `cv.${zoneDomain}`, `www.${zoneDomain}`].filter(d => d !== siteDomain)

// Pinned, not taken from the ambient profile, so a synth always produces the
// same template no matter whose shell runs it. CloudFront certificates must be
// in us-east-1, and keeping both hosting stacks there avoids cross-region references
// (which CDK implements with custom resources that complicate a destroy).
// The bucket lives here too -- for a static site behind a CDN the origin region
// only affects the rare cache miss.
const env: cdk.Environment = {
  account: app.node.tryGetContext('account') ?? process.env.CDK_DEFAULT_ACCOUNT ?? '656847041140',
  region: 'us-east-1'
}

const dns = new DnsStack(app, 'CvHostDns', {
  env,
  zoneDomain,
  description: 'CVHost - Route 53 hosted zone, mirrored from Strato',
  terminationProtection: true
})

// On since the cutover of 2026-10-02, via "cutover": true in cdk.json, so a
// plain `cdk deploy CvHostSite` can never quietly drop the live cv alias.
// Building the stack from scratch? Deploy with `-c cutover=false` first --
// see SiteStackProps.cutover for why pointing DNS at a freshly created,
// still-empty bucket is its own step.
const cutover = app.node.tryGetContext('cutover') === true ||
                app.node.tryGetContext('cutover') === 'true'

new SiteStack(app, 'CvHostSite', {
  env,
  siteDomain,
  redirectDomains,
  hostedZone: dns.hostedZone,
  cutover,
  // Empty until CvHostApi is deployed and its ApiOriginDomain output is copied into cdk.json.
  apiOriginDomain: app.node.tryGetContext('apiOriginDomain') || undefined,
  description: 'CVHost - S3 + CloudFront + ACM for the CV site'
})

// The one stack outside us-east-1: the analytics and comments data stays in the EU (the owner's
// decision 3 in infra/CLAUDE.md). It has no reference to the other two stacks, so it deploys on its own.
// The numbers are the agent's suggestions from infra/CLAUDE.md; the owner sets them.
new ApiStack(app, 'CvHostApi', {
  env: { account: env.account, region: 'eu-central-1' },
  reservedConcurrency: 5,
  monthlyBudgetUsd: 5,
  // The /admin page (#173), live and on the dev server.
  adminUrls: [`https://${siteDomain}/admin`, 'http://localhost:8080/admin'],
  adminPageUrl: `https://${siteDomain}/admin`,
  adminLoginPrefix: 'cvhost-colarietitosti-admin',
  description: 'CVHost - /api Lambda + DynamoDB for visitor analytics and blog comments'
})

cdk.Tags.of(app).add('Project', 'CVHost')
cdk.Tags.of(app).add('ManagedBy', 'cdk')

app.synth()
