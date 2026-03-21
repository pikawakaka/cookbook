import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Input from '@/components/common/Input.vue'

describe('Input组件测试', () => {
  describe('INPUT-001 ~ INPUT-003: 基础功能', () => {
    it('INPUT-001: 默认渲染', () => {
      const wrapper = mount(Input, {
        props: { modelValue: '' }
      })
      expect(wrapper.find('input').exists()).toBe(true)
    })

    it('INPUT-002: 双向绑定', async () => {
      const wrapper = mount(Input, {
        props: { modelValue: 'test' }
      })
      expect(wrapper.find('input').element.value).toBe('test')
      
      await wrapper.find('input').setValue('new value')
      expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    })

    it('INPUT-003: 占位符', () => {
      const wrapper = mount(Input, {
        props: { modelValue: '', placeholder: '请输入' }
      })
      expect(wrapper.find('input').attributes('placeholder')).toBe('请输入')
    })
  })
})
