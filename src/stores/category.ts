import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Category } from '@/db/schemas'
import { db } from '@/db'
import { generateUUID } from '@/utils/uuid'

export const useCategoryStore = defineStore('categories', () => {
  const categories = ref<Category[]>([])
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  async function fetchCategories() {
    isLoading.value = true
    error.value = null
    try {
      categories.value = await db.categories.orderBy('sortOrder').toArray()
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to fetch categories'
    } finally {
      isLoading.value = false
    }
  }

  async function createCategory(
    category: Omit<Category, 'id' | 'createdAt'>
  ): Promise<Category | null> {
    isLoading.value = true
    error.value = null
    try {
      const newCategory: Category = {
        ...category,
        id: generateUUID(),
        createdAt: new Date()
      }
      await db.categories.add(newCategory)
      categories.value.push(newCategory)
      categories.value.sort((a, b) => a.sortOrder - b.sortOrder)
      return newCategory
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to create category'
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function updateCategory(id: string, updates: Partial<Category>): Promise<boolean> {
    isLoading.value = true
    error.value = null
    try {
      await db.categories.update(id, updates)
      const index = categories.value.findIndex((c) => c.id === id)
      if (index !== -1) {
        categories.value[index] = { ...categories.value[index], ...updates }
        categories.value.sort((a, b) => a.sortOrder - b.sortOrder)
      }
      return true
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to update category'
      return false
    } finally {
      isLoading.value = false
    }
  }

  async function deleteCategory(id: string): Promise<boolean> {
    isLoading.value = true
    error.value = null
    try {
      await db.categories.delete(id)
      categories.value = categories.value.filter((c) => c.id !== id)
      return true
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to delete category'
      return false
    } finally {
      isLoading.value = false
    }
  }

  function getCategoryById(id: string): Category | undefined {
    return categories.value.find((c) => c.id === id)
  }

  return {
    categories,
    isLoading,
    error,
    fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    getCategoryById
  }
})
