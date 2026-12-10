<script setup lang="ts">
import AppCard from '@/components/ui/AppCard.vue'

defineProps<{ label: string; value: string | number; hint?: string }>()
</script>

<template>
  <AppCard class="wr-stat">
    <div class="wr-faint wr-xs">{{ label }}</div>
    <div class="wr-mono wr-stat__value">{{ value }}</div>
    <div v-if="hint" class="wr-faint wr-xs">{{ hint }}</div>
  </AppCard>
</template>

<style scoped>
.wr-stat { padding: 16px 18px; }
.wr-stat__value { font-size: var(--text-xl); font-weight: 700; margin-top: 2px; }
</style>