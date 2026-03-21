<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useRecipeStore, useCategoryStore } from '@/stores'
import { RecipeCard } from '@/components/recipe'
import { Input, Button, Modal } from '@/components/common'

const router = useRouter()
const { t } = useI18n()

const recipeStore = useRecipeStore()
const categoryStore = useCategoryStore()

const searchQuery = ref('')
const selectedCategories = ref<string[]>([])
const currentPage = ref(1)
const itemsPerPage = 12

const showDeleteModal = ref(false)
const recipeToDelete = ref<string | null>(null)

const showCategoryModal = ref(false)
const newCategoryName = ref('')

onMounted(async () => {
  await categoryStore.fetchCategories()
  await recipeStore.fetchRecipes()
})

const filteredRecipes = computed(() => {
  let recipes = [...recipeStore.recipes]

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    recipes = recipes.filter(
      (r) =>
        r.name.toLowerCase().includes(query) ||
        r.description?.toLowerCase().includes(query)
    )
  }

  if (selectedCategories.value.length > 0) {
    recipes = recipes.filter((r) =>
      r.categoryIds.some((catId) => selectedCategories.value.includes(catId))
    )
  }

  return recipes
})

const paginatedRecipes = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return filteredRecipes.value.slice(start, end)
})

const totalPages = computed(() => {
  return Math.ceil(filteredRecipes.value.length / itemsPerPage)
})

function clearFilters() {
  searchQuery.value = ''
  selectedCategories.value = []
  currentPage.value = 1
}

function goToCreate() {
  router.push('/recipes/new')
}

function goToHome() {
  router.push('/')
}

function confirmDelete(id: string) {
  recipeToDelete.value = id
  showDeleteModal.value = true
}

async function handleDelete() {
  if (recipeToDelete.value) {
    try {
      await recipeStore.deleteRecipe(recipeToDelete.value)
      showDeleteModal.value = false
      recipeToDelete.value = null
    } catch (error) {
      console.error('Failed to delete recipe:', error)
    }
  }
}

function handleSearch() {
  currentPage.value = 1
}

function openCategoryModal() {
  newCategoryName.value = ''
  showCategoryModal.value = true
}

