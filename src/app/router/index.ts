import { createRouter, createWebHistory } from 'vue-router';
import ConfigPage from '@/pages/config';

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/:configId?',
      component: ConfigPage,
      props: true,
    },
  ],
});
