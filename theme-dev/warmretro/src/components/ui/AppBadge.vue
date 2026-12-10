<script setup lang="ts">
withDefaults(
  defineProps<{
    tone?: 'primary' | 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'neutral'
    solid?: boolean
  }>(),
  { tone: 'neutral' }
)
</script>

<template>
  <span class="wr-badge" :class="[`wr-badge--${tone}`, { 'wr-badge--solid': solid }]">
    <slot />
  </span>
</template>

<style scoped>
.wr-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 1px 9px;
  font-size: var(--text-xs);
  font-weight: 600;
  line-height: 1.7;
  border-radius: 999px;
  border: 1px solid var(--color-border);
  background: var(--color-surface-secondary);
  color: var(--color-text-secondary);
  white-space: nowrap;
}
.wr-badge--primary { background: var(--color-primary-soft); border-color: var(--color-primary); color: var(--color-text); }
.wr-badge--accent { background: var(--color-accent-soft); border-color: var(--color-accent); color: var(--color-accent); }
.wr-badge--success { background: var(--color-success-soft); border-color: var(--color-success); color: var(--color-text); }
.wr-badge--warning { background: var(--color-warning-soft); border-color: var(--color-warning); color: var(--color-text); }
.wr-badge--danger { background: var(--color-danger-soft); border-color: var(--color-danger); color: var(--color-text); }
.wr-badge--info { background: var(--color-info-soft); border-color: var(--color-info); color: var(--color-text); }
.wr-badge--solid.wr-badge--primary { background: var(--color-primary); color: var(--color-on-primary); border-color: var(--color-border-strong); }
</style>