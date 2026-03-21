<template>
  <div class="week-calendar">
    <div class="calendar-header">
      <button
        class="nav-btn"
        @click="previousWeek"
      >
        <span>&lt;</span>
      </button>
      <span class="current-week">{{ weekRangeText }}</span>
      <button
        class="nav-btn"
        @click="nextWeek"
      >
        <span>&gt;</span>
      </button>
      <button
        class="today-btn"
        @click="goToToday"
      >
        {{ t('plan.today') }}
      </button>
    </div>
    <div class="calendar-grid">
      <div
        v-for="day in weekDays"
        :key="day.dateStr"
        class="day-column"
        :class="{ 'is-today': day.isToday, 'is-past': day.isPast }"
      >
        <div class="day-header">
          <span class="day-name">{{ day.dayName }}</span>
          <span class="day-date">{{ day.dateStr }}</span>
        </div>
        <div class="day-meals">
          <div
            v-for="mealType in mealTypes"
            :key="mealType"
            class="meal-slot"
            @click="$emit('addMeal', { date: day.date, mealType })"
          >
            <span class="meal-type-label">{{ t(`plan.${mealType}`) }}</span>
            <div
              v-if="getMealsForSlot(day.date, mealType).length > 0"
              class="meal-items"
            >
              <div
                v-for="detail in getMealsForSlot(day.date, mealType)"
                :key="detail.id"
                class="meal-item"
                @click.stop="$emit('selectMeal', detail)"
              >
                <span class="meal-name">{{ getRecipeName(detail.recipeId) }}</span>
                <button
                  class="remove-btn"
                  @click.stop="$emit('removeMeal', detail.id)"
                >
                  ×
                </button>
              </div>
            </div>
            <span
              v-else
              class="empty-slot"
            >{{ t('plan.addMeal') }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import dayjs from 'dayjs'
import type { MealPlanDetail, Recipe } from '@/db/schemas'

interface Props {
  meals: MealPlanDetail[]
  recipes: Recipe[]
  startDate?: Date | string
}

const props = withDefaults(defineProps<Props>(), {
  startDate: () => new Date()
})

const emit = defineEmits<{
  addMeal: [payload: { date: Date; mealType: 'breakfast' | 'lunch' | 'dinner' }]
  removeMeal: [detailId: string]
  selectMeal: [detail: MealPlanDetail]
}>()

const { t } = useI18n()

const currentDate = ref(dayjs())

watch(() => props.startDate, (newVal) => {
  if (newVal) {
    const parsed = dayjs(newVal)
    if (parsed.isValid()) {
      currentDate.value = parsed
    }
  }
}, { immediate: true })

const mealTypes = ['breakfast', 'lunch', 'dinner'] as const

const weekDays = computed(() => {
  const startOfWeek = currentDate.value.startOf('isoWeek')
  const days = []

  for (let i = 0; i < 7; i++) {
    const day = startOfWeek.add(i, 'day')
    const today = dayjs()
    days.push({
      date: day.toDate(),
      dateStr: day.format('MM/DD'),
      dayName: day.format('dddd'),
      isToday: day.isSame(today, 'day'),
      isPast: day.isBefore(today, 'day')
    })
  }

  return days
})

const weekRangeText = computed(() => {
  const start = currentDate.value.startOf('isoWeek')
  const end = currentDate.value.endOf('isoWeek')
  return `${start.format('MM/DD')} - ${end.format('MM/DD')}`
})

function getMealsForSlot(date: Date, mealType: string): MealPlanDetail[] {
  return props.meals.filter((meal) => {
    return (
      dayjs(meal.date).isSame(date, 'day') && meal.mealType === mealType
    )
  })
}

function getRecipeName(recipeId: string): string {
  const recipe = props.recipes.find((r) => r.id === recipeId)
  return recipe?.name || ''
}

function previousWeek() {
  currentDate.value = currentDate.value.subtract(1, 'week')
}

function nextWeek() {
  currentDate.value = currentDate.value.add(1, 'week')
}

function goToToday() {
  currentDate.value = dayjs()
}
</script>

<style scoped>
.week-calendar {
  background: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.calendar-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-bottom: 16px;
}

.nav-btn {
  width: 32px;
  height: 32px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  background: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.nav-btn:hover {
  background: #f5f5f5;
}

.current-week {
  font-weight: 600;
  font-size: 16px;
  min-width: 100px;
  text-align: center;
}

.today-btn {
  padding: 6px 12px;
  background: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.today-btn:hover {
  background: #45a049;
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8px;
}

.day-column {
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  min-height: 200px;
}

.day-column.is-today {
  border-color: #4CAF50;
  background: #f8fff8;
}

.day-column.is-past {
  opacity: 0.7;
}

.day-header {
  text-align: center;
  padding: 8px;
  border-bottom: 1px solid #e0e0e0;
  background: #fafafa;
}

.day-name {
  display: block;
  font-weight: 600;
  font-size: 14px;
}

.day-date {
  display: block;
  font-size: 12px;
  color: #666;
}

.day-meals {
  padding: 8px;
}

.meal-slot {
  border: 1px dashed #ddd;
  border-radius: 4px;
  padding: 8px;
  margin-bottom: 8px;
  min-height: 50px;
  cursor: pointer;
  transition: all 0.2s;
}

.meal-slot:hover {
  border-color: #4CAF50;
  background: #f8fff8;
}

.meal-type-label {
  display: block;
  font-size: 12px;
  color: #999;
  margin-bottom: 4px;
}

.empty-slot {
  font-size: 12px;
  color: #ccc;
}

.meal-items {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.meal-item {
  background: #e8f5e9;
  border-radius: 4px;
  padding: 4px 8px;
  font-size: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.meal-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.remove-btn {
  width: 18px;
  height: 18px;
  border: none;
  background: #f44336;
  color: white;
  border-radius: 50%;
  cursor: pointer;
  font-size: 14px;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.remove-btn:hover {
  background: #d32f2f;
}
</style>
