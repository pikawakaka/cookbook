<script setup lang="ts">
interface Props {
  label?: string
  error?: string
  required?: boolean
}

withDefaults(defineProps<Props>(), {
  required: false
})
</script>

<template>
  <div class="space-y-1">
    <label
      v-if="label"
      class="block text-sm font-medium text-gray-700"
    >
      <span
        v-if="required"
        class="text-red-500 mr-1"
      >*</span>
      {{ label }}
    </label>
    
    <slot />
    
    <p
      v-if="error"
      class="text-sm text-red-500"
    >
      {{ error }}
    </p>
  </div>
</template>
