/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

interface WindowSettings {
  title: string
  assets_path: string
  theme: { color: string }
  version: string
  background_url: string
  description: string
  i18n: string[]
  logo: string
  theme_config?: Record<string, any>
}

declare interface Window {
  settings: WindowSettings
  routerBase: string
  grecaptcha?: any
  turnstile?: any
}