import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Button from '@/components/common/Button.vue'

describe('Button组件测试', () => {
  describe('BTN-001 ~ BTN-003: 基础功能', () => {
    it('BTN-001: 默认渲染', () => {
      const wrapper = mount(Button)
      expect(wrapper.find('button').exists()).toBe(true)
    })

    it('BTN-002: 自定义文案', () => {
      const wrapper = mount(Button, {
        slots: { default: '提交' }
      })
      expect(wrapper.text()).toBe('提交')
    })

    it('BTN-003: 点击事件', async () => {
      const wrapper = mount(Button)
      await wrapper.find('button').trigger('click')
      expect(wrapper.emitted('click')).toBeTruthy()
    })
  })

  describe('BTN-006: 不同类型', () => {
    it('BTN-006: primary类型', () => {
      const wrapper = mount(Button)
      expect(wrapper.find('button').classes()).toContain('bg-emerald-500')
    })
  })
})
