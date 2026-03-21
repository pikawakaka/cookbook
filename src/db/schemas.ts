/**数据库数据模型定义文件，定义了所有数据实体的接口 */
export interface BaseEntity {
  id: string
  createdAt: Date
  updatedAt: Date
}

export interface Ingredient {
  name: string
  amount: number
  unit: string
  category?: string
}

export interface Recipe extends BaseEntity {
  name: string
  description?: string
  ingredients: Ingredient[]
  steps: string[]
  categoryIds: string[]
  tags: string[]
  servings?: number
  prepTime?: number
  cookTime?: number
}

export interface Category {
  id: string
  name: string
  icon?: string
  sortOrder: number
  createdAt: Date
}

export interface MealPlan extends BaseEntity {
  name: string
  description?: string
  startDate: Date
  endDate: Date
  isTemplate: boolean
}

export interface MealPlanDetail {
  id: string
  planId: string
  date: Date
  mealType: 'breakfast' | 'lunch' | 'dinner'
  recipeId: string
}

export interface ShoppingItem {
  id: string
  planId: string
  ingredient: Ingredient
  checked: boolean
  quantity: number
  note?: string
}

export interface UserSettings {
  id: string
  language: 'zh-CN' | 'en-US'
  theme: 'light' | 'dark'
  primaryColor: string
  fontSize: 'small' | 'medium' | 'large'
}

export interface ExportData {
  version: string
  exportDate: Date
  recipes: Recipe[]
  categories: Category[]
  mealPlans: MealPlan[]
  mealPlanDetails: MealPlanDetail[]
  settings: UserSettings
}