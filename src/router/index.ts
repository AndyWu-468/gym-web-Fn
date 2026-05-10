import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/views/LoginView.vue'),
      meta: { title: '登录' }
    },
    {
      path: '/register',
      name: 'Register',
      component: () => import('@/views/RegisterView.vue'),
      meta: { title: '注册' }
    },
    {
      path: '/',
      component: () => import('@/views/AppLayout.vue'),
      redirect: '/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'Dashboard',
          component: () => import('@/views/DashboardView.vue'),
          meta: { title: '首页' }
        },
        {
          path: 'workout',
          name: 'Workout',
          redirect: '/workout/history',
          children: [
            {
              path: 'active',
              name: 'WorkoutActive',
              component: () => import('@/views/workout/WorkoutActiveView.vue'),
              meta: { title: '训练中' }
            },
            {
              path: 'history',
              name: 'WorkoutHistory',
              component: () => import('@/views/workout/WorkoutHistoryView.vue'),
              meta: { title: '训练记录' }
            },
            {
              path: 'history/:id',
              name: 'SessionDetail',
              component: () => import('@/views/workout/SessionDetailView.vue'),
              meta: { title: '训练详情' }
            }
          ]
        },
        {
          path: 'library',
          component: () => import('@/views/library/LibraryView.vue'),
          children: [
            {
              path: '',
              name: 'Library',
              component: () => import('@/views/library/CategoryGridView.vue'),
              meta: { title: '动作库' }
            },
            {
              path: 'category/:id',
              name: 'ExerciseList',
              component: () => import('@/views/library/ExerciseListView.vue'),
              meta: { title: '动作列表' }
            },
            {
              path: 'exercise/:id',
              name: 'ExerciseDetail',
              component: () => import('@/views/library/ExerciseDetailView.vue'),
              meta: { title: '动作详情' }
            },
            {
              path: 'exercise/new',
              name: 'ExerciseCreate',
              component: () => import('@/views/library/ExerciseEditView.vue'),
              meta: { title: '新增动作' }
            },
            {
              path: 'exercise/:id/edit',
              name: 'ExerciseEdit',
              component: () => import('@/views/library/ExerciseEditView.vue'),
              meta: { title: '编辑动作' }
            }
          ]
        },
        {
          path: 'progress',
          component: () => import('@/views/progress/ProgressView.vue'),
          children: [
            {
              path: '',
              name: 'Progress',
              component: () => import('@/views/progress/StatsView.vue'),
              meta: { title: '数据统计' }
            },
            {
              path: 'measurements',
              name: 'Measurements',
              component: () => import('@/views/progress/MeasurementsView.vue'),
              meta: { title: '身体数据' }
            }
          ]
        },
        {
          path: 'profile',
          name: 'Profile',
          component: () => import('@/views/ProfileView.vue'),
          meta: { title: '我的' }
        }
      ]
    }
  ]
})

router.beforeEach((to, _from, next) => {
  const token = localStorage.getItem('accessToken')
  if (to.path !== '/login' && to.path !== '/register' && !token) {
    next('/login')
  } else {
    next()
  }
})

export default router
