import dayjs, { type Dayjs, type ConfigType } from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import localeData from 'dayjs/plugin/localeData'
import weekOfYear from 'dayjs/plugin/weekOfYear'
import isBetween from 'dayjs/plugin/isBetween'
import isoWeek from 'dayjs/plugin/isoWeek'

dayjs.extend(relativeTime)
dayjs.extend(localeData)
dayjs.extend(weekOfYear)
dayjs.extend(isBetween)
dayjs.extend(isoWeek)

export type DateFormat = 'YYYY-MM-DD' | 'YYYY-MM-DD HH:mm:ss' | 'YYYY/MM/DD' | 'MM/DD' | 'HH:mm' | 'YYYY-MM-DD HH:mm'

export function formatDate(date: ConfigType, format: DateFormat = 'YYYY-MM-DD'): string {
  return dayjs(date).format(format)
}

export function formatRelativeTime(date: ConfigType): string {
  return dayjs(date).fromNow()
}

export function getWeekStartDate(date: ConfigType = new Date()): Dayjs {
  return dayjs(date).startOf('week')
}

export function getWeekEndDate(date: ConfigType = new Date()): Dayjs {
  return dayjs(date).endOf('week')
}

export function getWeekDays(date: ConfigType = new Date()): Dayjs[] {
  const start = getWeekStartDate(date)
  return Array.from({ length: 7 }, (_, i) => start.add(i, 'day'))
}

export function getWeekNumber(date: ConfigType = new Date()): number {
  return dayjs(date).week()
}

export function isToday(date: ConfigType): boolean {
  return dayjs(date).isSame(dayjs(), 'day')
}

export function isTomorrow(date: ConfigType): boolean {
  return dayjs(date).isSame(dayjs().add(1, 'day'), 'day')
}

export function isYesterday(date: ConfigType): boolean {
  return dayjs(date).isSame(dayjs().subtract(1, 'day'), 'day')
}

export function isSameWeek(date1: ConfigType, date2: ConfigType = new Date()): boolean {
  return dayjs(date1).isSame(dayjs(date2), 'week')
}

export function isBetweenDates(
  date: ConfigType,
  start: ConfigType,
  end: ConfigType,
  inclusive: boolean = true
): boolean {
  const d = dayjs(date)
  const s = dayjs(start)
  const e = dayjs(end)
  if (inclusive) {
    return d.isSame(s, 'day') || d.isSame(e, 'day') || d.isBetween(s, e, 'day', '[]')
  }
  return d.isBetween(s, e, 'day', '()')
}

export function addDays(date: ConfigType, days: number): Dayjs {
  return dayjs(date).add(days, 'day')
}

export function subtractDays(date: ConfigType, days: number): Dayjs {
  return dayjs(date).subtract(days, 'day')
}

export function addWeeks(date: ConfigType, weeks: number): Dayjs {
  return dayjs(date).add(weeks, 'week')
}

export function addMonths(date: ConfigType, months: number): Dayjs {
  return dayjs(date).add(months, 'month')
}

export function diffInDays(date1: ConfigType, date2: ConfigType): number {
  return dayjs(date1).diff(dayjs(date2), 'day')
}

export function diffInHours(date1: ConfigType, date2: ConfigType): number {
  return dayjs(date1).diff(dayjs(date2), 'hour')
}

export function diffInMinutes(date1: ConfigType, date2: ConfigType): number {
  return dayjs(date1).diff(dayjs(date2), 'minute')
}

export function startOfDay(date: ConfigType = new Date()): Dayjs {
  return dayjs(date).startOf('day')
}

export function endOfDay(date: ConfigType = new Date()): Dayjs {
  return dayjs(date).endOf('day')
}

export function startOfWeek(date: ConfigType = new Date()): Dayjs {
  return dayjs(date).startOf('week')
}

export function endOfWeek(date: ConfigType = new Date()): Dayjs {
  return dayjs(date).endOf('week')
}

export function getMonthDays(date: ConfigType = new Date()): Dayjs[] {
  const start = dayjs(date).startOf('month')
  const end = dayjs(date).endOf('month')
  const days: Dayjs[] = []
  let current = start.startOf('week')
  
  while (current.isBefore(end) || current.isSame(end, 'week')) {
    days.push(current)
    current = current.add(1, 'day')
  }
  
  return days
}

export function getDateRange(start: ConfigType, end: ConfigType): Dayjs[] {
  const days: Dayjs[] = []
  let current = dayjs(start)
  const endDate = dayjs(end)
  
  while (current.isBefore(endDate) || current.isSame(endDate, 'day')) {
    days.push(current)
    current = current.add(1, 'day')
  }
  
  return days
}

export { dayjs }
