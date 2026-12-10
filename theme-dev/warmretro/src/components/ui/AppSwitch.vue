<script setup lang="ts">
defineProps<{ modelValue: boolean; disabled?: boolean }>()
defineEmits<{ 'update:modelValue': [v: boolean] }>()
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="modelValue"
    class="wr-switch"
    :class="{ 'wr-switch--on': modelValue }"
    :disabled="disabled"
    @click="$emit('update:modelValue', !modelValue)"
  >
    <span class="wr-switch__thumb" />
  </button>
</template>

<style scoped>
.wr-switch {
  width: 44px;
  height: 24px;
  border: 1.5px solid var(--color-border-strong);
  border-radius: 999px;
  background: var(--color-surface-sunken);
  cursor: pointer;
  padding: 2px;
  display: inline-flex;
  align-items: center;
  transition: background-color var(--duration-fast);
  flex-shrink: 0;
}
.wr-switch--on { background: var(--color-primary); }
.wr-switch__thumb {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--color-surface);
  border: 1.5px solid var(--color-border-strong);
  transition: transform var(--duration-fast);
}
.wr-switch--on .wr-switch__thumb { transform: translateX(19px); }
.wr-switch:disabled { opacity: 0.5; cursor: not-allowed; }
</style>