import { watch } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import { lang, tr } from '@/i18n'
import { SITE_NAME, pageLabel } from '@/nav'
import Home from '@/components/Home'
import aboutMe from '@/components/CV/AboutMe'
import projectInfos from '@/components/projectInfos/projectInfos'
import news from '@/components/news/news'
import experienceAndEducation from '@/components/CV/ExperienceAndEducation'
import qualifications from '@/components/CV/Qualifications'
import blogList from '@/components/blog/BlogList'
import blogPost from '@/components/blog/BlogPost'
import privacy from '@/components/Privacy'

// The app bar's 52px plus a little air, in pixels.
const APP_BAR_CLEARANCE = 72

const router = createRouter({
  history: createWebHistory(),
  // Land at the top of a new page; keep the position when going back. A link
  // with a hash (Home's /projectInfos#work, #170) lands on that element, with
  // room for the fixed 52px app bar (Menu.vue) above it.
  scrollBehavior (to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, top: APP_BAR_CLEARANCE }
    return { top: 0 }
  },
  // A page's tab title is its menu label, read from nav.js, except where the
  // two deliberately differ (the home page).
  routes: [
    { path: '/', component: Home, meta: { title: { en: 'Software engineer and builder', de: 'Softwareentwickler und Tüftler', it: 'Sviluppatore software e smanettone' } } },
    { path: '/aboutMe', component: aboutMe, meta: { title: pageLabel('/aboutMe') } },
    { path: '/experience', component: experienceAndEducation, meta: { title: pageLabel('/experience') } },
    { path: '/projectInfos', component: projectInfos, meta: { title: pageLabel('/projectInfos') } },
    { path: '/news', component: news, meta: { title: pageLabel('/news') } },
    { path: '/qualifications', component: qualifications, meta: { title: pageLabel('/qualifications') } },
    { path: '/blog', component: blogList, meta: { title: pageLabel('/blog') } },
    // BlogPost replaces this title with the post's own once the post has loaded.
    { path: '/blog/:slug', component: blogPost, meta: { title: pageLabel('/blog') } },
    { path: '/privacy', component: privacy, meta: { title: pageLabel('/privacy') } },

    // The Contact page moved into Home's "Say hello" card in #106 (2026-12-14). Links from outside
    // the site may still point at /contact; its own redirect keeps that working if the catch-all
    // ever changes. (The CV sources in CV/ did not link it when checked that day.)
    { path: '/contact', redirect: '/' },

    // otherwise redirect to home
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
})

function applyTitle (route) {
  const title = tr(route.meta.title)
  document.title = title ? title + ' — ' + SITE_NAME : SITE_NAME
}

router.afterEach(to => applyTitle(to))

// Switching language retitles the open tab, not just the next navigation.
watch(() => lang.code, () => applyTitle(router.currentRoute.value))

export default router
