import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Recipe } from '@/db/schemas'
import { db } from '@/db'
import { generateUUID } from '@/utils/uuid'

export const useRecipeStore = defineStore('recipes', () => {
  const recipes = ref<Recipe[]>([])
  const currentRecipe = ref<Recipe | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)
  const searchQuery = ref('')
  const selectedCategoryIds = ref<string[]>([])
  const selectedTags = ref<string[]>([])

  const filteredRecipes = computed(() => {
    let result = recipes.value

    if (searchQuery.value) {
      const query = searchQuery.value.toLowerCase()
      result = result.filter(
        (recipe) =>
          recipe.name.toLowerCase().includes(query) ||
          recipe.description?.toLowerCase().includes(query)
      )
    }

    if (selectedCategoryIds.value.length > 0) {
      result = result.filter((recipe) =>
        recipe.categoryIds.some((catId) => selectedCategoryIds.value.includes(catId))
      )
    }

    if (selectedTags.value.length > 0) {
      result = result.filter((recipe) =>
        recipe.tags.some((tag) => selectedTags.value.includes(tag))
      )
    }

    return result
  })

  const allTags = computed(() => {
    const tagSet = new Set<string>()
    recipes.value.forEach((recipe) => {
      recipe.tags.forEach((tag) => tagSet.add(tag))
    })
    return Array.from(tagSet).sort()
  })

  async function fetchRecipes() {
    isLoading.value = true
    error.value = null
    try {
      recipes.value = await db.recipes.toArray()
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to fetch recipes'
    } finally {
      isLoading.value = false
    }
  }

  async function fetchRecipe(id: string) {
    isLoading.value = true
    error.value = null
    try {
      const recipe = await db.recipes.get(id)
      if (recipe) {
        currentRecipe.value = recipe
      }
      return recipe
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to fetch recipe'
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function createRecipe(recipe: Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>) {
    isLoading.value = true
    error.value = null
    try {
      const now = new Date()
      const newRecipe: Recipe = {
        ...recipe,
        id: generateUUID(),
        createdAt: now,
        updatedAt: now
      }
      console.log('=== DEBUG: createRecipe trying to add ===', newRecipe)
      await db.recipes.add(newRecipe)
      recipes.value.push(newRecipe)
      return newRecipe
    } catch (e) {
      console.error('=== DEBUG: createRecipe error ===', e)
      error.value = e instanceof Error ? e.message : 'Failed to create recipe'
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function updateRecipe(id: string, updates: Partial<Recipe>) {
    isLoading.value = true
    error.value = null
    try {
      const updatedData = { ...updates, updatedAt: new Date() }
      await db.recipes.update(id, updatedData)
      const index = recipes.value.findIndex((r) => r.id === id)
      if (index !== -1) {
        recipes.value[index] = { ...recipes.value[index], ...updatedData }
      }
      if (currentRecipe.value?.id === id) {
        currentRecipe.value = { ...currentRecipe.value, ...updatedData }
      }
      return true
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to update recipe'
      return false
    } finally {
      isLoading.value = false
    }
  }

  async function deleteRecipe(id: string) {
    isLoading.value = true
    error.value = null
    try {
      console.log('=== DEBUG: deleteRecipe called with id ===', id)
      await db.recipes.delete(id)
      console.log('=== DEBUG: deleteRecipe db.delete completed ===')
      recipes.value = recipes.value.filter((r) => r.id !== id)
      if (currentRecipe.value?.id === id) {
        currentRecipe.value = null
      }
      console.log('=== DEBUG: deleteRecipe success ===')
      return true
    } catch (e) {
      console.error('=== DEBUG: deleteRecipe error ===', e)
      error.value = e instanceof Error ? e.message : 'Failed to delete recipe'
      return false
    } finally {
      isLoading.value = false
    }
  }

  function setSearchQuery(query: string) {
    searchQuery.value = query
  }

  function setSelectedCategories(categoryIds: string[]) {
    selectedCategoryIds.value = categoryIds
  }

  function setSelectedTags(tags: string[]) {
    selectedTags.value = tags
  }

  function clearFilters() {
    searchQuery.value = ''
    selectedCategoryIds.value = []
    selectedTags.value = []
  }

  return {
    recipes,
    currentRecipe,
    isLoading,
    error,
    searchQuery,
    selectedCategoryIds,
    selectedTags,
    filteredRecipes,
    allTags,
    fetchRecipes,
    fetchRecipe,
    createRecipe,
    updateRecipe,
    deleteRecipe,
    setSearchQuery,
    setSelectedCategories,
    setSelectedTags,
    clearFilters
  }
})
