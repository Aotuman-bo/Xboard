<script setup lang="ts">
import { Info, CheckCircle2, AlertTriangle, XCircle } from 'lucide-vue-next'
import { computed } from 'vue'

const props = withDefaults(defineProps<{ tone?: 'info' | 'success' | 'warning' | 'danger' }>(), {
  tone: 'info'
})
const icon = computed(() =>
  ({ info: Info, success: CheckCircle2, warning: AlertTriangle, danger: XCircle })[props.tone]
)
</script>

<template>
  <div class="wr-alert" :class="`wr-alert--${tone}`">
    <component :is="icon" :size="16" class="wr-alert__icon" />
    <div class="wr-alert__body"><slot /></div>
  </div>
</template>

<style scoped>
.wr-alert {
  display: flex;
  gap: 10px;
  padding: 12px 14px;
  border-radius: var(--radius-medium);
  border: 1px solid var(--color-border);
  font-size: var(--text-sm);
  line-height: 1.6;
}
.wr-alert__icon { flex-shrink: 0; margin-top: 3px; }
.wr-alert--info { background: var(--color-info-soft); border-color: var(--color-info); }
.wr-alert--success { background: var(--color-success-soft); border-color: var(--color-success); }
.wr-alert--warning { background: var(--color-warning-soft); border-color: var(--color-warning); }
.wr-alert--danger { background: var(--color-danger-soft); border-color: var(--color-danger); }
</style>