<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Megaphone } from 'lucide-vue-next'
import AppCard from '@/components/ui/AppCard.vue'
import AppBadge from '@/components/ui/AppBadge.vue'
import AppModal from '@/components/ui/AppModal.vue'
import AppLoading from '@/components/ui/AppLoading.vue'
import AppEmpty from '@/components/ui/AppEmpty.vue'
import AppPagination from '@/components/ui/AppPagination.vue'
import { userApi, type Notice } from '@/api'
import { formatDate } from '@/utils/format'

const { t } = useI18n()

const loading = ref(true)
const notices = ref<Notice[]>([])
const total = ref(0)
const page = ref(1)
const active = ref<Notice | null>(null)
const detailOpen = ref(false)

const pages = computed(() => Math.max(1, Math.ceil(total.value / 5)))

async function load() {
  loading.value = true
  try {
    const res = await userApi.noticeFetch(page.value)
    notices.value = res.data
    total.value = res.total
  } finally {
    loading.value = false
  }
}

function open(n: Notice) {
  active.value = n
  detailOpen.value = true
}

function changePage(p: number) {
  page.value = p
  load()
}

function excerpt(html: string): string {
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
  return text.length > 120 ? text.slice(0, 120) + '…' : text
}

onMounted(load)
</script>

<template>
  <main class="wr-page">
    <div class="wr-container" style="max-width: 820px">
      <div class="wr-eyebrow">{{ t('notice.eyebrow') }}</div>
      <h1 class="wr-page-title">{{ t('notice.title') }}</h1>
      <p class="wr-page-desc">{{ t('notice.desc') }}</p>

      <AppLoading v-if="loading" />
      <AppEmpty v-else-if="!notices.length" :text="t('notice.empty')" :icon="Megaphone" />
      <div v-else class="wr-notices">
        <AppCard v-for="n in notices" :key="n.id" class="wr-notice" @click="open(n)">
          <div class="wr-between" style="align-items: flex-start">
            <h3 style="font-size: var(--text-md)">{{ n.title }}</h3>
            <span class="wr-mono wr-faint wr-xs" style="flex-shrink: 0">{{ formatDate(n.created_at, false) }}</span>
          </div>
          <div v-if="n.tags?.length" class="wr-row" style="gap: 6px; margin-top: 8px">
            <AppBadge v-for="tag in n.tags" :key="tag" tone="accent">{{ tag }}</AppBadge>
          </div>
          <p class="wr-muted wr-small wr-notice__excerpt">{{ excerpt(n.content) }}</p>
        </AppCard>
      </div>
      <AppPagination :current="page" :pages="pages" @change="changePage" />

      <AppModal v-model="detailOpen" :title="active?.title" :width="680">
        <template v-if="active">
          <p class="wr-faint wr-xs wr-mono" style="margin-bottom: 12px">
            {{ t('notice.publishedAt') }} {{ formatDate(active.created_at) }}
          </p>
          <img v-if="active.img_url" :src="active.img_url" alt="" style="border-radius: var(--radius-medium); margin-bottom: 12px" />
          <div class="wr-prose" v-html="active.content" />
        </template>
      </AppModal>
    </div>
  </main>
</template>

<style scoped>
.wr-notices { display: flex; flex-direction: column; gap: 14px; }
.wr-notice { cursor: pointer; transition: border-color var(--duration-fast); }
.wr-notice:hover { border-color: var(--color-border-strong); }
.wr-notice__excerpt { margin-top: 8px; }
</style>