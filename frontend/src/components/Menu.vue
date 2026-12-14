<template>
  <!-- 52px is the sketch's 3.25rem; Vuetify wants the height in pixels. -->
  <v-app-bar :elevation="0" height="52" class="lg-bar">
    <v-app-bar-nav-icon
      v-if="compact"
      :aria-label="drawer ? t.closeMenu : t.openMenu"
      @click="drawer = !drawer"
    />

    <router-link to="/" class="brand" :aria-label="$tr(homeLabel)">
      <span class="brand-name">Andrea Colarieti Tosti</span>
    </router-link>

    <v-spacer></v-spacer>

    <nav v-if="!compact" class="links" :aria-label="t.mainNav">
      <router-link
        v-for="link in links"
        :key="link.to"
        :to="link.to"
        class="link"
        exact-active-class="link--on"
      >
        {{ $tr(link.label) }}
      </router-link>
    </nav>

    <v-menu location="bottom end">
      <template #activator="{ props }">
        <v-btn
          id="lang-switch"
          v-bind="props"
          variant="text"
          size="small"
          class="lang-btn ml-2"
          :aria-label="t.chooseLanguage + ' (' + $lang.code.toUpperCase() + ')'"
        >
          {{ $lang.code.toUpperCase() }}
        </v-btn>
      </template>
      <v-list density="compact">
        <v-list-item
          v-for="language in languages"
          :key="language.code"
          :lang="language.code"
          :title="language.name"
          :active="language.code === $lang.code"
          :aria-current="language.code === $lang.code ? 'true' : undefined"
          @click="chooseLanguage(language.code)"
        ></v-list-item>
      </v-list>
    </v-menu>

    <v-btn
      :icon="dark ? 'mdi-weather-sunny' : 'mdi-weather-night'"
      variant="text"
      size="small"
      class="ml-2"
      :aria-label="dark ? t.toLight : t.toDark"
      @click="toggleTheme"
    ></v-btn>
  </v-app-bar>

  <v-navigation-drawer v-model="drawer" temporary location="start" width="272">
    <div class="drawer-head">
      <span class="brand-mark">ACT</span>
      <p class="lg-eyebrow mt-2">{{ t.role }}</p>
    </div>
    <v-list nav density="comfortable">
      <v-list-item
        v-for="link in links"
        :key="link.to"
        :to="link.to"
        :title="$tr(link.label)"
        :prepend-icon="link.icon"
        exact
      ></v-list-item>
    </v-list>
    <template #append>
      <div class="pa-4">
        <v-btn :href="$lang.language.cv" download block variant="flat" color="primary" class="cta">
          {{ t.downloadCv }}
        </v-btn>
        <v-btn
          href="mailto:a.colarietitosti@googlemail.com"
          block
          variant="outlined"
          class="mt-2 cta"
        >
          {{ t.getInTouch }}
        </v-btn>
      </div>
    </template>
  </v-navigation-drawer>
</template>

<script>
import { LANGUAGES, pick, setLanguage } from '@/i18n'
import { PAGES, pageLabel } from '@/nav'

// Page names come from PAGES in src/nav.js, shared with the footer.
const COPY = {
  en: {
    chooseLanguage: 'Choose language',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    mainNav: 'Main',
    toLight: 'Switch to light theme',
    toDark: 'Switch to dark theme',
    downloadCv: 'Download CV',
    getInTouch: 'Get in touch',
    role: 'Senior IT Consultant'
  },
  de: {
    chooseLanguage: 'Sprache wählen',
    openMenu: 'Menü öffnen',
    closeMenu: 'Menü schließen',
    mainNav: 'Hauptmenü',
    toLight: 'Zum hellen Design wechseln',
    toDark: 'Zum dunklen Design wechseln',
    downloadCv: 'Lebenslauf herunterladen',
    getInTouch: 'Kontakt aufnehmen',
    role: 'Senior IT Consultant'
  },
  it: {
    chooseLanguage: 'Scegli la lingua',
    openMenu: 'Apri il menu',
    closeMenu: 'Chiudi il menu',
    mainNav: 'Menu principale',
    toLight: 'Passa al tema chiaro',
    toDark: 'Passa al tema scuro',
    downloadCv: 'Scarica il CV',
    getInTouch: 'Mi contatti',
    role: 'Senior IT Consultant'
  }
}

export default {
  name: 'Menu',
  data () {
    return {
      drawer: false,
      languages: LANGUAGES,
      links: PAGES,
      homeLabel: pageLabel('/')
    }
  },
  computed: {
    t () {
      return pick(COPY)
    },
    // Seven links plus the brand fit in the 56rem column at 1280px; below that
    // the bar crowds, so it collapses into the drawer.
    compact () {
      return this.$vuetify.display.mdAndDown
    },
    dark () {
      return this.$vuetify.theme.name === 'ledgerDark'
    }
  },
  methods: {
    chooseLanguage (code) {
      setLanguage(code)
      // The chosen item vanishes with the menu; hand keyboard focus back to the
      // button instead of letting it fall to <body>. Found by id, because the
      // activator props carry Vuetify's own ref and would override a template ref.
      this.$nextTick(() => {
        const button = document.getElementById('lang-switch')
        if (button) button.focus()
      })
    },
    toggleTheme () {
      const next = this.dark ? 'ledgerLight' : 'ledgerDark'
      this.$vuetify.theme.change(next)
      try {
        window.localStorage.setItem('lg-theme', next)
      } catch (e) {
        // Private mode or blocked storage: the theme just won't persist.
      }
    }
  }
}
</script>

<style scoped>
.lg-bar {
  /* Nearly opaque, so the page glow shows faintly. No backdrop-filter blur: on 2026-12-14 it slowed
     every scroll enough that the news images stopped lazy-loading in the browser tests. */
  background: color-mix(in srgb, var(--lg-paper) 94%, transparent) !important;
  border-bottom: 1px solid var(--lg-rule);
}

/* The bar's contents line up with the 56rem page column (.lg-inner in App.vue); only the background
   runs full width (2026-12-14, the owner found the edge-to-edge bar too wide). */
.lg-bar :deep(.v-toolbar__content) {
  max-width: 56rem;
  margin: 0 auto;
}

.brand {
  display: flex;
  text-decoration: none;
  min-width: 0;
}

.brand-name {
  font-family: var(--lg-display);
  font-weight: 700;
  font-size: 1rem;
  letter-spacing: -0.01em;
  color: var(--lg-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.brand-mark {
  font-family: var(--lg-display);
  font-weight: 800;
  font-size: 1.375rem;
  letter-spacing: -0.045em;
  color: var(--lg-ink);
}

.links {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.link {
  font-size: 0.9375rem;
  color: var(--lg-muted);
  text-decoration: none;
  padding-bottom: 2px;
  border-bottom: 1.5px solid transparent;
  white-space: nowrap;
}

.link:hover {
  color: var(--lg-accent);
}

.link--on {
  color: var(--lg-ink);
  font-weight: 500;
  border-bottom-color: var(--lg-accent);
}

.cta {
  font-weight: 600;
}

.lang-btn {
  font-family: var(--lg-mono);
  font-size: 0.8125rem;
}

.drawer-head {
  padding: 1.25rem 1.25rem 0.75rem;
  border-bottom: 1px solid var(--lg-rule);
}

.drawer-head .brand-mark {
  font-size: 1.5rem;
}
</style>
