import { createApp } from 'vue'
import App from './App.vue'
import router from '@/router'
import vuetify from '@/plugins/vuetify'
import i18n from '@/i18n'
import trackVisits from '@/tracking'
import './app.css'

trackVisits(router)
createApp(App).use(router).use(vuetify).use(i18n).mount('#app')
