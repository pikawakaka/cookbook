import 'fake-indexeddb/auto'
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { db } from '@/db'
import { RecipeService } from '@/services/recipeService'

describe('RecipeService测试', () => {
  beforeEach(async () => {
    await db.recipes.clear()
  })

  afterEach(async () => {
    await db.recipes.clear()
  })

  const testRecipe = {
    name: '番茄炒蛋',
    description: '家常菜',
    ingredients: ['番茄', '鸡蛋', '盐'],
    steps: ['打蛋', '炒番茄', '混合'],
    categoryIds: [],
    tags: ['简单', '家常']
  }

  describe('SVC-REC-001 ~ SVC-REC-003: 创建菜谱', () => {
    it('SVC-REC-001: 创建菜谱', async () => {
      const result = await RecipeService.create(testRecipe)
      expect(result).toBeDefined()
      expect(result.id).toBeDefined()
      expect(result.name).toBe('番茄炒蛋')
      expect(result.createdAt).toBeDefined()
      expect(result.updatedAt).toBeDefined()
    })

    it('SVC-REC-003: 创建菜谱-无食材', async () => {
      const recipeNoIngredients = { ...testRecipe, ingredients: [] }
      const result = await RecipeService.create(recipeNoIngredients)
      expect(result.ingredients).toEqual([])
    })
  })

  describe('SVC-REC-004 ~ SVC-REC-006: 更新菜谱', () => {
    it('SVC-REC-004: 更新菜谱', async () => {
      const created = await RecipeService.create(testRecipe)
      const updated = await RecipeService.update(created.id, { name: '修改后的菜名' })
      expect(updated?.name).toBe('修改后的菜名')
    })

    it('SVC-REC-005: 更新菜谱-部分更新', async () => {
      const created = await RecipeService.create(testRecipe)
      const updated = await RecipeService.update(created.id, { description: '新描述' })
      expect(updated?.description).toBe('新描述')
      expect(updated?.name).toBe('番茄炒蛋')
    })

    it('SVC-REC-006: 更新菜谱-不存在', async () => {
      const updated = await RecipeService.update('non-existent-id', { name: '测试' })
      expect(updated).toBeUndefined()
    })
  })

  describe('SVC-REC-007 ~ SVC-REC-008: 删除菜谱', () => {
    it('SVC-REC-007: 删除菜谱', async () => {
      const created = await RecipeService.create(testRecipe)
      await RecipeService.delete(created.id)
      const result = await RecipeService.get(created.id)
      expect(result).toBeUndefined()
    })

    it('SVC-REC-008: 删除菜谱-不存在', async () => {
      await RecipeService.delete('non-existent-id')
    })
  })

  describe('SVC-REC-009 ~ SVC-REC-012: 获取菜谱', () => {
    it('SVC-REC-009: 获取单个菜谱', async () => {
      const created = await RecipeService.create(testRecipe)
      const result = await RecipeService.get(created.id)
      expect(result?.name).toBe('番茄炒蛋')
    })

    it('SVC-REC-010: 获取单个菜谱-不存在', async () => {
      const result = await RecipeService.get('non-existent-id')
      expect(result).toBeUndefined()
    })

    it('SVC-REC-011: 获取菜谱列表', async () => {
      await RecipeService.create(testRecipe)
      await RecipeService.create({ ...testRecipe, name: '红烧肉' })
      const results = await RecipeService.getAll()
      expect(results.length).toBe(2)
    })
  })

  describe('SVC-REC-013 ~ SVC-REC-015: 搜索菜谱', () => {
    it('SVC-REC-013: 搜索菜谱-名称', async () => {
      await RecipeService.create(testRecipe)
      await RecipeService.create({ ...testRecipe, name: '红烧肉', tags: [] })
      const results = await RecipeService.search('番茄')
      expect(results.length).toBe(1)
      expect(results[0].name).toBe('番茄炒蛋')
    })

    it('SVC-REC-014: 搜索菜谱-标签', async () => {
      await RecipeService.create(testRecipe)
      const results = await RecipeService.search('简单')
      expect(results.length).toBe(1)
      expect(results[0].tags).toContain('简单')
    })

    it('SVC-REC-015: 搜索菜谱-无结果', async () => {
      await RecipeService.create(testRecipe)
      const results = await RecipeService.search('不存在的关键词')
      expect(results.length).toBe(0)
    })
  })
})
