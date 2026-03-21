<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'

const router = useRouter()
const { t } = useI18n()

function goToRecipes() {
  router.push('/recipes')
}

function goToPlans() {
  router.push('/plans')
}

function goToShopping() {
  router.push('/shopping')
}
</script>

<template>
  <div class="home">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div class="text-center">
        <h1 class="text-4xl font-bold text-gray-900 dark:text-white mb-4">
          {{ t('app.name') }}
        </h1>
        <p class="text-xl text-gray-600 dark:text-gray-300 mb-8">
          {{ t('app.description') }}
        </p>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          <button
            class="card text-left hover:shadow-lg transition-shadow cursor-pointer"
            @click="goToRecipes"
          >
            <div class="flex items-center gap-3 mb-2">
              <div class="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center">
                <svg
                  class="w-6 h-6 text-emerald-600 dark:text-emerald-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                  />
                </svg>
              </div>
              <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
                {{ t('nav.recipes') }}
              </h3>
            </div>
            <p class="text-gray-600 dark:text-gray-400">
              {{ t('recipe.noRecipes') || '管理您的菜谱' }}
            </p>
          </button>

          <button
            class="card text-left hover:shadow-lg transition-shadow cursor-pointer"
            @click="goToPlans"
          >
            <div class="flex items-center gap-3 mb-2">
              <div class="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                <svg
                  class="w-6 h-6 text-blue-600 dark:text-blue-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
                {{ t('nav.plans') }}
              </h3>
            </div>
            <p class="text-gray-600 dark:text-gray-400">
              {{ t('plan.title') || '规划每周饮食' }}
            </p>
          </button>

          <button
            class="card text-left hover:shadow-lg transition-shadow cursor-pointer"
            @click="goToShopping"
          >
            <div class="flex items-center gap-3 mb-2">
              <div class="w-10 h-10 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center">
                <svg
                  class="w-6 h-6 text-orange-600 dark:text-orange-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
              <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
                {{ t('nav.shopping') }}
              </h3>
            </div>
            <p class="text-gray-600 dark:text-gray-400">
              {{ t('shopping.title') || '生成采购清单' }}
            </p>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
