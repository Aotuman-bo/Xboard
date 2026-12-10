<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import AppCard from '@/components/ui/AppCard.vue'
import AppLoading from '@/components/ui/AppLoading.vue'
import AppEmpty from '@/components/ui/AppEmpty.vue'
import TrafficOverview from '@/components/business/TrafficOverview.vue'
import { userApi } from '@/api'
import { useSessionStore } from '@/stores/session'
import { formatBytes, formatDate } from '@/utils/format'

const { t } = useI18n()
const session = useSessionStore()

interface Row {
  d: number
  u: number
  record_at: number
  server_rate: number
  effective: number
}

const loading = ref(true)
const rows = ref<Row[]>([])

const monthTotal = computed(() => rows.value.reduce((s, r) => s + r.effective, 0))
const chartRows = computed(() => [...rows.value].sort((a, b) => a.record_at - b.record_at))
const chartMax = computed(() => Math.max(1, ...chartRows.value.map((r) => r.effective)))

function barHeight(r: Row): number {
  return Math.max(2, (r.effective / chartMax.value) * 100)
}

onMounted(async () => {
  try {
    await session.loadAll()
    const log = await userApi.trafficLog().catch(() => [])
    rows.value = log.map((r) => ({ ...r, effective: (r.u + r.d) * (r.server_rate || 1) }))
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <main class="wr-page">
    <div class="wr-container" style="max-width: 900px">
      <div class="wr-eyebrow">{{ t('traffic.eyebrow') }}</div>
      <h1 class="wr-page-title">{{ t('traffic.title') }}</h1>
      <p class="wr-page-desc">{{ t('traffic.desc') }}</p>

      <AppLoading v-if="loading" />
      <template v-else>
        <div style="margin-bottom: 16px"><TrafficOverview /></div>

        <AppCard style="margin-bottom: 16px">
          <div class="wr-between" style="margin-bottom: 16px">
            <h3>{{ t('traffic.dailyChart') }}</h3>
            <span class="wr-mono wr-muted wr-small">{{ t('traffic.thisMonth') }}: {{ formatBytes(monthTotal) }}</span>
          </div>
          <AppEmpty v-if="!chartRows.length" :text="t('traffic.noData')" />
          <div v-else class="wr-chart">
            <div v-for="r in chartRows" :key="r.record_at" class="wr-chart__col" :title="`${formatDate(r.record_at, false)} · ${formatBytes(r.effective)}`">
              <div class="wr-chart__bar" :style="{ height: barHeight(r) + '%' }" />
              <span class="wr-chart__label wr-mono">{{ new Date(r.record_at * 1000).getDate() }}</span>
            </div>
          </div>
          <p class="wr-faint wr-xs" style="margin-top: 10px">{{ t('traffic.effectiveHint') }}</p>
        </AppCard>

        <AppCard :padded="false">
          <h3 style="padding: 18px 20px 12px">{{ t('traffic.dailyLog') }}</h3>
          <AppEmpty v-if="!rows.length" :text="t('traffic.noData')" />
          <div v-else class="wr-table-wrap" style="border: none; border-radius: 0; box-shadow: none">
            <table class="wr-table">
              <thead>
                <tr>
                  <th>{{ t('traffic.date') }}</th>
                  <th>{{ t('traffic.upload') }}</th>
                  <th>{{ t('traffic.download') }}</th>
                  <th class="wr-hide-sm">{{ t('traffic.rate') }}</th>
                  <th style="text-align: right">{{ t('traffic.effective') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="r in rows" :key="r.record_at">
                  <td class="wr-num">{{ formatDate(r.record_at, false) }}</td>
                  <td class="wr-num">{{ formatBytes(r.u) }}</td>
                  <td class="wr-num">{{ formatBytes(r.d) }}</td>
                  <td class="wr-num wr-hide-sm">×{{ r.server_rate }}</td>
                  <td class="wr-num" style="text-align: right; font-weight: 700">{{ formatBytes(r.effective) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </AppCard>
      </template>
    </div>
  </main>
</template>

<style scoped>
.wr-chart {
  display: flex;
  align-items: flex-end;
  gap: 4px;
  height: 160px;
  padding: 0 4px;
  border-bottom: 1.5px solid var(--color-border-strong);
}
.wr-chart__col {
  flex: 1;
  min-width: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  gap: 4px;
  position: relative;
}
.wr-chart__bar {
  width: 100%;
  max-width: 26px;
  background: var(--color-primary);
  border: 1px solid var(--color-border-strong);
  border-bottom: none;
  border-radius: 3px 3px 0 0;
  transition: background-color var(--duration-fast);
}
.wr-chart__col:hover .wr-chart__bar { background: var(--color-accent); }
.wr-chart__label {
  font-size: 9px;
  color: var(--color-text-muted);
  position: absolute;
  bottom: -18px;
}
.wr-chart { margin-bottom: 22px; }
</style>