<script setup lang="ts">
import { ref } from 'vue'
import AppSidebar from './AppSidebar.vue'
import AppHeader from './AppHeader.vue'

const isSidebarCollapsed = ref(false)

function handleSidebarToggle(collapsed: boolean) {
  isSidebarCollapsed.value = collapsed
}
</script>

<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
    <AppHeader />
    
    <div class="flex flex-1 overflow-hidden">
      <AppSidebar @collapse="handleSidebarToggle" />
      
      <main
        class="flex-1 overflow-y-auto transition-all duration-300"
        :class="isSidebarCollapsed ? 'ml-16' : 'ml-64'"
      >
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <slot />
        </div>
      </main>
    </div>
  </div>
</template>
