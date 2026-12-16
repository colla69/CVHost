import { createApp } from 'vue'
// First, before any component: Vuetify 4 puts its CSS in cascade layers, and the first file to name a
// layer fixes its place. With App.vue first, its component styles named vuetify-components before
// vuetify/styles could order it, so the reset outranked .v-btn (#163).
import vuetify from '@/plugins/vuetify'
import App from './App.vue'
import router from '@/router'
import i18n from '@/i18n'
import trackVisits from '@/tracking'
import './app.css'

trackVisits(router)
createApp(App).use(router).use(vuetify).use(i18n).mount('#app')
