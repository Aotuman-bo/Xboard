<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Search, Menu, X } from 'lucide-vue-next'
import AppInput from '@/components/ui/AppInput.vue'
import AppLoading from '@/components/ui/AppLoading.vue'
import AppEmpty from '@/components/ui/AppEmpty.vue'
import { userApi, type Knowledge } from '@/api'
import { usePrefsStore } from '@/stores/prefs'
import { formatDate } from '@/utils/format'

const props = defineProps<{ articleId?: number }>()
const emit = defineEmits<{ select: [id: number] }>()

const { t } = useI18n()
const route = useRoute()
const prefs = usePrefsStore()

const loading = ref(true)
const groups = ref<Record<string, Knowledge[]>>({})
const keyword = ref('')
const article = ref<Knowledge | null>(null)
const sidebarOpen = ref(false)
let searchTimer: number | undefined

const categories = computed(() => Object.keys(groups.value))
const hasResults = computed(() => categories.value.length > 0)

async function loadList() {
  loading.value = true
  try {
    groups.value = await userApi.knowledgeFetch({
      language: prefs.locale,
      keyword: keyword.value || undefined
    })
  } catch {
    groups.value = {}
  } finally {
    loading.value = false
  }
}

async function loadArticle(id: number) {
  loading.value = true
  article.value = null
  try {
    article.value = await userApi.knowledgeGet(id)
    if (!Object.keys(groups.value).length) {
      groups.value = await userApi.knowledgeFetch({ language: prefs.locale }).catch(() => ({}))
    }
  } catch {
    article.value = null
  } finally {
    loading.value = false
  }
}

function select(id: number) {
  sidebarOpen.value = false
  emit('select', id)
}

watch(keyword, () => {
  window.clearTimeout(searchTimer)
  searchTimer = window.setTimeout(() => {
    if (!props.articleId) loadList()
  }, 350)
})

watch(() => prefs.locale, () => (props.articleId ? loadArticle(props.articleId) : loadList()))
watch(
  () => props.articleId,
  (id) => (id ? loadArticle(id) : loadList()),
  { immediate: false }
)
watch(() => route.path, () => { sidebarOpen.value = false })

onMounted(() => (props.articleId ? loadArticle(props.articleId) : loadList()))

defineExpose({ reload: loadList })
</script>

<template>
  <main class="wr-page">
    <div class="wr-container wr-docs">
      <aside class="wr-docs__side" :class="{ 'wr-docs__side--open': sidebarOpen }">
        <div class="wr-docs__side-head">
          <span class="wr-eyebrow">{{ t('knowledge.categories') }}</span>
          <button class="wr-docs__close" :aria-label="t('common.close')" @click="sidebarOpen = false"><X :size="16" /></button>
        </div>
        <div class="wr-docs__search">
          <AppInput v-model="keyword" :placeholder="t('knowledge.searchPlaceholder')" />
        </div>
        <AppLoading v-if="loading && !articleId" />
        <AppEmpty v-else-if="!hasResults" :text="keyword ? t('knowledge.noResults') : t('knowledge.empty')" />
        <nav v-else class="wr-docs__nav">
          <div v-for="cat in categories" :key="cat" class="wr-docs__cat">
            <div class="wr-docs__cat-name">{{ cat }}</div>
            <a
              v-for="item in groups[cat]"
              :key="item.id"
              href="javascript:;"
              class="wr-docs__item"
              :class="{ 'wr-docs__item--active': item.id === articleId }"
              @click="select(item.id)"
            >
              {{ item.title }}
            </a>
          </div>
        </nav>
      </aside>
      <div v-if="sidebarOpen" class="wr-docs__mask" @click="sidebarOpen = false" />

      <section class="wr-docs__main">
        <button class="wr-docs__toggle" @click="sidebarOpen = true">
          <Menu :size="15" />{{ t('knowledge.categories') }}
        </button>

        <AppLoading v-if="loading && articleId" />
        <template v-else-if="articleId && article">
          <div class="wr-eyebrow">{{ article.category }}</div>
          <h1 class="wr-page-title">{{ article.title }}</h1>
          <p class="wr-faint wr-xs wr-mono" style="margin-bottom: 8px">
            {{ t('knowledge.updatedAt') }} {{ formatDate(article.updated_at, false) }}
          </p>
          <hr class="wr-hr" />
          <div class="wr-prose" v-html="article.body" />
        </template>
        <template v-else-if="!articleId">
          <div class="wr-eyebrow">{{ t('knowledge.eyebrow') }}</div>
          <h1 class="wr-page-title">{{ t('knowledge.title') }}</h1>
          <p class="wr-page-desc">{{ t('knowledge.desc') }}</p>
          <hr class="wr-hr" />
          <AppEmpty v-if="!hasResults && !loading" :text="keyword ? t('knowledge.noResults') : t('knowledge.empty')" />
          <div v-else class="wr-docs__index">
            <div v-for="cat in categories" :key="cat">
              <h3 class="wr-docs__index-cat">{{ cat }}</h3>
              <a
                v-for="item in groups[cat]"
                :key="item.id"
                href="javascript:;"
                class="wr-docs__index-item"
                @click="select(item.id)"
              >
                <span>{{ item.title }}</span>
                <span class="wr-mono wr-faint wr-xs">{{ formatDate(item.updated_at, false) }}</span>
              </a>
            </div>
          </div>
        </template>
        <AppEmpty v-else :text="t('common.loadFailed')" />
      </section>
    </div>
  </main>
