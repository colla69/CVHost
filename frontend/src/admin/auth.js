// Sign-in for the /admin page (#174): Cognito's hosted login, authorization code flow with PKCE,
// written with fetch and crypto.subtle because the site takes no auth library (CLAUDE.md). The pool
// and its app client are #173's (infra/CLAUDE.md, The admin API).
//
// sessionStorage holds the PKCE verifier during the redirect and the tokens afterwards. Only this
// module touches it, and only after the owner presses "Sign in": the storage is strictly necessary
// for the login they asked for (§ 25(2) Nr. 2 TDDDG). The refresh token is never kept, so a session
// ends after the access token's hour.
const LOGIN_DOMAIN = import.meta.env.VITE_ADMIN_LOGIN_DOMAIN || ''
const CLIENT_ID = import.meta.env.VITE_ADMIN_CLIENT_ID || ''
const SCOPE = 'openid email'

const TOKEN_KEY = 'lg-admin-token'
const PENDING_KEY = 'lg-admin-pkce'

export function isConfigured () {
  return Boolean(LOGIN_DOMAIN && CLIENT_ID)
}

// The access token while it is still valid, otherwise nothing.
export function accessToken () {
  const stored = readJson(TOKEN_KEY)
  if (!stored || typeof stored.accessToken !== 'string' || !(stored.expiresAt > Date.now())) return undefined
  return stored.accessToken
}

export async function signIn () {
  const verifier = randomText(32)
  const state = randomText(16)
  sessionStorage.setItem(PENDING_KEY, JSON.stringify({ verifier, state }))
  const query = new URLSearchParams({
    response_type: 'code',
    client_id: CLIENT_ID,
    redirect_uri: redirectUri(),
    scope: SCOPE,
    state,
    code_challenge: await challengeFor(verifier),
    code_challenge_method: 'S256'
  })
  window.location.assign('https://' + LOGIN_DOMAIN + '/oauth2/authorize?' + query)
}

// Trades the code from Cognito's redirect for tokens. Returns false when the state does not match
// the one this tab sent, which is how a forged or replayed redirect shows.
export async function finishSignIn ({ code, state }) {
  const pending = readJson(PENDING_KEY)
  sessionStorage.removeItem(PENDING_KEY)
  if (!pending || pending.state !== state) return false
  const response = await fetch('https://' + LOGIN_DOMAIN + '/oauth2/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: CLIENT_ID,
      code,
      redirect_uri: redirectUri(),
      code_verifier: pending.verifier
    })
  })
  if (!response.ok) throw new Error('admin token: ' + response.status)
  const tokens = await response.json()
  sessionStorage.setItem(TOKEN_KEY, JSON.stringify({
    accessToken: tokens.access_token,
    expiresAt: Date.now() + tokens.expires_in * 1000
  }))
  return true
}

// Drops the tokens in this tab, for a sign-out and for a 401 alike.
export function forgetTokens () {
  sessionStorage.removeItem(TOKEN_KEY)
  sessionStorage.removeItem(PENDING_KEY)
}

// Ends Cognito's own session too, or the next "Sign in" would pass without a password.
export function signOut () {
  forgetTokens()
  const query = new URLSearchParams({ client_id: CLIENT_ID, logout_uri: redirectUri() })
  window.location.assign('https://' + LOGIN_DOMAIN + '/logout?' + query)
}

// The callback and sign-out URLs #173 registers: https://cv.colarietitosti.info/admin and
// http://localhost:8080/admin.
function redirectUri () {
  return window.location.origin + '/admin'
}

function readJson (key) {
  try {
    return JSON.parse(sessionStorage.getItem(key))
  } catch {
    return null
  }
}

function randomText (bytes) {
  return base64Url(crypto.getRandomValues(new Uint8Array(bytes)))
}

async function challengeFor (verifier) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))
  return base64Url(new Uint8Array(digest))
}

function base64Url (bytes) {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
