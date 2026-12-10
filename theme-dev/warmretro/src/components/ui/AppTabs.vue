<script setup lang="ts">
defineProps<{
  modelValue: string | number
  items: { key: string | number; label: string }[]
}>()
defineEmits<{ 'update:modelValue': [v: string | number] }>()
</script>

<template>
  <div class="wr-tabs" role="tablist">
    <button
      v-for="item in items"
      :key="item.key"
      role="tab"
      :aria-selected="modelValue === item.key"
      class="wr-tabs__item"
      :class="{ 'wr-tabs__item--active': modelValue === item.key }"
      @click="$emit('update:modelValue', item.key)"
    >
      {{ item.label }}
    </button>
  </div>
</template>

<style scoped>
.wr-tabs {
  display: inline-flex;
  border: 1.5px solid var(--color-border-strong);
  border-radius: var(--radius-medium);
  background: var(--color-surface);
  box-shadow: var(--shadow-hard);
  overflow: hidden;
  max-width: 100%;
}
.wr-tabs__item {
  padding: 8px 20px;
  border: none;
  background: transparent;
  color: var(--color-text-secondary);
  font-weight: 700;
  font-size: var(--text-base);
  cursor: pointer;
  white-space: nowrap;
  transition: background-color var(--duration-fast), color var(--duration-fast);
}
.wr-tabs__item + .wr-tabs__item { border-left: 1.5px solid var(--color-border-strong); }
.wr-tabs__item--active {
  background: var(--color-primary);
  color: var(--color-on-primary);
}
.wr-tabs__item:not(.wr-tabs__item--active):hover {
  background: var(--color-surface-secondary);
  color: var(--color-text);
}
@media (max-width: 640px) {
  .wr-tabs { display: flex; width: 100%; overflow-x: auto; }
  .wr-tabs__item { flex: 1; padding: 8px 12px; }
}
</style>