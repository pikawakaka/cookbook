/**Dexie.js 数据库配置文件，定义了数据库表结构和初始化逻辑。 */
import Dexie from 'dexie'
import type { Table } from 'dexie'  // 导入 Dexie.js
import type {
  Recipe,
  Category,
  MealPlan,
  MealPlanDetail,
  ShoppingItem,
  UserSettings
} from './schemas'  // 导入数据模型

class CookbookDatabase extends Dexie {
  recipes!: Table<Recipe>              // 菜谱表
  categories!: Table<Category>          // 分类表
  mealPlans!: Table<MealPlan>          // 饮食计划表
  mealPlanDetails!: Table<MealPlanDetail>  // 饮食计划详情表
  shoppingItems!: Table<ShoppingItem>    // 采购清单表
  settings!: Table<UserSettings>        // 设置表
  userSettings!: Table<UserSettings>    // 用户设置表（别名）

  constructor() {
    super('CookbookDB')  // 数据库名称
    this.version(3).stores({
      recipes: 'id, name, *categoryIds, *tags, createdAt',  // 菜谱表索引
      categories: 'id, name, sortOrder',  // 分类表索引
      mealPlans: 'id, name, isTemplate, startDate, endDate',  // 饮食计划表索引
      mealPlanDetails: 'id, planId, date, mealType',  // 饮食计划详情表索引
      shoppingItems: 'id, planId, checked',  // 采购清单表索引
      settings: 'id',  // 设置表索引
      userSettings: 'id'  // 用户设置表索引
    }).upgrade(tx => {
      return tx.table('mealPlans').toCollection().modify(plan => {
        if (plan.startDate && !(plan.startDate instanceof Date)) {
          plan.startDate = new Date(plan.startDate)
        }
        if (plan.endDate && !(plan.endDate instanceof Date)) {
          plan.endDate = new Date(plan.endDate)
        }
      })
    })
  }
}

export const db = new CookbookDatabase()  // 数据库实例

export async function initDB() {
  await db.open()  // 打开数据库连接
  console.log('Database initialized successfully')
}
