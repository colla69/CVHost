// The rules that hold a new comment back for the owner (#213). A comment that none of them matches
// goes live at once. Rules only, by the owner's decision of 2026-12-21: no language model and no
// moderation service, so the text never leaves the AWS account. src/fakeApi.js in the frontend
// imports this file too, so staging holds back the same comments as the site.
//
// A rule that is too eager costs little: the comment waits for the owner, nothing is deleted.

// Endings common in spam links. A list, not "any letters after a dot", so that "Vue.js" or
// "end.Then" in a normal comment is not taken for a domain.
const TLDS = ['com', 'net', 'org', 'info', 'biz', 'io', 'co', 'me', 'ly', 'xyz', 'top', 'site',
  'online', 'shop', 'store', 'app', 'dev', 'ru', 'cn', 'de', 'it', 'eu', 'uk', 'us']
const LINK = new RegExp(`https?:|www\\.|[\\p{L}\\p{N}-]+\\.(${TLDS.join('|')})(?![\\p{L}\\p{N}])`, 'iu')

// Short on purpose. A word matches when a word of the comment starts with it ("casinos" too).
// Spam words first, then the plainest insults in English, German and Italian.
const BLOCKED_WORDS = [
  // spam
  'viagra', 'cialis', 'casino', 'porn', 'forex', 'bitcoin',
  // en
  'fuck', 'cunt', 'asshole',
  // de
  'arschloch', 'wichser', 'fotze', 'hurensohn',
  // it
  'cazzo', 'stronzo', 'vaffanculo', 'puttana'
]

// Below this length a word like "Wow" would count as mostly one character.
const MIN_LENGTH_FOR_SHAPE = 5

/**
 * The first rule a comment matches, or undefined when it may go live. `name` and `text` are
 * trimmed already.
 *
 *   holdReason({ name: 'Erika', text: 'Nice post.' })        // undefined
 *   holdReason({ name: 'Erika', text: 'see www.spam.test' }) // 'link'
 */
export function holdReason ({ name, text }) {
  if (hasLink(name) || hasLink(text)) return 'link'
  if (hasBlockedWord(name) || hasBlockedWord(text)) return 'blocked-word'
  if (isMostlyOneCharacter(text)) return 'repeated-character'
  if (isMostlyNonLetters(text)) return 'non-letters'
  return undefined
}

export function hasLink (value) {
  return LINK.test(value)
}

export function hasBlockedWord (value) {
  const words = value.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []
  return words.some((word) => BLOCKED_WORDS.some((blocked) => word.startsWith(blocked)))
}

export function isMostlyOneCharacter (value) {
  const chars = [...value.toLowerCase().replace(/\s/g, '')]
  if (chars.length < MIN_LENGTH_FOR_SHAPE) return false
  const counts = new Map()
  for (const char of chars) counts.set(char, (counts.get(char) ?? 0) + 1)
  return Math.max(...counts.values()) > chars.length / 2
}

export function isMostlyNonLetters (value) {
  const chars = [...value.replace(/\s/g, '')]
  if (chars.length < MIN_LENGTH_FOR_SHAPE) return false
  const letters = chars.filter((char) => /\p{L}/u.test(char)).length
  return letters < chars.length / 2
}
