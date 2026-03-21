import { describe, it, expect } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useSettingsStore } from '@/stores/settings'

describe('Settings Store测试', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('STORE-001: 默认设置存在', () => {
    const store = useSettingsStore()
    expect(store.settings).toBeDefined()
    expect(store.settings.theme).toBeDefined()
    expect(store.settings.language).toBeDefined()
  })

  it('STORE-002: isLoading初始为false', () => {
    const store = useSettingsStore()
    expect(store.isLoading).toBe(false)
  })

  it('STORE-003: error初始为null', () => {
    const store = useSettingsStore()
    expect(store.error).toBeNull()
  })
})
