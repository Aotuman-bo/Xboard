<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{ value: number; max: number; tone?: 'primary' | 'warning' | 'danger' }>(),
  { tone: 'primary' }
)
const percent = computed(() =>
  props.max > 0 ? Math.min(100, Math.max(0, (props.value / props.max) * 100)) : 0
)
const autoTone = computed(() =>
  props.tone !== 'primary' ? props.tone : percent.value >= 95 ? 'danger' : percent.value >= 80 ? 'warning' : 'primary'
)
</script>

<template>
  <div class="wr-progress" role="progressbar" :aria-valuenow="percent" aria-valuemin="0" aria-valuemax="100">
    <div class="wr-progress__bar" :class="`wr-progress__bar--${autoTone}`" :style="{ width: percent + '%' }" />
  </div>
</template>

<style scoped>
.wr-progress {
  height: 14px;
  border: 1.5px solid var(--color-border-strong);
  border-radius: 999px;
  background: var(--color-surface-sunken);
  overflow: hidden;
}
.wr-progress__bar {
  height: 100%;
  border-radius: 999px;
  transition: width 400ms ease;
  background-image: repeating-linear-gradient(
    -45deg,
    transparent 0 6px,
    rgba(41, 37, 31, 0.12) 6px 12px
  );
}
.wr-progress__bar--primary { background-color: var(--color-primary); }
.wr-progress__bar--warning { background-color: var(--color-warning); }
.wr-progress__bar--danger { background-color: var(--color-danger); }
</style>