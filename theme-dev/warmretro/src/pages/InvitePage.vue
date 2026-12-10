<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Plus, Copy, ArrowRightLeft, Banknote } from 'lucide-vue-next'
import AppCard from '@/components/ui/AppCard.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppModal from '@/components/ui/AppModal.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppSelect from '@/components/ui/AppSelect.vue'
import AppAlert from '@/components/ui/AppAlert.vue'
import AppLoading from '@/components/ui/AppLoading.vue'
import AppEmpty from '@/components/ui/AppEmpty.vue'
import AppPagination from '@/components/ui/AppPagination.vue'
import StatCard from '@/components/business/StatCard.vue'
import { userApi, type InviteCode } from '@/api'
import { useSessionStore } from '@/stores/session'
import { useSiteStore } from '@/stores/site'
import { copyText, formatMoney, formatDate } from '@/utils/format'
import { toast } from '@/stores/toast'

const { t } = useI18n()
const session = useSessionStore()
const site = useSiteStore()

const loading = ref(true)
const codes = ref<InviteCode[]>([])
const stat = ref<number[]>([0, 0, 0, 0, 0])
const generating = ref(false)

const records = ref<any[]>([])
const recordTotal = ref(0)
const recordPage = ref(1)
const pageSize = 10

const transferOpen = ref(false)
const transferAmount = ref('')
const transferring = ref(false)

const withdrawOpen = ref(false)
const withdrawMethod = ref('')
const withdrawAccount = ref('')
const withdrawing = ref(false)

const commissionRate = computed(() => stat.value[3] ?? session.info?.commission_rate ?? 0)
const withdrawOptions = computed(() =>
  (site.userConfig?.withdraw_methods || []).map((m) => ({ value: m, label: m }))
)
const recordPages = computed(() => Math.max(1, Math.ceil(recordTotal.value / pageSize)))

function inviteLink(code: string): string {
  return `${location.origin}/#/login?tab=register&code=${code}`
}

async function copyLink(code: string) {
  const ok = await copyText(inviteLink(code))
  ok ? toast.success(t('common.copied')) : toast.error(t('common.copyFailed'))
}

async function load() {
  loading.value = true
  try {
    await site.loadUserConfig().catch(() => {})
    const res = await userApi.inviteFetch()
    codes.value = res.codes
    stat.value = res.stat
    await loadRecords()
  } finally {
    loading.value = false
  }
}

async function loadRecords() {
  const res = await userApi.inviteDetails(recordPage.value, pageSize).catch(() => ({ data: [], total: 0 }))
  records.value = res.data
  recordTotal.value = res.total
}

async function generate() {
  generating.value = true
  try {
    await userApi.inviteSave()
    toast.success(t('invite.generateSuccess'))
    const res = await userApi.inviteFetch()
    codes.value = res.codes
    stat.value = res.stat
  } finally {
    generating.value = false
  }
}

async function transfer() {
  const cents = Math.round(parseFloat(transferAmount.value) * 100)
  if (!cents || cents < 1) return
  transferring.value = true
  try {
    await userApi.transfer(cents)
    toast.success(t('invite.transferSuccess'))
    transferOpen.value = false
    transferAmount.value = ''
    await session.loadAll(true)
    await load()
  } finally {
    transferring.value = false
  }
}

async function withdraw() {
  if (!withdrawMethod.value || !withdrawAccount.value) return
  withdrawing.value = true
  try {
    await userApi.ticketWithdraw(withdrawMethod.value, withdrawAccount.value)
    toast.success(t('invite.withdrawSuccess'))
    withdrawOpen.value = false
    withdrawAccount.value = ''
  } finally {
    withdrawing.value = false
  }
}

function changePage(p: number) {
  recordPage.value = p
  loadRecords()
}

onMounted(load)
</script>

