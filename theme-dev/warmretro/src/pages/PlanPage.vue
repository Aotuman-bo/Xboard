<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { CheckCircle2 } from 'lucide-vue-next'
import AppButton from '@/components/ui/AppButton.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppModal from '@/components/ui/AppModal.vue'
import AppAlert from '@/components/ui/AppAlert.vue'
import AppLoading from '@/components/ui/AppLoading.vue'
import AppEmpty from '@/components/ui/AppEmpty.vue'
import PlanCard from '@/components/business/PlanCard.vue'
import { guestApi, userApi, type Plan } from '@/api'
import { useSessionStore } from '@/stores/session'
import { useSiteStore } from '@/stores/site'
import { availablePeriods, PERIOD_I18N, formatMoney, type Period } from '@/utils/format'
import { toast } from '@/stores/toast'

const { t } = useI18n()
const router = useRouter()
const session = useSessionStore()
const site = useSiteStore()

const loading = ref(true)
const plans = ref<Plan[]>([])

const buyOpen = ref(false)
const selectedPlan = ref<Plan | null>(null)
const selectedPeriod = ref<Period | ''>('')
const couponCode = ref('')
const couponInfo = ref<any>(null)
const couponChecking = ref(false)
const submitting = ref(false)

const buyPeriods = computed(() => (selectedPlan.value ? availablePeriods(selectedPlan.value) : []))

const discountPreview = computed(() => {
  if (!selectedPlan.value || !selectedPeriod.value) return null
  const base = selectedPlan.value[selectedPeriod.value] as number
  let discount = 0
  if (couponInfo.value) {
    discount =
      couponInfo.value.type === 1
        ? couponInfo.value.value
        : Math.round((base * couponInfo.value.value) / 100)
  }
  return { base, discount, final: Math.max(0, base - discount) }
})

function openBuy(plan: Plan) {
  if (!session.isLoggedIn) {
    router.push({ path: '/login', query: { redirect: '/plan' } })
    return
  }
  selectedPlan.value = plan
  selectedPeriod.value = availablePeriods(plan)[0] || ''
  couponCode.value = ''
  couponInfo.value = null
  buyOpen.value = true
}

async function checkCoupon() {
  if (!couponCode.value || !selectedPlan.value) return
  couponChecking.value = true
  couponInfo.value = null
  try {
    couponInfo.value = await userApi.couponCheck(
      couponCode.value,
      selectedPlan.value.id,
      selectedPeriod.value || undefined
    )
    toast.success(t('plan.couponOk', { name: couponInfo.value.name }))
  } catch {
    couponInfo.value = null
  } finally {
    couponChecking.value = false
  }
}

