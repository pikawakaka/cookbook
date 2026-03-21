import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ShoppingItem } from '@/db/schemas'
import { db } from '@/db'
import { generateUUID } from '@/utils/uuid'

export const useShoppingStore = defineStore('shopping', () => {
  const items = ref<ShoppingItem[]>([])
  const currentPlanId = ref<string | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const uncheckedItems = computed(() => items.value.filter((item) => !item.checked))
  const checkedItems = computed(() => items.value.filter((item) => item.checked))

  const itemsByCategory = computed(() => {
    const grouped: Record<string, ShoppingItem[]> = {}
    items.value.forEach((item) => {
      const category = item.ingredient.category || 'other'
      if (!grouped[category]) {
        grouped[category] = []
      }
      grouped[category].push(item)
    })
    return grouped
  })

  async function fetchItems(planId?: string) {
    isLoading.value = true
    error.value = null
    try {
      if (planId) {
        currentPlanId.value = planId
        items.value = await db.shoppingItems.where('planId').equals(planId).toArray()
      } else {
        items.value = await db.shoppingItems.toArray()
      }
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to fetch items'
    } finally {
      isLoading.value = false
    }
  }

  async function generateFromPlan(planId: string): Promise<boolean> {
    isLoading.value = true
    error.value = null
    try {
      const planDetails = await db.mealPlanDetails.where('planId').equals(planId).toArray()
      const ingredientMap = new Map<string, ShoppingItem>()

      for (const detail of planDetails) {
        const recipe = await db.recipes.get(detail.recipeId)
        if (recipe) {
          recipe.ingredients.forEach((ing) => {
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

      currentPlanId.value = planId
      items.value = newItems
      return true
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to generate shopping list'
      return false
    } finally {
      isLoading.value = false
    }
  }

  async function addItem(item: Omit<ShoppingItem, 'id'>): Promise<ShoppingItem | null> {
    try {
      const newItem: ShoppingItem = {
        ...item,
        id: generateUUID()
      }
      await db.shoppingItems.add(newItem)
      items.value.push(newItem)
      return newItem
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to add item'
      return null
    }
  }

  async function updateItem(id: string, updates: Partial<ShoppingItem>): Promise<boolean> {
    try {
      await db.shoppingItems.update(id, updates)
      const index = items.value.findIndex((i) => i.id === id)
      if (index !== -1) {
        items.value[index] = { ...items.value[index], ...updates }
      }
      return true
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to update item'
      return false
    }
  }

  async function toggleItemChecked(id: string): Promise<boolean> {
    const item = items.value.find((i) => i.id === id)
    if (item) {
      return updateItem(id, { checked: !item.checked })
    }
    return false
  }

  async function deleteItem(id: string): Promise<boolean> {
    try {
      await db.shoppingItems.delete(id)
      items.value = items.value.filter((i) => i.id !== id)
      return true
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to delete item'
      return false
    }
  }

  async function clearCheckedItems(): Promise<boolean> {
    try {
      const checkedIds = checkedItems.value.map((i) => i.id)
      await db.shoppingItems.bulkDelete(checkedIds)
      items.value = items.value.filter((i) => !i.checked)
      return true
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to clear items'
      return false
    }
  }

  async function clearAllItems(): Promise<boolean> {
    try {
      if (currentPlanId.value) {
        await db.shoppingItems.where('planId').equals(currentPlanId.value).delete()
      } else {
        await db.shoppingItems.clear()
      }
      items.value = []
      return true
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to clear items'
      return false
    }
  }

  return {
    items,
    currentPlanId,
    isLoading,
    error,
    uncheckedItems,
    checkedItems,
    itemsByCategory,
    fetchItems,
    generateFromPlan,
    addItem,
    updateItem,
    toggleItemChecked,
    deleteItem,
    clearCheckedItems,
    clearAllItems
  }
})
