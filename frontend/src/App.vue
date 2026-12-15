<template>
  <v-app id="app">
    <Menu></Menu>
    <v-main>
      <router-view></router-view>
      <SiteFooter></SiteFooter>
    </v-main>
  </v-app>
</template>

<script>

import Menu from '@/components/Menu'
import SiteFooter from '@/components/SiteFooter'

export default {
  name: 'App',
  components: {
    Menu,
    SiteFooter
  },
  mounted () {
    // An explicit choice wins; otherwise follow the operating system.
    let saved = null
    try {
      saved = window.localStorage.getItem('lg-theme')
    } catch (e) {
      // Blocked storage: fall through to the system preference.
    }
    if (saved === 'ledgerLight' || saved === 'ledgerDark') {
      this.$vuetify.theme.change(saved)
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      this.$vuetify.theme.change('ledgerDark')
    }
  }
}
</script>

<style>
.v-application {
  /* Two soft glows over the paper, as on the LinkedIn banner. They scroll with the page: a fixed
     background repaints the whole page on every scroll, and the owner did not need them fixed (2026-12-14). */
  background:
    radial-gradient(34rem 24rem at 80% 8rem, var(--lg-glow-1), transparent 70%),
    radial-gradient(40rem 30rem at 0% 95%, var(--lg-glow-2), transparent 70%),
    var(--lg-paper) !important;
}

/* The page gutter every view shares, so bands can still run full-bleed. */
.lg-page {
  padding: 0 var(--lg-gutter);
}

/* 56rem, the column of the owner's sketch, since #101 (2026-12-14); it was 1180px. */
.lg-inner {
  max-width: 56rem;
  margin: 0 auto;
}
</style>
