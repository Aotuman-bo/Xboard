<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import QRCode from 'qrcode'

const props = withDefaults(defineProps<{ value: string; size?: number }>(), { size: 200 })
const dataUrl = ref('')

async function render() {
  if (!props.value) return
  try {
    dataUrl.value = await QRCode.toDataURL(props.value, {
      width: props.size,
      margin: 1,
      color: { dark: '#29251f', light: '#fbf6ee' }
    })
  } catch {
    dataUrl.value = ''
  }
}

onMounted(render)
watch(() => props.value, render)
</script>

<template>
  <img
    v-if="dataUrl"
    :src="dataUrl"
    :width="size"
    :height="size"
    alt="QR code"
    class="wr-qr"
  />
</template>

<style scoped>
.wr-qr {
  border: 1.5px solid var(--color-border-strong);
  border-radius: var(--radius-medium);
  box-shadow: var(--shadow-hard);
  display: block;
}
</style>