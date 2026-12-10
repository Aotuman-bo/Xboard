<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Ticket, ShoppingCart, UserPlus, BookOpen, QrCode, ChevronRight, Radio } from 'lucide-vue-next'
import AppCard from '@/components/ui/AppCard.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppBadge from '@/components/ui/AppBadge.vue'
import AppAlert from '@/components/ui/AppAlert.vue'
import AppLoading from '@/components/ui/AppLoading.vue'
import TrafficOverview from '@/components/business/TrafficOverview.vue'
import StatCard from '@/components/business/StatCard.vue'
import { userApi, type Notice } from '@/api'
import { useSessionStore } from '@/stores/session'
import { useSiteStore } from '@/stores/site'
import { formatBytes, formatDate, formatMoney, daysUntil } from '@/utils/format'

const { t } = useI18n()
const router = useRouter()
const session = useSessionStore()
const site = useSiteStore()

const loading = ref(true)
const notices = ref<Notice[]>([])
const nodesOnline = ref<number | null>(null)
const nodesTotal = ref<number | null>(null)

const expireDays = computed(() => daysUntil(session.info?.expired_at))
const planName = computed(() => session.subscribe?.plan?.name || null)

const quickActions = computed(() => [
  { icon: QrCode, label: t('dashboard.viewSubscribe'), to: '/subscribe' },
  { icon: ShoppingCart, label: t('dashboard.buyPlan'), to: '/plan' },
  { icon: Ticket, label: t('nav.ticket'), to: '/ticket' },
  { icon: UserPlus, label: t('nav.invite'), to: '/invite' },
  { icon: BookOpen, label: t('nav.knowledge'), to: '/knowledge' },
  { icon: Radio, label: t('nav.nodes'), to: '/nodes' }
])

