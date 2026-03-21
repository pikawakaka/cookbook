<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useCategoryStore } from '@/stores'

const props = defineProps<{
  modelValue: string[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
}>()

const { t } = useI18n()
const categoryStore = useCategoryStore()

const categories = computed(() => categoryStore.categories)

function toggleCategory(categoryId: string) {
  const current = [...props.modelValue]
  const index = current.indexOf(categoryId)
  if (index === -1) {
    current.push(categoryId)
  } else {
    current.splice(index, 1)
  }
  emit('update:modelValue', current)
}

function clearAll() {
  emit('update:modelValue', [])
}
</script>

<template>
  <div class="space-y-3">
    <div class="flex items-center justify-between">
      <h3 class="font-medium text-gray-900 dark:text-white">
        {{ t('recipe.category') }}
      </h3>
      <button
        v-if="modelValue.length > 0"
        class="text-sm text-emerald-600 hover:text-emerald-700"
        @click="clearAll"
      >
        {{ t('common.clear') }}
      </button>
    </div>

    <div class="flex flex-wrap gap-2">
      <button
        v-for="category in categories"
        :key="category.id"
        type="button"
        class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200"
        :class="modelValue.includes(category.id)
          ? 'bg-emerald-500 text-white'
          : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'"
        @click="toggleCategory(category.id)"
      >
        <span v-if="category.icon">{{ category.icon }}</span>
        {{ category.name }}
      </button>

      <span
        v-if="categories.length === 0"
        class="text-sm text-gray-500 dark:text-gray-400"
      >
        {{ t('recipe.noCategories') }}
      </span>
    </div>
  </div>
</template>
