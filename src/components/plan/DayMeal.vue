<template>
  <div class="day-meal">
    <div class="day-header">
      <span class="day-name">{{ dayName }}</span>
      <span class="day-date">{{ dateStr }}</span>
    </div>
    <div class="meals-container">
      <div
        v-for="mealType in mealTypes"
        :key="mealType"
        class="meal-section"
      >
        <div class="meal-header">
          <span class="meal-type">{{ t(`plan.${mealType}`) }}</span>
          <button
            class="add-btn"
            @click="$emit('addMeal', { date, mealType })"
          >
            +
          </button>
        </div>
        <div class="meal-list">
          <div
            v-for="detail in getMealsForType(mealType)"
            :key="detail.id"
            class="meal-item"
          >
            <span
              class="recipe-name"
              @click="$emit('viewRecipe', detail.recipeId)"
            >
              {{ getRecipeName(detail.recipeId) }}
            </span>
            <button
              class="remove-btn"
              @click="$emit('removeMeal', detail.id)"
            >
              ×
            </button>
          </div>
          <div
            v-if="getMealsForType(mealType).length === 0"
            class="empty-hint"
          >
            {{ t('plan.clickToAdd') }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import dayjs from 'dayjs'
import type { MealPlanDetail, Recipe } from '@/db/schemas'

interface Props {
  date: Date
  meals: MealPlanDetail[]
  recipes: Recipe[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  addMeal: [payload: { date: Date; mealType: 'breakfast' | 'lunch' | 'dinner' }]
  removeMeal: [detailId: string]
  viewRecipe: [recipeId: string]
}>()

const { t } = useI18n()

const mealTypes = ['breakfast', 'lunch', 'dinner'] as const

const dayName = computed(() => dayjs(props.date).format('dddd'))
const dateStr = computed(() => dayjs(props.date).format('MM/DD'))

function getMealsForType(
  mealType: 'breakfast' | 'lunch' | 'dinner'
): MealPlanDetail[] {
  return props.meals.filter(
    (meal) =>
      dayjs(meal.date).isSame(props.date, 'day') && meal.mealType === mealType
  )
}

function getRecipeName(recipeId: string): string {
  const recipe = props.recipes.find((r) => r.id === recipeId)
  return recipe?.name || ''
}
</script>

<style scoped>
.day-meal {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.day-header {
  background: #4CAF50;
  color: white;
  padding: 12px;
  text-align: center;
}

.day-name {
  display: block;
  font-weight: 600;
  font-size: 16px;
}

.day-date {
  display: block;
  font-size: 14px;
  opacity: 0.9;
}

.meals-container {
  padding: 12px;
}

.meal-section {
  margin-bottom: 16px;
}

.meal-section:last-child {
  margin-bottom: 0;
}

.meal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  padding-bottom: 4px;
  border-bottom: 1px solid #eee;
}

.meal-type {
  font-weight: 600;
  font-size: 14px;
  color: #333;
}

.add-btn {
  width: 24px;
  height: 24px;
  border: none;
  background: #4CAF50;
  color: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 18px;
  line-height: 1;
}

.add-btn:hover {
  background: #45a049;
}

.meal-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.meal-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f5f5f5;
  padding: 8px 12px;
  border-radius: 4px;
}

.recipe-name {
  cursor: pointer;
  color: #2196F3;
  font-size: 14px;
}

.recipe-name:hover {
  text-decoration: underline;
}

.remove-btn {
  width: 20px;
  height: 20px;
  border: none;
  background: #f44336;
  color: white;
  border-radius: 50%;
  cursor: pointer;
  font-size: 14px;
  line-height: 1;
}

.remove-btn:hover {
  background: #d32f2f;
}

.empty-hint {
  font-size: 12px;
  color: #999;
  text-align: center;
  padding: 8px;
}
</style>
