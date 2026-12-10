<script setup lang="ts">
import { ChevronDown } from 'lucide-vue-next'

defineProps<{
  modelValue: string | number | null
  options: { value: string | number; label: string }[]
  placeholder?: string
}>()
defineEmits<{ 'update:modelValue': [v: string] }>()
</script>

<template>
  <div class="wr-select-wrap">
    <select
      class="wr-select"
      :value="modelValue ?? ''"
      @change="$emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
    >
      <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>
      <option v-for="opt in options" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
    </select>
    <ChevronDown :size="16" class="wr-select-wrap__icon" />
  </div>
</template>

<style scoped>
.wr-select-wrap { position: relative; }
.wr-select {
  appearance: none;
  -webkit-appearance: none;
  padding-right: 36px;
  cursor: pointer;
}
.wr-select-wrap__icon {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
  color: var(--color-text-secondary);
}
</style>