</template>

<style scoped>
.wr-docs {
  display: grid;
  grid-template-columns: 260px 1fr;
  gap: 32px;
  align-items: start;
  max-width: 1200px;
}
.wr-docs__side {
  position: sticky;
  top: calc(var(--header-height) + 24px);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-large);
  padding: 18px;
  max-height: calc(100vh - var(--header-height) - 48px);
  overflow-y: auto;
}
.wr-docs__side-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.wr-docs__close { display: none; border: none; background: none; cursor: pointer; color: var(--color-text-secondary); }
.wr-docs__search { margin-bottom: 14px; }
.wr-docs__cat { margin-bottom: 14px; }
.wr-docs__cat-name {
  font-size: var(--text-xs);
  font-weight: 700;
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin-bottom: 6px;
}
.wr-docs__nav { display: flex; flex-direction: column; }
.wr-docs__item {
  display: block;
  padding: 6px 10px;
  border-radius: var(--radius-small);
  border: 1.5px solid transparent;
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  margin-bottom: 2px;
}
.wr-docs__item:hover { background: var(--color-surface-secondary); color: var(--color-text); }
.wr-docs__item--active {
  background: var(--color-primary);
  border-color: var(--color-border-strong);
  color: var(--color-on-primary);
  font-weight: 700;
  box-shadow: var(--shadow-hard-small);
}
.wr-docs__main { min-width: 0; }
.wr-docs__toggle {
  display: none;
  align-items: center;
  gap: 6px;
  margin-bottom: 14px;
  padding: 7px 12px;
  font-size: var(--text-sm);
  font-weight: 700;
  background: var(--color-surface);
  border: 1.5px solid var(--color-border-strong);
  border-radius: var(--radius-small);
  box-shadow: var(--shadow-hard-small);
  cursor: pointer;
}
.wr-docs__index { display: flex; flex-direction: column; gap: 20px; }
.wr-docs__index-cat { font-size: var(--text-md); margin-bottom: 8px; }
.wr-docs__index-item {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border: 1px solid var(--color-border-soft);
  border-radius: var(--radius-medium);
  background: var(--color-surface);
  margin-bottom: 8px;
  font-size: var(--text-sm);
  font-weight: 600;
  transition: all var(--duration-fast);
}
.wr-docs__index-item:hover { border-color: var(--color-border-strong); box-shadow: var(--shadow-hard-small); }
.wr-docs__mask { display: none; }

@media (max-width: 900px) {
  .wr-docs { grid-template-columns: 1fr; }
  .wr-docs__toggle { display: inline-flex; }
  .wr-docs__side {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    z-index: 95;
    width: min(300px, 85vw);
    max-height: none;
    border-radius: 0;
    border: none;
    border-right: 1.5px solid var(--color-border-strong);
    transform: translateX(-100%);
    transition: transform var(--duration-base);
  }
  .wr-docs__side--open { transform: translateX(0); }
  .wr-docs__close { display: block; }
  .wr-docs__mask {
    display: block;
    position: fixed;
    inset: 0;
    z-index: 90;
    background: rgba(41, 37, 31, 0.45);
  }
}
</style>