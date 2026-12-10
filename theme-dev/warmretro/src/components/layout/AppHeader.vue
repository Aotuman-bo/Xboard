<script setup lang="ts">
import { computed, ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Moon, Sun, Globe, Menu, X, ChevronDown, User, Gift, Megaphone, LogOut, Radio } from 'lucide-vue-next'
import PixelLogo from './PixelLogo.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { useSessionStore } from '@/stores/session'
import { useSiteStore } from '@/stores/site'
import { usePrefsStore } from '@/stores/prefs'
import { SUPPORTED_LOCALES, LOCALE_LABELS } from '@/i18n'

defineProps<{ minimal?: boolean }>()

const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()
const session = useSessionStore()
const site = useSiteStore()
const prefs = usePrefsStore()

const drawerOpen = ref(false)
const userMenuOpen = ref(false)
const langMenuOpen = ref(false)
const userMenuEl = ref<HTMLElement>()
const langMenuEl = ref<HTMLElement>()

const navItems = computed(() => [
  { to: '/dashboard', label: t('nav.dashboard') },
  { to: '/plan', label: t('nav.plan') },
  { to: '/subscribe', label: t('nav.subscribe') },
  { to: '/traffic', label: t('nav.traffic') },
  { to: '/order', label: t('nav.order') },
  { to: '/ticket', label: t('nav.ticket') },
  { to: '/invite', label: t('nav.invite') },
  { to: '/knowledge', label: t('nav.knowledge') }
])

const locales = computed(() =>
  (window.settings?.i18n?.length ? window.settings.i18n : SUPPORTED_LOCALES).filter((l) =>
    SUPPORTED_LOCALES.includes(l)
  )
)

function setLocale(l: string) {
  locale.value = l
  prefs.setLocale(l)
  langMenuOpen.value = false
}

function logout() {
  session.logout()
  userMenuOpen.value = false
  router.push('/login')
}

function isActive(to: string) {
  return route.path === to || route.path.startsWith(to + '/')
}

function onClickOutside(e: MouseEvent) {
  if (userMenuEl.value && !userMenuEl.value.contains(e.target as Node)) userMenuOpen.value = false
  if (langMenuEl.value && !langMenuEl.value.contains(e.target as Node)) langMenuOpen.value = false
}

watch(() => route.path, () => { drawerOpen.value = false; userMenuOpen.value = false })
onMounted(() => document.addEventListener('click', onClickOutside))
onBeforeUnmount(() => document.removeEventListener('click', onClickOutside))
</script>

