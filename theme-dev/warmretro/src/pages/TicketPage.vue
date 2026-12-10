<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Plus } from 'lucide-vue-next'
import AppButton from '@/components/ui/AppButton.vue'
import AppBadge from '@/components/ui/AppBadge.vue'
import AppModal from '@/components/ui/AppModal.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppTextarea from '@/components/ui/AppTextarea.vue'
import AppSelect from '@/components/ui/AppSelect.vue'
import AppLoading from '@/components/ui/AppLoading.vue'
import AppEmpty from '@/components/ui/AppEmpty.vue'
import { userApi, type Ticket } from '@/api'
import { formatDate } from '@/utils/format'
import { toast } from '@/stores/toast'

const { t } = useI18n()
const router = useRouter()

const loading = ref(true)
const tickets = ref<Ticket[]>([])
const createOpen = ref(false)
const creating = ref(false)
const subject = ref('')
const level = ref<string>('1')
const message = ref('')

const levelOptions = computed(() => [
  { value: '0', label: t('ticket.levelLow') },
  { value: '1', label: t('ticket.levelMid') },
  { value: '2', label: t('ticket.levelHigh') }
])

const levelTone = (l: number) => (['info', 'warning', 'danger'] as const)[l] || 'info'
const levelLabel = (l: number) => [t('ticket.levelLow'), t('ticket.levelMid'), t('ticket.levelHigh')][l]

async function load() {
  loading.value = true
  try {
    tickets.value = await userApi.ticketFetch()
  } finally {
    loading.value = false
  }
}

async function create() {
  if (!subject.value || !message.value) return
  creating.value = true
  try {
    await userApi.ticketSave({ subject: subject.value, level: Number(level.value), message: message.value })
    toast.success(t('ticket.createSuccess'))
    createOpen.value = false
    subject.value = ''
    message.value = ''
    await load()
  } finally {
    creating.value = false
  }
}

onMounted(load)
</script>

<template>
  <main class="wr-page">
    <div class="wr-container" style="max-width: 900px">
      <div class="wr-between" style="flex-wrap: wrap; margin-bottom: 20px">
        <div>
          <div class="wr-eyebrow">{{ t('ticket.eyebrow') }}</div>
          <h1 class="wr-page-title">{{ t('ticket.title') }}</h1>
          <p class="wr-muted wr-small">{{ t('ticket.desc') }}</p>
        </div>
        <AppButton @click="createOpen = true"><Plus :size="15" />{{ t('ticket.new') }}</AppButton>
      </div>

      <AppLoading v-if="loading" />
      <AppEmpty v-else-if="!tickets.length" :text="t('ticket.empty')" />
      <div v-else class="wr-table-wrap">
        <table class="wr-table">
          <thead>
            <tr>
              <th>{{ t('ticket.subject') }}</th>
              <th class="wr-hide-sm">{{ t('ticket.level') }}</th>
              <th>{{ t('common.status') }}</th>
              <th class="wr-hide-sm">{{ t('ticket.lastUpdate') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="tk in tickets" :key="tk.id" style="cursor: pointer" @click="router.push(`/ticket/${tk.id}`)">
              <td>
                <div style="font-weight: 600">{{ tk.subject }}</div>
                <div class="wr-mono wr-faint wr-xs">#{{ tk.id }} · {{ formatDate(tk.created_at, false) }}</div>
              </td>
              <td class="wr-hide-sm"><AppBadge :tone="levelTone(tk.level)">{{ levelLabel(tk.level) }}</AppBadge></td>
              <td>
                <AppBadge v-if="tk.status === 1" tone="neutral">{{ t('ticket.statusClosed') }}</AppBadge>
                <AppBadge v-else-if="tk.reply_status === 1" tone="success">{{ t('ticket.replyReplied') }}</AppBadge>
                <AppBadge v-else tone="warning">{{ t('ticket.replyWaiting') }}</AppBadge>
              </td>
              <td class="wr-num wr-xs wr-muted wr-hide-sm">{{ formatDate(tk.updated_at) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <AppModal v-model="createOpen" :title="t('ticket.new')" :width="560">
        <div style="display: flex; flex-direction: column; gap: 14px">
          <div>
            <label class="wr-label">{{ t('ticket.subject') }}</label>
            <AppInput v-model="subject" :placeholder="t('ticket.subjectPlaceholder')" />
          </div>
          <div>
            <label class="wr-label">{{ t('ticket.level') }}</label>
            <AppSelect v-model="level" :options="levelOptions" />
          </div>
          <div>
            <label class="wr-label">{{ t('ticket.message') }}</label>
            <AppTextarea v-model="message" :placeholder="t('ticket.messagePlaceholder')" :rows="6" />
          </div>
        </div>
        <template #footer>
          <AppButton variant="secondary" @click="createOpen = false">{{ t('common.cancel') }}</AppButton>
          <AppButton :loading="creating" :disabled="!subject || !message" @click="create">{{ t('common.submit') }}</AppButton>
        </template>
      </AppModal>
    </div>
  </main>
</template>