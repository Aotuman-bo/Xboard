<script setup lang="ts">
withDefaults(
  defineProps<{
    modelValue?: string | number
    type?: string
    placeholder?: string
    error?: string
    disabled?: boolean
    autocomplete?: string
    maxlength?: number
  }>(),
  { type: 'text', modelValue: '' }
)

defineEmits<{ 'update:modelValue': [value: string] }>()
</script>

<template>
  <div class="wr-field">
    <input
      class="wr-input"
      :class="{ 'wr-input--error': error }"
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :autocomplete="autocomplete"
      :maxlength="maxlength"
      @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    />
    <p v-if="error" class="wr-field__error">{{ error }}</p>
  </div>
</template>

<style>
.wr-input,
.wr-textarea,
.wr-select {
  width: 100%;
  height: var(--input-height);
  padding: 0 14px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-medium);
  color: var(--color-text);
  outline: none;
  transition: border-color var(--duration-fast), box-shadow var(--duration-fast);
}
.wr-input::placeholder,
.wr-textarea::placeholder {
  color: var(--color-text-muted);
}
.wr-input:focus,
.wr-textarea:focus,
.wr-select:focus {
  border-color: var(--color-border-strong);
  box-shadow: var(--shadow-hard-small);
}
.wr-input--error,
.wr-textarea--error {
  border-color: var(--color-danger);
}
.wr-input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.wr-textarea {
  height: auto;
  min-height: 110px;
  padding: 10px 14px;
  resize: vertical;
  line-height: 1.6;
}
.wr-field__error {
  margin: 4px 0 0;
  font-size: var(--text-xs);
  color: var(--color-danger);
}
.wr-label {
  display: block;
  font-size: var(--text-sm);
  font-weight: 700;
  margin-bottom: 6px;
}
</style>