async function createCategory() {
  if (!newCategoryName.value.trim()) return

  await categoryStore.createCategory({
    name: newCategoryName.value.trim(),
    sortOrder: categoryStore.categories.length
  })

  showCategoryModal.value = false
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          @click="goToHome"
        >
          <svg
            class="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </Button>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
          {{ t('nav.recipes') }}
        </h1>
      </div>
      <Button @click="goToCreate">
        <svg
          class="w-5 h-5 mr-1"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 4v16m8-8H4"
          />
        </svg>
        {{ t('recipe.create') }}
      </Button>
    </div>

    <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 space-y-4">
      <div class="flex flex-col sm:flex-row gap-4">
        <div class="flex-1">
          <Input
            v-model="searchQuery"
            :placeholder="t('recipe.searchPlaceholder')"
            @keyup.enter="handleSearch"
          />
        </div>
        <Button
          variant="outline"
          @click="handleSearch"
        >
          <svg
            class="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </Button>
      </div>

      <div class="space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-sm font-medium text-gray-700 dark:text-gray-300">
            {{ t('recipe.category') }}
          </span>
          <div class="flex items-center gap-2">
            <button
              class="text-sm text-emerald-600 hover:text-emerald-700"
              @click="openCategoryModal"
            >
              + {{ t('common.add') }}
            </button>
            <button
              v-if="selectedCategories.length > 0"
              class="text-sm text-gray-500 hover:text-gray-600"
              @click="selectedCategories = []"
            >
              {{ t('common.clear') }}
            </button>
          </div>
        </div>
        <div
          v-if="categoryStore.categories.length > 0"
          class="flex flex-wrap gap-2"
        >
          <button
            v-for="category in categoryStore.categories"
            :key="category.id"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200"
            :class="selectedCategories.includes(category.id)
              ? 'bg-emerald-500 text-white'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'"
            @click="selectedCategories.includes(category.id)
              ? selectedCategories.splice(selectedCategories.indexOf(category.id), 1)
              : selectedCategories.push(category.id); currentPage = 1"
          >
            <span v-if="category.icon">{{ category.icon }}</span>
            {{ category.name }}
          </button>
        </div>
        <p
          v-else
          class="text-sm text-gray-500 dark:text-gray-400"
        >
          暂无分类，点击上方按钮创建
        </p>
      </div>

      <div
        v-if="searchQuery || selectedCategories.length > 0"
        class="flex items-center justify-between text-sm"
      >
        <span class="text-gray-500 dark:text-gray-400">
          {{ t('recipe.foundCount', { count: filteredRecipes.length }) }}
        </span>
        <button
          class="text-emerald-600 hover:text-emerald-700"
          @click="clearFilters"
        >
          {{ t('recipe.clearFilters') }}
        </button>
      </div>
    </div>

    <div
      v-if="paginatedRecipes.length > 0"
      class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
    >
      <RecipeCard
        v-for="recipe in paginatedRecipes"
        :key="recipe.id"
        :recipe="recipe"
        @delete="confirmDelete"
      />
    </div>

    <div
      v-else-if="recipeStore.recipes.length === 0"
      class="text-center py-12"
    >
      <svg
        class="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
        />
      </svg>
      <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-2">
        {{ t('recipe.noRecipes') }}
      </h3>
      <p class="text-gray-500 dark:text-gray-400 mb-4">
        {{ t('recipe.createFirst') }}
      </p>
      <Button @click="goToCreate">
        {{ t('recipe.create') }}
      </Button>
    </div>

    <div
      v-else
      class="text-center py-12"
    >
      <svg
        class="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
        />
      </svg>
      <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-2">
        {{ t('recipe.noResults') }}
      </h3>
      <p class="text-gray-500 dark:text-gray-400">
        {{ t('recipe.tryDifferent') }}
      </p>
    </div>

    <div
      v-if="totalPages > 1"
      class="flex justify-center gap-2"
    >
      <Button
        variant="outline"
        size="sm"
        :disabled="currentPage === 1"
        @click="currentPage--"
      >
        <svg
          class="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M15 19l-7-7 7-7"
          />
        </svg>
      </Button>
      
      <span class="flex items-center px-4 text-sm text-gray-600 dark:text-gray-400">
        {{ currentPage }} / {{ totalPages }}
      </span>
      
      <Button
        variant="outline"
        size="sm"
        :disabled="currentPage === totalPages"
        @click="currentPage++"
      >
        <svg
          class="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M9 5l7 7-7 7"
          />
        </svg>
      </Button>
    </div>

    <Modal
      v-model="showDeleteModal"
      :title="t('recipe.deleteConfirm')"
    >
      <p class="text-gray-600 dark:text-gray-300">
        {{ t('recipe.deleteWarning') }}
      </p>
      <template #footer>
        <Button
          variant="ghost"
          @click="showDeleteModal = false"
        >
          {{ t('common.cancel') }}
        </Button>
        <Button
          variant="danger"
          @click="handleDelete"
        >
          {{ t('common.delete') }}
        </Button>
      </template>
    </Modal>

    <Modal
      v-model="showCategoryModal"
      :title="t('category.create')"
    >
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            {{ t('category.name') }}
          </label>
          <Input
            v-model="newCategoryName"
            :placeholder="t('category.name')"
          />
        </div>
      </div>
      <template #footer>
        <Button
          variant="ghost"
          @click="showCategoryModal = false"
        >
          {{ t('common.cancel') }}
        </Button>
        <Button
          :disabled="!newCategoryName.trim()"
          @click="createCategory"
        >
          {{ t('common.add') }}
        </Button>
      </template>
    </Modal>
  </div>
</template>
