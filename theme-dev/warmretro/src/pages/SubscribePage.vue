<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Copy, RefreshCw, QrCode as QrIcon, ShieldAlert } from 'lucide-vue-next'
import AppCard from '@/components/ui/AppCard.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppModal from '@/components/ui/AppModal.vue'
import AppAlert from '@/components/ui/AppAlert.vue'
import AppLoading from '@/components/ui/AppLoading.vue'
import AppBadge from '@/components/ui/AppBadge.vue'
import QrCode from '@/components/ui/QrCode.vue'
import { userApi } from '@/api'
import { useSessionStore } from '@/stores/session'
import { copyText, formatBytes, formatDate } from '@/utils/format'
import { toast } from '@/stores/toast'

const { t } = useI18n()
const router = useRouter()
const session = useSessionStore()

const loading = ref(true)
const qrOpen = ref(false)
const resetOpen = ref(false)
const resetting = ref(false)

const sub = computed(() => session.subscribe)
const url = computed(() => sub.value?.subscribe_url || '')

const clients = computed(() => {
  const enc = encodeURIComponent(url.value)
  const name = encodeURIComponent(window.settings?.title || 'Xboard')
  return [
    { name: 'Clash', scheme: `clash://install-config?url=${enc}&name=${name}` },
    { name: 'Shadowrocket', scheme: `shadowrocket://add/${enc}` },
    { name: 'sing-box', scheme: `sing-box://import-remote-profile?url=${enc}#${name}` },
    { name: 'Hiddify', scheme: `hiddify://import/${url.value}` },
    { name: 'NekoBox', scheme: `sn://subscription?url=${enc}&name=${name}` },
    { name: 'V2Box', scheme: `v2box://install-sub?url=${enc}&name=${name}` }
  ]
})

async function copyUrl() {
  const ok = await copyText(url.value)
  ok ? toast.success(t('common.copied')) : toast.error(t('common.copyFailed'))
}

async function resetSecurity() {
  resetting.value = true
  try {
    await userApi.resetSecurity()
    await session.refreshSubscribe()
    toast.success(t('subscribe.resetSuccess'))
    resetOpen.value = false
  } finally {
    resetting.value = false
  }
}

