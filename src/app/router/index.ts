import { createRouter, createWebHashHistory } from 'vue-router'
import { NotFoundPage } from '../../pages/not-found'

export const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: { name: 'catalog' },
    },
    {
      path: '/shows',
      name: 'catalog',
      meta: { title: 'Каталог серіалів' },
      component: () => import('../../pages/catalog'),
    },
    {
      path: '/shows/:id',
      name: 'show-details',
      meta: { title: 'Деталі серіалу' },
      component: () => import('../../pages/show-details'),
    },
    {
      path: '/watchlist',
      name: 'watchlist',
      meta: { title: 'Мій список' },
      component: () => import('../../pages/watchlist'),
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      meta: { title: 'Сторінку не знайдено' },
      component: NotFoundPage,
    },
    {
      path: '/my-ratings',
      name: 'my-ratings',
      meta: { title: 'Мої оцінки' },
      component: () => import('../../pages/my-ratings'),
    },
  ],
})

router.afterEach((to, _from, failure) => {
  if (failure) return

  const title = to.meta.title
  document.title = typeof title === 'string' ? `${title} · TV Show Explorer` : 'TV Show Explorer'
})
