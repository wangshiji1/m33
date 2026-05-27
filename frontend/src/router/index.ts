import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('@/layout/index.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: { title: '首页概览' },
      },
      {
        path: 'process',
        name: 'Process',
        component: () => import('@/views/process/index.vue'),
        meta: { title: '工序台账' },
      },
      {
        path: 'batch',
        name: 'Batch',
        component: () => import('@/views/batch/index.vue'),
        meta: { title: '批次流转' },
      },
      {
        path: 'batch/:id',
        name: 'BatchDetail',
        component: () => import('@/views/batch/detail.vue'),
        meta: { title: '批次详情' },
      },
      {
        path: 'material',
        name: 'Material',
        component: () => import('@/views/material/index.vue'),
        meta: { title: '物料溯源' },
      },
      {
        path: 'quality',
        name: 'Quality',
        component: () => import('@/views/quality/index.vue'),
        meta: { title: '质检结果' },
      },
      {
        path: 'report',
        name: 'Report',
        component: () => import('@/views/report/index.vue'),
        meta: { title: '报表生成' },
      },
      {
        path: 'takt',
        name: 'Takt',
        component: () => import('@/views/takt/index.vue'),
        meta: { title: '生产节拍分析' },
      },
      {
        path: 'alert',
        name: 'Alert',
        component: () => import('@/views/alert/index.vue'),
        meta: { title: '异常预警' },
      },
      {
        path: 'erp',
        name: 'Erp',
        component: () => import('@/views/erp/index.vue'),
        meta: { title: 'ERP 同步' },
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, _from, next) => {
  document.title = `${to.meta.title || 'MES'} - MES 管控平台`;
  next();
});

export default router;
