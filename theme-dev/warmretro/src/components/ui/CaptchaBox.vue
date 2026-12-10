<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { GuestConfig } from '@/api'
import { loadScript } from '@/utils/loader'

const props = defineProps<{ config: GuestConfig | null }>()
const emit = defineEmits<{ token: [value: string] }>()
const { t } = useI18n()

const box = ref<HTMLElement>()
const failed = ref(false)
let widgetId: string | number | null = null

async function render() {
  const cfg = props.config
  if (!cfg || !cfg.is_captcha || !box.value) return
  failed.value = false
  try {
    if (cfg.captcha_type === 'turnstile' && cfg.turnstile_site_key) {
      await loadScript('https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit')
      widgetId = window.turnstile.render(box.value, {
        sitekey: cfg.turnstile_site_key,
        callback: (token: string) => emit('token', token),
        'error-callback': () => emit('token', ''),
        'expired-callback': () => emit('token', '')
      })
    } else if (cfg.captcha_type === 'recaptcha-v3' && cfg.recaptcha_v3_site_key) {
      await loadScript('https://www.recaptcha.net/recaptcha/api.js?render=' + cfg.recaptcha_v3_site_key)
      await refresh()
    } else if (cfg.recaptcha_site_key) {
      await loadScript('https://www.recaptcha.net/recaptcha/api.js?render=explicit')
      await new Promise<void>((resolve) => window.grecaptcha.ready(resolve))
      widgetId = window.grecaptcha.render(box.value, {
        sitekey: cfg.recaptcha_site_key,
        callback: (token: string) => emit('token', token),
        'expired-callback': () => emit('token', '')
      })
    }
  } catch {
    failed.value = true
  }
}

async function refresh(): Promise<string> {
  const cfg = props.config
  if (!cfg || !cfg.is_captcha) return ''
  if (cfg.captcha_type === 'recaptcha-v3' && cfg.recaptcha_v3_site_key && window.grecaptcha) {
    try {
      const token = await window.grecaptcha.execute(cfg.recaptcha_v3_site_key, { action: 'submit' })
      emit('token', token)
      return token
    } catch {
      return ''
    }
  }
  if (cfg.captcha_type === 'turnstile' && window.turnstile && widgetId !== null) {
    window.turnstile.reset(widgetId)
  } else if (window.grecaptcha && widgetId !== null) {
    window.grecaptcha.reset(widgetId)
  }
  emit('token', '')
  return ''
}

defineExpose({ refresh })
onMounted(render)
watch(() => props.config, render)
</script>

<template>
  <div v-if="config && config.is_captcha" class="wr-captcha">
    <div class="wr-captcha__label wr-small">{{ t('login.captchaHuman') }}</div>
    <div ref="box" class="wr-captcha__box" />
    <p v-if="failed" class="wr-faint wr-xs">Captcha script failed to load. Check your network.</p>
  </div>
</template>

<style scoped>
.wr-captcha {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-medium);
  background: var(--color-surface);
  padding: 12px 14px;
}
.wr-captcha__label { font-weight: 700; margin-bottom: 8px; }
.wr-captcha__box { min-height: 20px; }
</style>