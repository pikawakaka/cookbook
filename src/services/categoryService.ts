import { db } from '@/db'
import type { Category } from '@/db/schemas'
import { generateUUID } from '@/utils/uuid'

export const CategoryService = {
  async create(category: Omit<Category, 'id' | 'createdAt'>): Promise<Category> {
    const newCategory: Category = {
      ...category,
      id: generateUUID(),
      createdAt: new Date()
    }
    await db.categories.add(newCategory)
    return newCategory
  },

  async update(id: string, updates: Partial<Category>): Promise<Category | undefined> {
    await db.categories.update(id, updates)
    return await db.categories.get(id)
  },

  async delete(id: string): Promise<void> {
    await db.categories.delete(id)
  },

  async get(id: string): Promise<Category | undefined> {
    return await db.categories.get(id)
  },

  async getAll(): Promise<Category[]> {
    return await db.categories.orderBy('sortOrder').toArray()
  },

  async getByName(name: string): Promise<Category | undefined> {
    return await db.categories.where('name').equals(name).first()
  },

  async reorder(categories: { id: string; sortOrder: number }[]): Promise<void> {
    await db.transaction('rw', db.categories, async () => {
      for (const cat of categories) {
        await db.categories.update(cat.id, { sortOrder: cat.sortOrder })
      }
    })
  },

  async initializeDefaults(): Promise<void> {
    const count = await db.categories.count()
    if (count === 0) {
      const defaultCategories: Omit<Category, 'id' | 'createdAt'>[] = [
        { name: '早餐', icon: '🍳', sortOrder: 1 },
        { name: '午餐', icon: '🍱', sortOrder: 2 },
        { name: '晚餐', icon: '🍲', sortOrder: 3 },
        { name: '小吃', icon: '🍪', sortOrder: 4 },
        { name: '甜点', icon: '🍰', sortOrder: 5 },
        { name: '饮品', icon: '🥤', sortOrder: 6 }
      ]
      for (const cat of defaultCategories) {
        await this.create(cat)
      }
    }
  }
}
