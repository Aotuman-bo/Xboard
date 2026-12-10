<script setup lang="ts">
import { watch } from 'vue'
import { X } from 'lucide-vue-next'

const props = defineProps<{ modelValue: boolean; title?: string; width?: number }>()
const emit = defineEmits<{ 'update:modelValue': [v: boolean]; close: [] }>()

function close() {
  emit('update:modelValue', false)
  emit('close')
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') close()
}

watch(
  () => props.modelValue,
  (open) => {
    if (open) {
      document.addEventListener('keydown', onKey)
      document.body.style.overflow = 'hidden'
    } else {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }
)
</script>

<template>
  <Teleport to="body">
    <Transition name="wr-modal">
      <div v-if="modelValue" class="wr-modal-mask" @click.self="close">
        <div class="wr-modal" :style="{ maxWidth: (width || 480) + 'px' }" role="dialog" aria-modal="true">
          <div class="wr-modal__head">
            <h3 class="wr-modal__title">{{ title }}</h3>
            <button class="wr-modal__close" :aria-label="'close'" @click="close">
              <X :size="18" />
            </button>
          </div>
          <div class="wr-modal__body">
            <slot />
          </div>
          <div v-if="$slots.footer" class="wr-modal__footer">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.wr-modal-mask {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(41, 37, 31, 0.45);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 8vh 16px 16px;
  overflow-y: auto;
}
[data-theme='dark'] .wr-modal-mask { background: rgba(0, 0, 0, 0.6); }
.wr-modal {
  width: 100%;
  background: var(--color-surface);
  border: 1.5px solid var(--color-border-strong);
  border-radius: var(--radius-large);
  box-shadow: 4px 6px 0 var(--shadow-color);
}
.wr-modal__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid var(--color-border-soft);
}
.wr-modal__title { font-size: var(--text-lg); }
.wr-modal__close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border: none;
  border-radius: var(--radius-small);
  background: transparent;
  color: var(--color-text-secondary);
  cursor: pointer;
}
.wr-modal__close:hover { background: var(--color-surface-secondary); color: var(--color-text); }
.wr-modal__body { padding: 20px; }
.wr-modal__footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 0 20px 20px;
}
.wr-modal-enter-active, .wr-modal-leave-active { transition: opacity 160ms; }
.wr-modal-enter-active .wr-modal, .wr-modal-leave-active .wr-modal { transition: transform 160ms; }
.wr-modal-enter-from, .wr-modal-leave-to { opacity: 0; }
.wr-modal-enter-from .wr-modal { transform: translateY(12px); }
.wr-modal-leave-to .wr-modal { transform: translateY(8px); }
</style>