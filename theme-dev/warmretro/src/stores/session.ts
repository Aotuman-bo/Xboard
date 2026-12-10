import { defineStore } from 'pinia'
import { userApi, type UserInfo, type SubscribeInfo, type AuthPayload } from '@/api'
import { getStoredAuth, setStoredAuth } from '@/api/http'

export const useSessionStore = defineStore('session', {
  state: () => ({
    authData: getStoredAuth(),
    isAdmin: localStorage.getItem('wr_is_admin') === '1',
    info: null as UserInfo | null,
    subscribe: null as SubscribeInfo | null,
    stat: null as number[] | null,
    loaded: false
  }),
  getters: {
    isLoggedIn: (s) => !!s.authData,
    usedTraffic: (s) => (s.subscribe ? s.subscribe.u + s.subscribe.d : 0),
    remainingTraffic: (s) =>
      s.subscribe ? Math.max(0, s.subscribe.transfer_enable - s.subscribe.u - s.subscribe.d) : 0,
    isActive: (s) =>
      !!s.info &&
      !s.info.banned &&
      s.info.plan_id !== null &&
      (s.info.expired_at === null || s.info.expired_at * 1000 > Date.now()),
    currencySymbol: () => '¥'
  },
  actions: {
    applyAuth(payload: AuthPayload) {
      this.authData = payload.auth_data
      this.isAdmin = !!payload.is_admin
      setStoredAuth(payload.auth_data)
      localStorage.setItem('wr_is_admin', payload.is_admin ? '1' : '0')
      localStorage.setItem('wr_sub_token', payload.token)
    },
    async loadAll(force = false) {
      if (!this.authData) return
      if (this.loaded && !force) return
      const [info, subscribe, stat] = await Promise.all([
        userApi.info(),
        userApi.getSubscribe(),
        userApi.getStat()
      ])
      this.info = info
      this.subscribe = subscribe
      this.stat = stat
      this.loaded = true
    },
    async refreshSubscribe() {
      this.subscribe = await userApi.getSubscribe()
    },
    logout() {
      this.authData = ''
      this.isAdmin = false
      this.info = null
      this.subscribe = null
      this.stat = null
      this.loaded = false
      setStoredAuth('')
      localStorage.removeItem('wr_is_admin')
      localStorage.removeItem('wr_sub_token')
    }
  }
})