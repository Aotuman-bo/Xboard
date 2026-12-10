<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowUp, ArrowDown, RotateCcw } from 'lucide-vue-next'
import AppCard from '@/components/ui/AppCard.vue'
import AppProgress from '@/components/ui/AppProgress.vue'
import { useSessionStore } from '@/stores/session'
import { formatBytes, formatDate } from '@/utils/format'

const { t } = useI18n()
const session = useSessionStore()

const sub = computed(() => session.subscribe)
const used = computed(() => session.usedTraffic)
const total = computed(() => sub.value?.transfer_enable || 0)
const percent = computed(() => (total.value > 0 ? Math.min(100, (used.value / total.value) * 100) : 0))
</script>

<template>
  <AppCard v-if="sub">
    <div class="wr-between" style="margin-bottom: 14px">
      <h3>{{ t('dashboard.trafficTitle') }}</h3>
      <span class="wr-mono wr-muted wr-small">{{ percent.toFixed(1) }}%</span>
    </div>
    <AppProgress :value="used" :max="total" />
    <div class="wr-traffic__nums">
      <div>
        <div class="wr-faint wr-xs">{{ t('dashboard.remaining') }}</div>
        <div class="wr-mono wr-traffic__num">{{ formatBytes(session.remainingTraffic) }}</div>
      </div>
      <div>
        <div class="wr-faint wr-xs wr-row" style="gap: 4px"><ArrowUp :size="11" />{{ t('traffic.upload') }}</div>
        <div class="wr-mono wr-traffic__num">{{ formatBytes(sub.u) }}</div>
      </div>
      <div>
        <div class="wr-faint wr-xs wr-row" style="gap: 4px"><ArrowDown :size="11" />{{ t('traffic.download') }}</div>
        <div class="wr-mono wr-traffic__num">{{ formatBytes(sub.d) }}</div>
      </div>
      <div>
        <div class="wr-faint wr-xs">{{ t('dashboard.total') }}</div>
        <div class="wr-mono wr-traffic__num">{{ formatBytes(total) }}</div>
      </div>
    </div>
    <div v-if="sub.reset_day !== null || sub.next_reset_at" class="wr-faint wr-xs wr-row" style="margin-top: 12px; gap: 5px">
      <RotateCcw :size="12" />
      <span v-if="sub.reset_day !== null">{{ t('dashboard.resetIn', { n: sub.reset_day }) }}</span>
      <span v-else-if="sub.next_reset_at">{{ t('traffic.resetAt') }}: {{ formatDate(sub.next_reset_at, false) }}</span>
    </div>
  </AppCard>
</template>

<style scoped>
.wr-traffic__nums {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-top: 16px;
}
.wr-traffic__num { font-size: var(--text-md); font-weight: 700; }
@media (max-width: 640px) {
  .wr-traffic__nums { grid-template-columns: repeat(2, 1fr); }
}
</style>