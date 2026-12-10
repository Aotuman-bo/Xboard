<script setup lang="ts">
withDefaults(defineProps<{ text?: string; block?: boolean }>(), { block: true })
</script>

<template>
  <div class="wr-loading" :class="{ 'wr-loading--block': block }">
    <span class="wr-loading__pixel" v-for="i in 3" :key="i" :style="{ animationDelay: (i - 1) * 0.15 + 's' }" />
    <span v-if="text" class="wr-loading__text">{{ text }}</span>
  </div>
</template>

<style scoped>
.wr-loading {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--color-text-muted);
}
.wr-loading--block {
  display: flex;
  justify-content: center;
  padding: 48px 0;
}
.wr-loading__pixel {
  width: 8px;
  height: 8px;
  background: var(--color-primary);
  border: 1px solid var(--color-border-strong);
  animation: wr-blink 0.9s infinite;
}
.wr-loading__text { font-size: var(--text-sm); margin-left: 4px; }
@keyframes wr-blink {
  0%, 100% { opacity: 0.25; }
  50% { opacity: 1; }
}
</style>