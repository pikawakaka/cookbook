<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useRecipeStore, useCategoryStore } from '@/stores'
import { Button } from '@/components/common'
import type { Recipe, Category } from '@/db/schemas'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()

const recipeStore = useRecipeStore()
const categoryStore = useCategoryStore()

const recipe = ref<Recipe | null>(null)
const isLoading = ref(true)

const recipeId = route.params.id as string

onMounted(async () => {
  await categoryStore.fetchCategories()
  recipe.value = await recipeStore.fetchRecipe(recipeId) || null
  isLoading.value = false
})

const categories = computed(() => {
  if (!recipe.value) return []
  return recipe.value.categoryIds
    .map((id) => categoryStore.getCategoryById(id))
    .filter((cat): cat is Category => cat !== undefined)
})

const totalTime = computed(() => {
  if (!recipe.value) return 0
  const prep = recipe.value.prepTime || 0
  const cook = recipe.value.cookTime || 0
  return prep + cook
})

function goToEdit() {
  router.push(`/recipes/${recipeId}/edit`)
}

function goBack() {
  router.push('/recipes')
}
</script>

<template>
  <div class="max-w-4xl mx-auto">
    <div class="mb-6">
      <Button
        variant="ghost"
        @click="goBack"
      >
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
            d="M15 19l-7-7 7-7"
          />
        </svg>
        {{ t('common.back') }}
      </Button>
    </div>

    <div
      v-if="isLoading"
      class="text-center py-12"
    >
      <div class="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto" />
    </div>

    <div
      v-else-if="recipe"
      class="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700"
    >
      <div class="h-48 bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
        <svg
          class="w-24 h-24 text-white/50"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M8.1 13.34l2.83-2.83L3.91 3.5c-1.56 1.56-1.56 4.09 0 5.66l4.19 4.18zm6.78-1.81c1.53.71 3.68.21 5.27-1.38 1.91-1.91 2.28-4.65.81-6.12-1.46-1.46-4.2-1.1-6.12.81-1.59 1.59-2.09 3.74-1.38 5.27L3.7 19.87l1.41 1.41L12 14.41l6.88 6.88 1.41-1.41L13.41 13l1.47-1.47z" />
        </svg>
      </div>

      <div class="p-6">
        <div class="flex items-start justify-between mb-4">
          <div>
            <h1 class="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {{ recipe.name }}
            </h1>
            <p
              v-if="recipe.description"
              class="text-gray-600 dark:text-gray-300"
            >
              {{ recipe.description }}
            </p>
          </div>
          <Button
            variant="outline"
            @click="goToEdit"
          >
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
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
            {{ t('common.edit') }}
          </Button>
        </div>

        <div
          v-if="categories.length > 0"
          class="flex flex-wrap gap-2 mb-4"
        >
          <span
            v-for="category in categories"
            :key="category.id"
            class="inline-flex items-center gap-1 px-3 py-1 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-sm rounded-full"
          >
            <span v-if="category.icon">{{ category.icon }}</span>
            {{ category.name }}
          </span>
        </div>

        <div class="grid grid-cols-3 gap-4 mb-6 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
          <div class="text-center">
            <div class="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {{ recipe.prepTime || 0 }}
            </div>
            <div class="text-sm text-gray-500 dark:text-gray-400">
              {{ t('recipe.prepTime') }} ({{ t('common.minutes') }})
            </div>
          </div>
          <div class="text-center">
            <div class="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {{ recipe.cookTime || 0 }}
            </div>
            <div class="text-sm text-gray-500 dark:text-gray-400">
              {{ t('recipe.cookTime') }} ({{ t('common.minutes') }})
            </div>
          </div>
          <div class="text-center">
            <div class="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {{ totalTime }}
            </div>
            <div class="text-sm text-gray-500 dark:text-gray-400">
              {{ t('common.minutes') }}
            </div>
          </div>
        </div>

        <div
          v-if="recipe.servings"
          class="mb-6"
        >
          <span class="text-gray-500 dark:text-gray-400">
            {{ t('recipe.servings') }}: {{ recipe.servings }}{{ t('recipe.servingsPlaceholder') }}
          </span>
        </div>

        <div
          v-if="recipe.ingredients.length > 0"
          class="mb-6"
        >
          <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-3">
            {{ t('recipe.ingredients') }}
          </h2>
          <ul class="space-y-2">
            <li
              v-for="(ingredient, index) in recipe.ingredients"
              :key="index"
              class="flex items-center gap-2 text-gray-700 dark:text-gray-300"
            >
              <span class="w-2 h-2 bg-emerald-500 rounded-full" />
              {{ ingredient.amount }} {{ ingredient.unit }} {{ ingredient.name }}
            </li>
          </ul>
        </div>

        <div v-if="recipe.steps.length > 0">
          <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-3">
            {{ t('recipe.steps') }}
          </h2>
          <ol class="space-y-4">
            <li
              v-for="(step, index) in recipe.steps"
              :key="index"
              class="flex gap-4"
            >
              <span class="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-full font-medium">
                {{ index + 1 }}
              </span>
              <p class="text-gray-700 dark:text-gray-300 pt-1">
                {{ step }}
              </p>
            </li>
          </ol>
        </div>
      </div>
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
          d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
      <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-2">
        {{ t('recipe.noResults') }}
      </h3>
      <Button @click="goBack">
        {{ t('common.back') }}
      </Button>
    </div>
  </div>
</template>
