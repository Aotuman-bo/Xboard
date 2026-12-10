<script setup lang="ts">
withDefaults(defineProps<{ hard?: boolean; padded?: boolean; sunken?: boolean }>(), {
  padded: true
})
</script>

<template>
  <div class="wr-card" :class="{ 'wr-card--hard': hard, 'wr-card--flat': !padded, 'wr-card--sunken': sunken }">
    <slot />
  </div>
</template>

<style scoped>
.wr-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-large);
  padding: var(--space-6);
  box-shadow: var(--shadow-soft);
}
.wr-card--hard {
  border: 1.5px solid var(--color-border-strong);
  box-shadow: var(--shadow-hard);
}
.wr-card--flat { padding: 0; }
.wr-card--sunken { background: var(--color-surface-secondary); box-shadow: none; }
</style>