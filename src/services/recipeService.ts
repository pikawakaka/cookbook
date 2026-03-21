import { db } from '@/db'
import type { Recipe } from '@/db/schemas'
import { generateUUID } from '@/utils/uuid'

export const RecipeService = {
  async create(recipe: Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>): Promise<Recipe> {
    const now = new Date()
    const newRecipe: Recipe = {
      ...recipe,
      id: generateUUID(),
      createdAt: now,
      updatedAt: now
    }
    await db.recipes.add(newRecipe)
    return newRecipe
  },

  async update(id: string, updates: Partial<Recipe>): Promise<Recipe | undefined> {
    const updatedData = { ...updates, updatedAt: new Date() }
    await db.recipes.update(id, updatedData)
    return await db.recipes.get(id)
  },

  async delete(id: string): Promise<void> {
    await db.recipes.delete(id)
  },

  async get(id: string): Promise<Recipe | undefined> {
    return await db.recipes.get(id)
  },

  async getAll(): Promise<Recipe[]> {
    return await db.recipes.orderBy('createdAt').reverse().toArray()
  },

  async search(query: string): Promise<Recipe[]> {
    const lowerQuery = query.toLowerCase()
    const all = await db.recipes.toArray()
    return all.filter(
      (recipe) =>
        recipe.name.toLowerCase().includes(lowerQuery) ||
        recipe.description?.toLowerCase().includes(lowerQuery) ||
        recipe.tags.some((tag) => tag.toLowerCase().includes(lowerQuery))
    )
  },

  async getByCategory(categoryId: string): Promise<Recipe[]> {
    return await db.recipes.where('categoryIds').equals(categoryId).toArray()
  },

  async getByTag(tag: string): Promise<Recipe[]> {
    return await db.recipes.where('tags').equals(tag).toArray()
  },

  async getAllTags(): Promise<string[]> {
    const all = await db.recipes.toArray()
    const tagSet = new Set<string>()
    all.forEach((recipe) => {
      recipe.tags.forEach((tag) => tagSet.add(tag))
    })
    return Array.from(tagSet).sort()
  },

  async getAllCategoryIds(): Promise<string[]> {
    const all = await db.recipes.toArray()
    const idSet = new Set<string>()
    all.forEach((recipe) => {
      recipe.categoryIds.forEach((id) => idSet.add(id))
    })
    return Array.from(idSet)
  }
}
