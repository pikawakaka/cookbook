import { describe, it, expect, beforeAll } from 'vitest'
import {
  formatDate,
  formatRelativeTime,
  getWeekStartDate,
  getWeekEndDate,
  getWeekDays,
  getWeekNumber,
  isToday,
  isTomorrow,
  isYesterday,
  isSameWeek,
  isBetweenDates,
  addDays,
  subtractDays,
  addWeeks,
  addMonths,
  diffInDays,
  diffInHours,
  diffInMinutes,
  startOfDay
} from '@/utils/date'

describe('日期工具函数测试', () => {
  describe('formatDate', () => {
    it('DATE-001: 格式化日期 - YYYY-MM-DD', () => {
      const result = formatDate('2024-01-15', 'YYYY-MM-DD')
      expect(result).toBe('2024-01-15')
    })

    it('DATE-002: 格式化日期时间', () => {
      const result = formatDate('2024-01-15 14:30:00', 'YYYY-MM-DD HH:mm')
      expect(result).toBe('2024-01-15 14:30')
    })

    it('DATE-003: 格式化时间为 HH:mm', () => {
      const result = formatDate('2024-01-15 14:30:00', 'HH:mm')
      expect(result).toBe('14:30')
    })
  })

  describe('getWeekStartDate', () => {
    it('DATE-004: 获取周开始日期 - 周三', () => {
      const result = getWeekStartDate('2024-01-17')
      expect(result.format('YYYY-MM-DD')).toBe('2024-01-14')
    })

    it('DATE-005: 获取周开始日期 - 周日', () => {
      const result = getWeekStartDate('2024-01-21')
      expect(result.format('YYYY-MM-DD')).toBe('2024-01-21')
    })

    it('DATE-006: 获取周开始日期 - 周一', () => {
      const result = getWeekStartDate('2024-01-15')
      expect(result.format('YYYY-MM-DD')).toBe('2024-01-14')
    })
  })

  describe('getWeekEndDate', () => {
    it('DATE-007: 获取周结束日期 - 周三', () => {
      const result = getWeekEndDate('2024-01-17')
      expect(result.format('YYYY-MM-DD')).toBe('2024-01-20')
    })

    it('DATE-008: 获取周结束日期 - 周六', () => {
      const result = getWeekEndDate('2024-01-20')
      expect(result.format('YYYY-MM-DD')).toBe('2024-01-20')
    })
  })

  describe('getWeekDays', () => {
    it('DATE-009: 获取一周的日期数组', () => {
      const result = getWeekDays('2024-01-17')
      expect(result.length).toBe(7)
      expect(result[0].format('YYYY-MM-DD')).toBe('2024-01-14')
      expect(result[6].format('YYYY-MM-DD')).toBe('2024-01-20')
    })
  })

  describe('addDays', () => {
    it('DATE-010: 日期加天数', () => {
      const result = addDays('2024-01-15', 7)
      expect(result.format('YYYY-MM-DD')).toBe('2024-01-22')
    })

    it('DATE-011: 日期减天数 (负数)', () => {
      const result = addDays('2024-01-15', -7)
      expect(result.format('YYYY-MM-DD')).toBe('2024-01-08')
    })

    it('DATE-012: 加0天', () => {
      const result = addDays('2024-01-15', 0)
      expect(result.format('YYYY-MM-DD')).toBe('2024-01-15')
    })
  })

  describe('subtractDays', () => {
    it('DATE-013: 日期减天数', () => {
      const result = subtractDays('2024-01-15', 7)
      expect(result.format('YYYY-MM-DD')).toBe('2024-01-08')
    })

    it('DATE-014: 日期减负天数', () => {
      const result = subtractDays('2024-01-15', -7)
      expect(result.format('YYYY-MM-DD')).toBe('2024-01-22')
    })
  })

  describe('isToday', () => {
    it('DATE-015: 今天是今天', () => {
      expect(isToday(new Date())).toBe(true)
    })

    it('DATE-016: 昨天不是今天', () => {
      expect(isYesterday(new Date())).toBe(false)
    })
  })

  describe('isTomorrow', () => {
    it('DATE-017: 明天是明天', () => {
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      expect(isTomorrow(tomorrow)).toBe(true)
    })
  })

  describe('isYesterday', () => {
    it('DATE-018: 昨天是昨天', () => {
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      expect(isYesterday(yesterday)).toBe(true)
    })
  })

  describe('isSameWeek', () => {
    it('DATE-019: 同一周', () => {
      expect(isSameWeek('2024-01-14', '2024-01-17')).toBe(true)
    })

    it('DATE-020: 不同周', () => {
      expect(isSameWeek('2024-01-14', '2024-01-21')).toBe(false)
    })
  })

  describe('isBetweenDates', () => {
    it('DATE-021: 日期在范围内 inclusive', () => {
      expect(isBetweenDates('2024-01-15', '2024-01-10', '2024-01-20', true)).toBe(true)
    })

    it('DATE-022: 边界日期 inclusive', () => {
      expect(isBetweenDates('2024-01-10', '2024-01-10', '2024-01-20', true)).toBe(true)
    })

    it('DATE-023: 日期不在范围内', () => {
      expect(isBetweenDates('2024-01-25', '2024-01-10', '2024-01-20', true)).toBe(false)
    })
  })

  describe('diffInDays', () => {
    it('DATE-024: 计算日期差（天）', () => {
      expect(diffInDays('2024-01-22', '2024-01-15')).toBe(7)
    })

    it('DATE-025: 负数差值', () => {
      expect(diffInDays('2024-01-10', '2024-01-15')).toBe(-5)
    })
  })

  describe('diffInHours', () => {
    it('DATE-026: 计算小时差', () => {
      expect(diffInHours('2024-01-15 16:00', '2024-01-15 14:00')).toBe(2)
    })
  })

  describe('addWeeks', () => {
    it('DATE-027: 加周', () => {
      const result = addWeeks('2024-01-15', 2)
      expect(result.format('YYYY-MM-DD')).toBe('2024-01-29')
    })
  })

  describe('addMonths', () => {
    it('DATE-028: 加月', () => {
      const result = addMonths('2024-01-15', 2)
      expect(result.format('YYYY-MM-DD')).toBe('2024-03-15')
    })
  })

  describe('startOfDay', () => {
    it('DATE-029: 获取当天开始时间', () => {
      const result = startOfDay('2024-01-15 14:30:00')
      expect(result.format('YYYY-MM-DD HH:mm:ss')).toBe('2024-01-15 00:00:00')
    })
  })

  describe('formatRelativeTime', () => {
    it('DATE-030: 格式化相对时间', () => {
      const oneHourAgo = new Date()
      oneHourAgo.setHours(oneHourAgo.getHours() - 1)
      const result = formatRelativeTime(oneHourAgo)
      expect(result).toContain('ago')
    })
  })
})
