const STORAGE_PREFIX = 'cookbook_'

export type StorageType = 'local' | 'session'

function getNativeStorage(type: StorageType): Storage {
  return type === 'local' ? window.localStorage : window.sessionStorage
}

export function setItem<T>(
  key: string,
  value: T,
  type: StorageType = 'local'
): void {
  try {
    const storage = getNativeStorage(type)
    const serializedValue = JSON.stringify(value)
    storage.setItem(STORAGE_PREFIX + key, serializedValue)
  } catch (error) {
    console.error(`Failed to set item in ${type}Storage:`, error)
  }
}

export function getItem<T>(key: string, type: StorageType = 'local'): T | null {
  try {
    const storage = getNativeStorage(type)
    const item = storage.getItem(STORAGE_PREFIX + key)
    if (item === null) return null
    return JSON.parse(item) as T
  } catch (error) {
    console.error(`Failed to get item from ${type}Storage:`, error)
    return null
  }
}

export function removeItem(key: string, type: StorageType = 'local'): void {
  try {
    const storage = getNativeStorage(type)
    storage.removeItem(STORAGE_PREFIX + key)
  } catch (error) {
    console.error(`Failed to remove item from ${type}Storage:`, error)
  }
}

export function clear(type: StorageType = 'local'): void {
  try {
    const storage = getNativeStorage(type)
    const keys: string[] = []
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i)
      if (key && key.startsWith(STORAGE_PREFIX)) {
        keys.push(key)
      }
    }
    keys.forEach((key) => storage.removeItem(key))
  } catch (error) {
    console.error(`Failed to clear ${type}Storage:`, error)
  }
}

export function hasKey(key: string, type: StorageType = 'local'): boolean {
  const storage = getNativeStorage(type)
  return storage.getItem(STORAGE_PREFIX + key) !== null
}

export function getAllKeys(type: StorageType = 'local'): string[] {
  const storage = getNativeStorage(type)
  const keys: string[] = []
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i)
    if (key && key.startsWith(STORAGE_PREFIX)) {
      keys.push(key.replace(STORAGE_PREFIX, ''))
    }
  }
  return keys
}

export function getSize(type: StorageType = 'local'): number {
  const storage = getNativeStorage(type)
  let size = 0
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i)
    if (key && key.startsWith(STORAGE_PREFIX)) {
      const value = storage.getItem(key)
      if (value) {
        size += key.length + value.length
      }
    }
  }
  return size
}

export function formatSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export const localStorage = {
  setItem,
  getItem,
  removeItem,
  clear,
  hasKey,
  getAllKeys,
  getSize,
  formatSize
}

export const sessionStorage = {
  setItem: <T>(key: string, value: T) => setItem(key, value, 'session'),
  getItem: <T>(key: string) => getItem<T>(key, 'session'),
  removeItem: (key: string) => removeItem(key, 'session'),
  clear: () => clear('session'),
  hasKey: (key: string) => hasKey(key, 'session'),
  getAllKeys: () => getAllKeys('session'),
  getSize: () => getSize('session'),
  formatSize
}
