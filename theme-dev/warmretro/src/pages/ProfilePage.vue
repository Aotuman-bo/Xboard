<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Send, MessageCircle, Trash2, KeyRound } from 'lucide-vue-next'
import AppCard from '@/components/ui/AppCard.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppSwitch from '@/components/ui/AppSwitch.vue'
import AppBadge from '@/components/ui/AppBadge.vue'
import AppLoading from '@/components/ui/AppLoading.vue'
import AppEmpty from '@/components/ui/AppEmpty.vue'
import { userApi, type ActiveSession } from '@/api'
import { useSessionStore } from '@/stores/session'
import { useSiteStore } from '@/stores/site'
import { formatDate, formatMoney, copyText } from '@/utils/format'
import { toast } from '@/stores/toast'

const { t } = useI18n()
const session = useSessionStore()
const site = useSiteStore()

const loading = ref(true)
const sessions = ref<ActiveSession[]>([])
const botUsername = ref('')

const remindExpire = ref(false)
const remindTraffic = ref(false)
const savingRemind = ref(false)

const oldPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const changingPassword = ref(false)
const passwordError = ref('')

const telegramBindUrl = computed(() =>
  botUsername.value && session.subscribe
    ? `https://t.me/${botUsername.value}?start=${encodeURIComponent('bind ' + session.subscribe.subscribe_url)}`
    : botUsername.value
      ? `https://t.me/${botUsername.value}`
      : ''
)

async function saveRemind() {
  savingRemind.value = true
  try {
    await userApi.update({
      remind_expire: remindExpire.value ? 1 : 0,
      remind_traffic: remindTraffic.value ? 1 : 0
    })
    if (session.info) {
      session.info.remind_expire = remindExpire.value
      session.info.remind_traffic = remindTraffic.value
    }
    toast.success(t('profile.saveSuccess'))
  } finally {
    savingRemind.value = false
  }
}

async function changePassword() {
  passwordError.value = ''
  if (newPassword.value !== confirmPassword.value) {
    passwordError.value = t('profile.passwordMismatch')
    return
  }
  changingPassword.value = true
  try {
    await userApi.changePassword(oldPassword.value, newPassword.value)
    toast.success(t('profile.passwordChanged'))
    oldPassword.value = ''
    newPassword.value = ''
    confirmPassword.value = ''
    await loadSessions()
  } finally {
    changingPassword.value = false
  }
}

async function loadSessions() {
  sessions.value = await userApi.getActiveSession().catch(() => [])
}

async function removeSession(s: ActiveSession) {
  await userApi.removeActiveSession(s.id)
  toast.success(t('profile.sessionRemoved'))
  await loadSessions()
}

async function copyUuid() {
  if (!session.info) return
  const ok = await copyText(session.info.uuid)
  ok ? toast.success(t('common.copied')) : toast.error(t('common.copyFailed'))
}

