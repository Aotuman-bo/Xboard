<script setup lang="ts">
defineProps<{ modelValue?: string; placeholder?: string; rows?: number; error?: string }>()
defineEmits<{ 'update:modelValue': [value: string] }>()
</script>

<template>
  <div class="wr-field">
    <textarea
      class="wr-textarea"
      :class="{ 'wr-textarea--error': error }"
      :value="modelValue"
      :placeholder="placeholder"
      :rows="rows || 4"
      @input="$emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
    />
    <p v-if="error" class="wr-field__error">{{ error }}</p>
  </div>
</template>