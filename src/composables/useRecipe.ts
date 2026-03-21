import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRecipeStore } from '@/stores'
import type { Recipe } from '@/db/schemas'

export function useRecipe() {
  const store = useRecipeStore()
  const {
    recipes,
    currentRecipe,
    isLoading,
    error,
    searchQuery,
    selectedCategoryIds,
    selectedTags,
    filteredRecipes,
    allTags
  } = storeToRefs(store)

  const hasRecipes = computed(() => recipes.value.length > 0)
  const hasFilteredResults = computed(() => filteredRecipes.value.length > 0)
  const hasError = computed(() => !!error.value)

  async function loadRecipes() {
    await store.fetchRecipes()
  }

  async function loadRecipe(id: string) {
    return await store.fetchRecipe(id)
  }

  async function createRecipe(recipe: Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>) {
    return await store.createRecipe(recipe)
  }

  async function updateRecipe(id: string, updates: Partial<Recipe>) {
    return await store.updateRecipe(id, updates)
  }

  async function deleteRecipe(id: string) {
    return await store.deleteRecipe(id)
  }

  function search(query: string) {
    store.setSearchQuery(query)
  }

  function filterByCategories(categoryIds: string[]) {
    store.setSelectedCategories(categoryIds)
  }

  function filterByTags(tags: string[]) {
    store.setSelectedTags(tags)
  }

  function clearFilters() {
    store.clearFilters()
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
    hasRecipes,
    hasFilteredResults,
    hasError,
    loadRecipes,
    loadRecipe,
    createRecipe,
    updateRecipe,
    deleteRecipe,
    search,
    filterByCategories,
    filterByTags,
    clearFilters
  }
}
