import { createI18n } from 'vue-i18n'
import zhCN from './zh-CN'
import enUS from './en-US'

const messages: Record<string, any> = {
  'zh-CN': zhCN,
  'en-US': enUS
}

export const SUPPORTED_LOCALES = Object.keys(messages)

export const LOCALE_LABELS: Record<string, string> = {
  'zh-CN': '简体中文',
  'en-US': 'English'
}

const stored = localStorage.getItem('wr_locale')
const fallback = 'zh-CN'
const initial = stored && messages[stored] ? stored : fallback

export const i18n = createI18n({
  legacy: false,
  locale: initial,
  fallbackLocale: fallback,
  messages
})