import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { usePlanStore } from '@/stores'
import type { MealPlan, MealPlanDetail } from '@/db/schemas'
import dayjs from 'dayjs'

export function usePlan() {
  const store = usePlanStore()
  const {
    plans,
    currentPlan,
    planDetails,
    isLoading,
    error,
    currentWeekDetails,
    mealsByDate
  } = storeToRefs(store)

  const hasPlans = computed(() => plans.value.length > 0)
  const hasCurrentPlan = computed(() => !!currentPlan.value)
  const hasError = computed(() => !!error.value)

  async function loadPlans() {
    await store.fetchPlans()
  }

  async function loadPlan(id: string) {
    return await store.fetchPlan(id)
  }

  async function createPlan(plan: Omit<MealPlan, 'id' | 'createdAt' | 'updatedAt'>) {
    return await store.createPlan(plan)
  }

  async function updatePlan(id: string, updates: Partial<MealPlan>) {
    return await store.updatePlan(id, updates)
  }

  async function deletePlan(id: string) {
    return await store.deletePlan(id)
  }

  async function addMeal(detail: Omit<MealPlanDetail, 'id'>) {
    return await store.addMealToPlan(detail)
  }

  async function removeMeal(detailId: string) {
    return await store.removeMealFromPlan(detailId)
  }

  function setCurrentPlan(plan: MealPlan | null) {
    store.setCurrentPlan(plan)
  }

  async function createWeeklyPlan(startDate: Date, name?: string) {
    const start = dayjs(startDate)
    const end = start.add(6, 'day')
    
    return await createPlan({
      name: name || `第${start.format('MM-DD')}周计划`,
      startDate: start.toDate(),
      endDate: end.toDate(),
      isTemplate: false
    })
  }

  function getMealsForDate(date: Date) {
    const dateKey = dayjs(date).format('YYYY-MM-DD')
    return mealsByDate.value[dateKey] || []
  }

  return {
    plans,
    currentPlan,
    planDetails,
    isLoading,
    error,
    currentWeekDetails,
    mealsByDate,
    hasPlans,
    hasCurrentPlan,
    hasError,
    loadPlans,
    loadPlan,
    createPlan,
    updatePlan,
    deletePlan,
    addMeal,
    removeMeal,
    setCurrentPlan,
    createWeeklyPlan,
    getMealsForDate
  }
}
