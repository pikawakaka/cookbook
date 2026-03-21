<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import type { Recipe, Category } from '@/db/schemas'
import { useCategoryStore } from '@/stores'

interface Props {
  recipe: Recipe
}

const props = defineProps<Props>()

const emit = defineEmits<{
  delete: [id: string]
}>()

const router = useRouter()
const { t } = useI18n()
const categoryStore = useCategoryStore()

const categories = computed(() => {
  return props.recipe.categoryIds
    .map((id) => categoryStore.getCategoryById(id))
    .filter((cat): cat is Category => cat !== undefined)
})

const totalTime = computed(() => {
  const prep = props.recipe.prepTime || 0
  const cook = props.recipe.cookTime || 0
  return prep + cook
})

const totalTimeText = computed(() => {
  if (totalTime.value === 0) return ''
  return `${totalTime.value}${t('common.minutes')}`
})

function goToDetail() {
  router.push(`/recipes/${props.recipe.id}`)
}

function handleDelete(event: Event) {
  event.stopPropagation()
  event.preventDefault()
  console.log('=== DEBUG: RecipeCard handleDelete called ===', props.recipe.id)
  emit('delete', props.recipe.id)
}
</script>

<template>
  <div
    class="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden cursor-pointer transition-all duration-200 hover:shadow-md hover:border-gray-200 dark:hover:border-gray-600"
    @click="goToDetail"
  >
    <div class="h-32 bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
      <svg
        class="w-16 h-16 text-white/50"
        fill="currentColor"
        viewBox="0 0 24 24"
      >
        <path d="M8.1 13.34l2.83-2.83L3.91 3.5c-1.56 1.56-1.56 4.09 0 5.66l4.19 4.18zm6.78-1.81c1.53.71 3.68.21 5.27-1.38 1.91-1.91 2.28-4.65.81-6.12-1.46-1.46-4.2-1.1-6.12.81-1.59 1.59-2.09 3.74-1.38 5.27L3.7 19.87l1.41 1.41L12 14.41l6.88 6.88 1.41-1.41L13.41 13l1.47-1.47z" />
      </svg>
    </div>

    <div class="p-4">
      <h3 class="font-semibold text-gray-900 dark:text-white text-lg mb-1 line-clamp-1">
        {{ recipe.name }}
      </h3>

      <p
        v-if="recipe.description"
        class="text-sm text-gray-500 dark:text-gray-400 mb-3 line-clamp-2"
      >
        {{ recipe.description }}
      </p>

      <div
        v-if="categories.length > 0"
        class="flex flex-wrap gap-1 mb-3"
      >
        <span
          v-for="category in categories"
          :key="category.id"
          class="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-xs rounded-full"
        >
          <span v-if="category.icon">{{ category.icon }}</span>
          {{ category.name }}
        </span>
      </div>

      <div class="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
        <div class="flex items-center gap-3">
          <span
            v-if="totalTimeText"
            class="flex items-center gap-1"
          >
            <svg
              class="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            {{ totalTimeText }}
          </span>
          <span
            v-if="recipe.servings"
            class="flex items-center gap-1"
          >
            <svg
              class="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
            {{ recipe.servings }}{{ t('recipe.servings') }}
          </span>
        </div>

        <button
          class="p-1 text-gray-400 hover:text-red-500 transition-colors"
          @click="handleDelete"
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
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>
