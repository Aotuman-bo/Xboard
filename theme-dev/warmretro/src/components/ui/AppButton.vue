<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
    size?: 'sm' | 'md' | 'lg'
    loading?: boolean
    disabled?: boolean
    block?: boolean
    type?: 'button' | 'submit'
  }>(),
  { variant: 'primary', size: 'md', type: 'button' }
)

defineEmits<{ click: [e: MouseEvent] }>()

const classes = computed(() => [
  'wr-btn',
  `wr-btn--${props.variant}`,
  `wr-btn--${props.size}`,
  { 'wr-btn--block': props.block, 'wr-btn--loading': props.loading }
])
</script>

<template>
  <button
    :class="classes"
    :type="type"
    :disabled="disabled || loading"
    @click="$emit('click', $event)"
  >
    <span v-if="loading" class="wr-btn__spinner" aria-hidden="true" />
    <slot />
  </button>
</template>

<style scoped>
.wr-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-weight: 700;
  font-size: var(--text-base);
  border-radius: var(--radius-medium);
  border: 1.5px solid var(--color-border-strong);
  cursor: pointer;
  white-space: nowrap;
  user-select: none;
  transition:
    background-color var(--duration-fast),
    transform var(--duration-fast),
    box-shadow var(--duration-fast);
}

.wr-btn--md { height: var(--btn-height); padding: 0 18px; }
.wr-btn--sm { height: 32px; padding: 0 12px; font-size: var(--text-sm); border-radius: var(--radius-small); }
.wr-btn--lg { height: 48px; padding: 0 24px; font-size: var(--text-md); }
.wr-btn--block { width: 100%; }

.wr-btn--primary {
  background: var(--color-primary);
  color: var(--color-on-primary);
  box-shadow: var(--shadow-hard);
}
.wr-btn--primary:hover:not(:disabled) { background: var(--color-primary-hover); }

.wr-btn--secondary {
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: var(--shadow-hard);
}
.wr-btn--secondary:hover:not(:disabled) { background: var(--color-surface-secondary); }

.wr-btn--danger {
  background: var(--color-danger);
  color: #2b1712;
  box-shadow: var(--shadow-hard);
}
.wr-btn--danger:hover:not(:disabled) { filter: brightness(0.96); }

.wr-btn--ghost {
  background: transparent;
  border-color: transparent;
  color: var(--color-text-secondary);
  box-shadow: none;
}
.wr-btn--ghost:hover:not(:disabled) {
  color: var(--color-text);
  background: var(--color-surface-secondary);
}

.wr-btn--primary:active:not(:disabled),
.wr-btn--secondary:active:not(:disabled),
.wr-btn--danger:active:not(:disabled) {
  transform: translate(2px, 3px);
  box-shadow: 0 0 0 var(--shadow-color);
}

.wr-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.wr-btn__spinner {
  width: 14px;
  height: 14px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: wr-spin 0.7s linear infinite;
}

@keyframes wr-spin {
  to { transform: rotate(360deg); }
}
</style>