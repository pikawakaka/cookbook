import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { UserSettings } from '@/db/schemas'
import { db } from '@/db'

const defaultSettings: UserSettings = {
  id: 'default',
  language: 'zh-CN',
  theme: 'light',
  primaryColor: '#10b981',
  fontSize: 'medium'
}

export const useSettingsStore = defineStore('settings', () => {
  const settings = ref<UserSettings>({ ...defaultSettings })
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  async function fetchSettings() {
    isLoading.value = true
    error.value = null
    try {
      const stored = await db.userSettings.get('default')
      if (stored) {
        settings.value = stored
      } else {
        await db.userSettings.add(defaultSettings)
        settings.value = { ...defaultSettings }
      }
      applyTheme()
      applyFontSize()
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to fetch settings'
    } finally {
      isLoading.value = false
    }
  }

  async function updateSettings(updates: Partial<UserSettings>): Promise<boolean> {
    error.value = null
    try {
      const updated = { ...settings.value, ...updates }
      await db.userSettings.put(updated)
      settings.value = updated
      applyTheme()
      applyFontSize()
      return true
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to update settings'
      return false
    }
  }

  function applyTheme() {
    const root = document.documentElement
    if (settings.value.theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }

  function applyFontSize() {
    const root = document.documentElement
    root.style.fontSize = {
      small: '14px',
      medium: '16px',
      large: '18px'
    }[settings.value.fontSize]
  }

  async function setLanguage(language: 'zh-CN' | 'en-US') {
    await updateSettings({ language })
  }

  async function setTheme(theme: 'light' | 'dark') {
    await updateSettings({ theme })
  }

  async function toggleTheme() {
    const newTheme = settings.value.theme === 'light' ? 'dark' : 'light'
    await setTheme(newTheme)
  }

  async function setPrimaryColor(color: string) {
    await updateSettings({ primaryColor: color })
  }

  async function setFontSize(fontSize: 'small' | 'medium' | 'large') {
    await updateSettings({ fontSize })
  }

  async function resetSettings() {
    await updateSettings(defaultSettings)
  }

  return {
    settings,
    isLoading,
    error,
    fetchSettings,
    updateSettings,
    setLanguage,
    setTheme,
    toggleTheme,
    setPrimaryColor,
    setFontSize,
    resetSettings
  }
})
