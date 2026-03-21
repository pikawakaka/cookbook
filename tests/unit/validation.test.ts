import { describe, it, expect } from 'vitest'
import {
  validate,
  validateForm,
  hasErrors,
  clearErrors,
  isEmail,
  isPhone,
  isUrl,
  isInteger,
  isDecimal,
  isPositiveNumber,
  isChinese,
  includesSpecialChars,
  removeExtraSpaces
} from '@/utils/validation'

describe('验证工具函数测试', () => {
  describe('validate - 必填验证', () => {
    it('VAL-001: 验证必填项 - 空字符串', () => {
      const result = validate('', { required: true })
      expect(result.valid).toBe(false)
    })

    it('VAL-002: 验证必填项 - 有值', () => {
      const result = validate('番茄炒蛋', { required: true })
      expect(result.valid).toBe(true)
    })

    it('VAL-003: 验证必填项 - null', () => {
      const result = validate(null, { required: true })
      expect(result.valid).toBe(false)
    })

    it('VAL-004: 验证必填项 - undefined', () => {
      const result = validate(undefined, { required: true })
      expect(result.valid).toBe(false)
    })
  })

  describe('validate - 字符串长度验证', () => {
    it('VAL-005: 验证最小长度 - 不满足', () => {
      const result = validate('ab', { minLength: 3 })
      expect(result.valid).toBe(false)
    })

    it('VAL-006: 验证最小长度 - 满足', () => {
      const result = validate('abc', { minLength: 3 })
      expect(result.valid).toBe(true)
    })

    it('VAL-007: 验证最大长度 - 超出', () => {
      const result = validate('abcde', { maxLength: 3 })
      expect(result.valid).toBe(false)
    })

    it('VAL-008: 验证最大长度 - 满足', () => {
      const result = validate('abc', { maxLength: 3 })
      expect(result.valid).toBe(true)
    })
  })

  describe('validate - 数字范围验证', () => {
    it('VAL-009: 验证数字范围 - 范围内', () => {
      const result = validate(50, { min: 1, max: 100 })
      expect(result.valid).toBe(true)
    })

    it('VAL-010: 验证数字范围 - 小于最小值', () => {
      const result = validate(0, { min: 1, max: 100 })
      expect(result.valid).toBe(false)
    })

    it('VAL-011: 验证数字范围 - 大于最大值', () => {
      const result = validate(101, { min: 1, max: 100 })
      expect(result.valid).toBe(false)
    })
  })

  describe('validate - 邮箱验证', () => {
    it('VAL-012: 验证邮箱 - 有效邮箱', () => {
      const result = validate('test@example.com', { email: true })
      expect(result.valid).toBe(true)
    })

    it('VAL-013: 验证邮箱 - 无效邮箱', () => {
      const result = validate('invalid-email', { email: true })
      expect(result.valid).toBe(false)
    })

    it('VAL-014: 验证邮箱 - 缺少@', () => {
      const result = validate('test.example.com', { email: true })
      expect(result.valid).toBe(false)
    })
  })

  describe('validate - URL验证', () => {
    it('VAL-015: 验证URL - 有效URL', () => {
      const result = validate('https://example.com', { url: true })
      expect(result.valid).toBe(true)
    })

    it('VAL-016: 验证URL - 无效URL', () => {
      const result = validate('not-a-url', { url: true })
      expect(result.valid).toBe(false)
    })
  })

  describe('validate - 手机号验证', () => {
    it('VAL-017: 验证手机号 - 有效手机号', () => {
      const result = validate('13812345678', { phone: true })
      expect(result.valid).toBe(true)
    })

    it('VAL-018: 验证手机号 - 无效手机号', () => {
      const result = validate('12345678901', { phone: true })
      expect(result.valid).toBe(false)
    })
  })

  describe('validate - 组合验证', () => {
    it('VAL-019: 组合验证 - 多个规则', () => {
      const result = validate('ab', [{ required: true }, { minLength: 3 }])
      expect(result.valid).toBe(false)
    })

    it('VAL-020: 组合验证 - 全部通过', () => {
      const result = validate('abc', [{ required: true }, { minLength: 3 }])
      expect(result.valid).toBe(true)
    })
  })

  describe('validateForm', () => {
    it('VAL-021: 表单验证 - 有错误', () => {
      const formData = { name: '', age: 5 }
      const rules = {
        name: { required: true },
        age: { min: 18 }
      }
      const errors = validateForm(formData, rules)
      expect(hasErrors(errors)).toBe(true)
    })

    it('VAL-022: 表单验证 - 无错误', () => {
      const formData = { name: 'Tom', age: 25 }
      const rules = {
        name: { required: true },
        age: { min: 18 }
      }
      const errors = validateForm(formData, rules)
      expect(hasErrors(errors)).toBe(false)
    })
  })

  describe('hasErrors', () => {
    it('VAL-023: 有错误', () => {
      const errors = { name: '不能为空' }
      expect(hasErrors(errors)).toBe(true)
    })

    it('VAL-024: 无错误', () => {
      const errors = {}
      expect(hasErrors(errors)).toBe(false)
    })
  })

  describe('clearErrors', () => {
    it('VAL-025: 清除错误', () => {
      const errors = { name: '不能为空', age: '年龄太小' }
      clearErrors(errors)
      expect(Object.keys(errors).length).toBe(0)
    })
  })

  describe('isEmail', () => {
    it('VAL-026: isEmail - 有效', () => {
      expect(isEmail('test@example.com')).toBe(true)
    })

    it('VAL-027: isEmail - 无效', () => {
      expect(isEmail('invalid')).toBe(false)
    })
  })

  describe('isPhone', () => {
    it('VAL-028: isPhone - 有效', () => {
      expect(isPhone('13812345678')).toBe(true)
    })

    it('VAL-029: isPhone - 无效', () => {
      expect(isPhone('12345')).toBe(false)
    })
  })

  describe('isUrl', () => {
    it('VAL-030: isUrl - 有效', () => {
      expect(isUrl('https://example.com')).toBe(true)
    })

    it('VAL-031: isUrl - 无效', () => {
      expect(isUrl('not-a-url')).toBe(false)
    })
  })

  describe('isInteger', () => {
    it('VAL-032: isInteger - 整数', () => {
      expect(isInteger('123')).toBe(true)
    })

    it('VAL-033: isInteger - 负整数', () => {
      expect(isInteger('-123')).toBe(true)
    })

    it('VAL-034: isInteger - 小数', () => {
      expect(isInteger('123.45')).toBe(false)
    })
  })

  describe('isDecimal', () => {
    it('VAL-035: isDecimal - 小数', () => {
      expect(isDecimal('123.45')).toBe(true)
    })

    it('VAL-036: isDecimal - 整数', () => {
      expect(isDecimal('123')).toBe(true)
    })
  })

  describe('isPositiveNumber', () => {
    it('VAL-037: isPositiveNumber - 正数', () => {
      expect(isPositiveNumber('123')).toBe(true)
    })

    it('VAL-038: isPositiveNumber - 小数', () => {
      expect(isPositiveNumber('123.45')).toBe(true)
    })

    it('VAL-039: isPositiveNumber - 负数', () => {
      expect(isPositiveNumber('-123')).toBe(false)
    })
  })

  describe('isChinese', () => {
    it('VAL-040: isChinese - 中文', () => {
      expect(isChinese('你好')).toBe(true)
    })

    it('VAL-041: isChinese - 英文', () => {
      expect(isChinese('hello')).toBe(false)
    })
  })

  describe('includesSpecialChars', () => {
    it('VAL-042: includesSpecialChars - 有特殊字符', () => {
      expect(includesSpecialChars('hello!')).toBe(true)
    })

    it('VAL-043: includesSpecialChars - 无特殊字符', () => {
      expect(includesSpecialChars('hello')).toBe(false)
    })
  })

  describe('removeExtraSpaces', () => {
    it('VAL-044: removeExtraSpaces - 多个空格', () => {
      expect(removeExtraSpaces('hello   world')).toBe('hello world')
    })

    it('VAL-045: removeExtraSpaces - 前后空格', () => {
      expect(removeExtraSpaces('  hello  ')).toBe('hello')
    })
  })
})
