<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import AppButton from '@/components/ui/AppButton.vue'

const { t } = useI18n()
const router = useRouter()
</script>

<template>
  <main class="wr-page">
    <div class="wr-container" style="text-align: center; padding-top: 10vh">
      <div class="wr-mono wr-404">404</div>
      <h1 class="wr-page-title">{{ t('errors.notFound') }}</h1>
      <p class="wr-muted" style="margin-bottom: 24px">{{ t('errors.notFoundDesc') }}</p>
      <AppButton @click="router.push('/dashboard')">{{ t('errors.goHome') }}</AppButton>
    </div>
  </main>
</template>

<style scoped>
.wr-404 {
  font-size: 72px;
  font-weight: 700;
  color: var(--color-primary);
  text-shadow: 3px 4px 0 var(--shadow-color);
  letter-spacing: 0.06em;
  margin-bottom: 8px;
}
</style>