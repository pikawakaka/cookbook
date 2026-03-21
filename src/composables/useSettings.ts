import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useSettingsStore } from '@/stores'
import type { UserSettings } from '@/db/schemas'

export function useSettings() {
  const store = useSettingsStore()
  const {
    settings,
    isLoading,
    error
  } = storeToRefs(store)

  const hasError = computed(() => !!error.value)
  const isDarkMode = computed(() => settings.value.theme === 'dark')
  const currentLanguage = computed(() => settings.value.language)
  const currentFontSize = computed(() => settings.value.fontSize)

  async function loadSettings() {
    await store.fetchSettings()
  }

  async function update(updates: Partial<UserSettings>) {
    return await store.updateSettings(updates)
  }

  async function setLanguage(language: 'zh-CN' | 'en-US') {
    return await store.setLanguage(language)
  }

  async function setTheme(theme: 'light' | 'dark') {
    return await store.setTheme(theme)
  }

  async function toggleTheme() {
    return await store.toggleTheme()
  }

  async function setPrimaryColor(color: string) {
    return await store.setPrimaryColor(color)
  }

  async function setFontSize(fontSize: 'small' | 'medium' | 'large') {
    return await store.setFontSize(fontSize)
  }

  async function reset() {
    return await store.resetSettings()
  }

  return {
    settings,
    isLoading,
    error,
    hasError,
    isDarkMode,
    currentLanguage,
    currentFontSize,
    loadSettings,
    update,
    setLanguage,
    setTheme,
    toggleTheme,
    setPrimaryColor,
    setFontSize,
    reset
  }
}