<template>
  <main class="wr-page">
    <div class="wr-container">
      <div class="wr-eyebrow">{{ t('invite.eyebrow') }}</div>
      <h1 class="wr-page-title">{{ t('invite.title') }}</h1>
      <p class="wr-page-desc">{{ t('invite.rewardDesc', { rate: commissionRate }) }}</p>

      <AppLoading v-if="loading" />
      <template v-else>
        <div class="wr-grid wr-invite__stats">
          <StatCard :label="t('invite.registeredUsers')" :value="stat[0] ?? 0" />
          <StatCard :label="t('invite.commissionRate')" :value="(commissionRate ?? 0) + '%'" />
          <StatCard :label="t('invite.validCommission')" :value="formatMoney(stat[1], site.currencySymbol)" />
          <StatCard :label="t('invite.pendingCommission')" :value="formatMoney(stat[2], site.currencySymbol)" />
          <StatCard :label="t('invite.availableCommission')" :value="formatMoney(stat[4], site.currencySymbol)" />
        </div>

        <AppAlert
          v-if="site.userConfig?.commission_distribution_enable"
          tone="info"
          style="margin: 16px 0"
        >
          {{ t('invite.distribution', {
            l1: site.userConfig?.commission_distribution_l1 ?? 0,
            l2: site.userConfig?.commission_distribution_l2 ?? 0,
            l3: site.userConfig?.commission_distribution_l3 ?? 0
          }) }}
        </AppAlert>

        <div class="wr-row" style="margin: 18px 0; flex-wrap: wrap">
          <AppButton variant="secondary" @click="transferOpen = true">
            <ArrowRightLeft :size="15" />{{ t('invite.transferToBalance') }}
          </AppButton>
          <AppButton variant="secondary" :disabled="!!site.userConfig?.withdraw_close" @click="withdrawOpen = true">
            <Banknote :size="15" />{{ t('invite.withdraw') }}
          </AppButton>
          <span v-if="site.userConfig?.withdraw_close" class="wr-faint wr-xs">{{ t('invite.withdrawClosed') }}</span>
        </div>

        <AppCard :padded="false" style="margin-bottom: 16px">
          <div class="wr-between" style="padding: 16px 20px 12px">
            <h3>{{ t('invite.myCodes') }}</h3>
            <AppButton size="sm" :loading="generating" @click="generate"><Plus :size="14" />{{ t('invite.generate') }}</AppButton>
          </div>
          <AppEmpty v-if="!codes.length" :text="t('invite.noCodes')" />
          <div v-else class="wr-table-wrap" style="border: none; border-radius: 0; box-shadow: none">
            <table class="wr-table">
              <thead>
                <tr>
                  <th>{{ t('invite.code') }}</th>
                  <th class="wr-hide-sm">{{ t('invite.pv') }}</th>
                  <th class="wr-hide-sm">{{ t('common.createdAt') }}</th>
                  <th style="text-align: right">{{ t('common.actions') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="c in codes" :key="c.code">
                  <td class="wr-num" style="font-weight: 700">{{ c.code }}</td>
                  <td class="wr-num wr-hide-sm">{{ c.pv }}</td>
                  <td class="wr-num wr-xs wr-muted wr-hide-sm">{{ formatDate(c.created_at, false) }}</td>
                  <td style="text-align: right">
                    <AppButton size="sm" variant="secondary" @click="copyLink(c.code)">
                      <Copy :size="13" />{{ t('invite.copyLink') }}
                    </AppButton>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </AppCard>

        <AppCard :padded="false">
          <h3 style="padding: 16px 20px 12px">{{ t('invite.records') }}</h3>
          <AppEmpty v-if="!records.length" :text="t('invite.recordsEmpty')" />
          <template v-else>
            <div class="wr-table-wrap" style="border: none; border-radius: 0; box-shadow: none">
              <table class="wr-table">
                <thead>
                  <tr>
                    <th>{{ t('order.tradeNo') }}</th>
                    <th>{{ t('invite.orderAmount') }}</th>
                    <th>{{ t('invite.getAmount') }}</th>
                    <th class="wr-hide-sm">{{ t('common.createdAt') }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="r in records" :key="r.id">
                    <td class="wr-num wr-xs">{{ r.trade_no }}</td>
                    <td class="wr-num">{{ formatMoney(r.order_amount, site.currencySymbol) }}</td>
                    <td class="wr-num" style="font-weight: 700; color: var(--color-success)">{{ formatMoney(r.get_amount, site.currencySymbol) }}</td>
                    <td class="wr-num wr-xs wr-muted wr-hide-sm">{{ formatDate(r.created_at) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <AppPagination :current="recordPage" :pages="recordPages" @change="changePage" />
          </template>
        </AppCard>
      </template>

      <AppModal v-model="transferOpen" :title="t('invite.transferToBalance')">
        <p class="wr-small wr-muted" style="margin-bottom: 12px">
          {{ t('invite.availableCommission') }}: <strong class="wr-mono">{{ formatMoney(stat[4], site.currencySymbol) }}</strong>
        </p>
        <label class="wr-label">{{ t('invite.transferAmount') }} ({{ site.currencySymbol }})</label>
        <AppInput v-model="transferAmount" type="number" placeholder="0.00" />
        <template #footer>
          <AppButton variant="secondary" @click="transferOpen = false">{{ t('common.cancel') }}</AppButton>
          <AppButton :loading="transferring" :disabled="!transferAmount" @click="transfer">{{ t('common.confirm') }}</AppButton>
        </template>
      </AppModal>

      <AppModal v-model="withdrawOpen" :title="t('invite.withdraw')">
        <div style="display: flex; flex-direction: column; gap: 14px">
          <div>
            <label class="wr-label">{{ t('invite.withdrawMethod') }}</label>
            <AppSelect v-model="withdrawMethod" :options="withdrawOptions" :placeholder="t('invite.withdrawMethod')" />
          </div>
          <div>
            <label class="wr-label">{{ t('invite.withdrawAccount') }}</label>
            <AppInput v-model="withdrawAccount" />
          </div>
        </div>
        <template #footer>
          <AppButton variant="secondary" @click="withdrawOpen = false">{{ t('common.cancel') }}</AppButton>
          <AppButton :loading="withdrawing" :disabled="!withdrawMethod || !withdrawAccount" @click="withdraw">
            {{ t('invite.withdrawSubmit') }}
          </AppButton>
        </template>
      </AppModal>
    </div>
  </main>
</template>

<style scoped>
.wr-invite__stats { grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); }
</style>