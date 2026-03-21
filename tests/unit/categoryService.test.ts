import 'fake-indexeddb/auto'
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { db } from '@/db'
import { CategoryService } from '@/services/categoryService'

describe('CategoryService测试', () => {
  beforeEach(async () => {
    await db.categories.clear()
  })

  afterEach(async () => {
    await db.categories.clear()
  })

  const testCategory = {
    name: '川菜',
    icon: '🌶️',
    sortOrder: 1
  }

  describe('SVC-CAT-001 ~ SVC-CAT-002: 创建和更新分类', () => {
    it('SVC-CAT-001: 创建分类', async () => {
      const result = await CategoryService.create(testCategory)
      expect(result).toBeDefined()
      expect(result.id).toBeDefined()
      expect(result.name).toBe('川菜')
      expect(result.createdAt).toBeDefined()
    })

    it('SVC-CAT-002: 更新分类', async () => {
      const created = await CategoryService.create(testCategory)
      const updated = await CategoryService.update(created.id, { name: '湘菜' })
      expect(updated?.name).toBe('湘菜')
    })
  })

  describe('SVC-CAT-003 ~ SVC-CAT-005: 删除和获取分类', () => {
    it('SVC-CAT-003: 删除分类', async () => {
      const created = await CategoryService.create(testCategory)
      await CategoryService.delete(created.id)
      const result = await CategoryService.get(created.id)
      expect(result).toBeUndefined()
    })

    it('SVC-CAT-004: 获取所有分类', async () => {
      await CategoryService.create(testCategory)
      await CategoryService.create({ ...testCategory, name: '粤菜', sortOrder: 2 })
      const results = await CategoryService.getAll()
      expect(results.length).toBe(2)
    })

    it('SVC-CAT-005: 获取单个分类', async () => {
      const created = await CategoryService.create(testCategory)
      const result = await CategoryService.get(created.id)
      expect(result?.name).toBe('川菜')
    })
  })

  describe('SVC-CAT-006: 分类排序', () => {
    it('SVC-CAT-006: 按sortOrder排序', async () => {
      await CategoryService.create({ ...testCategory, name: '第三个', sortOrder: 3 })
      await CategoryService.create({ ...testCategory, name: '第一个', sortOrder: 1 })
      await CategoryService.create({ ...testCategory, name: '第二个', sortOrder: 2 })
      const results = await CategoryService.getAll()
      expect(results[0].name).toBe('第一个')
      expect(results[1].name).toBe('第二个')
      expect(results[2].name).toBe('第三个')
    })
  })
})
