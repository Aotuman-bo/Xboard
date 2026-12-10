<script setup lang="ts">
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'

defineProps<{ current: number; pages: number }>()
defineEmits<{ change: [page: number] }>()
const { t } = useI18n()
</script>

<template>
  <div v-if="pages > 1" class="wr-pagination">
    <button class="wr-pagination__btn" :disabled="current <= 1" :aria-label="t('common.prev')" @click="$emit('change', current - 1)">
      <ChevronLeft :size="16" />
    </button>
    <span class="wr-pagination__info wr-mono">{{ t('common.pageInfo', { current, total: pages }) }}</span>
    <button class="wr-pagination__btn" :disabled="current >= pages" :aria-label="t('common.next')" @click="$emit('change', current + 1)">
      <ChevronRight :size="16" />
    </button>
  </div>
</template>

<style scoped>
.wr-pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 16px 0 4px;
}
.wr-pagination__btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border: 1.5px solid var(--color-border-strong);
  border-radius: var(--radius-small);
  background: var(--color-surface);
  color: var(--color-text);
  cursor: pointer;
  box-shadow: var(--shadow-hard-small);
  transition: transform var(--duration-fast), box-shadow var(--duration-fast);
}
.wr-pagination__btn:active:not(:disabled) { transform: translate(1px, 2px); box-shadow: none; }
.wr-pagination__btn:disabled { opacity: 0.4; cursor: not-allowed; box-shadow: none; }
.wr-pagination__info { font-size: var(--text-xs); color: var(--color-text-secondary); }
</style>