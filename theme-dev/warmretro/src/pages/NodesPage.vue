<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import AppBadge from '@/components/ui/AppBadge.vue'
import AppLoading from '@/components/ui/AppLoading.vue'
import AppEmpty from '@/components/ui/AppEmpty.vue'
import AppAlert from '@/components/ui/AppAlert.vue'
import { userApi, type NodeItem } from '@/api'
import { useSessionStore } from '@/stores/session'
import { formatDate } from '@/utils/format'

const { t } = useI18n()
const session = useSessionStore()

const loading = ref(true)
const nodes = ref<NodeItem[]>([])
const onlineCount = computed(() => nodes.value.filter((n) => n.is_online > 0).length)

onMounted(async () => {
  try {
    await session.loadAll()
    const res = await userApi.serverFetch().catch(() => ({ data: [] }))
    nodes.value = res.data
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <main class="wr-page">
    <div class="wr-container" style="max-width: 900px">
      <div class="wr-between" style="flex-wrap: wrap; margin-bottom: 20px">
        <div>
          <div class="wr-eyebrow">{{ t('nodes.eyebrow') }}</div>
          <h1 class="wr-page-title">{{ t('nodes.title') }}</h1>
          <p class="wr-muted wr-small">{{ t('nodes.desc') }}</p>
        </div>
        <AppBadge v-if="nodes.length" tone="primary" style="font-size: var(--text-sm); padding: 4px 14px">
          {{ onlineCount }} / {{ nodes.length }} {{ t('nodes.online') }}
        </AppBadge>
      </div>

      <AppLoading v-if="loading" />
      <template v-else>
        <AppAlert v-if="!session.isActive" tone="info" style="margin-bottom: 16px">{{ t('nodes.noSubscription') }}</AppAlert>
        <AppEmpty v-if="!nodes.length" :text="t('nodes.empty')" />
        <div v-else class="wr-table-wrap">
          <table class="wr-table">
            <thead>
              <tr>
                <th>{{ t('nodes.name') }}</th>
                <th>{{ t('nodes.type') }}</th>
                <th class="wr-hide-sm">{{ t('nodes.rate') }}</th>
                <th>{{ t('common.status') }}</th>
                <th class="wr-hide-sm">{{ t('ticket.lastUpdate') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="n in nodes" :key="n.cache_key">
                <td>
                  <div style="font-weight: 600">{{ n.name }}</div>
                  <div v-if="n.tags?.length" class="wr-row" style="gap: 4px; margin-top: 3px">
                    <AppBadge v-for="tag in n.tags" :key="tag">{{ tag }}</AppBadge>
                  </div>
                </td>
                <td><AppBadge tone="info" class="wr-mono">{{ n.type }}{{ n.version ? ' v' + n.version : '' }}</AppBadge></td>
                <td class="wr-num wr-hide-sm">×{{ n.rate }}</td>
                <td>
                  <AppBadge :tone="n.is_online > 0 ? 'success' : 'danger'">
                    <span class="wr-dot" :class="{ 'wr-dot--on': n.is_online > 0 }" />
                    {{ n.is_online > 0 ? t('nodes.online') : t('nodes.offline') }}
                  </AppBadge>
                </td>
                <td class="wr-num wr-xs wr-muted wr-hide-sm">{{ formatDate(n.last_check_at) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>
    </div>
  </main>
</template>

<style scoped>
.wr-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--color-danger);
  display: inline-block;
}
.wr-dot--on { background: var(--color-success); }
</style>