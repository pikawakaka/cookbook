import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Card from '@/components/common/Card.vue'

describe('Card组件测试', () => {
  it('CARD-001: 默认渲染', () => {
    const wrapper = mount(Card)
    expect(wrapper.find('div').exists()).toBe(true)
  })

  it('CARD-003: 默认插槽', () => {
    const wrapper = mount(Card, {
      slots: { default: '卡片内容' }
    })
    expect(wrapper.text()).toContain('卡片内容')
  })
})
