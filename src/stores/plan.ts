import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { MealPlan, MealPlanDetail } from '@/db/schemas'
import { db } from '@/db'
import dayjs from 'dayjs'
import { generateUUID } from '@/utils/uuid'

export const usePlanStore = defineStore('plans', () => {
  const plans = ref<MealPlan[]>([])
  const currentPlan = ref<MealPlan | null>(null)
  const planDetails = ref<MealPlanDetail[]>([])
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const currentWeekDetails = computed(() => {
    if (!currentPlan.value) return []
    const start = dayjs(currentPlan.value.startDate)
    const end = dayjs(currentPlan.value.endDate)

    return planDetails.value.filter((detail) => {
      const detailDate = dayjs(detail.date)
      return detailDate.isAfter(start.subtract(1, 'day')) && detailDate.isBefore(end.add(1, 'day'))
    })
  })

  const mealsByDate = computed(() => {
    const grouped: Record<string, MealPlanDetail[]> = {}
    currentWeekDetails.value.forEach((detail) => {
      const dateKey = dayjs(detail.date).format('YYYY-MM-DD')
      if (!grouped[dateKey]) {
        grouped[dateKey] = []
      }
      grouped[dateKey].push(detail)
    })
    return grouped
  })

  async function fetchPlans() {
    isLoading.value = true
    error.value = null
    try {
      const rawPlans = await db.mealPlans.orderBy('startDate').reverse().toArray()
      console.log('Raw plans from DB:', rawPlans)
      plans.value = rawPlans.map(plan => ({
        ...plan,
        startDate: new Date(plan.startDate),
        endDate: new Date(plan.endDate)
      }))
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to fetch plans'
    } finally {
      isLoading.value = false
    }
  }

  async function fetchPlan(id: string) {
    isLoading.value = true
    error.value = null
    try {
      const plan = await db.mealPlans.get(id)
      if (plan) {
        currentPlan.value = {
          ...plan,
          startDate: new Date(plan.startDate),
          endDate: new Date(plan.endDate)
        }
        const rawDetails = await db.mealPlanDetails.where('planId').equals(id).toArray()
        planDetails.value = rawDetails.map(d => ({
          ...d,
          date: new Date(d.date)
        }))
      }
      return plan
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to fetch plan'
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function createPlan(
    plan: Omit<MealPlan, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<MealPlan | null> {
    isLoading.value = true
    error.value = null
    try {
      const now = new Date()
      console.log('Creating plan with dates:', { 
        startDate: plan.startDate, 
        endDate: plan.endDate,
        startDateType: typeof plan.startDate,
        endDateType: typeof plan.endDate,
        startDateIsValid: plan.startDate instanceof Date,
        endDateIsValid: plan.endDate instanceof Date
      })
      const newPlan: MealPlan = {
        ...plan,
        id: generateUUID(),
        createdAt: now,
        updatedAt: now
      }
      console.log('New plan to save:', newPlan)
      await db.mealPlans.add(newPlan)
      plans.value.unshift(newPlan)
      return newPlan
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to create plan'
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function updatePlan(id: string, updates: Partial<MealPlan>): Promise<boolean> {
    isLoading.value = true
    error.value = null
    try {
      const updatedData = { ...updates, updatedAt: new Date() }
      await db.mealPlans.update(id, updatedData)
      const index = plans.value.findIndex((p) => p.id === id)
      if (index !== -1) {
        plans.value[index] = { ...plans.value[index], ...updatedData }
      }
      if (currentPlan.value?.id === id) {
        currentPlan.value = { ...currentPlan.value, ...updatedData }
      }
      return true
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to update plan'
      return false
    } finally {
      isLoading.value = false
    }
  }

  async function deletePlan(id: string): Promise<boolean> {
    isLoading.value = true
    error.value = null
    try {
      await db.mealPlanDetails.where('planId').equals(id).delete()
      await db.mealPlans.delete(id)
      plans.value = plans.value.filter((p) => p.id !== id)
      if (currentPlan.value?.id === id) {
        currentPlan.value = null
        planDetails.value = []
      }
      return true
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to delete plan'
      return false
    } finally {
      isLoading.value = false
    }
  }

  async function addMealToPlan(
    detail: Omit<MealPlanDetail, 'id'>
  ): Promise<MealPlanDetail | null> {
    try {
      const newDetail: MealPlanDetail = {
        ...detail,
        id: generateUUID()
      }
      await db.mealPlanDetails.add(newDetail)
      planDetails.value.push(newDetail)
      return newDetail
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to add meal'
      return null
    }
  }

  async function removeMealFromPlan(detailId: string): Promise<boolean> {
    try {
      await db.mealPlanDetails.delete(detailId)
      planDetails.value = planDetails.value.filter((d) => d.id !== detailId)
      return true
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to remove meal'
      return false
    }
  }

  function setCurrentPlan(plan: MealPlan | null) {
    currentPlan.value = plan
  }

  return {
    plans,
    currentPlan,
    planDetails,
    isLoading,
    error,
    currentWeekDetails,
    mealsByDate,
    fetchPlans,
    fetchPlan,
    createPlan,
    updatePlan,
    deletePlan,
    addMealToPlan,
    removeMealFromPlan,
    setCurrentPlan
  }
})
