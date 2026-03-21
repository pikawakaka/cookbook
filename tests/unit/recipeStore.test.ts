import 'fake-indexeddb/auto'
import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useRecipeStore } from '@/stores/recipe'

describe('RecipeStore测试', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  describe('STORE-REC-001 ~ STORE-REC-003: 基础状态', () => {
    it('STORE-REC-001: 初始状态为空', () => {
      const store = useRecipeStore()
      expect(store.recipes).toEqual([])
      expect(store.currentRecipe).toBeNull()
    })

    it('STORE-REC-002: 初始加载状态为false', () => {
      const store = useRecipeStore()
      expect(store.isLoading).toBe(false)
    })

    it('STORE-REC-003: 初始错误为null', () => {
      const store = useRecipeStore()
      expect(store.error).toBeNull()
    })
  })

  describe('STORE-REC-004 ~ STORE-REC-006: 计算属性', () => {
    it('STORE-REC-004: 搜索过滤', () => {
      const store = useRecipeStore()
      store.recipes = [
        { id: '1', name: '番茄炒蛋', description: '', ingredients: [], steps: [], categoryIds: [], tags: [], createdAt: new Date(), updatedAt: new Date() },
        { id: '2', name: '红烧肉', description: '', ingredients: [], steps: [], categoryIds: [], tags: [], createdAt: new Date(), updatedAt: new Date() }
      ] as any
      store.searchQuery = '番茄'
      expect(store.filteredRecipes.length).toBe(1)
      expect(store.filteredRecipes[0].name).toBe('番茄炒蛋')
    })

    it('STORE-REC-005: 分类筛选', () => {
      const store = useRecipeStore()
      store.recipes = [
        { id: '1', name: '番茄炒蛋', description: '', ingredients: [], steps: [], categoryIds: ['cat1'], tags: [], createdAt: new Date(), updatedAt: new Date() },
        { id: '2', name: '红烧肉', description: '', ingredients: [], steps: [], categoryIds: [], tags: [], createdAt: new Date(), updatedAt: new Date() }
      ] as any
      store.selectedCategoryIds = ['cat1']
      expect(store.filteredRecipes.length).toBe(1)
      expect(store.filteredRecipes[0].name).toBe('番茄炒蛋')
    })

    it('STORE-REC-006: 标签过滤', () => {
      const store = useRecipeStore()
      store.recipes = [
        { id: '1', name: '番茄炒蛋', description: '', ingredients: [], steps: [], categoryIds: [], tags: ['简单'], createdAt: new Date(), updatedAt: new Date() },
        { id: '2', name: '红烧肉', description: '', ingredients: [], steps: [], categoryIds: [], tags: [], createdAt: new Date(), updatedAt: new Date() }
      ] as any
      store.selectedTags = ['简单']
      expect(store.filteredRecipes.length).toBe(1)
      expect(store.filteredRecipes[0].name).toBe('番茄炒蛋')
    })
  })

  describe('STORE-REC-007: allTags计算属性', () => {
    it('STORE-REC-007: 提取所有标签', () => {
      const store = useRecipeStore()
      store.recipes = [
        { id: '1', name: '番茄炒蛋', description: '', ingredients: [], steps: [], categoryIds: [], tags: ['简单', '家常'], createdAt: new Date(), updatedAt: new Date() },
        { id: '2', name: '红烧肉', description: '', ingredients: [], steps: [], categoryIds: [], tags: ['硬菜'], createdAt: new Date(), updatedAt: new Date() }
      ] as any
      expect(store.allTags).toContain('家常')
      expect(store.allTags).toContain('简单')
      expect(store.allTags).toContain('硬菜')
    })
  })
})
