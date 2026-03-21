import { describe, it, expect } from 'vitest'
import { db } from '@/db'

describe('数据库配置测试', () => {
  it('DB-001: 数据库实例存在', () => {
    expect(db).toBeDefined()
  })

  it('DB-002: 数据库表定义正确', () => {
    expect(db.recipes).toBeDefined()
    expect(db.categories).toBeDefined()
    expect(db.mealPlans).toBeDefined()
    expect(db.mealPlanDetails).toBeDefined()
    expect(db.shoppingItems).toBeDefined()
    expect(db.settings).toBeDefined()
    expect(db.userSettings).toBeDefined()
  })

  it('DB-003: 数据库名称正确', () => {
    expect(db.name).toBe('CookbookDB')
  })
})
