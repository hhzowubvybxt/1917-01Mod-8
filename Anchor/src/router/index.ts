import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'RoomList',
      component: () => import('@/views/RoomList.vue'),
    },
    {
      path: '/room/:id',
      name: 'Room',
      component: () => import('@/views/Room.vue'),
    },
  ],
});

export default router;
