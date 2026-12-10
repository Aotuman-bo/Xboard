<script setup lang="ts">
import { Inbox } from 'lucide-vue-next'
withDefaults(defineProps<{ text?: string; icon?: any }>(), {})
</script>

<template>
  <div class="wr-empty">
    <component :is="icon || Inbox" :size="32" :stroke-width="1.5" class="wr-empty__icon" />
    <p class="wr-empty__text">{{ text }}</p>
    <slot />
  </div>
</template>

<style scoped>
.wr-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 48px 16px;
  color: var(--color-text-muted);
}
.wr-empty__text { font-size: var(--text-sm); }
</style>