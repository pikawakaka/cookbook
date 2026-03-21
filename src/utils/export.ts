import type { Recipe, ShoppingItem } from '@/db/schemas'
import { formatDate } from './date'

export interface ExportOptions {
  filename?: string
  includeDate?: boolean
  encoding?: 'utf-8' | 'gbk'
}

export function exportToJson<T>(data: T, options: ExportOptions = {}): void {
  const { filename = 'export', includeDate = true } = options
  
  const exportData = {
    version: '1.0',
    exportDate: new Date().toISOString(),
    data
  }
  
  const jsonStr = JSON.stringify(exportData, null, 2)
  downloadFile(jsonStr, `${filename}${includeDate ? '_' + formatDate(new Date(), 'YYYY-MM-DD') : ''}.json`, 'application/json')
}

export function exportToText(content: string, options: ExportOptions = {}): void {
  const { filename = 'export', includeDate = true } = options
  
  downloadFile(content, `${filename}${includeDate ? '_' + formatDate(new Date(), 'YYYY-MM-DD') : ''}.txt`, 'text/plain')
}

export function exportShoppingListToText(
  items: ShoppingItem[],
  options: ExportOptions = {}
): void {
  const { filename = 'shopping-list', includeDate = true } = options
  
  const checkedItems = items.filter(item => item.checked)
  const uncheckedItems = items.filter(item => !item.checked)
  
  let content = '🛒 采购清单\n'
  content += '================\n\n'
  
  if (uncheckedItems.length > 0) {
    content += '📝 待购买:\n'
    uncheckedItems.forEach(item => {
      const { name, amount, unit } = item.ingredient
      content += `☐ ${name} ${amount}${unit}\n`
    })
    content += '\n'
  }
  
  if (checkedItems.length > 0) {
    content += '✅ 已购买:\n'
    checkedItems.forEach(item => {
      const { name, amount, unit } = item.ingredient
      content += `☑ ${name} ${amount}${unit}\n`
    })
  }
  
  content += `\n----------------\n`
  content += `导出时间: ${formatDate(new Date(), 'YYYY-MM-DD HH:mm')}\n`
  
  exportToText(content, { filename, includeDate })
}

export function exportRecipesToText(
  recipes: Recipe[],
  options: ExportOptions = {}
): void {
  const { filename = 'recipes', includeDate = true } = options
  
  let content = '📖 菜谱集\n'
  content += '================\n\n'
  
  recipes.forEach((recipe, index) => {
    content += `${index + 1}. ${recipe.name}\n`
    if (recipe.description) {
      content += `   ${recipe.description}\n`
    }
    if (recipe.prepTime || recipe.cookTime) {
      const times: string[] = []
      if (recipe.prepTime) times.push(`准备 ${recipe.prepTime} 分钟`)
      if (recipe.cookTime) times.push(`烹饪 ${recipe.cookTime} 分钟`)
      content += `   ⏱️ ${times.join(', ')}\n`
    }
    if (recipe.ingredients.length > 0) {
      content += `   🥬 食材:\n`
      recipe.ingredients.forEach(ing => {
        content += `      - ${ing.name} ${ing.amount}${ing.unit}\n`
      })
    }
    if (recipe.steps.length > 0) {
      content += `   📝 步骤:\n`
      recipe.steps.forEach((step, i) => {
        content += `      ${i + 1}. ${step}\n`
      })
    }
    content += '\n'
  })
  
  content += `----------------\n`
  content += `导出时间: ${formatDate(new Date(), 'YYYY-MM-DD HH:mm')}\n`
  
  exportToText(content, { filename, includeDate })
}

function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.style.display = 'none'
  
  document.body.appendChild(link)
  link.click()
  
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function exportToCsv<T extends Record<string, unknown>>(
  data: T[],
  headers: { key: keyof T; label: string }[],
  options: ExportOptions = {}
): void {
  const { filename = 'export', includeDate = true } = options
  
  const headerRow = headers.map(h => h.label).join(',')
  const dataRows = data.map(item => {
    return headers.map(h => {
      const value = item[h.key]
      const cell = value === null || value === undefined ? '' : String(value)
      return cell.includes(',') || cell.includes('"') || cell.includes('\n')
        ? `"${cell.replace(/"/g, '""')}"`
        : cell
    }).join(',')
  })
  
  const csvContent = [headerRow, ...dataRows].join('\n')
  downloadFile(csvContent, `${filename}${includeDate ? '_' + formatDate(new Date(), 'YYYY-MM-DD') : ''}.csv`, 'text/csv')
}

export function copyToClipboard(text: string): Promise<void> {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text)
  }
  
  return new Promise((resolve, reject) => {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.left = '-9999px'
    document.body.appendChild(textarea)
    textarea.select()
    
    try {
      document.execCommand('copy')
      document.body.removeChild(textarea)
      resolve()
    } catch (error) {
      document.body.removeChild(textarea)
      reject(error)
    }
  })
}
