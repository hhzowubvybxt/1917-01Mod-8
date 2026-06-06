import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'Verify',
      component: () => import('@/views/Verify.vue'),
    },
    {
      path: '/room/:id',
      name: 'Room',
      component: () => import('@/views/Room.vue'),
    },
  ],
});

export default router;
