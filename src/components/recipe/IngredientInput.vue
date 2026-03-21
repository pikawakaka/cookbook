<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Ingredient } from '@/db/schemas'
import { Input, Button } from '@/components/common'

const props = defineProps<{
  modelValue: Ingredient[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: Ingredient[]]
}>()

const { t } = useI18n()

const units = ['g', 'kg', 'ml', 'L', '个', '把', '勺', '杯', '片', '块']

const newIngredient = ref<Ingredient>({
  name: '',
  amount: 1,
  unit: 'g',
  category: ''
})

const isValid = computed(() => {
  return newIngredient.value.name.trim().length > 0 && newIngredient.value.amount > 0
})

function addIngredient() {
  if (!isValid.value) return

  emit('update:modelValue', [...props.modelValue, { ...newIngredient.value }])

  newIngredient.value = {
    name: '',
    amount: 1,
    unit: 'g',
    category: ''
  }
}

function removeIngredient(index: number) {
  const newList = [...props.modelValue]
  newList.splice(index, 1)
  emit('update:modelValue', newList)
}

function updateIngredient(index: number, field: keyof Ingredient, value: string | number) {
  const newList = [...props.modelValue]
  newList[index] = { ...newList[index], [field]: value }
  emit('update:modelValue', newList)
}
</script>

<template>
  <div class="space-y-3">
    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
      {{ t('recipe.ingredients') }}
    </label>

    <div
      v-if="modelValue.length > 0"
      class="space-y-2"
    >
      <div
        v-for="(ingredient, index) in modelValue"
        :key="index"
        class="flex items-center gap-2"
      >
        <Input
          :model-value="ingredient.name"
          class="flex-1"
          :placeholder="t('recipe.ingredientName')"
          @update:model-value="updateIngredient(index, 'name', $event)"
        />
        <Input
          type="number"
          :model-value="ingredient.amount"
          class="w-20"
          :placeholder="t('recipe.amount')"
          @update:model-value="updateIngredient(index, 'amount', Number($event))"
        />
        <select
          :value="ingredient.unit"
          class="px-2 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          @change="updateIngredient(index, 'unit', ($event.target as HTMLSelectElement).value)"
        >
          <option
            v-for="unit in units"
            :key="unit"
            :value="unit"
          >
            {{ unit }}
          </option>
        </select>
        <button
          type="button"
          class="p-2 text-gray-400 hover:text-red-500 transition-colors"
          @click="removeIngredient(index)"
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

    <div class="flex items-end gap-2 p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
      <div class="flex-1">
        <Input
          v-model="newIngredient.name"
          :placeholder="t('recipe.ingredientName')"
        />
      </div>
      <Input
        v-model.number="newIngredient.amount"
        type="number"
        class="w-20"
        :placeholder="t('recipe.amount')"
      />
      <select
        v-model="newIngredient.unit"
        class="px-2 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
      >
        <option
          v-for="unit in units"
          :key="unit"
          :value="unit"
        >
          {{ unit }}
        </option>
      </select>
      <Button
        variant="outline"
        size="sm"
        :disabled="!isValid"
        @click="addIngredient"
      >
        {{ t('common.add') }}
      </Button>
    </div>
  </div>
</template>
