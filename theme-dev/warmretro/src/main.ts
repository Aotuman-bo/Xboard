import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { router } from './router'
import { i18n } from './i18n'
import { usePrefsStore } from './stores/prefs'
import { useSessionStore } from './stores/session'
import { setErrorHandler, setUnauthorizedHandler } from './api/http'
import { toast } from './stores/toast'

import './styles/tokens.css'
import './styles/base.css'
import './styles/table.css'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(i18n)
app.use(router)

const prefs = usePrefsStore()
prefs.applyTheme()
document.documentElement.setAttribute('lang', prefs.locale)
document.title = window.settings?.title || 'Xboard'

setErrorHandler((message) => toast.error(message))
setUnauthorizedHandler(() => {
  const session = useSessionStore()
  session.logout()
  router.push({ path: '/login', query: { redirect: router.currentRoute.value.fullPath } })
})

app.mount('#app')