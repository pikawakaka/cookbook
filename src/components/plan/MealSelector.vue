<template>
  <Modal
    :model-value="modelValue"
    :title="t('plan.selectRecipe')"
    :size="size"
    @close="$emit('close')"
  >
    <div class="meal-selector">
      <div class="search-box">
        <Input
          v-model="searchKeyword"
          :placeholder="t('recipe.searchPlaceholder')"
        />
      </div>
      <div class="recipe-list">
        <div
          v-for="recipe in filteredRecipes"
          :key="recipe.id"
          class="recipe-item"
          @click="selectRecipe(recipe)"
        >
          <div class="recipe-info">
            <span class="recipe-name">{{ recipe.name }}</span>
            <span
              v-if="recipe.description"
              class="recipe-desc"
            >
              {{ recipe.description }}
            </span>
          </div>
        </div>
        <div
          v-if="filteredRecipes.length === 0"
          class="empty-state"
        >
          {{ t('recipe.noRecipes') }}
        </div>
      </div>
    </div>
  </Modal>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import Modal from '@/components/common/Modal.vue'
import Input from '@/components/common/Input.vue'
import { useRecipeStore } from '@/stores/recipe'
import type { Recipe } from '@/db/schemas'

interface Props {
  modelValue: boolean
  date: Date
  mealType: 'breakfast' | 'lunch' | 'dinner'
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

const props = withDefaults(defineProps<Props>(), {
  size: 'lg'
})

const emit = defineEmits<{
  close: []
  select: [payload: { recipeId: string; date: Date; mealType: string }]
}>()

const { t } = useI18n()
const recipeStore = useRecipeStore()

const searchKeyword = ref('')

watch(
  () => props.modelValue,
  (newVal) => {
    if (newVal) {
      searchKeyword.value = ''
      recipeStore.fetchRecipes()
    }
  }
)

const filteredRecipes = computed(() => {
  if (!searchKeyword.value) {
    return recipeStore.recipes
  }
  const keyword = searchKeyword.value.toLowerCase()
  return recipeStore.recipes.filter(
    (recipe) =>
      recipe.name.toLowerCase().includes(keyword) ||
      recipe.description?.toLowerCase().includes(keyword)
  )
})

function selectRecipe(recipe: Recipe) {
  emit('select', {
    recipeId: recipe.id,
    date: props.date,
    mealType: props.mealType
  })
  emit('close')
}
</script>

<style scoped>
.meal-selector {
  width: 100%;
  min-width: 0;
}

.search-box {
  margin-bottom: 16px;
}

.recipe-list {
  max-height: 400px;
  overflow-y: auto;
}

.recipe-item {
  padding: 12px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.recipe-item:hover {
  border-color: #4CAF50;
  background: #f8fff8;
}

.recipe-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.recipe-name {
  font-weight: 600;
  font-size: 14px;
}

.recipe-desc {
  font-size: 12px;
  color: #666;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.empty-state {
  text-align: center;
  padding: 32px;
  color: #999;
}
</style>