onMounted(async () => {
  try {
    await session.loadAll()
    if (!session.subscribe) await session.refreshSubscribe()
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <main class="wr-page">
    <div class="wr-container" style="max-width: 860px">
      <div class="wr-eyebrow">{{ t('subscribe.eyebrow') }}</div>
      <h1 class="wr-page-title">{{ t('subscribe.title') }}</h1>
      <p class="wr-page-desc">{{ t('subscribe.desc') }}</p>

      <AppLoading v-if="loading" />
      <template v-else-if="sub && sub.plan_id">
        <AppCard hard style="margin-bottom: 16px">
          <div class="wr-between" style="margin-bottom: 10px">
            <label class="wr-label" style="margin: 0">{{ t('subscribe.url') }}</label>
            <AppBadge v-if="sub.plan" tone="primary">{{ sub.plan.name }}</AppBadge>
          </div>
          <div class="wr-sub__url-row">
            <code class="wr-sub__url wr-mono">{{ url }}</code>
          </div>
          <div class="wr-row" style="margin-top: 14px; flex-wrap: wrap">
            <AppButton @click="copyUrl"><Copy :size="15" />{{ t('subscribe.copyUrl') }}</AppButton>
            <AppButton variant="secondary" @click="qrOpen = true"><QrIcon :size="15" />{{ t('subscribe.qrCode') }}</AppButton>
          </div>
          <p class="wr-faint wr-xs" style="margin-top: 12px">{{ t('subscribe.urlHint') }}</p>
        </AppCard>

        <AppCard style="margin-bottom: 16px">
          <h3 style="margin-bottom: 4px">{{ t('subscribe.importTo') }}</h3>
          <p class="wr-faint wr-xs" style="margin-bottom: 14px">{{ t('subscribe.importHint') }}</p>
          <div class="wr-clients">
            <a v-for="c in clients" :key="c.name" :href="c.scheme" class="wr-client">
              {{ c.name }}
            </a>
          </div>
        </AppCard>

        <div class="wr-grid wr-sub__info">
          <AppCard>
            <h4 style="margin-bottom: 10px">{{ t('subscribe.planInfo') }}</h4>
            <div class="wr-sub__kv"><span class="wr-muted wr-small">{{ t('dashboard.expireAt') }}</span><span class="wr-mono wr-small">{{ sub.expired_at ? formatDate(sub.expired_at, false) : t('common.permanent') }}</span></div>
            <div class="wr-sub__kv"><span class="wr-muted wr-small">{{ t('dashboard.total') }}</span><span class="wr-mono wr-small">{{ formatBytes(sub.transfer_enable) }}</span></div>
            <div class="wr-sub__kv"><span class="wr-muted wr-small">{{ t('subscribe.deviceLimit') }}</span><span class="wr-mono wr-small">{{ sub.device_limit ?? t('common.unlimited') }}</span></div>
            <div class="wr-sub__kv"><span class="wr-muted wr-small">{{ t('subscribe.speedLimit') }}</span><span class="wr-mono wr-small">{{ sub.speed_limit ? sub.speed_limit + ' Mbps' : t('common.unlimited') }}</span></div>
            <div class="wr-sub__kv"><span class="wr-muted wr-small">{{ t('subscribe.nextReset') }}</span><span class="wr-mono wr-small">{{ sub.next_reset_at ? formatDate(sub.next_reset_at, false) : t('common.none') }}</span></div>
          </AppCard>

          <AppCard>
            <h4 class="wr-row" style="gap: 7px; margin-bottom: 10px"><ShieldAlert :size="16" />{{ t('subscribe.resetSecurity') }}</h4>
            <p class="wr-muted wr-small" style="margin-bottom: 14px">{{ t('subscribe.resetConfirmDesc') }}</p>
            <AppButton variant="danger" size="sm" @click="resetOpen = true">
              <RefreshCw :size="14" />{{ t('subscribe.resetSecurity') }}
            </AppButton>
          </AppCard>
        </div>
      </template>
      <AppCard v-else style="text-align: center; padding: 48px 24px">
        <h3>{{ t('subscribe.noPlan') }}</h3>
        <p class="wr-muted wr-small" style="margin: 8px 0 18px">{{ t('subscribe.noPlanDesc') }}</p>
        <AppButton @click="router.push('/plan')">{{ t('dashboard.buyPlan') }}</AppButton>
      </AppCard>

      <AppModal v-model="qrOpen" :title="t('subscribe.qrCode')" :width="320">
        <div style="display: flex; justify-content: center; padding: 8px 0">
          <QrCode :value="url" :size="240" />
        </div>
      </AppModal>

      <AppModal v-model="resetOpen" :title="t('subscribe.resetConfirmTitle')">
        <AppAlert tone="warning">{{ t('subscribe.resetConfirmDesc') }}</AppAlert>
        <template #footer>
          <AppButton variant="secondary" @click="resetOpen = false">{{ t('common.cancel') }}</AppButton>
          <AppButton variant="danger" :loading="resetting" @click="resetSecurity">{{ t('common.confirm') }}</AppButton>
        </template>
      </AppModal>
    </div>
  </main>
</template>

<style scoped>
.wr-sub__url-row {
  background: var(--color-surface-sunken);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-medium);
  padding: 12px 14px;
  overflow-x: auto;
}
.wr-sub__url { font-size: var(--text-sm); word-break: break-all; }
.wr-clients {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
  gap: 10px;
}
.wr-client {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 11px 12px;
  background: var(--color-surface);
  border: 1.5px solid var(--color-border-strong);
  border-radius: var(--radius-medium);
  box-shadow: var(--shadow-hard-small);
  font-weight: 700;
  font-size: var(--text-sm);
  transition: all var(--duration-fast);
}
.wr-client:hover { background: var(--color-primary-soft); }
.wr-client:active { transform: translate(1px, 2px); box-shadow: none; }
.wr-sub__info { grid-template-columns: 1fr 1fr; }
.wr-sub__kv {
  display: flex;
  justify-content: space-between;
  padding: 6px 0;
  border-bottom: 1px dashed var(--color-border-soft);
}
.wr-sub__kv:last-child { border-bottom: none; }
@media (max-width: 700px) {
  .wr-sub__info { grid-template-columns: 1fr; }
}
</style>