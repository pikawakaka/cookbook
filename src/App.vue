<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterView } from 'vue-router'
import { initDB } from '@/db'

onMounted(async () => {
  await initDB()
})
</script>

<template>
  <div
    id="app"
    class="min-h-screen"
  >
    <RouterView />
  </div>
</template>
