import { createVuetify } from 'vuetify'
import 'vuetify/styles'
import { aliases, mdi } from 'vuetify/iconsets/mdi-svg'
import {
  mdiAccountOutline, mdiBriefcaseOutline, mdiCertificateOutline, mdiClose, mdiHomeOutline,
  mdiMagnifyPlusOutline, mdiNoteTextOutline, mdiOpenInNew, mdiPencilOutline, mdiTimelineOutline,
  mdiWeatherNight, mdiWeatherSunny
} from '@mdi/js'

// Only the icons the site uses, as SVG paths in the bundle: the whole MDI webfont
// was 3.5 MB of dist/static/fonts/ for 12 icons (#149). Use them as icon="$name".
// A new icon goes here, or v-icon renders nothing; tests/e2e/icons.spec.js checks.
const siteIcons = {
  about: mdiAccountOutline,
  work: mdiBriefcaseOutline,
  certificate: mdiCertificateOutline,
  close: mdiClose,
  home: mdiHomeOutline,
  zoom: mdiMagnifyPlusOutline,
  notes: mdiNoteTextOutline,
  openInNew: mdiOpenInNew,
  blog: mdiPencilOutline,
  timeline: mdiTimelineOutline,
  themeDark: mdiWeatherNight,
  themeLight: mdiWeatherSunny
}

// Ledger — see the matching CSS custom properties in src/app.css.
const ledgerLight = {
  dark: false,
  colors: {
    background: '#F3F5FA',
    surface: '#FFFFFF',
    'surface-bright': '#FFFFFF',
    'surface-variant': '#E9EDF5',
    'on-surface-variant': '#0B1638',
    primary: '#2450B8',
    'on-primary': '#FFFFFF',
    secondary: '#4A5878',
    'on-secondary': '#F3F5FA',
    'on-background': '#0B1638',
    'on-surface': '#0B1638',
    error: '#B4342B',
    info: '#2450B8',
    success: '#2F6B4F',
    warning: '#9A6410'
  }
}

const ledgerDark = {
  dark: true,
  colors: {
    background: '#050A1C',
    surface: '#0B1430',
    'surface-bright': '#121C3C',
    'surface-variant': '#0A1228',
    'on-surface-variant': '#E8EEFC',
    primary: '#8DB8FF',
    'on-primary': '#050A1C',
    secondary: '#9FB0D4',
    'on-secondary': '#050A1C',
    'on-background': '#E8EEFC',
    'on-surface': '#E8EEFC',
    error: '#F0857A',
    info: '#8DB8FF',
    success: '#7BC29C',
    warning: '#E0A94A'
  }
}

// No component or directive list: vite-plugin-vuetify (vite.config.mjs) imports each <v-*> and
// v-* directive where a template uses it, so the bundle holds only those (#152).
export default createVuetify({
  icons: { defaultSet: 'mdi', aliases: { ...aliases, ...siteIcons }, sets: { mdi } },
  // Vuetify 3's breakpoints. Vuetify 4 moved md to 840 and lg to 1145 (#163), which would show the
  // seven menu links from 1145px, where they crowd the bar, and open certificates in a dialog from
  // 840px. Only the JS reads these: no template uses Vuetify's grid or display classes.
  display: {
    thresholds: { xs: 0, sm: 600, md: 960, lg: 1280, xl: 1920, xxl: 2560 }
  },
  theme: {
    defaultTheme: 'ledgerLight',
    themes: { ledgerLight, ledgerDark }
  },
  defaults: {
    // Pills, as on the owner's sketch (#101).
    VBtn: { rounded: 'pill', style: 'text-transform: none; letter-spacing: 0.01em;' },
    VCard: { rounded: 'sm' },
    VTextField: { variant: 'outlined', density: 'comfortable' }
  }
})
