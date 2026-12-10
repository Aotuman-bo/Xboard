<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ArrowLeft, ExternalLink, RefreshCw } from 'lucide-vue-next'
import AppCard from '@/components/ui/AppCard.vue'
import AppBadge from '@/components/ui/AppBadge.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppModal from '@/components/ui/AppModal.vue'
import AppAlert from '@/components/ui/AppAlert.vue'
import AppLoading from '@/components/ui/AppLoading.vue'
import QrCode from '@/components/ui/QrCode.vue'
import { userApi, type Order, type PaymentMethod } from '@/api'
import { useSessionStore } from '@/stores/session'
import { useSiteStore } from '@/stores/site'
import { formatMoney, formatDate, PERIOD_I18N } from '@/utils/format'
import { useOrderStatus } from '@/utils/order'
import { toast } from '@/stores/toast'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const session = useSessionStore()
const site = useSiteStore()
const { statusLabel, statusTone, typeLabel } = useOrderStatus()

const tradeNo = route.params.tradeNo as string
const loading = ref(true)
const order = ref<Order | null>(null)
const methods = ref<PaymentMethod[]>([])
const selectedMethod = ref<number | null>(null)
const paying = ref(false)
const polling = ref(false)
const qrOpen = ref(false)
const qrValue = ref('')
const cancelOpen = ref(false)
const cancelling = ref(false)
let pollTimer: number | undefined

const fee = computed(() => {
  if (!order.value) return 0
  const m = methods.value.find((x) => x.id === selectedMethod.value)
  if (!m) return 0
  return Math.round((order.value.total_amount * m.handling_fee_percent) / 100) + m.handling_fee_fixed
})

async function load() {
  loading.value = true
  try {
    order.value = await userApi.orderDetail(tradeNo)
    if (order.value.status === 0) {
      methods.value = await userApi.paymentMethods().catch(() => [])
      if (methods.value.length && selectedMethod.value === null) {
        selectedMethod.value = methods.value[0].id
      }
    }
  } catch {
    order.value = null
  } finally {
    loading.value = false
  }
}

function startPolling() {
  stopPolling()
  polling.value = true
  let elapsed = 0
  pollTimer = window.setInterval(async () => {
    elapsed += 3
    if (elapsed > 600) {
      stopPolling()
      return
    }
    try {
      const status = await userApi.orderCheck(tradeNo)
      if (status >= 1) {
        stopPolling()
        qrOpen.value = false
        if (status === 3 || status === 1) {
          toast.success(t('order.paymentSuccess'))
          session.loadAll(true).catch(() => {})
        }
        await load()
      }
    } catch {
      /* keep polling */
    }
  }, 3000)
}

function stopPolling() {
  polling.value = false
  if (pollTimer) window.clearInterval(pollTimer)
  pollTimer = undefined
}

async function checkout() {
  if (selectedMethod.value === null) return
  paying.value = true
  try {
    const res = await userApi.orderCheckout(tradeNo, selectedMethod.value)
    if (res.type === -1) {
      toast.success(t('order.paymentSuccess'))
      session.loadAll(true).catch(() => {})
      await load()
    } else if (res.type === 1 && typeof res.data === 'string') {
      window.open(res.data, '_blank', 'noopener')
      toast.info(t('order.paymentRedirect'))
      startPolling()
    } else if (res.type === 0 && typeof res.data === 'string') {
      qrValue.value = res.data
      qrOpen.value = true
      startPolling()
    }
  } finally {
    paying.value = false
  }
}

async function cancelOrder() {
  cancelling.value = true
  try {
    await userApi.orderCancel(tradeNo)
    toast.success(t('order.cancelSuccess'))
    cancelOpen.value = false
    session.loadAll(true).catch(() => {})
    await load()
  } finally {
    cancelling.value = false
  }
}

async function refreshStatus() {
  await load()
}

onMounted(load)
onBeforeUnmount(stopPolling)
</script>

