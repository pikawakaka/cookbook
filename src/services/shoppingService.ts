import type { ShoppingItem, Ingredient } from '@/db/schemas'
import { db } from '@/db'
import { generateUUID } from '@/utils/uuid'

export class ShoppingService {
  static async getItems(planId?: string): Promise<ShoppingItem[]> {
    if (planId) {
      return await db.shoppingItems.where('planId').equals(planId).toArray()
    }
    return await db.shoppingItems.toArray()
  }

  static async addItem(item: Omit<ShoppingItem, 'id'>): Promise<ShoppingItem> {
    const newItem: ShoppingItem = {
      ...item,
      id: generateUUID()
    }
    await db.shoppingItems.add(newItem)
    return newItem
  }

  static async updateItem(
    id: string,
    updates: Partial<ShoppingItem>
  ): Promise<boolean> {
    try {
      await db.shoppingItems.update(id, updates)
      return true
    } catch {
      return false
    }
  }

  static async deleteItem(id: string): Promise<boolean> {
    try {
      await db.shoppingItems.delete(id)
      return true
    } catch {
      return false
    }
  }

  static async clearItems(planId?: string): Promise<boolean> {
    try {
      if (planId) {
        await db.shoppingItems.where('planId').equals(planId).delete()
      } else {
        await db.shoppingItems.clear()
      }
      return true
    } catch {
      return false
    }
  }

  static async toggleItemChecked(id: string): Promise<boolean> {
    try {
      const item = await db.shoppingItems.get(id)
      if (item) {
        await db.shoppingItems.update(id, { checked: !item.checked })
        return true
      }
      return false
    } catch {
      return false
    }
  }

  static async generateFromPlan(planId: string): Promise<ShoppingItem[]> {
    const planDetails = await db.mealPlanDetails.where('planId').equals(planId).toArray()
    const ingredientMap = new Map<string, ShoppingItem>()

    for (const detail of planDetails) {
      const recipe = await db.recipes.get(detail.recipeId)
      if (recipe) {
        recipe.ingredients.forEach((ing: Ingredient) => {
          const key = `${ing.name}-${ing.unit}`
          if (ingredientMap.has(key)) {
            const existing = ingredientMap.get(key)!
            existing.quantity += ing.amount
          } else {
            ingredientMap.set(key, {
              id: generateUUID(),
              planId,
              ingredient: ing,
              checked: false,
              quantity: ing.amount
            })
          }
        })
      }
    }

    await db.shoppingItems.where('planId').equals(planId).delete()
    const newItems = Array.from(ingredientMap.values())
    await db.shoppingItems.bulkAdd(newItems)

    return newItems
  }

  static async getItemsGroupedByCategory(
    planId?: string
  ): Promise<Record<string, ShoppingItem[]>> {
    const items = await this.getItems(planId)
    const grouped: Record<string, ShoppingItem[]> = {}

    items.forEach((item) => {
      const category = item.ingredient.category || 'other'
      if (!grouped[category]) {
        grouped[category] = []
      }
      grouped[category].push(item)
    })

    return grouped
  }
}
