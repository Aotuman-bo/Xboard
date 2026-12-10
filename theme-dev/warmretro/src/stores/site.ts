import { defineStore } from 'pinia'
import { guestApi, userApi, type GuestConfig, type UserConfig } from '@/api'

export const useSiteStore = defineStore('site', {
  state: () => ({
    guestConfig: null as GuestConfig | null,
    userConfig: null as UserConfig | null
  }),
  getters: {
    currencySymbol: (s) => s.userConfig?.currency_symbol || '¥',
    siteTitle: (s) => window.settings?.title || 'Xboard',
    siteLogo: (s) => window.settings?.logo || s.guestConfig?.logo || '',
    siteDescription: (s) => window.settings?.description || s.guestConfig?.app_description || ''
  },
  actions: {
    async loadGuestConfig() {
      if (!this.guestConfig) this.guestConfig = await guestApi.config()
      return this.guestConfig
    },
    async loadUserConfig() {
      if (!this.userConfig) this.userConfig = await userApi.commConfig()
      return this.userConfig
    }
  }
})