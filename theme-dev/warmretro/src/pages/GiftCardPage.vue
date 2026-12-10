<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Gift, Search } from 'lucide-vue-next'
import AppCard from '@/components/ui/AppCard.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppBadge from '@/components/ui/AppBadge.vue'
import AppAlert from '@/components/ui/AppAlert.vue'
import AppLoading from '@/components/ui/AppLoading.vue'
import AppEmpty from '@/components/ui/AppEmpty.vue'
import AppPagination from '@/components/ui/AppPagination.vue'
import { userApi } from '@/api'
import { useSessionStore } from '@/stores/session'
import { useSiteStore } from '@/stores/site'
import { formatBytes, formatDate, formatMoney } from '@/utils/format'
import { toast } from '@/stores/toast'

const { t } = useI18n()
const session = useSessionStore()
const site = useSiteStore()

const code = ref('')
const checking = ref(false)
const redeeming = ref(false)
const checkResult = ref<any>(null)

const historyLoading = ref(true)
const history = ref<any[]>([])
const page = ref(1)
const pagination = ref<any>({ last_page: 1, total: 0 })

function rewardText(rewards: Record<string, any> | null | undefined): string {
  if (!rewards) return '—'
  const parts: string[] = []
  if (rewards.balance) parts.push(`${t('gift.rewardBalance')} ${formatMoney(rewards.balance, site.currencySymbol)}`)
  if (rewards.transfer_enable) parts.push(`${t('gift.rewardTraffic')} ${formatBytes(rewards.transfer_enable * 1024 * 1024 * 1024)}`)
  if (rewards.days) parts.push(`${t('gift.rewardDays')} ${t('common.days', { n: rewards.days })}`)
  if (rewards.plan_id) parts.push(`${t('gift.rewardPlan')} #${rewards.plan_id}`)
  const rest = Object.entries(rewards)
    .filter(([k]) => !['balance', 'transfer_enable', 'days', 'plan_id'].includes(k))
    .map(([k, v]) => `${k}: ${v}`)
  return [...parts, ...rest].join(' · ') || '—'
}

async function check() {
  if (!code.value) return
  checking.value = true
  checkResult.value = null
  try {
    checkResult.value = await userApi.giftCardCheck(code.value)
  } finally {
    checking.value = false
  }
}

async function redeem() {
  if (!code.value) return
  redeeming.value = true
  try {
    const res = await userApi.giftCardRedeem(code.value)
    toast.success(res.message || t('gift.redeemSuccess'))
    code.value = ''
    checkResult.value = null
    session.loadAll(true).catch(() => {})
    await loadHistory()
  } finally {
    redeeming.value = false
  }
}

async function loadHistory() {
  historyLoading.value = true
  try {
    const res = await userApi.giftCardHistory(page.value)
    history.value = res.data
    pagination.value = res.pagination
  } finally {
    historyLoading.value = false
  }
}

function changePage(p: number) {
  page.value = p
  loadHistory()
}

onMounted(loadHistory)
</script>

<template>
  <main class="wr-page">
    <div class="wr-container" style="max-width: 820px">
      <div class="wr-eyebrow">{{ t('gift.eyebrow') }}</div>
      <h1 class="wr-page-title">{{ t('gift.title') }}</h1>
      <p class="wr-page-desc">{{ t('gift.desc') }}</p>

      <AppCard hard style="margin-bottom: 16px">
        <div class="wr-row" style="flex-wrap: wrap">
          <AppInput v-model="code" :placeholder="t('gift.codePlaceholder')" style="flex: 1; min-width: 200px" />
          <AppButton variant="secondary" :loading="checking" :disabled="!code" @click="check">
            <Search :size="14" />{{ t('gift.check') }}
          </AppButton>
          <AppButton :loading="redeeming" :disabled="!code || (checkResult && !checkResult.can_redeem)" @click="redeem">
            <Gift :size="14" />{{ t('gift.redeem') }}
          </AppButton>
        </div>

        <div v-if="checkResult" style="margin-top: 16px">
          <div class="wr-between" style="margin-bottom: 8px">
            <strong>{{ checkResult.code_info?.template?.name }}</strong>
            <AppBadge :tone="checkResult.can_redeem ? 'success' : 'danger'">
              {{ checkResult.code_info?.status_name }}
            </AppBadge>
          </div>
          <p class="wr-muted wr-small" style="margin-bottom: 8px">{{ checkResult.code_info?.template?.description }}</p>
          <p class="wr-small"><span class="wr-muted">{{ t('gift.rewards') }}:</span> {{ rewardText(checkResult.reward_preview) }}</p>
          <AppAlert v-if="!checkResult.can_redeem && checkResult.reason" tone="warning" style="margin-top: 10px">
            {{ checkResult.reason }}
          </AppAlert>
        </div>
      </AppCard>

      <AppCard :padded="false">
        <h3 style="padding: 16px 20px 12px">{{ t('gift.history') }}</h3>
        <AppLoading v-if="historyLoading" />
        <AppEmpty v-else-if="!history.length" :text="t('gift.emptyHistory')" />
        <template v-else>
          <div class="wr-table-wrap" style="border: none; border-radius: 0; box-shadow: none">
            <table class="wr-table">
              <thead>
                <tr>
                  <th>{{ t('gift.templateName') }}</th>
                  <th class="wr-hide-sm">{{ t('login.inviteCode') }}</th>
                  <th>{{ t('gift.rewards') }}</th>
                  <th class="wr-hide-sm">{{ t('gift.usedAt') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="h in history" :key="h.id">
                  <td>
                    <div style="font-weight: 600">{{ h.template_name }}</div>
                    <div class="wr-faint wr-xs">{{ h.template_type_name }}</div>
                  </td>
                  <td class="wr-num wr-xs wr-hide-sm">{{ h.code }}</td>
                  <td class="wr-small">{{ rewardText(h.rewards_given) }}</td>
                  <td class="wr-num wr-xs wr-muted wr-hide-sm">{{ formatDate(h.created_at) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <AppPagination :current="page" :pages="pagination.last_page || 1" @change="changePage" />
        </template>
      </AppCard>
    </div>
  </main>
</template>