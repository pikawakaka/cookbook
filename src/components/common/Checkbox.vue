<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  modelValue: boolean | string[]
  value?: string
  disabled?: boolean
  label?: string
  id?: string
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean | string[]]
  change: [value: boolean]
}>()

const inputId = computed(() => props.id || `checkbox-${Math.random().toString(36).slice(2, 9)}`)

const isChecked = computed(() => {
  if (Array.isArray(props.modelValue)) {
    return props.modelValue.includes(props.value || '')
  }
  return props.modelValue
})

function handleChange(event: Event) {
  const target = event.target as HTMLInputElement
  
  if (Array.isArray(props.modelValue)) {
    const current = [...props.modelValue]
    const val = props.value || ''
    if (target.checked) {
      current.push(val)
    } else {
      const index = current.indexOf(val)
      if (index > -1) current.splice(index, 1)
    }
    emit('update:modelValue', current)
  } else {
    emit('update:modelValue', target.checked)
  }
  
  emit('change', target.checked)
}
</script>

<template>
  <label
    :for="inputId"
    class="inline-flex items-center gap-2 cursor-pointer"
    :class="disabled ? 'opacity-50 cursor-not-allowed' : ''"
  >
    <input
      :id="inputId"
      type="checkbox"
      :checked="isChecked"
      :disabled="disabled"
      :value="value"
      class="w-4 h-4 text-emerald-500 border-gray-300 rounded focus:ring-emerald-500 focus:ring-2"
      @change="handleChange"
    >
    <span
      v-if="label"
      class="text-sm text-gray-700"
    >
      {{ label }}
    </span>
  </label>
</template>
