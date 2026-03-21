<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useRecipeStore, useCategoryStore } from '@/stores'
import { RecipeForm } from '@/components/recipe'
import { Loading, Modal, Button } from '@/components/common'
import type { Recipe } from '@/db/schemas'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()

const recipeStore = useRecipeStore()
const categoryStore = useCategoryStore()

const recipe = ref<Recipe | null>(null)
const isLoading = ref(true)
const isSaving = ref(false)
const showDeleteModal = ref(false)

const recipeId = route.params.id as string
const isEdit = !!recipeId

onMounted(async () => {
  await categoryStore.fetchCategories()
  
  if (isEdit) {
    recipe.value = await recipeStore.fetchRecipe(recipeId) || null
  }
  
  isLoading.value = false
})

async function handleSubmit(data: any) {
  isSaving.value = true
  
  console.log('=== DEBUG: handleSubmit called ===')
  console.log('data:', data)
  console.log('isEdit:', isEdit)
  
  const plainData = JSON.parse(JSON.stringify(data))
  console.log('=== DEBUG: plainData ===', plainData)
  
  try {
    if (isEdit && recipeId) {
      await recipeStore.updateRecipe(recipeId, plainData)
    } else {
      const result = await recipeStore.createRecipe(plainData as Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>)
      console.log('=== DEBUG: createRecipe result ===')
      console.log('result:', result)
    }
    
    router.push('/recipes')
  } catch (error) {
    console.error('Failed to save recipe:', error)
  } finally {
    isSaving.value = false
  }
}

function handleCancel() {
  router.push('/recipes')
}

async function handleDelete() {
  if (recipeId) {
    await recipeStore.deleteRecipe(recipeId)
    router.push('/recipes')
  }
}
</script>

<template>
  <div class="max-w-4xl mx-auto min-h-screen">
    <div class="mb-6">
      <Button
        variant="ghost"
        @click="handleCancel"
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

    <Loading v-if="isLoading" />

    <div
      v-else
      class="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6"
    >
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white mb-6">
        {{ isEdit ? t('recipe.edit') : t('recipe.create') }}
      </h1>

      <RecipeForm
        :initial-data="recipe || undefined"
        :is-loading="isSaving"
        @submit="handleSubmit"
        @cancel="handleCancel"
      />

      <div
        v-if="isEdit"
        class="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700"
      >
        <Button
          variant="danger"
          @click="showDeleteModal = true"
        >
          {{ t('common.delete') }}
        </Button>
      </div>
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
  </div>
</template>
