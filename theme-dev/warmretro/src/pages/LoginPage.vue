<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Mail, ArrowLeft } from 'lucide-vue-next'
import AppButton from '@/components/ui/AppButton.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppTabs from '@/components/ui/AppTabs.vue'
import AppAlert from '@/components/ui/AppAlert.vue'
import AppLoading from '@/components/ui/AppLoading.vue'
import CaptchaBox from '@/components/ui/CaptchaBox.vue'
import { passportApi } from '@/api'
import { useSessionStore } from '@/stores/session'
import { useSiteStore } from '@/stores/site'
import { toast } from '@/stores/toast'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const session = useSessionStore()
const site = useSiteStore()

type Mode = 'login' | 'register' | 'forget' | 'mailLink'
const mode = ref<Mode>('login')
const verifying = ref(false)
const submitting = ref(false)

const email = ref('')
const password = ref('')
const emailCode = ref('')
const inviteCode = ref('')
const captchaToken = ref('')
const captchaRef = ref<InstanceType<typeof CaptchaBox>>()

const cooldown = ref(0)
let cooldownTimer: number | undefined

const config = computed(() => site.guestConfig)
const tabItems = computed(() => [
  { key: 'login', label: t('common.login') },
  { key: 'register', label: t('common.register') }
])
const activeTab = computed({
  get: () => (mode.value === 'register' ? 'register' : 'login'),
  set: (v) => { mode.value = v as Mode }
})

const whitelist = computed(() => {
  const w = config.value?.email_whitelist_suffix
  return Array.isArray(w) && w.length ? w.join(', ') : ''
})

function redirectTarget(): string {
  const r = route.query.redirect
  const path = typeof r === 'string' && r ? r : '/dashboard'
  return path.startsWith('/') ? path : '/' + path
}

async function afterAuth(payload: any, successMsg: string) {
  session.applyAuth(payload)
  await session.loadAll(true).catch(() => {})
  site.loadUserConfig().catch(() => {})
  toast.success(successMsg)
  router.replace(redirectTarget())
}

function captchaFields(): Record<string, string> {
  const cfg = config.value
  if (!cfg?.is_captcha) return {}
  if (cfg.captcha_type === 'recaptcha-v3') return { recaptcha_v3_token: captchaToken.value }
  if (cfg.captcha_type === 'turnstile') return { turnstile_token: captchaToken.value }
  return { recaptcha_data: captchaToken.value }
}

async function ensureFreshCaptcha() {
  if (config.value?.is_captcha && config.value.captcha_type === 'recaptcha-v3') {
    await captchaRef.value?.refresh()
  }
}

function startCooldown() {
  cooldown.value = 60
  cooldownTimer = window.setInterval(() => {
    cooldown.value -= 1
    if (cooldown.value <= 0) window.clearInterval(cooldownTimer)
  }, 1000)
}

async function sendCode() {
  if (!email.value) return
  submitting.value = true
  try {
    await ensureFreshCaptcha()
    await passportApi.sendEmailVerify({ email: email.value, ...captchaFields() })
    toast.success(t('login.codeSentOk'))
    startCooldown()
  } catch {
    captchaRef.value?.refresh()
  } finally {
    submitting.value = false
  }
}

async function submit() {
  submitting.value = true
  try {
    await ensureFreshCaptcha()
    if (mode.value === 'login') {
      const payload = await passportApi.login(email.value, password.value)
      await afterAuth(payload, t('login.loginSuccess'))
    } else if (mode.value === 'register') {
      const payload = await passportApi.register({
        email: email.value,
        password: password.value,
        email_code: emailCode.value || undefined,
        invite_code: inviteCode.value || undefined,
        ...captchaFields()
      })
      await afterAuth(payload, t('login.registerSuccess'))
    } else if (mode.value === 'forget') {
      await passportApi.forget({
        email: email.value,
        password: password.value,
        email_code: emailCode.value
      })
      toast.success(t('login.resetSuccess'))
      mode.value = 'login'
      password.value = ''
      emailCode.value = ''
    } else if (mode.value === 'mailLink') {
      await passportApi.loginWithMailLink(email.value, redirectTarget().slice(1))
      toast.success(t('login.mailLinkSent'))
    }
  } catch {
    captchaRef.value?.refresh()
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  await site.loadGuestConfig().catch(() => {})
  const code = route.query.code || route.query.invite_code
  if (typeof code === 'string' && code) {
    inviteCode.value = code
    mode.value = 'register'
    passportApi.pv(code).catch(() => {})
  }
  if (route.query.tab === 'register') mode.value = 'register'

  const verify = route.query.verify
  if (typeof verify === 'string' && verify) {
    verifying.value = true
    try {
      const res = await passportApi.token2Login(verify)
      await afterAuth(res.data, t('login.loginSuccess'))
    } catch {
      toast.error(t('login.verifyFailed'))
    } finally {
      verifying.value = false
    }
  }
})
</script>

