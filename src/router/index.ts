import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory('/dnd-character-builder/'),
  routes: [
    {
      // Sem tela de seleção de sistema: abre direto no builder D&D 2024.
      path: '/',
      name: 'home',
      component: () => import('@/views/BuilderView.vue'),
    },
    { path: '/builder', redirect: '/' },
    {
      path: '/characters',
      name: 'characters',
      component: () => import('@/views/CharacterListView.vue'),
    },
    { path: '/blog', redirect: '/' },
    { path: '/blog/:slug', redirect: '/' },
    {
      path: '/privacy',
      name: 'privacy',
      component: () => import('@/views/PrivacyView.vue'),
    },
    {
      path: '/credits',
      name: 'credits',
      component: () => import('@/views/CreditsView.vue'),
    },
    {
      path: '/sci-report',
      name: 'sci-report',
      component: () => import('@/views/SciReportView.vue'),
    },
    {
      path: '/share/:data',
      name: 'share',
      component: () => import('@/views/ShareView.vue'),
      beforeEnter: (to) => {
        const data = to.params.data as string
        // Reject share URLs over 20KB to prevent DoS
        if (!data || data.length > 20_000) return { name: 'home' }
        return true
      },
    },
    // WSG 4.4: Setup error pages and redirection
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      redirect: '/',
    },
  ],
})

export default router