onMounted(async () => {
  try {
    await session.loadAll()
    await site.loadUserConfig().catch(() => {})
    remindExpire.value = !!session.info?.remind_expire
    remindTraffic.value = !!session.info?.remind_traffic
    await loadSessions()
    if (site.userConfig?.is_telegram) {
      const bot = await userApi.telegramBotInfo().catch(() => null)
      botUsername.value = bot?.username || ''
    }
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <main class="wr-page">
    <div class="wr-container" style="max-width: 900px">
      <div class="wr-eyebrow">{{ t('profile.eyebrow') }}</div>
      <h1 class="wr-page-title">{{ t('profile.title') }}</h1>
      <p class="wr-page-desc">{{ t('profile.desc') }}</p>

      <AppLoading v-if="loading" />
      <div v-else class="wr-grid wr-profile">
        <div class="wr-profile__col">
          <AppCard>
            <h3 style="margin-bottom: 12px">{{ t('profile.account') }}</h3>
            <div class="wr-profile__kv"><span class="wr-muted wr-small">{{ t('profile.email') }}</span><span class="wr-mono wr-small">{{ session.info?.email }}</span></div>
            <div class="wr-profile__kv"><span class="wr-muted wr-small">{{ t('profile.balance') }}</span><span class="wr-mono wr-small" style="font-weight: 700">{{ formatMoney(session.info?.balance, site.currencySymbol) }}</span></div>
            <div class="wr-profile__kv"><span class="wr-muted wr-small">{{ t('profile.commission') }}</span><span class="wr-mono wr-small">{{ formatMoney(session.info?.commission_balance, site.currencySymbol) }}</span></div>
            <div class="wr-profile__kv"><span class="wr-muted wr-small">{{ t('profile.registeredAt') }}</span><span class="wr-mono wr-small">{{ formatDate(session.info?.created_at, false) }}</span></div>
            <div class="wr-profile__kv"><span class="wr-muted wr-small">{{ t('profile.lastLogin') }}</span><span class="wr-mono wr-small">{{ formatDate(session.info?.last_login_at) }}</span></div>
            <div class="wr-profile__kv">
              <span class="wr-muted wr-small">{{ t('profile.uuid') }}</span>
              <a class="wr-link wr-mono wr-xs" href="javascript:;" @click="copyUuid">{{ session.info?.uuid?.slice(0, 8) }}…</a>
            </div>
          </AppCard>

          <AppCard>
            <h3 style="margin-bottom: 12px">{{ t('profile.settings') }}</h3>
            <div class="wr-between" style="padding: 6px 0">
              <span class="wr-small">{{ t('profile.remindExpire') }}</span>
              <AppSwitch v-model="remindExpire" :disabled="savingRemind" @update:model-value="saveRemind" />
            </div>
            <div class="wr-between" style="padding: 6px 0">
              <span class="wr-small">{{ t('profile.remindTraffic') }}</span>
              <AppSwitch v-model="remindTraffic" :disabled="savingRemind" @update:model-value="saveRemind" />
            </div>
          </AppCard>

          <AppCard v-if="site.userConfig?.is_telegram">
            <div class="wr-between" style="margin-bottom: 10px">
              <h3>{{ t('profile.telegram') }}</h3>
              <AppBadge :tone="session.info?.telegram_id ? 'success' : 'neutral'">
                {{ session.info?.telegram_id ? t('profile.telegramBound') : t('profile.telegramNotBound') }}
              </AppBadge>
            </div>
            <p class="wr-muted wr-xs" style="margin-bottom: 12px">{{ t('profile.telegramHint') }}</p>
            <div class="wr-row" style="flex-wrap: wrap">
              <a
                v-if="telegramBindUrl"
                :href="telegramBindUrl"
                target="_blank"
                rel="noopener"
                class="wr-tg-btn"
              >
                <Send :size="13" />{{ t('profile.bindTelegram') }}
              </a>
              <a
                v-if="site.userConfig?.telegram_discuss_link"
                :href="site.userConfig.telegram_discuss_link"
                target="_blank"
                rel="noopener"
                class="wr-link wr-small wr-row"
                style="gap: 5px"
              >
                <MessageCircle :size="13" />{{ t('profile.telegramDiscuss') }}
              </a>
            </div>
          </AppCard>
        </div>

        <div class="wr-profile__col">
          <AppCard>
            <h3 class="wr-row" style="gap: 7px; margin-bottom: 14px"><KeyRound :size="16" />{{ t('profile.changePassword') }}</h3>
            <form style="display: flex; flex-direction: column; gap: 12px" @submit.prevent="changePassword">
              <div>
                <label class="wr-label">{{ t('profile.oldPassword') }}</label>
                <AppInput v-model="oldPassword" type="password" autocomplete="current-password" required />
              </div>
              <div>
                <label class="wr-label">{{ t('profile.newPassword') }}</label>
                <AppInput v-model="newPassword" type="password" :placeholder="t('login.passwordPlaceholder')" autocomplete="new-password" required />
              </div>
              <div>
                <label class="wr-label">{{ t('profile.confirmPassword') }}</label>
                <AppInput v-model="confirmPassword" type="password" autocomplete="new-password" :error="passwordError" required />
              </div>
              <AppButton type="submit" :loading="changingPassword" :disabled="!oldPassword || newPassword.length < 8 || !confirmPassword">
                {{ t('common.save') }}
              </AppButton>
            </form>
          </AppCard>

          <AppCard :padded="false">
            <h3 style="padding: 18px 20px 10px">{{ t('profile.sessions') }}</h3>
            <AppEmpty v-if="!sessions.length" :text="t('common.empty')" />
            <div v-else style="padding: 0 20px 14px">
              <div v-for="s in sessions" :key="s.id" class="wr-session">
                <div style="min-width: 0">
                  <div class="wr-mono wr-small" style="font-weight: 700; overflow: hidden; text-overflow: ellipsis">{{ s.name }}</div>
                  <div class="wr-faint wr-xs">
                    {{ t('profile.sessionLastUsed') }}: {{ s.last_used_at ? formatDate(Math.floor(new Date(s.last_used_at).getTime() / 1000)) : '—' }}
                  </div>
                </div>
                <AppButton size="sm" variant="ghost" style="color: var(--color-danger)" @click="removeSession(s)">
                  <Trash2 :size="13" />{{ t('profile.sessionRemove') }}
                </AppButton>
              </div>
            </div>
          </AppCard>
        </div>
      </div>
    </div>
  </main>
</template>

<style scoped>
.wr-profile { grid-template-columns: 1fr 1fr; align-items: start; }
.wr-profile__col { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.wr-profile__kv {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 7px 0;
  border-bottom: 1px dashed var(--color-border-soft);
}
.wr-profile__kv:last-child { border-bottom: none; }
.wr-session {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 9px 0;
  border-bottom: 1px dashed var(--color-border-soft);
}
.wr-session:last-child { border-bottom: none; }
.wr-tg-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  font-size: var(--text-sm);
  font-weight: 700;
  background: var(--color-surface);
  border: 1.5px solid var(--color-border-strong);
  border-radius: var(--radius-small);
  box-shadow: var(--shadow-hard-small);
  transition: all var(--duration-fast);
}
.wr-tg-btn:hover { background: var(--color-surface-secondary); }
.wr-tg-btn:active { transform: translate(1px, 2px); box-shadow: none; }
@media (max-width: 760px) {
  .wr-profile { grid-template-columns: 1fr; }
}
</style>