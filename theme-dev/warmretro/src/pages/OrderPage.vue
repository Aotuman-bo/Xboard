<script setup lang="ts">
import { onMounted, ref, watch, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import AppTabs from '@/components/ui/AppTabs.vue'
import AppBadge from '@/components/ui/AppBadge.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppLoading from '@/components/ui/AppLoading.vue'
import AppEmpty from '@/components/ui/AppEmpty.vue'
import AppModal from '@/components/ui/AppModal.vue'
import { userApi, type Order } from '@/api'
import { useSiteStore } from '@/stores/site'
import { formatMoney, formatDate, PERIOD_I18N } from '@/utils/format'
import { useOrderStatus } from '@/utils/order'
import { toast } from '@/stores/toast'

const { t } = useI18n()
const router = useRouter()
const site = useSiteStore()
const { statusLabel, statusTone, typeLabel } = useOrderStatus()

const loading = ref(true)
const orders = ref<Order[]>([])
const filter = ref<string | number>('all')
const cancelTarget = ref<Order | null>(null)
const cancelOpen = ref(false)
const cancelling = ref(false)

const tabs = computed(() => [
  { key: 'all', label: t('order.all') },
  { key: 0, label: t('order.pending') },
  { key: 1, label: t('order.processing') },
  { key: 3, label: t('order.completed') },
  { key: 2, label: t('order.cancelled') }
])

async function load() {
  loading.value = true
  try {
    orders.value = await userApi.orderFetch(filter.value === 'all' ? undefined : Number(filter.value))
  } finally {
    loading.value = false
  }
}

async function cancelOrder() {
  if (!cancelTarget.value) return
  cancelling.value = true
  try {
    await userApi.orderCancel(cancelTarget.value.trade_no)
    toast.success(t('order.cancelSuccess'))
    cancelOpen.value = false
    load()
  } finally {
    cancelling.value = false
  }
}

watch(filter, load)
onMounted(load)
</script>

<template>
  <main class="wr-page">
    <div class="wr-container">
      <div class="wr-eyebrow">{{ t('order.eyebrow') }}</div>
      <h1 class="wr-page-title">{{ t('order.title') }}</h1>
      <p class="wr-page-desc">{{ t('order.desc') }}</p>

      <AppTabs v-model="filter" :items="tabs" style="margin-bottom: 18px" />

      <AppLoading v-if="loading" />
      <AppEmpty v-else-if="!orders.length" :text="t('order.empty')" />
      <div v-else class="wr-table-wrap">
        <table class="wr-table">
          <thead>
            <tr>
              <th>{{ t('order.tradeNo') }}</th>
              <th>{{ t('order.planName') }}</th>
              <th class="wr-hide-sm">{{ t('order.type') }}</th>
              <th>{{ t('order.totalAmount') }}</th>
              <th>{{ t('common.status') }}</th>
              <th class="wr-hide-sm">{{ t('common.createdAt') }}</th>
              <th style="text-align: right">{{ t('common.actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="o in orders" :key="o.id">
              <td class="wr-num wr-xs">{{ o.trade_no }}</td>
              <td>
                <div style="font-weight: 600">{{ o.plan?.name || '—' }}</div>
                <div class="wr-faint wr-xs">{{ t(PERIOD_I18N[o.period as keyof typeof PERIOD_I18N] || 'period.month') }}</div>
              </td>
              <td class="wr-hide-sm">
                <AppBadge>{{ typeLabel(o.type) }}</AppBadge>
              </td>
              <td class="wr-num" style="font-weight: 700">{{ formatMoney(o.total_amount, site.currencySymbol) }}</td>
              <td><AppBadge :tone="statusTone(o.status)">{{ statusLabel(o.status) }}</AppBadge></td>
              <td class="wr-num wr-xs wr-hide-sm wr-muted">{{ formatDate(o.created_at) }}</td>
              <td style="text-align: right; white-space: nowrap">
                <AppButton v-if="o.status === 0" size="sm" @click="router.push(`/order/${o.trade_no}`)">{{ t('order.pay') }}</AppButton>
                <AppButton v-else size="sm" variant="ghost" @click="router.push(`/order/${o.trade_no}`)">{{ t('order.detail') }}</AppButton>
                <AppButton v-if="o.status === 0" size="sm" variant="ghost" @click="cancelTarget = o; cancelOpen = true">{{ t('common.cancel') }}</AppButton>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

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