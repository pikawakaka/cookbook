import type { MealPlan, MealPlanDetail } from '@/db/schemas'
import { db } from '@/db'
import { generateUUID } from '@/utils/uuid'

export class PlanService {
  static async getPlans(): Promise<MealPlan[]> {
    return await db.mealPlans.orderBy('startDate').reverse().toArray()
  }

  static async getPlan(id: string): Promise<MealPlan | undefined> {
    return await db.mealPlans.get(id)
  }

  static async createPlan(
    plan: Omit<MealPlan, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<MealPlan> {
    const now = new Date()
    const newPlan: MealPlan = {
      ...plan,
      id: generateUUID(),
      createdAt: now,
      updatedAt: now
    }
    await db.mealPlans.add(newPlan)
    return newPlan
  }

  static async updatePlan(id: string, updates: Partial<MealPlan>): Promise<boolean> {
    try {
      const updatedData = { ...updates, updatedAt: new Date() }
      await db.mealPlans.update(id, updatedData)
      return true
    } catch {
      return false
    }
  }

  static async deletePlan(id: string): Promise<boolean> {
    try {
      await db.mealPlanDetails.where('planId').equals(id).delete()
      await db.mealPlans.delete(id)
      return true
    } catch {
      return false
    }
  }

  static async getPlanDetails(planId: string): Promise<MealPlanDetail[]> {
    return await db.mealPlanDetails.where('planId').equals(planId).toArray()
  }

  static async addMealToPlan(
    detail: Omit<MealPlanDetail, 'id'>
  ): Promise<MealPlanDetail> {
    const newDetail: MealPlanDetail = {
      ...detail,
      id: generateUUID()
    }
    await db.mealPlanDetails.add(newDetail)
    return newDetail
  }

  static async removeMealFromPlan(detailId: string): Promise<boolean> {
    try {
      await db.mealPlanDetails.delete(detailId)
      return true
    } catch {
      return false
    }
  }

  static async updateMealDetail(
    detailId: string,
    updates: Partial<MealPlanDetail>
  ): Promise<boolean> {
    try {
      await db.mealPlanDetails.update(detailId, updates)
      return true
    } catch {
      return false
    }
  }

  static async getPlansByDateRange(
    startDate: Date,
    endDate: Date
  ): Promise<MealPlan[]> {
    return await db.mealPlans
      .where('startDate')
      .belowOrEqual(endDate)
      .filter((plan) => new Date(plan.startDate) >= startDate)
      .toArray()
  }

  static async getTemplates(): Promise<MealPlan[]> {
    return await db.mealPlans.where('isTemplate').equals(1).toArray()
  }

  static async duplicatePlan(planId: string, newStartDate: Date): Promise<MealPlan | null> {
    try {
      const originalPlan = await db.mealPlans.get(planId)
      if (!originalPlan) return null

      const originalDetails = await db.mealPlanDetails.where('planId').equals(planId).toArray()
      const dateDiff = newStartDate.getTime() - new Date(originalPlan.startDate).getTime()

      const newPlan = await this.createPlan({
        name: `${originalPlan.name} (副本)`,
        description: originalPlan.description,
        startDate: newStartDate,
        endDate: new Date(new Date(originalPlan.endDate).getTime() + dateDiff),
        isTemplate: false
      })

      for (const detail of originalDetails) {
        const newDetailDate = new Date(new Date(detail.date).getTime() + dateDiff)
        await this.addMealToPlan({
          planId: newPlan.id,
          date: newDetailDate,
          mealType: detail.mealType,
          recipeId: detail.recipeId
        })
      }

      return newPlan
    } catch {
      return null
    }
  }
}
