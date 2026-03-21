<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Recipe } from '@/db/schemas'
import { Input, Textarea, Button, FormItem } from '@/components/common'
import CategoryFilter from './CategoryFilter.vue'
import IngredientInput from './IngredientInput.vue'

interface Props {
  initialData?: Partial<Recipe>
  isLoading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  initialData: () => ({
    name: '',
    description: '',
    ingredients: [],
    steps: [],
    categoryIds: [],
    servings: undefined,
    prepTime: undefined,
    cookTime: undefined
  }),
  isLoading: false
})

const emit = defineEmits<{
  submit: [data: Partial<Recipe>]
  cancel: []
}>()

const { t } = useI18n()

interface FormData {
  name: string
  description: string
  ingredients: Recipe['ingredients']
  steps: string[]
  categoryIds: string[]
  servings: number | undefined
  prepTime: number | undefined
  cookTime: number | undefined
}

const defaultFormData = (): FormData => ({
  name: '',
  description: '',
  ingredients: [],
  steps: [],
  categoryIds: [],
  servings: undefined,
  prepTime: undefined,
  cookTime: undefined
})

const formData = ref<FormData>(defaultFormData())

watch(() => props.initialData, (newVal) => {
  if (newVal) {
    formData.value = {
      ...defaultFormData(),
      name: newVal.name || '',
      description: newVal.description || '',
      ingredients: newVal.ingredients || [],
      steps: newVal.steps || [],
      categoryIds: newVal.categoryIds || [],
      servings: newVal.servings,
      prepTime: newVal.prepTime,
      cookTime: newVal.cookTime
    }
  }
}, { immediate: true, deep: true })

const steps = ref<string[]>([])

watch(() => props.initialData?.steps, (newSteps) => {
  if (newSteps && newSteps.length > 0) {
    steps.value = [...newSteps]
  }
}, { immediate: true })

watch(formData, (newVal) => {
  if (newVal.steps) {
    steps.value = [...newVal.steps]
  }
}, { immediate: true })

watch(steps, (newSteps) => {
  formData.value.steps = [...newSteps]
}, { deep: true })

const isValid = computed(() => {
  return formData.value.name && formData.value.name.trim().length > 0
})

function addStep() {
  steps.value.push('')
}

function removeStep(index: number) {
  steps.value.splice(index, 1)
}

function updateStep(index: number, value: string) {
  steps.value[index] = value
}

function handleSubmit() {
  if (!isValid.value) return

  emit('submit', {
    ...formData.value,
    steps: steps.value.filter((s) => s.trim().length > 0)
  })
}
</script>

<template>
  <form
    class="space-y-6"
    @submit.prevent="handleSubmit"
  >
    <FormItem
      :label="t('recipe.name')"
      required
    >
      <Input
        v-model="formData.name"
        :placeholder="t('recipe.namePlaceholder')"
      />
    </FormItem>

    <FormItem :label="t('recipe.description')">
      <Textarea
        v-model="formData.description"
        :placeholder="t('recipe.descriptionPlaceholder')"
        :rows="3"
      />
    </FormItem>

    <CategoryFilter v-model="formData.categoryIds" />

    <IngredientInput v-model="formData.ingredients" />

    <div class="space-y-2">
      <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
        {{ t('recipe.steps') }}
      </label>

      <div
        v-for="(step, index) in steps"
        :key="index"
        class="flex items-start gap-2"
      >
        <span class="flex-shrink-0 w-6 h-6 flex items-center justify-center bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-full text-sm font-medium">
          {{ index + 1 }}
        </span>
        <Textarea
          :model-value="step"
          class="flex-1"
          :placeholder="t('recipe.stepPlaceholder', { number: index + 1 })"
          :rows="2"
          @update:model-value="updateStep(index, $event)"
        />
        <button
          type="button"
          class="p-2 text-gray-400 hover:text-red-500 transition-colors"
          @click="removeStep(index)"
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

      <Button
        type="button"
        variant="outline"
        size="sm"
        @click="addStep"
      >
        + {{ t('recipe.addStep') }}
      </Button>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <FormItem :label="t('recipe.prepTime')">
        <Input
          type="number"
          :model-value="formData.prepTime ?? ''"
          :placeholder="t('recipe.minutes')"
          @update:model-value="formData.prepTime = $event ? Number($event) : undefined"
        />
      </FormItem>
      <FormItem :label="t('recipe.cookTime')">
        <Input
          type="number"
          :model-value="formData.cookTime ?? ''"
          :placeholder="t('recipe.minutes')"
          @update:model-value="formData.cookTime = $event ? Number($event) : undefined"
        />
      </FormItem>
      <FormItem :label="t('recipe.servings')">
        <Input
          type="number"
          :model-value="formData.servings ?? ''"
          :placeholder="t('recipe.servingsPlaceholder')"
          @update:model-value="formData.servings = $event ? Number($event) : undefined"
        />
      </FormItem>
    </div>

    <div class="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
      <Button
        type="button"
        variant="ghost"
        @click="emit('cancel')"
      >
        {{ t('common.cancel') }}
      </Button>
      <Button
        type="submit"
        :loading="isLoading"
        :disabled="!isValid"
      >
        {{ t('common.save') }}
      </Button>
    </div>
  </form>
</template>
