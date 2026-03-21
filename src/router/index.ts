import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/Home.vue')
  },
  {
    path: '/recipes',
    name: 'recipes',
    component: () => import('@/views/RecipeList.vue')
  },
  {
    path: '/recipes/new',
    name: 'recipe-new',
    component: () => import('@/views/RecipeEdit.vue')
  },
  {
    path: '/recipes/:id',
    name: 'recipe-detail',
    component: () => import('@/views/RecipeDetail.vue')
  },
  {
    path: '/recipes/:id/edit',
    name: 'recipe-edit',
    component: () => import('@/views/RecipeEdit.vue')
  },
  {
    path: '/plans',
    name: 'plans',
    component: () => import('@/views/PlanView.vue')
  },
  {
    path: '/shopping',
    name: 'shopping',
    component: () => import('@/views/ShoppingList.vue')
  },
  {
    path: '/settings',
    name: 'settings',
    component: () => import('@/views/Settings.vue')
  }
]

const router = createRouter({
  history: createWebHistory('/cookbook/'),
  routes
})

export default router