<template>
  <header class="wr-header">
    <div class="wr-header__inner">
      <router-link to="/" class="wr-header__brand">
        <img v-if="site.siteLogo" :src="site.siteLogo" alt="logo" class="wr-header__logo-img" />
        <PixelLogo v-else :size="22" />
        <span class="wr-header__title wr-mono">{{ site.siteTitle }}</span>
      </router-link>

      <nav v-if="!minimal && session.isLoggedIn" class="wr-header__nav">
        <router-link
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="wr-header__link"
          :class="{ 'wr-header__link--active': isActive(item.to) }"
        >
          {{ item.label }}
        </router-link>
      </nav>

      <div class="wr-header__actions">
        <button class="wr-icon-btn" :aria-label="prefs.themeMode === 'dark' ? 'Light mode' : 'Dark mode'" @click="prefs.toggleTheme()">
          <Sun v-if="prefs.themeMode === 'dark'" :size="16" />
          <Moon v-else :size="16" />
        </button>

        <div ref="langMenuEl" class="wr-menu">
          <button class="wr-icon-btn wr-icon-btn--label" @click="langMenuOpen = !langMenuOpen">
            <Globe :size="15" />
            <span class="wr-hide-xs">{{ LOCALE_LABELS[prefs.locale] || prefs.locale }}</span>
            <ChevronDown :size="13" />
          </button>
          <div v-if="langMenuOpen" class="wr-menu__pop">
            <button
              v-for="l in locales"
              :key="l"
              class="wr-menu__item"
              :class="{ 'wr-menu__item--active': l === prefs.locale }"
              @click="setLocale(l)"
            >
              {{ LOCALE_LABELS[l] || l }}
            </button>
          </div>
        </div>

        <template v-if="!minimal">
          <div v-if="session.isLoggedIn" ref="userMenuEl" class="wr-menu">
            <button class="wr-avatar-btn" @click="userMenuOpen = !userMenuOpen">
              <img v-if="session.info?.avatar_url" :src="session.info.avatar_url" alt="avatar" class="wr-avatar" />
              <span v-else class="wr-avatar wr-avatar--fallback"><User :size="14" /></span>
              <ChevronDown :size="13" class="wr-hide-xs" />
            </button>
            <div v-if="userMenuOpen" class="wr-menu__pop wr-menu__pop--right">
              <div v-if="session.info" class="wr-menu__email wr-mono">{{ session.info.email }}</div>
              <router-link to="/profile" class="wr-menu__item"><User :size="15" />{{ t('nav.profile') }}</router-link>
              <router-link to="/nodes" class="wr-menu__item"><Radio :size="15" />{{ t('nav.nodes') }}</router-link>
              <router-link to="/gift" class="wr-menu__item"><Gift :size="15" />{{ t('nav.gift') }}</router-link>
              <router-link to="/notice" class="wr-menu__item"><Megaphone :size="15" />{{ t('nav.notice') }}</router-link>
              <button class="wr-menu__item wr-menu__item--danger" @click="logout"><LogOut :size="15" />{{ t('common.logout') }}</button>
            </div>
          </div>
          <template v-else>
            <AppButton variant="secondary" size="sm" class="wr-hide-xs" @click="router.push('/login')">{{ t('common.login') }}</AppButton>
            <AppButton size="sm" @click="router.push('/login?tab=register')">{{ t('nav.getStarted') }}</AppButton>
          </template>
        </template>

        <button v-if="!minimal && session.isLoggedIn" class="wr-icon-btn wr-header__burger" :aria-label="t('nav.menu')" @click="drawerOpen = true">
          <Menu :size="18" />
        </button>
      </div>
    </div>

    <Teleport to="body">
      <Transition name="wr-fade">
        <div v-if="drawerOpen" class="wr-drawer-mask" @click.self="drawerOpen = false">
          <div class="wr-drawer">
            <div class="wr-between wr-drawer__head">
              <span class="wr-mono" style="font-weight: 700">{{ site.siteTitle }}</span>
              <button class="wr-icon-btn" :aria-label="t('common.close')" @click="drawerOpen = false"><X :size="18" /></button>
            </div>
            <nav class="wr-drawer__nav">
              <router-link
                v-for="item in navItems"
                :key="item.to"
                :to="item.to"
                class="wr-drawer__link"
                :class="{ 'wr-drawer__link--active': isActive(item.to) }"
              >
                {{ item.label }}
              </router-link>
              <hr class="wr-hr" style="margin: 10px 0" />
              <router-link to="/profile" class="wr-drawer__link">{{ t('nav.profile') }}</router-link>
              <router-link to="/nodes" class="wr-drawer__link">{{ t('nav.nodes') }}</router-link>
              <router-link to="/gift" class="wr-drawer__link">{{ t('nav.gift') }}</router-link>
              <router-link to="/notice" class="wr-drawer__link">{{ t('nav.notice') }}</router-link>
              <button class="wr-drawer__link wr-drawer__link--btn" @click="logout">{{ t('common.logout') }}</button>
            </nav>
          </div>
        </div>
      </Transition>
    </Teleport>
  </header>
</template>

