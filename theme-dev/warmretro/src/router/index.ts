import { createRouter, createWebHashHistory } from 'vue-router'
import { getStoredAuth } from '@/api/http'

const routes = [
  { path: '/', redirect: '/dashboard' },
  { path: '/login', component: () => import('@/pages/LoginPage.vue'), meta: { layout: 'auth', guest: true } },
  { path: '/dashboard', component: () => import('@/pages/DashboardPage.vue'), meta: { auth: true } },
  { path: '/plan', component: () => import('@/pages/PlanPage.vue') },
  { path: '/order', component: () => import('@/pages/OrderPage.vue'), meta: { auth: true } },
  { path: '/order/:tradeNo', component: () => import('@/pages/OrderDetailPage.vue'), meta: { auth: true } },
  { path: '/subscribe', component: () => import('@/pages/SubscribePage.vue'), meta: { auth: true } },
  { path: '/traffic', component: () => import('@/pages/TrafficPage.vue'), meta: { auth: true } },
  { path: '/ticket', component: () => import('@/pages/TicketPage.vue'), meta: { auth: true } },
  { path: '/ticket/:id', component: () => import('@/pages/TicketDetailPage.vue'), meta: { auth: true } },
  { path: '/invite', component: () => import('@/pages/InvitePage.vue'), meta: { auth: true } },
  { path: '/profile', component: () => import('@/pages/ProfilePage.vue'), meta: { auth: true } },
  { path: '/knowledge', component: () => import('@/pages/KnowledgePage.vue'), meta: { auth: true } },
  { path: '/knowledge/:id', component: () => import('@/pages/KnowledgeDetailPage.vue'), meta: { auth: true } },
  { path: '/notice', component: () => import('@/pages/NoticePage.vue'), meta: { auth: true } },
  { path: '/gift', component: () => import('@/pages/GiftCardPage.vue'), meta: { auth: true } },
  { path: '/nodes', component: () => import('@/pages/NodesPage.vue'), meta: { auth: true } },
  { path: '/:pathMatch(.*)*', component: () => import('@/pages/NotFoundPage.vue') }
]

export const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

router.beforeEach((to) => {
  const authed = !!getStoredAuth()
  if (to.meta.auth && !authed) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
  if (to.meta.guest && authed && !to.query.verify) {
    return { path: '/dashboard' }
  }
  return true
})