onMounted(async () => {
  try {
    await session.loadAll()
    const [noticeRes, nodeRes] = await Promise.all([
      userApi.noticeFetch(1).catch(() => ({ data: [], total: 0 })),
      userApi.serverFetch().catch(() => ({ data: [] }))
    ])
    notices.value = noticeRes.data.slice(0, 3)
    if (nodeRes.data.length) {
      nodesTotal.value = nodeRes.data.length
      nodesOnline.value = nodeRes.data.filter((n) => n.is_online > 0).length
    }
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <main class="wr-page">
    <div class="wr-container">
      <AppLoading v-if="loading && !session.info" />
      <template v-else-if="session.info">
        <div class="wr-eyebrow">{{ t('dashboard.eyebrow') }}</div>
        <div class="wr-between" style="flex-wrap: wrap; margin-bottom: 20px">
          <div>
            <h1 class="wr-page-title">{{ t('dashboard.welcome') }}</h1>
            <span class="wr-mono wr-muted">{{ session.info.email }}</span>
          </div>
          <AppButton v-if="!session.isActive" @click="router.push('/plan')">{{ t('dashboard.buyPlan') }}</AppButton>
        </div>

        <AppAlert v-if="session.info.banned" tone="danger" style="margin-bottom: 16px">{{ t('dashboard.banned') }}</AppAlert>
        <AppAlert v-else-if="session.info.plan_id && !session.isActive" tone="warning" style="margin-bottom: 16px">{{ t('dashboard.expired') }}</AppAlert>
        <AppAlert v-else-if="session.isActive && session.remainingTraffic <= 0" tone="warning" style="margin-bottom: 16px">{{ t('dashboard.noTraffic') }}</AppAlert>

        <div class="wr-dash">
          <div class="wr-dash__main">
            <AppCard v-if="session.info.plan_id" hard>
              <div class="wr-between">
                <div>
                  <div class="wr-faint wr-xs">{{ t('dashboard.currentPlan') }}</div>
                  <h3 style="font-size: var(--text-lg); margin-top: 2px">{{ planName || '—' }}</h3>
                </div>
                <div style="text-align: right">
                  <div class="wr-faint wr-xs">{{ t('dashboard.expireAt') }}</div>
                  <div class="wr-mono" style="font-weight: 700">
                    {{ session.info.expired_at ? formatDate(session.info.expired_at, false) : t('common.permanent') }}
                  </div>
                  <AppBadge v-if="expireDays !== null && expireDays <= 7 && expireDays >= 0" tone="warning" style="margin-top: 4px">
                    {{ t('common.days', { n: expireDays }) }}
                  </AppBadge>
                </div>
              </div>
              <div class="wr-row" style="margin-top: 14px">
                <AppButton size="sm" @click="router.push('/plan')">{{ t('dashboard.renew') }}</AppButton>
                <AppButton size="sm" variant="secondary" @click="router.push('/subscribe')">{{ t('dashboard.viewSubscribe') }}</AppButton>
              </div>
            </AppCard>
            <AppCard v-else hard>
              <h3>{{ t('dashboard.noPlan') }}</h3>
              <p class="wr-muted wr-small" style="margin: 6px 0 14px">{{ t('dashboard.noPlanDesc') }}</p>
              <AppButton @click="router.push('/plan')">{{ t('dashboard.buyPlan') }}</AppButton>
            </AppCard>

            <TrafficOverview v-if="session.info.plan_id" />

            <div class="wr-grid wr-dash__stats">
              <StatCard :label="t('dashboard.pendingOrders')" :value="session.stat?.[0] ?? 0" />
              <StatCard :label="t('dashboard.openTickets')" :value="session.stat?.[1] ?? 0" />
              <StatCard :label="t('dashboard.invitedUsers')" :value="session.stat?.[2] ?? 0" />
              <StatCard
                v-if="nodesTotal !== null"
                :label="t('dashboard.nodesOnline')"
                :value="`${nodesOnline}/${nodesTotal}`"
              />
            </div>
          </div>

          <div class="wr-dash__side">
            <AppCard>
              <h4 style="margin-bottom: 12px">{{ t('dashboard.accountInfo') }}</h4>
              <div class="wr-dash__kv">
                <span class="wr-muted wr-small">{{ t('dashboard.balance') }}</span>
                <span class="wr-mono" style="font-weight: 700">{{ formatMoney(session.info.balance, site.currencySymbol) }}</span>
              </div>
              <div class="wr-dash__kv">
                <span class="wr-muted wr-small">{{ t('dashboard.commission') }}</span>
                <span class="wr-mono" style="font-weight: 700">{{ formatMoney(session.info.commission_balance, site.currencySymbol) }}</span>
              </div>
              <div class="wr-dash__kv">
                <span class="wr-muted wr-small">{{ t('profile.registeredAt') }}</span>
                <span class="wr-mono wr-small">{{ formatDate(session.info.created_at, false) }}</span>
              </div>
            </AppCard>

            <AppCard :padded="false">
              <h4 style="padding: 16px 20px 8px">{{ t('dashboard.quickActions') }}</h4>
              <div class="wr-dash__actions">
                <router-link v-for="a in quickActions" :key="a.to" :to="a.to" class="wr-dash__action">
                  <component :is="a.icon" :size="15" />
                  <span>{{ a.label }}</span>
                  <ChevronRight :size="14" class="wr-dash__action-arrow" />
                </router-link>
              </div>
            </AppCard>

            <AppCard v-if="notices.length" :padded="false">
              <div class="wr-between" style="padding: 16px 20px 8px">
                <h4>{{ t('dashboard.announcements') }}</h4>
                <router-link to="/notice" class="wr-link wr-xs wr-muted">{{ t('common.viewAll') }}</router-link>
              </div>
              <div style="padding: 0 20px 14px">
                <router-link v-for="n in notices" :key="n.id" to="/notice" class="wr-dash__notice">
                  <span class="wr-dash__notice-title">{{ n.title }}</span>
                  <span class="wr-mono wr-faint wr-xs">{{ formatDate(n.created_at, false) }}</span>
                </router-link>
              </div>
            </AppCard>
          </div>
        </div>
      </template>
    </div>
  </main>
</template>

<style scoped>
.wr-dash {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 16px;
  align-items: start;
}
.wr-dash__main { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.wr-dash__side { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.wr-dash__stats { grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); }
.wr-dash__kv {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 7px 0;
  border-bottom: 1px dashed var(--color-border-soft);
}
.wr-dash__kv:last-child { border-bottom: none; }
.wr-dash__actions { display: flex; flex-direction: column; padding: 0 8px 10px; }
.wr-dash__action {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  border-radius: var(--radius-small);
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--color-text-secondary);
  transition: all var(--duration-fast);
}
.wr-dash__action:hover { background: var(--color-surface-secondary); color: var(--color-text); }
.wr-dash__action-arrow { margin-left: auto; opacity: 0.5; }
.wr-dash__notice {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 0;
  border-bottom: 1px dashed var(--color-border-soft);
  font-size: var(--text-sm);
}
.wr-dash__notice:last-child { border-bottom: none; }
.wr-dash__notice-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.wr-dash__notice:hover .wr-dash__notice-title { color: var(--color-accent); }
@media (max-width: 900px) {
  .wr-dash { grid-template-columns: 1fr; }
}
</style>