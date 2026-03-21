<script setup lang="ts">
interface Props {
  size?: 'sm' | 'md' | 'lg'
  color?: 'primary' | 'white' | 'gray'
  text?: string
  fullscreen?: boolean
}

withDefaults(defineProps<Props>(), {
  size: 'md',
  color: 'primary',
  text: '',
  fullscreen: false
})

const sizeClasses = {
  sm: 'w-5 h-5',
  md: 'w-8 h-8',
  lg: 'w-12 h-12'
}

const colorClasses = {
  primary: 'text-emerald-500',
  white: 'text-white',
  gray: 'text-gray-400'
}
</script>

<template>
  <div
    :class="[
      fullscreen
        ? 'fixed inset-0 bg-white/80 flex items-center justify-center z-50'
        : 'flex items-center justify-center p-4'
    ]"
  >
    <div class="flex flex-col items-center gap-3">
      <svg
        :class="[sizeClasses[size], colorClasses[color], 'animate-spin']"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          class="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          stroke-width="4"
        />
        <path
          class="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
      
      <span
        v-if="text"
        :class="[
          color === 'white' ? 'text-white' : 'text-gray-500',
          size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-lg' : 'text-base'
        ]"
      >
        {{ text }}
      </span>
    </div>
  </div>
</template>
