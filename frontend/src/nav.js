// The site's pages in menu order, as the app bar, the drawer and the footer
// list them. Each label is written here once and read with $tr, so a link that
// names its page says the same thing everywhere and is translated only once.
export const PAGES = [
  { to: '/', label: { en: 'Home', de: 'Start', it: 'Home' }, icon: '$home' },
  { to: '/projectInfos', label: { en: 'Work', de: 'Projekte', it: 'Progetti' }, icon: '$work', footer: true },
  { to: '/experience', label: { en: 'Experience', de: 'Werdegang', it: 'Esperienza' }, icon: '$timeline', footer: true },
  { to: '/qualifications', label: { en: 'Certificates', de: 'Zertifikate', it: 'Certificati' }, icon: '$certificate', footer: true },
  { to: '/news', label: { en: 'Notes', de: 'Notizen', it: 'Note' }, icon: '$notes', footer: true },
  // The blog's posts are English only (#124); its menu label is translated like every other.
  { to: '/blog', label: { en: 'Blog', de: 'Blog', it: 'Blog' }, icon: '$blog', footer: true },
  { to: '/aboutMe', label: { en: 'About', de: 'Über mich', it: 'Chi sono' }, icon: '$about', footer: true },
  // Linked from the footer only, not from the app bar or the drawer (#126). Only the menu shows
  // icons, so this entry has none.
  { to: '/privacy', label: { en: 'Privacy', de: 'Datenschutz', it: 'Privacy' }, footer: true, menu: false },
  // The owner's statistics and comment moderation (#174), linked from nowhere and kept out of search
  // engines (`noindex` in router.js).
  { to: '/admin', label: { en: 'Admin', de: 'Admin', it: 'Admin' }, menu: false }
]

// Ends every tab title: "<page> — SITE_NAME".
export const SITE_NAME = 'Andrea Colarieti Tosti'

// The { en, de, it } label of the page at `to`, for links outside the menus.
export function pageLabel (to) {
  const page = PAGES.find(page => page.to === to)
  if (!page) throw new Error('nav.js: no page at ' + to)
  return page.label
}
