<script setup lang="ts">
interface Props {
  hoverable?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

withDefaults(defineProps<Props>(), {
  hoverable: false,
  padding: 'md'
})

const paddingClasses = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6'
}
</script>

<template>
  <div
    class="bg-white rounded-xl shadow-sm border border-gray-100 transition-all duration-200"
    :class="[
      paddingClasses[padding],
      hoverable && 'hover:shadow-md hover:border-gray-200 cursor-pointer'
    ]"
  >
    <slot />
  </div>
</template>
