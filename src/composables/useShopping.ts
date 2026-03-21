import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useShoppingStore } from '@/stores'
import type { ShoppingItem, Ingredient } from '@/db/schemas'

export function useShopping() {
  const store = useShoppingStore()
  const {
    items,
    currentPlanId,
    isLoading,
    error,
    uncheckedItems,
    checkedItems,
    itemsByCategory
  } = storeToRefs(store)

  const hasItems = computed(() => items.value.length > 0)
  const hasUncheckedItems = computed(() => uncheckedItems.value.length > 0)
  const hasCheckedItems = computed(() => checkedItems.value.length > 0)
  const hasError = computed(() => !!error.value)
  const progress = computed(() => {
    if (items.value.length === 0) return 0
    return Math.round((checkedItems.value.length / items.value.length) * 100)
  })

  async function loadItems(planId?: string) {
    await store.fetchItems(planId)
  }

  async function generateFromPlan(planId: string) {
    return await store.generateFromPlan(planId)
  }

  async function addItem(item: Omit<ShoppingItem, 'id'>) {
    return await store.addItem(item)
  }

  async function addIngredient(ingredient: Ingredient, planId?: string) {
    return await store.addItem({
      planId: planId || currentPlanId.value || '',
      ingredient,
      checked: false,
      quantity: ingredient.amount
    })
  }

  async function updateItem(id: string, updates: Partial<ShoppingItem>) {
    return await store.updateItem(id, updates)
  }

  async function toggleItem(id: string) {
    return await store.toggleItemChecked(id)
  }

  async function removeItem(id: string) {
    return await store.deleteItem(id)
  }

  async function clearChecked() {
    return await store.clearCheckedItems()
  }

  async function clearAll() {
    return await store.clearAllItems()
  }

  return {
    items,
    currentPlanId,
    isLoading,
    error,
    uncheckedItems,
    checkedItems,
    itemsByCategory,
    hasItems,
    hasUncheckedItems,
    hasCheckedItems,
    hasError,
    progress,
    loadItems,
    generateFromPlan,
    addItem,
    addIngredient,
    updateItem,
    toggleItem,
    removeItem,
    clearChecked,
    clearAll
  }
}
