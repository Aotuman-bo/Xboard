<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import ToastHost from '@/components/ui/ToastHost.vue'
import { useSessionStore } from '@/stores/session'
import { useSiteStore } from '@/stores/site'

const route = useRoute()
const session = useSessionStore()
const site = useSiteStore()

const layout = computed(() => (route.meta.layout as string) || 'app')

watch(
  () => session.isLoggedIn,
  (logged) => {
    if (logged) {
      session.loadAll().catch(() => {})
      site.loadUserConfig().catch(() => {})
    }
  },
  { immediate: true }
)

site.loadGuestConfig().catch(() => {})
</script>

<template>
  <AppHeader :minimal="layout === 'auth'" />
  <router-view />
  <AppFooter />
  <ToastHost />
</template>