<template>
  <main class="wr-page">
    <div class="wr-container" style="max-width: 760px">
      <a class="wr-link wr-small wr-muted wr-row" style="gap: 5px; margin-bottom: 14px" href="javascript:;" @click="router.push('/order')">
        <ArrowLeft :size="13" />{{ t('order.title') }}
      </a>
      <AppLoading v-if="loading" />
      <template v-else-if="order">
        <div class="wr-between" style="margin-bottom: 18px; flex-wrap: wrap">
          <div>
            <div class="wr-eyebrow">{{ t('order.orderDetail') }}</div>
            <h1 class="wr-page-title" style="margin-bottom: 4px">{{ order.plan?.name }}</h1>
            <span class="wr-mono wr-muted wr-small">{{ order.trade_no }}</span>
          </div>
          <AppBadge :tone="statusTone(order.status)" style="font-size: var(--text-sm); padding: 4px 14px">
            {{ statusLabel(order.status) }}
          </AppBadge>
        </div>

        <AppCard style="margin-bottom: 16px">
          <div class="wr-detail__row"><span class="wr-muted">{{ t('order.planName') }}</span><span>{{ order.plan?.name }} · {{ t(PERIOD_I18N[order.period as keyof typeof PERIOD_I18N] || 'period.month') }}</span></div>
          <div class="wr-detail__row"><span class="wr-muted">{{ t('order.type') }}</span><AppBadge>{{ typeLabel(order.type) }}</AppBadge></div>
          <div class="wr-detail__row"><span class="wr-muted">{{ t('common.createdAt') }}</span><span class="wr-mono">{{ formatDate(order.created_at) }}</span></div>
          <div v-if="order.paid_at" class="wr-detail__row"><span class="wr-muted">{{ t('order.paidAt') }}</span><span class="wr-mono">{{ formatDate(order.paid_at) }}</span></div>
          <div v-if="order.payment" class="wr-detail__row"><span class="wr-muted">{{ t('order.paymentMethod') }}</span><span>{{ order.payment.name }}</span></div>
          <div v-if="order.discount_amount" class="wr-detail__row"><span class="wr-muted">{{ t('order.discountAmount') }}</span><span class="wr-mono" style="color: var(--color-success)">-{{ formatMoney(order.discount_amount, site.currencySymbol) }}</span></div>
          <div v-if="order.surplus_amount" class="wr-detail__row"><span class="wr-muted">{{ t('order.surplusAmount') }}</span><span class="wr-mono">-{{ formatMoney(order.surplus_amount, site.currencySymbol) }}</span></div>
          <div v-if="order.balance_amount" class="wr-detail__row"><span class="wr-muted">{{ t('order.balanceDeduct') }}</span><span class="wr-mono">-{{ formatMoney(order.balance_amount, site.currencySymbol) }}</span></div>
          <div class="wr-detail__row wr-detail__total">
            <span style="font-weight: 700">{{ t('order.totalAmount') }}</span>
            <span class="wr-mono" style="font-weight: 700; font-size: var(--text-xl)">{{ formatMoney(order.total_amount, site.currencySymbol) }}</span>
          </div>
        </AppCard>

        <AppCard v-if="order.status === 0" hard>
          <h3 style="margin-bottom: 14px">{{ t('order.payTitle') }}</h3>
          <template v-if="order.total_amount > 0">
            <label class="wr-label">{{ t('order.selectPayment') }}</label>
            <AppAlert v-if="!methods.length" tone="warning">{{ t('order.noPaymentMethods') }}</AppAlert>
            <div v-else class="wr-methods">
              <button
                v-for="m in methods"
                :key="m.id"
                type="button"
                class="wr-method"
                :class="{ 'wr-method--active': selectedMethod === m.id }"
                @click="selectedMethod = m.id"
              >
                <img v-if="m.icon" :src="m.icon" alt="" class="wr-method__icon" />
                <span>{{ m.name }}</span>
              </button>
            </div>
            <div v-if="fee > 0" class="wr-between wr-small" style="margin-top: 12px">
              <span class="wr-muted">{{ t('order.handlingFee') }}</span>
              <span class="wr-mono">+{{ formatMoney(fee, site.currencySymbol) }}</span>
            </div>
          </template>
          <AppAlert v-else tone="success" style="margin-bottom: 4px">{{ t('order.freeCheckout') }}</AppAlert>

          <div v-if="polling" class="wr-row wr-small wr-muted" style="margin-top: 12px">
            <RefreshCw :size="14" class="wr-spin" />{{ t('order.waitingPayment') }}
          </div>

          <div class="wr-row" style="margin-top: 16px; flex-wrap: wrap">
            <AppButton :loading="paying" :disabled="order.total_amount > 0 && selectedMethod === null" @click="checkout">
              <ExternalLink :size="15" />{{ order.total_amount > 0 ? t('order.payNow') : t('common.confirm') }}
            </AppButton>
            <AppButton variant="secondary" @click="refreshStatus">{{ t('order.checkStatus') }}</AppButton>
            <AppButton variant="ghost" style="color: var(--color-danger)" @click="cancelOpen = true">{{ t('order.cancelOrder') }}</AppButton>
          </div>
        </AppCard>

        <AppAlert v-else-if="order.status === 3" tone="success">{{ t('order.paymentSuccess') }}</AppAlert>
      </template>
      <AppAlert v-else tone="danger">{{ t('common.loadFailed') }}</AppAlert>

      <AppModal v-model="qrOpen" :title="t('order.scanToPay')" :width="340">
        <div style="display: flex; flex-direction: column; align-items: center; gap: 14px">
          <QrCode :value="qrValue" :size="220" />
          <p class="wr-muted wr-small wr-row" style="gap: 6px"><RefreshCw :size="13" class="wr-spin" />{{ t('order.waitingPayment') }}</p>
        </div>
      </AppModal>

      <AppModal v-model="cancelOpen" :title="t('order.cancelOrder')">
        <p class="wr-small">{{ t('order.cancelConfirm') }}</p>
        <template #footer>
          <AppButton variant="secondary" @click="cancelOpen = false">{{ t('common.cancel') }}</AppButton>
          <AppButton variant="danger" :loading="cancelling" @click="cancelOrder">{{ t('common.confirm') }}</AppButton>
        </template>
      </AppModal>
    </div>
  </main>
</template>

<style scoped>
.wr-detail__row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px dashed var(--color-border-soft);
  font-size: var(--text-sm);
}
.wr-detail__row:last-child { border-bottom: none; }
.wr-detail__total { padding-top: 12px; }
.wr-methods {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 10px;
}
.wr-method {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  background: var(--color-surface);
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-medium);
  font-size: var(--text-sm);
  font-weight: 600;
  cursor: pointer;
  transition: all var(--duration-fast);
}
.wr-method:hover { border-color: var(--color-border-strong); }
.wr-method--active {
  border-color: var(--color-border-strong);
  background: var(--color-primary-soft);
  box-shadow: var(--shadow-hard-small);
}
.wr-method__icon { width: 20px; height: 20px; object-fit: contain; }
.wr-spin { animation: wr-rotate 1.2s linear infinite; }
@keyframes wr-rotate { to { transform: rotate(360deg); } }
</style>