<style scoped>
.wr-header {
  position: sticky;
  top: 0;
  z-index: 50;
  background: var(--color-background);
  border-bottom: 1px solid var(--color-border);
}
.wr-header__inner {
  max-width: 1280px;
  margin: 0 auto;
  height: var(--header-height);
  padding: 0 var(--space-6);
  display: flex;
  align-items: center;
  gap: var(--space-5);
}
.wr-header__brand {
  display: flex;
  align-items: center;
  gap: 9px;
  flex-shrink: 0;
}
.wr-header__title { font-size: 18px; font-weight: 700; letter-spacing: -0.02em; }
.wr-header__logo-img { height: 26px; width: auto; }
.wr-header__nav {
  display: flex;
  align-items: center;
  gap: 2px;
  flex: 1;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
}
.wr-header__nav::-webkit-scrollbar { display: none; }
.wr-header__link {
  padding: 5px 11px;
  border-radius: var(--radius-small);
  border: 1.5px solid transparent;
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--color-text-secondary);
  white-space: nowrap;
  transition: all var(--duration-fast);
}
.wr-header__link:hover { color: var(--color-text); background: var(--color-surface-secondary); }
.wr-header__link--active {
  background: var(--color-primary);
  border-color: var(--color-border-strong);
  color: var(--color-on-primary);
  box-shadow: var(--shadow-hard-small);
}
.wr-header__actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
  flex-shrink: 0;
}
.wr-icon-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 34px;
  min-width: 34px;
  padding: 0 8px;
  justify-content: center;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-small);
  color: var(--color-text);
  font-size: var(--text-sm);
  cursor: pointer;
  transition: all var(--duration-fast);
}
.wr-icon-btn:hover { border-color: var(--color-border-strong); }
.wr-menu { position: relative; }
.wr-menu__pop {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  min-width: 170px;
  background: var(--color-surface);
  border: 1.5px solid var(--color-border-strong);
  border-radius: var(--radius-medium);
  box-shadow: var(--shadow-hard);
  padding: 6px;
  z-index: 60;
}
.wr-menu__item {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 8px 10px;
  border: none;
  border-radius: var(--radius-small);
  background: transparent;
  color: var(--color-text);
  font-size: var(--text-sm);
  font-weight: 500;
  text-align: left;
  cursor: pointer;
}
.wr-menu__item:hover { background: var(--color-surface-secondary); }
.wr-menu__item--active { background: var(--color-primary-soft); font-weight: 700; }
.wr-menu__item--danger { color: var(--color-danger); }
.wr-menu__email {
  padding: 6px 10px 8px;
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  border-bottom: 1px dashed var(--color-border);
  margin-bottom: 5px;
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wr-avatar-btn {
  display: flex;
  align-items: center;
  gap: 5px;
  background: transparent;
  border: none;
  cursor: pointer;
  color: var(--color-text-secondary);
  padding: 2px;
}
.wr-avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 1.5px solid var(--color-border-strong);
  object-fit: cover;
  display: block;
}
.wr-avatar--fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-primary);
  color: var(--color-on-primary);
}
.wr-header__burger { display: none; }

.wr-drawer-mask {
  position: fixed;
  inset: 0;
  z-index: 90;
  background: rgba(41, 37, 31, 0.45);
}
.wr-drawer {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: min(300px, 84vw);
  background: var(--color-background);
  border-left: 1.5px solid var(--color-border-strong);
  padding: 16px;
  overflow-y: auto;
}
.wr-drawer__head { margin-bottom: 14px; }
.wr-drawer__nav { display: flex; flex-direction: column; gap: 3px; }
.wr-drawer__link {
  padding: 10px 12px;
  border-radius: var(--radius-small);
  border: 1.5px solid transparent;
  font-weight: 600;
  color: var(--color-text-secondary);
  background: transparent;
  text-align: left;
  font-size: var(--text-base);
  cursor: pointer;
}
.wr-drawer__link--active {
  background: var(--color-primary);
  border-color: var(--color-border-strong);
  color: var(--color-on-primary);
  box-shadow: var(--shadow-hard-small);
}
.wr-drawer__link--btn { border: none; color: var(--color-danger); }

@media (max-width: 1024px) {
  .wr-header__nav { display: none; }
  .wr-header__burger { display: inline-flex; }
}
@media (max-width: 640px) {
  .wr-header__inner { padding: 0 var(--space-4); gap: var(--space-3); }
  .wr-hide-xs { display: none; }
}
</style>