<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import KnowledgeLayout from '@/components/business/KnowledgeLayout.vue'

const route = useRoute()
const router = useRouter()
const articleId = computed(() => Number(route.params.id))
</script>

<template>
  <KnowledgeLayout :article-id="articleId" @select="(id) => router.push(`/knowledge/${id}`)" />
</template>