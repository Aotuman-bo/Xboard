<script setup lang="ts">
import { useRouter } from 'vue-router'
import KnowledgeLayout from '@/components/business/KnowledgeLayout.vue'

const router = useRouter()
</script>

<template>
  <KnowledgeLayout @select="(id) => router.push(`/knowledge/${id}`)" />
</template>