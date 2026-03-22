import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  { path: '/', component: () => import('../views/Schedule.vue'), meta: { title: '日程列表' } },
  { path: '/monitors', component: () => import('../views/Monitors.vue'), meta: { title: '监听设置' } }
]

export default createRouter({
  history: createWebHashHistory(),
  routes
})
