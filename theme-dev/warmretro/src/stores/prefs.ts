import { defineStore } from 'pinia'

export type ThemeMode = 'light' | 'dark'

const LOCALE_KEY = 'wr_locale'
const THEME_KEY = 'wr_theme_mode'

function detectLocale(): string {
  const supported: string[] = window.settings?.i18n?.length ? window.settings.i18n : ['zh-CN', 'en-US']
  const stored = localStorage.getItem(LOCALE_KEY)
  if (stored && supported.includes(stored)) return stored
  const nav = navigator.language || 'zh-CN'
  if (supported.includes(nav)) return nav
  const short = nav.split('-')[0]
  const match = supported.find((l) => l.split('-')[0] === short)
  return match || supported[0]
}

function detectTheme(): ThemeMode {
  const stored = localStorage.getItem(THEME_KEY)
  if (stored === 'light' || stored === 'dark') return stored
  const configured = window.settings?.theme_config?.default_theme_mode
  if (configured === 'light' || configured === 'dark') return configured
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export const usePrefsStore = defineStore('prefs', {
  state: () => ({
    locale: detectLocale(),
    themeMode: detectTheme() as ThemeMode
  }),
  actions: {
    applyTheme() {
      document.documentElement.setAttribute('data-theme', this.themeMode)
    },
    setTheme(mode: ThemeMode) {
      this.themeMode = mode
      localStorage.setItem(THEME_KEY, mode)
      this.applyTheme()
    },
    toggleTheme() {
      this.setTheme(this.themeMode === 'dark' ? 'light' : 'dark')
    },
    setLocale(locale: string) {
      this.locale = locale
      localStorage.setItem(LOCALE_KEY, locale)
      document.documentElement.setAttribute('lang', locale)
    }
  }
})