async function submitOrder() {
  if (!selectedPlan.value || !selectedPeriod.value) return
  submitting.value = true
  try {
    const tradeNo = await userApi.orderSave({
      plan_id: selectedPlan.value.id,
      period: selectedPeriod.value,
      coupon_code: couponCode.value || undefined
    })
    buyOpen.value = false
    toast.success(t('plan.orderCreated'))
    session.loadAll(true).catch(() => {})
    router.push(`/order/${tradeNo}`)
  } catch {
    /* error toasted by http layer */
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  try {
    plans.value = session.isLoggedIn
      ? ((await userApi.plans()) as Plan[])
      : await guestApi.plans()
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <main class="wr-page">
    <div class="wr-container">
      <div class="wr-eyebrow">{{ t('plan.eyebrow') }}</div>
      <h1 class="wr-page-title">{{ t('plan.title') }}</h1>
      <p class="wr-page-desc">{{ t('plan.desc') }}</p>

      <AppLoading v-if="loading" />
      <AppEmpty v-else-if="!plans.length" :text="t('plan.empty')" />
      <div v-else class="wr-plans">
        <PlanCard
          v-for="plan in plans"
          :key="plan.id"
          :plan="plan"
          :currency-symbol="site.currencySymbol"
          :current="plan.id === session.info?.plan_id"
          @buy="openBuy"
        />
      </div>

      <AppModal v-model="buyOpen" :title="t('plan.purchaseTitle')" :width="520">
        <template v-if="selectedPlan">
          <div class="wr-between" style="margin-bottom: 14px">
            <h3>{{ selectedPlan.name }}</h3>
            <span class="wr-mono wr-muted wr-small">{{ selectedPlan.transfer_enable }} GB</span>
          </div>

          <label class="wr-label">{{ t('plan.selectPeriod') }}</label>
          <div class="wr-periods">
            <button
              v-for="p in buyPeriods"
              :key="p"
              type="button"
              class="wr-period"
              :class="{ 'wr-period--active': selectedPeriod === p }"
              @click="selectedPeriod = p; couponInfo = null"
            >
              <span class="wr-period__label">{{ t(PERIOD_I18N[p]) }}</span>
              <span class="wr-mono wr-period__price">{{ formatMoney(selectedPlan[p], site.currencySymbol) }}</span>
            </button>
          </div>

          <AppAlert v-if="selectedPeriod === 'reset_price'" tone="info" style="margin-top: 12px">
            {{ t('plan.resetPackageHint') }}
          </AppAlert>

          <div style="margin-top: 16px">
            <label class="wr-label">{{ t('plan.coupon') }}</label>
            <div class="wr-row">
              <AppInput v-model="couponCode" :placeholder="t('plan.couponPlaceholder')" style="flex: 1" />
              <AppButton variant="secondary" :loading="couponChecking" :disabled="!couponCode" @click="checkCoupon">
                {{ t('plan.couponApply') }}
              </AppButton>
            </div>
            <p v-if="couponInfo" class="wr-xs wr-row" style="color: var(--color-success); margin-top: 6px; gap: 4px">
              <CheckCircle2 :size="13" />{{ t('plan.couponOk', { name: couponInfo.name }) }}
            </p>
          </div>

          <div v-if="discountPreview" class="wr-total">
            <div class="wr-between wr-small">
              <span class="wr-muted">{{ t('order.totalAmount') }}</span>
              <span class="wr-mono">{{ formatMoney(discountPreview.base, site.currencySymbol) }}</span>
            </div>
            <div v-if="discountPreview.discount > 0" class="wr-between wr-small">
              <span class="wr-muted">{{ t('order.discountAmount') }}</span>
              <span class="wr-mono" style="color: var(--color-success)">-{{ formatMoney(discountPreview.discount, site.currencySymbol) }}</span>
            </div>
            <div class="wr-between" style="margin-top: 6px">
              <strong>{{ t('plan.buy') }}</strong>
              <strong class="wr-mono" style="font-size: var(--text-lg)">{{ formatMoney(discountPreview.final, site.currencySymbol) }}</strong>
            </div>
            <p class="wr-faint wr-xs" style="margin-top: 4px">{{ t('order.balanceDeduct') }} / {{ t('order.surplusAmount') }} — {{ t('order.orderDetail') }}</p>
          </div>
        </template>
        <template #footer>
          <AppButton variant="secondary" @click="buyOpen = false">{{ t('common.cancel') }}</AppButton>
          <AppButton :loading="submitting" :disabled="!selectedPeriod" @click="submitOrder">{{ t('plan.buy') }}</AppButton>
        </template>
      </AppModal>
    </div>
  </main>
</template>

<style scoped>
.wr-plans {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 18px;
  align-items: stretch;
}
.wr-periods {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 10px;
}
.wr-period {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 10px 14px;
  background: var(--color-surface);
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-medium);
  cursor: pointer;
  text-align: left;
  transition: all var(--duration-fast);
}
.wr-period:hover { border-color: var(--color-border-strong); }
.wr-period--active {
  border-color: var(--color-border-strong);
  background: var(--color-primary-soft);
  box-shadow: var(--shadow-hard-small);
}
.wr-period__label { font-size: var(--text-sm); font-weight: 700; }
.wr-period__price { font-size: var(--text-sm); color: var(--color-text-secondary); }
.wr-total {
  margin-top: 16px;
  padding: 14px;
  background: var(--color-surface-secondary);
  border-radius: var(--radius-medium);
  border: 1px dashed var(--color-border);
}
</style>