import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useCategoryStore } from '@/stores'
import type { Category } from '@/db/schemas'

export function useCategory() {
  const store = useCategoryStore()
  const {
    categories,
    isLoading,
    error
  } = storeToRefs(store)

  const hasCategories = computed(() => categories.value.length > 0)
  const hasError = computed(() => !!error.value)

  async function loadCategories() {
    await store.fetchCategories()
  }

  async function createCategory(category: Omit<Category, 'id' | 'createdAt'>) {
    return await store.createCategory(category)
  }

  async function updateCategory(id: string, updates: Partial<Category>) {
    return await store.updateCategory(id, updates)
  }

  async function deleteCategory(id: string) {
    return await store.deleteCategory(id)
  }

  function getById(id: string) {
    return store.getCategoryById(id)
  }

  return {
    categories,
    isLoading,
    error,
    hasCategories,
    hasError,
    loadCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    getById
  }
}
