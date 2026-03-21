import 'fake-indexeddb/auto'
import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { setActivePinia, createPinia } from 'pinia'
import { createI18n } from 'vue-i18n'
import RecipeCard from '@/components/recipe/RecipeCard.vue'

const i18n = createI18n({
  legacy: false,
  locale: 'zh',
  messages: {
    zh: { common: { minutes: '分钟' } }
  }
})

describe('RecipeCard组件测试', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('RC-001: 渲染菜谱信息', () => {
    const mockRecipe = {
      id: '1',
      name: '番茄炒蛋',
      description: '家常菜',
      ingredients: ['番茄', '鸡蛋'],
      steps: [],
      categoryIds: [],
      tags: ['简单'],
      createdAt: new Date(),
      updatedAt: new Date()
    }
    
    const wrapper = mount(RecipeCard, {
      props: { recipe: mockRecipe },
      global: { plugins: [i18n] }
    })
    expect(wrapper.text()).toContain('番茄炒蛋')
  })
})
