import { CognitoJwtVerifier } from 'aws-jwt-verify'

/**
 * The check behind every /api/admin route (#173): an access token from the admin pool's one app
 * client. aws-jwt-verify checks the signature against the pool's JWKS (fetched once and cached),
 * the issuer, token_use, client_id and expiry. Tests hand it a fake JWKS with cacheJwks.
 *
 *   const verifier = adminVerifier({ userPoolId: 'eu-central-1_abc', clientId: '123' })
 *   const claims = await verifier.verify(token) // throws when the token does not hold
 */
export function adminVerifier ({ userPoolId, clientId }) {
  return CognitoJwtVerifier.create({ userPoolId, clientId, tokenUse: 'access' })
}
