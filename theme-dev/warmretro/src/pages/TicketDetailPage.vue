<script setup lang="ts">
import { nextTick, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ArrowLeft, Send } from 'lucide-vue-next'
import AppCard from '@/components/ui/AppCard.vue'
import AppBadge from '@/components/ui/AppBadge.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppModal from '@/components/ui/AppModal.vue'
import AppTextarea from '@/components/ui/AppTextarea.vue'
import AppLoading from '@/components/ui/AppLoading.vue'
import { userApi, type Ticket } from '@/api'
import { formatDate } from '@/utils/format'
import { toast } from '@/stores/toast'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()

const id = Number(route.params.id)
const loading = ref(true)
const ticket = ref<Ticket | null>(null)
const replyText = ref('')
const sending = ref(false)
const closeOpen = ref(false)
const closing = ref(false)
const threadEl = ref<HTMLElement>()

async function load(scroll = false) {
  try {
    ticket.value = await userApi.ticketGet(id)
    if (scroll) {
      await nextTick()
      threadEl.value?.scrollTo({ top: threadEl.value.scrollHeight })
    }
  } finally {
    loading.value = false
  }
}

async function sendReply() {
  if (!replyText.value.trim()) return
  sending.value = true
  try {
    await userApi.ticketReply(id, replyText.value)
    replyText.value = ''
    toast.success(t('ticket.replySent'))
    await load(true)
  } finally {
    sending.value = false
  }
}

async function closeTicket() {
  closing.value = true
  try {
    await userApi.ticketClose(id)
    toast.success(t('ticket.closed'))
    closeOpen.value = false
    await load()
  } finally {
    closing.value = false
  }
}

onMounted(() => load(true))
</script>

<template>
  <main class="wr-page">
    <div class="wr-container" style="max-width: 780px">
      <a class="wr-link wr-small wr-muted wr-row" style="gap: 5px; margin-bottom: 14px" href="javascript:;" @click="router.push('/ticket')">
        <ArrowLeft :size="13" />{{ t('ticket.backToList') }}
      </a>
      <AppLoading v-if="loading" />
      <template v-else-if="ticket">
        <div class="wr-between" style="flex-wrap: wrap; margin-bottom: 16px">
          <div>
            <h1 class="wr-page-title" style="font-size: var(--text-xl)">{{ ticket.subject }}</h1>
            <span class="wr-mono wr-faint wr-xs">#{{ ticket.id }} · {{ formatDate(ticket.created_at) }}</span>
          </div>
          <div class="wr-row">
            <AppBadge v-if="ticket.status === 1" tone="neutral">{{ t('ticket.statusClosed') }}</AppBadge>
            <AppBadge v-else-if="ticket.reply_status === 1" tone="success">{{ t('ticket.replyReplied') }}</AppBadge>
            <AppBadge v-else tone="warning">{{ t('ticket.replyWaiting') }}</AppBadge>
            <AppButton v-if="ticket.status === 0" size="sm" variant="secondary" @click="closeOpen = true">
              {{ t('ticket.closeTicket') }}
            </AppButton>
          </div>
        </div>

        <AppCard :padded="false" style="margin-bottom: 16px">
          <div ref="threadEl" class="wr-thread">
            <div
              v-for="msg in ticket.message || []"
              :key="msg.id"
              class="wr-msg"
              :class="{ 'wr-msg--me': msg.is_me }"
            >
              <div class="wr-msg__meta wr-xs">
                <span class="wr-msg__who">{{ msg.is_me ? t('ticket.you') : t('ticket.support') }}</span>
                <span class="wr-mono wr-faint">{{ formatDate(msg.created_at) }}</span>
              </div>
              <div class="wr-msg__bubble">{{ msg.message }}</div>
            </div>
          </div>
        </AppCard>

        <AppCard v-if="ticket.status === 0">
          <AppTextarea v-model="replyText" :placeholder="t('ticket.replyPlaceholder')" :rows="4" />
          <div style="display: flex; justify-content: flex-end; margin-top: 12px">
            <AppButton :loading="sending" :disabled="!replyText.trim()" @click="sendReply">
              <Send :size="14" />{{ t('ticket.send') }}
            </AppButton>
          </div>
        </AppCard>
      </template>

      <AppModal v-model="closeOpen" :title="t('ticket.closeTicket')">
        <p class="wr-small">{{ t('ticket.closeConfirm') }}</p>
        <template #footer>
          <AppButton variant="secondary" @click="closeOpen = false">{{ t('common.cancel') }}</AppButton>
          <AppButton variant="danger" :loading="closing" @click="closeTicket">{{ t('common.confirm') }}</AppButton>
        </template>
      </AppModal>
    </div>
  </main>
</template>

<style scoped>
.wr-thread {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px;
  max-height: 55vh;
  overflow-y: auto;
}
.wr-msg { max-width: 85%; }
.wr-msg--me { align-self: flex-end; }
.wr-msg__meta {
  display: flex;
  gap: 8px;
  align-items: baseline;
  margin-bottom: 4px;
}
.wr-msg--me .wr-msg__meta { justify-content: flex-end; }
.wr-msg__who { font-weight: 700; color: var(--color-text-secondary); }
.wr-msg__bubble {
  padding: 10px 14px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-medium);
  background: var(--color-surface-secondary);
  font-size: var(--text-sm);
  line-height: 1.7;
  white-space: pre-wrap;
  word-break: break-word;
}
.wr-msg--me .wr-msg__bubble {
  background: var(--color-primary-soft);
  border-color: var(--color-primary);
}
</style>