<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), { size: 22 })
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 16 16" aria-hidden="true" class="wr-pixel-logo">
    <rect x="1" y="1" width="6" height="6" fill="var(--color-primary)" stroke="var(--color-border-strong)" stroke-width="1" />
    <rect x="9" y="1" width="6" height="6" fill="var(--color-accent)" stroke="var(--color-border-strong)" stroke-width="1" />
    <rect x="1" y="9" width="6" height="6" fill="var(--color-surface)" stroke="var(--color-border-strong)" stroke-width="1" />
    <rect x="9" y="9" width="6" height="6" fill="var(--color-primary)" stroke="var(--color-border-strong)" stroke-width="1" />
    <rect x="11" y="11" width="2" height="2" fill="var(--color-border-strong)" />
  </svg>
</template>

<style scoped>
.wr-pixel-logo { flex-shrink: 0; display: block; }
</style>