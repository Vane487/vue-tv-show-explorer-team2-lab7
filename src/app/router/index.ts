import { createRouter, createWebHashHistory } from 'vue-router'
import { NotFoundPage } from '../../pages/not-found'
import { ProjectStartPage } from '../../pages/project-start'

export const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'project-start',
      component: ProjectStartPage,
    },
    {
      path: '/shows',
      name: 'catalog',
      component: () => import('../../pages/catalog'),
    },
    {
      path: '/shows/:id',
      name: 'show-details',
      component: () => import('../../pages/show-details'),
    },
    {
      path: '/watchlist',
      name: 'watchlist',
      component: () => import('../../pages/watchlist'),
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: NotFoundPage,
    },
    {
      path: '/my-ratings',
      name: 'my-ratings',
      component: () => import('../../pages/my-ratings'),
    },
  ],
})