<template>
  <main class="wr-auth">
    <div class="wr-auth__card">
      <AppLoading v-if="verifying" :text="t('login.verifyLogging')" />
      <template v-else>
        <h1 class="wr-auth__title">{{ mode === 'forget' ? t('login.forgetTitle') : t('login.title') }}</h1>
        <p class="wr-muted wr-small" style="margin: 6px 0 18px">{{ site.siteDescription || t('login.subtitle') }}</p>

        <div v-if="site.siteDescription" class="wr-auth__notice wr-small">
          {{ t('login.subtitle') }}
        </div>

        <AppTabs v-if="mode === 'login' || mode === 'register'" v-model="activeTab" :items="tabItems" class="wr-auth__tabs" />

        <form class="wr-auth__form" @submit.prevent="submit">
          <div>
            <label class="wr-label">{{ t('login.email') }}</label>
            <AppInput v-model="email" type="email" :placeholder="t('login.emailPlaceholder')" autocomplete="email" required />
            <p v-if="whitelist && mode === 'register'" class="wr-faint wr-xs" style="margin-top: 4px">
              {{ t('login.whitelistHint', { suffixes: whitelist }) }}
            </p>
          </div>

          <div v-if="mode !== 'mailLink'">
            <label class="wr-label">{{ mode === 'forget' ? t('login.newPassword') : t('login.password') }}</label>
            <AppInput
              v-model="password"
              type="password"
              :placeholder="t('login.passwordPlaceholder')"
              :autocomplete="mode === 'login' ? 'current-password' : 'new-password'"
              required
            />
          </div>

          <div v-if="(mode === 'register' && config?.is_email_verify) || mode === 'forget'">
            <label class="wr-label">{{ t('login.emailCode') }}</label>
            <div class="wr-auth__code-row">
              <AppInput v-model="emailCode" :placeholder="t('login.emailCodePlaceholder')" :maxlength="6" required />
              <AppButton variant="secondary" :disabled="cooldown > 0 || !email" :loading="submitting && cooldown === 0" @click="sendCode">
                {{ cooldown > 0 ? t('login.codeSent', { s: cooldown }) : t('login.sendCode') }}
              </AppButton>
            </div>
          </div>

          <div v-if="mode === 'register'">
            <label class="wr-label">
              {{ config?.is_invite_force ? t('login.inviteCode') : t('login.inviteCodeOptional') }}
            </label>
            <AppInput v-model="inviteCode" :required="!!config?.is_invite_force" />
          </div>

          <CaptchaBox
            v-if="mode === 'register' || mode === 'forget'"
            ref="captchaRef"
            :config="config"
            @token="captchaToken = $event"
          />

          <AppButton
            type="submit"
            size="lg"
            block
            :loading="submitting"
            :disabled="!!config?.is_captcha && (mode === 'register' || mode === 'forget') && !captchaToken"
          >
            <template v-if="mode === 'login'">{{ t('login.submitLogin', { name: site.siteTitle }) }}</template>
            <template v-else-if="mode === 'register'">{{ t('login.submitRegister') }}</template>
            <template v-else-if="mode === 'forget'">{{ t('login.resetPassword') }}</template>
            <template v-else><Mail :size="16" />{{ t('login.mailLinkLogin') }}</template>
          </AppButton>
        </form>

        <div class="wr-auth__links wr-small">
          <template v-if="mode === 'login'">
            <a class="wr-link" href="javascript:;" @click="mode = 'mailLink'">{{ t('login.mailLinkLogin') }}</a>
            <a class="wr-link" href="javascript:;" @click="mode = 'forget'">{{ t('login.forget') }}</a>
          </template>
          <a v-else class="wr-link wr-row" href="javascript:;" style="gap: 5px" @click="mode = 'login'">
            <ArrowLeft :size="13" />{{ t('login.backToLogin') }}
          </a>
        </div>

        <p v-if="mode === 'register' && config?.tos_url" class="wr-faint wr-xs" style="margin-top: 14px">
          {{ t('login.tosPrefix') }}
          <a class="wr-link" :href="config.tos_url" target="_blank" rel="noopener">{{ t('login.tos') }}</a>
        </p>
      </template>
    </div>
  </main>
</template>

<style scoped>
.wr-auth {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 7vh 16px 64px;
}
.wr-auth__card {
  width: 100%;
  max-width: 460px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-large);
  box-shadow: var(--shadow-soft);
  padding: 32px;
}
.wr-auth__title { font-size: var(--text-xl); }
.wr-auth__notice {
  background: var(--color-surface-secondary);
  border-left: 3px solid var(--color-border);
  border-radius: 0 var(--radius-small) var(--radius-small) 0;
  padding: 10px 14px;
  color: var(--color-text-secondary);
  margin-bottom: 18px;
}
.wr-auth__tabs { display: flex; width: 100%; margin-bottom: 20px; }
.wr-auth__tabs :deep(.wr-tabs__item) { flex: 1; }
.wr-auth__form { display: flex; flex-direction: column; gap: 16px; }
.wr-auth__code-row { display: flex; gap: 10px; }
.wr-auth__code-row .wr-field { flex: 1; }
.wr-auth__links {
  display: flex;
  gap: 18px;
  margin-top: 16px;
  color: var(--color-text-secondary);
}
@media (max-width: 480px) {
  .wr-auth { padding-top: 24px; }
  .wr-auth__card { padding: 22px; }
}
</style>