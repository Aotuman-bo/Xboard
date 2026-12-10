<script setup lang="ts">
import { toastState } from '@/stores/toast'
import { CheckCircle2, XCircle, Info } from 'lucide-vue-next'
</script>

<template>
  <Teleport to="body">
    <div class="wr-toasts" aria-live="polite">
      <TransitionGroup name="wr-toast">
        <div v-for="item in toastState.items" :key="item.id" class="wr-toast" :class="`wr-toast--${item.type}`">
          <CheckCircle2 v-if="item.type === 'success'" :size="16" />
          <XCircle v-else-if="item.type === 'error'" :size="16" />
          <Info v-else :size="16" />
          <span>{{ item.message }}</span>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.wr-toasts {
  position: fixed;
  top: 16px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 200;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: max-content;
  max-width: calc(100vw - 32px);
}
.wr-toast {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 16px;
  font-size: var(--text-sm);
  font-weight: 600;
  background: var(--color-surface);
  color: var(--color-text);
  border: 1.5px solid var(--color-border-strong);
  border-radius: var(--radius-medium);
  box-shadow: var(--shadow-hard);
  max-width: 100%;
}
.wr-toast--success { background: var(--color-success-soft); }
.wr-toast--error { background: var(--color-danger-soft); }
.wr-toast--info { background: var(--color-info-soft); }
.wr-toast-enter-active, .wr-toast-leave-active { transition: all 200ms ease; }
.wr-toast-enter-from { opacity: 0; transform: translateY(-8px); }
.wr-toast-leave-to { opacity: 0; transform: translateY(-8px); }
</style>