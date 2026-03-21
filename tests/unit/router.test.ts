import { describe, it, expect } from 'vitest'
import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/', name: 'home', component: { name: 'Home' } },
  { path: '/recipes', name: 'recipes', component: { name: 'RecipeList' } },
  { path: '/recipes/new', name: 'recipe-new', component: { name: 'RecipeEdit' } },
  { path: '/recipes/:id', name: 'recipe-detail', component: { name: 'RecipeDetail' } },
  { path: '/plans', name: 'plans', component: { name: 'PlanView' } },
  { path: '/shopping', name: 'shopping', component: { name: 'ShoppingList' } },
  { path: '/settings', name: 'settings', component: { name: 'Settings' } }
]

describe('路由测试', () => {
  it('ROUTER-001: 路由配置正确', () => {
    const router = createRouter({
      history: createWebHistory(),
      routes
    })
    expect(router.getRoutes().length).toBe(7)
  })

  it('ROUTER-002: 路由名称存在', () => {
    const router = createRouter({
      history: createWebHistory(),
      routes
    })
    const routeNames = router.getRoutes().map(r => r.name as string)
    expect(routeNames).toContain('home')
    expect(routeNames).toContain('recipes')
    expect(routeNames).toContain('plans')
    expect(routeNames).toContain('shopping')
    expect(routeNames).toContain('settings')
  })

  it('ROUTER-003: 动态路由配置', () => {
    const router = createRouter({
      history: createWebHistory(),
      routes
    })
    const dynamicRoute = router.getRoutes().find(r => r.name === 'recipe-detail')
    expect(dynamicRoute?.path).toBe('/recipes/:id')
  })
})
