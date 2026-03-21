export interface ValidationRule {
  required?: boolean
  minLength?: number
  maxLength?: number
  min?: number
  max?: number
  pattern?: RegExp
  email?: boolean
  url?: boolean
  phone?: boolean
  custom?: (value: unknown) => boolean | string
}

export interface ValidationResult {
  valid: boolean
  message?: string
}

export interface FormValidationRules {
  [key: string]: ValidationRule | ValidationRule[]
}

export interface FormErrors {
  [key: string]: string
}

export function validate(value: unknown, rules: ValidationRule | ValidationRule[]): ValidationResult {
  const ruleList = Array.isArray(rules) ? rules : [rules]
  
  for (const rule of ruleList) {
    if (rule.required) {
      if (value === null || value === undefined || value === '') {
        return { valid: false, message: '此字段为必填项' }
      }
    }
    
    if (rule.minLength !== undefined && typeof value === 'string') {
      if (value.length < rule.minLength) {
        return { valid: false, message: `最少需要 ${rule.minLength} 个字符` }
      }
    }
    
    if (rule.maxLength !== undefined && typeof value === 'string') {
      if (value.length > rule.maxLength) {
        return { valid: false, message: `最多只能输入 ${rule.maxLength} 个字符` }
      }
    }
    
    if (rule.min !== undefined && typeof value === 'number') {
      if (value < rule.min) {
        return { valid: false, message: `最小值为 ${rule.min}` }
      }
    }
    
    if (rule.max !== undefined && typeof value === 'number') {
      if (value > rule.max) {
        return { valid: false, message: `最大值为 ${rule.max}` }
      }
    }
    
    if (rule.pattern && typeof value === 'string') {
      if (!rule.pattern.test(value)) {
        return { valid: false, message: '格式不正确' }
      }
    }
    
    if (rule.email && typeof value === 'string') {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailPattern.test(value)) {
        return { valid: false, message: '请输入有效的邮箱地址' }
      }
    }
    
    if (rule.url && typeof value === 'string') {
      try {
        new URL(value)
      } catch {
        return { valid: false, message: '请输入有效的网址' }
      }
    }
    
    if (rule.phone && typeof value === 'string') {
      const phonePattern = /^1[3-9]\d{9}$/
      if (!phonePattern.test(value)) {
        return { valid: false, message: '请输入有效的手机号码' }
      }
    }
    
    if (rule.custom) {
      const result = rule.custom(value)
      if (result !== true) {
        return { 
          valid: false, 
          message: typeof result === 'string' ? result : '验证失败' 
        }
      }
    }
  }
  
  return { valid: true }
}

export function validateForm(
  formData: Record<string, unknown>,
  rules: FormValidationRules
): FormErrors {
  const errors: FormErrors = {}
  
  for (const field in rules) {
    const fieldRules = rules[field]
    const result = validate(formData[field], fieldRules)
    
    if (!result.valid && result.message) {
      errors[field] = result.message
    }
  }
  
  return errors
}

export function hasErrors(errors: FormErrors): boolean {
  return Object.keys(errors).length > 0
}

export function clearErrors(errors: FormErrors): void {
  for (const key in errors) {
    delete errors[key]
  }
}

export function isEmail(value: string): boolean {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailPattern.test(value)
}

export function isPhone(value: string): boolean {
  const phonePattern = /^1[3-9]\d{9}$/
  return phonePattern.test(value)
}

export function isUrl(value: string): boolean {
  try {
    new URL(value)
    return true
  } catch {
    return false
  }
}

export function isInteger(value: string): boolean {
  return /^-?\d+$/.test(value)
}

export function isDecimal(value: string): boolean {
  return /^-?\d+(\.\d+)?$/.test(value)
}

export function isPositiveNumber(value: string): boolean {
  return /^\d+(\.\d+)?$/.test(value)
}

export function isChinese(value: string): boolean {
  const chinesePattern = /^[\u4e00-\u9fa5]+$/
  return chinesePattern.test(value)
}

export function includesSpecialChars(value: string): boolean {
  const specialChars = /[!@#$%^&*()_+\-={}:;'",\\|,<>\/]/
  return specialChars.test(value)
}

export function removeExtraSpaces(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}
