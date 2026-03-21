<template>
  <div class="plan-view">
    <div class="plan-header">
      <div class="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          @click="goToHome"
        >
          <svg
            class="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </Button>
        <h1>{{ t('plan.title') }}</h1>
      </div>
      <div class="header-actions">
        <Button
          v-if="plans.length > 0"
          variant="primary"
          @click="showPlanForm = true"
        >
          {{ t('plan.create') }}
        </Button>
      </div>
    </div>

    <div
      v-if="isLoading"
      class="loading-container"
    >
      <Loading />
    </div>

    <div
      v-else-if="plans.length === 0"
      class="empty-state"
    >
      <div class="empty-icon">
        📅
      </div>
      <p>{{ t('plan.noPlans') }}</p>
      <p class="empty-hint">
        {{ t('plan.createFirst') }}
      </p>
      <Button
        variant="primary"
        @click="showPlanForm = true"
      >
        {{ t('plan.create') }}
      </Button>
    </div>

    <div
      v-else
      class="plan-content"
    >
      <div class="plan-sidebar">
        <div class="plan-list">
          <div
            v-for="plan in plans"
            :key="plan.id"
            class="plan-item"
            :class="{ active: currentPlan?.id === plan.id }"
            @click="selectPlan(plan)"
          >
            <div class="plan-info">
              <span class="plan-name">{{ plan.name }}</span>
              <span class="plan-dates">
                {{ formatDate(plan.startDate) }} - {{ formatDate(plan.endDate) }}
              </span>
            </div>
            <div class="plan-actions">
              <button
                class="action-btn"
                @click.stop="editPlan(plan)"
              >
                {{ t('common.edit') }}
              </button>
              <button
                class="action-btn delete"
                @click.stop="confirmDelete(plan)"
              >
                {{ t('common.delete') }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="plan-main">
        <template v-if="currentPlan">
          <div class="plan-toolbar">
            <Button
              variant="secondary"
              @click="generateShoppingList"
            >
              {{ t('plan.generateShopping') }}
            </Button>
          </div>
          <WeekCalendar
            :meals="planDetails"
            :recipes="recipes"
            :start-date="currentPlan?.startDate"
            @add-meal="handleAddMeal"
            @remove-meal="handleRemoveMeal"
            @select-meal="handleSelectMeal"
          />
        </template>
        <div
          v-else
          class="select-plan-hint"
        >
          <p>{{ t('plan.noPlans') }}</p>
        </div>
      </div>
    </div>

    <PlanForm
      :model-value="showPlanForm"
      :plan="editingPlan"
      size="lg"
      @close="closePlanForm"
      @submit="handlePlanSubmit"
    />

    <MealSelector
      :model-value="showMealSelector"
      :date="selectedDate"
      :meal-type="selectedMealType"
      size="lg"
      @close="closeMealSelector"
      @select="handleMealSelect"
    />

    <Modal
      :model-value="showDeleteConfirm"
      :title="t('plan.delete')"
      @close="showDeleteConfirm = false"
    >
      <div class="delete-confirm">
        <p>{{ t('recipe.deleteConfirm') }}</p>
        <p class="warning">
          {{ t('recipe.deleteWarning') }}
        </p>
      </div>
      <div class="confirm-actions">
        <Button
          variant="secondary"
          @click="showDeleteConfirm = false"
        >
          {{ t('common.cancel') }}
        </Button>
        <Button
          variant="danger"
          @click="deletePlanConfirmed"
        >
          {{ t('common.delete') }}
        </Button>
      </div>
    </Modal>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { usePlanStore } from '@/stores/plan'
import { useRecipeStore } from '@/stores/recipe'
import { useShoppingStore } from '@/stores/shopping'
import Button from '@/components/common/Button.vue'
import Loading from '@/components/common/Loading.vue'
import Modal from '@/components/common/Modal.vue'
import { WeekCalendar, MealSelector, PlanForm } from '@/components/plan'
import type { MealPlan, Recipe } from '@/db/schemas'
import dayjs from 'dayjs'

const { t } = useI18n()
const router = useRouter()
const planStore = usePlanStore()
const recipeStore = useRecipeStore()
const shoppingStore = useShoppingStore()

const plans = ref<MealPlan[]>([])
const currentPlan = ref<MealPlan | null>(null)
const recipes = ref<Recipe[]>([])
const isLoading = ref(false)

const showPlanForm = ref(false)
const editingPlan = ref<MealPlan | null>(null)

const showMealSelector = ref(false)
const selectedDate = ref<Date>(new Date())
const selectedMealType = ref<'breakfast' | 'lunch' | 'dinner'>('breakfast')

const showDeleteConfirm = ref(false)
const planToDelete = ref<MealPlan | null>(null)

const planDetails = ref<any[]>([])

onMounted(async () => {
  isLoading.value = true
  await Promise.all([
    planStore.fetchPlans(),
    recipeStore.fetchRecipes()
  ])
  plans.value = planStore.plans
  recipes.value = recipeStore.recipes
  
  if (plans.value.length > 0) {
    await selectPlan(plans.value[0])
  }
  isLoading.value = false
})

function formatDate(date: Date | string): string {
  return dayjs(date).format('MM/DD')
}

function goToHome() {
  router.push('/')
}

async function selectPlan(plan: MealPlan) {
  currentPlan.value = plan
  await planStore.fetchPlan(plan.id)
  planDetails.value = planStore.planDetails
}

function editPlan(plan: MealPlan) {
  editingPlan.value = plan
  showPlanForm.value = true
}

function closePlanForm() {
  showPlanForm.value = false
  editingPlan.value = null
}

async function handlePlanSubmit(data: Omit<MealPlan, 'id' | 'createdAt' | 'updatedAt'>) {
  if (editingPlan.value) {
    await planStore.updatePlan(editingPlan.value.id, data)
  } else {
    const newPlan = await planStore.createPlan(data)
    if (newPlan) {
      plans.value = planStore.plans
      await selectPlan(newPlan)
    }
  }
  closePlanForm()
}

function confirmDelete(plan: MealPlan) {
  planToDelete.value = plan
  showDeleteConfirm.value = true
}

async function deletePlanConfirmed() {
  if (planToDelete.value) {
    await planStore.deletePlan(planToDelete.value.id)
    plans.value = planStore.plans
    if (currentPlan.value?.id === planToDelete.value.id) {
      currentPlan.value = plans.value.length > 0 ? plans.value[0] : null
      if (currentPlan.value) {
        await selectPlan(currentPlan.value)
      } else {
        planDetails.value = []
      }
    }
  }
  showDeleteConfirm.value = false
  planToDelete.value = null
}

function handleAddMeal(payload: { date: Date; mealType: 'breakfast' | 'lunch' | 'dinner' }) {
  selectedDate.value = payload.date
  selectedMealType.value = payload.mealType
  showMealSelector.value = true
}

function closeMealSelector() {
  showMealSelector.value = false
}

async function handleMealSelect(payload: { recipeId: string; date: Date; mealType: string }) {
  if (!currentPlan.value) return
  
  await planStore.addMealToPlan({
    planId: currentPlan.value.id,
    date: payload.date,
    mealType: payload.mealType as 'breakfast' | 'lunch' | 'dinner',
    recipeId: payload.recipeId
  })
  planDetails.value = planStore.planDetails
}

async function handleRemoveMeal(detailId: string) {
  await planStore.removeMealFromPlan(detailId)
  planDetails.value = planStore.planDetails
}

function handleSelectMeal(detail: any) {
  router.push(`/recipes/${detail.recipeId}`)
}

async function generateShoppingList() {
  if (!currentPlan.value) return
  
  await shoppingStore.generateFromPlan(currentPlan.value.id)
  router.push('/shopping')
}
</script>

<style scoped>
.plan-view {
  padding: 24px;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.plan-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.plan-header h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
}

.loading-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.empty-hint {
  color: #999;
  margin-bottom: 24px;
}

.plan-content {
  flex: 1;
  display: flex;
  gap: 24px;
  overflow: hidden;
}

.plan-sidebar {
  width: 280px;
  flex-shrink: 0;
}

.plan-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.plan-item {
  padding: 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.plan-item:hover {
  border-color: #4CAF50;
}

.plan-item.active {
  border-color: #4CAF50;
  background: #f8fff8;
}

.plan-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 8px;
}

.plan-name {
  font-weight: 600;
  font-size: 14px;
}

.plan-dates {
  font-size: 12px;
  color: #666;
}

.plan-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  padding: 4px 8px;
  border: none;
  background: #f5f5f5;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
}

.action-btn:hover {
  background: #eee;
}

.action-btn.delete {
  color: #f44336;
}

.plan-main {
  flex: 1;
  overflow: auto;
}

.plan-toolbar {
  margin-bottom: 16px;
}

.select-plan-hint {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 300px;
  color: #999;
}

.delete-confirm {
  text-align: center;
  padding: 16px;
}

.warning {
  color: #f44336;
  font-size: 14px;
  margin-top: 8px;
}

.confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
