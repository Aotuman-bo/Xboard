<script setup lang="ts">
import { useSiteStore } from '@/stores/site'
const site = useSiteStore()
const year = new Date().getFullYear()
</script>

<template>
  <footer class="wr-footer">
    <div class="wr-container wr-between">
      <span class="wr-mono wr-xs">© {{ year }} {{ site.siteTitle }}</span>
      <span class="wr-mono wr-xs wr-faint">POWERED BY XBOARD · WARMRETRO</span>
    </div>
  </footer>
</template>

<style scoped>
.wr-footer {
  border-top: 1px solid var(--color-border);
  padding: 18px 0;
  color: var(--color-text-secondary);
}
@media (max-width: 640px) {
  .wr-footer .wr-between { flex-direction: column; gap: 4px; align-items: flex-start; }
}
</style>