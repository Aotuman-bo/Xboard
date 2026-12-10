<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Gauge, MonitorSmartphone, Database } from 'lucide-vue-next'
import AppCard from '@/components/ui/AppCard.vue'
import AppBadge from '@/components/ui/AppBadge.vue'
import AppButton from '@/components/ui/AppButton.vue'
import type { Plan } from '@/api'
import { availablePeriods, PERIOD_I18N, formatMoney } from '@/utils/format'

const props = defineProps<{ plan: Plan; currencySymbol: string; current?: boolean }>()
defineEmits<{ buy: [plan: Plan] }>()
const { t } = useI18n()

const periods = computed(() => availablePeriods(props.plan))
const headlinePeriod = computed(() => periods.value[0])
const soldOut = computed(() => typeof props.plan.capacity_limit === 'string')
</script>

<template>
  <AppCard class="wr-plan" :hard="current" :class="{ 'wr-plan--current': current }">
    <div class="wr-between" style="align-items: flex-start">
      <h3 class="wr-plan__name">{{ plan.name }}</h3>
      <AppBadge v-if="current" tone="primary" solid>{{ t('plan.currentPlan') }}</AppBadge>
      <AppBadge v-else-if="soldOut" tone="danger">{{ t('plan.soldOut') }}</AppBadge>
    </div>

    <div v-if="plan.tags?.length" class="wr-plan__tags">
      <AppBadge v-for="tag in plan.tags" :key="tag" tone="info">{{ tag }}</AppBadge>
    </div>

    <div class="wr-plan__price">
      <template v-if="headlinePeriod">
        <span class="wr-mono wr-plan__amount">{{ formatMoney(plan[headlinePeriod], currencySymbol) }}</span>
        <span class="wr-muted wr-small">/ {{ t(PERIOD_I18N[headlinePeriod]) }}</span>
      </template>
      <span v-else class="wr-muted">—</span>
    </div>

    <div class="wr-plan__specs">
      <div class="wr-plan__spec">
        <Database :size="14" />
        <span class="wr-mono">{{ plan.transfer_enable }} GB</span>
        <span class="wr-faint wr-xs">{{ t('plan.transfer') }}</span>
      </div>
      <div class="wr-plan__spec">
        <Gauge :size="14" />
        <span class="wr-mono">{{ plan.speed_limit ? plan.speed_limit + ' Mbps' : t('common.unlimited') }}</span>
        <span class="wr-faint wr-xs">{{ t('plan.speed') }}</span>
      </div>
      <div class="wr-plan__spec">
        <MonitorSmartphone :size="14" />
        <span class="wr-mono">{{ plan.device_limit ?? t('common.unlimited') }}</span>
        <span class="wr-faint wr-xs">{{ t('plan.device') }}</span>
      </div>
    </div>

    <div v-if="plan.content" class="wr-prose wr-small wr-plan__content" v-html="plan.content" />

    <div class="wr-plan__foot">
      <AppButton block :disabled="soldOut || !periods.length" @click="$emit('buy', plan)">
        {{ t('plan.buy') }}
      </AppButton>
      <p v-if="typeof plan.capacity_limit === 'number' && plan.capacity_limit > 0 && plan.capacity_limit <= 10" class="wr-xs" style="color: var(--color-accent); text-align: center; margin-top: 8px">
        {{ t('plan.capacityLeft', { n: plan.capacity_limit }) }}
      </p>
    </div>
  </AppCard>
</template>

<style scoped>
.wr-plan {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.wr-plan--current { background: var(--color-surface); }
.wr-plan__name { font-size: var(--text-lg); }
.wr-plan__tags { display: flex; flex-wrap: wrap; gap: 6px; }
.wr-plan__price { display: flex; align-items: baseline; gap: 6px; }
.wr-plan__amount { font-size: var(--text-2xl); font-weight: 700; letter-spacing: -0.02em; }
.wr-plan__specs {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px 14px;
  background: var(--color-surface-secondary);
  border-radius: var(--radius-medium);
}
.wr-plan__spec { display: flex; align-items: center; gap: 8px; font-size: var(--text-sm); }
.wr-plan__spec .wr-faint { margin-left: auto; }
.wr-plan__content {
  color: var(--color-text-secondary);
  border-top: 1px dashed var(--color-border);
  padding-top: 10px;
}
.wr-plan__content :deep(ul) { margin: 0.3em 0; }
.wr-plan__foot { margin-top: auto; padding-top: 4px; }
</style>