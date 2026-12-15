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
      path: '/shows/:id',
      name: 'show-details',
      component: () => import('../../pages/show-details'),
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: NotFoundPage,
    },
  ],
})
