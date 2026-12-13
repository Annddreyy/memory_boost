import { createRouter, createWebHistory } from 'vue-router';

import {
  AchievementsPage,
  AuthPage,
  GamePage,
  GamesPage,
  HomePage,
  SettingsPage,
  StatisticsPage,
} from '@/pages';
import { findGame, PROFILE_API, useSession } from '@/shared';

export const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: (_to, _from, saved) => saved ?? { top: 0 },
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomePage,
      meta: { title: 'Главная' },
    },
    {
      path: '/games',
      name: 'games',
      component: GamesPage,
      meta: { title: 'Игры' },
    },
    {
      path: '/games/:id',
      name: 'game',
      component: GamePage,
      meta: { title: 'Тренировка' },
    },
    {
      path: '/statistics',
      name: 'statistics',
      component: StatisticsPage,
      meta: { title: 'Статистика' },
    },
    {
      path: '/achievements',
      name: 'achievements',
      component: AchievementsPage,
      meta: { title: 'Достижения' },
    },
    {
      path: '/settings',
      name: 'settings',
      component: SettingsPage,
      meta: { title: 'Настройки' },
    },
    {
      path: '/login',
      name: 'login',
      component: AuthPage,
      meta: { title: 'Вход', guest: true },
    },
    {
      path: '/register',
      name: 'register',
      component: AuthPage,
      meta: { title: 'Регистрация', guest: true },
    },
    { path: '/:pathMatch(.*)*', redirect: { name: 'home' } },
  ],
});
const { user, error, request } = useSession();
router.beforeEach(async (to) => {
  error.value = '';
  if (user.value === undefined && !(await request(PROFILE_API.get))) {
    return false;
  }
  if (!user.value && !to.meta.guest) {
    return { name: 'login', query: { redirect: to.fullPath } };
  }
  if (user.value && to.meta.guest) {
    return { name: 'home' };
  }
  if (to.name === 'game' && !findGame(user.value?.games ?? [], String(to.params.id))) {
    return { name: 'games' };
  }
});
router.afterEach((to, _from, failure) => {
  if (!failure) {
    document.title = to.meta.title + ' · MemoryBoost';
  }
});
