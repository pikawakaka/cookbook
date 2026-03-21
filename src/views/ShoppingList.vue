<template>
  <div class="shopping-list-view">
    <div class="shopping-header">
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
        <h1>{{ t('shopping.title') }}</h1>
      </div>
      <div class="header-actions">
        <Button
          variant="secondary"
          @click="showAddItem = true"
        >
          {{ t('shopping.addItem') }}
        </Button>
        <Button
          variant="secondary"
          @click="exportList"
        >
          {{ t('shopping.export') }}
        </Button>
        <Button
          variant="secondary"
          :disabled="checkedItems.length === 0"
          @click="clearChecked"
        >
          {{ t('shopping.clearChecked') }}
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
      v-else-if="items.length === 0"
      class="empty-state"
    >
      <div class="empty-icon">
        🛒
      </div>
      <p>{{ t('shopping.empty') }}</p>
      <Button
        variant="primary"
        @click="goToPlans"
      >
        {{ t('plan.generateShopping') }}
      </Button>
    </div>

    <div
      v-else
      class="shopping-content"
    >
      <div class="category-sections">
        <div
          v-for="(categoryItems, category) in itemsByCategory"
          :key="category"
          class="category-section"
        >
          <div class="category-header">
            <h3>{{ category }}</h3>
            <span class="item-count">{{ categoryItems.length }} {{ t('recipe.ingredients') }}</span>
          </div>
          <div class="items-list">
            <div
              v-for="item in categoryItems"
              :key="item.id"
              class="shopping-item"
              :class="{ checked: item.checked }"
            >
              <Checkbox
                :model-value="item.checked"
                @update:model-value="toggleItem(item.id)"
              />
              <div
                class="item-info"
                @click="toggleItem(item.id)"
              >
                <span class="item-name">{{ item.ingredient.name }}</span>
                <span class="item-amount">
                  {{ item.quantity }} {{ item.ingredient.unit }}
                </span>
              </div>
              <div class="item-actions">
                <button
                  class="edit-btn"
                  @click="editItem(item)"
                >
                  {{ t('common.edit') }}
                </button>
                <button
                  class="delete-btn"
                  @click="deleteItem(item.id)"
                >
                  {{ t('common.delete') }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <Modal
      :model-value="showAddItem"
      :title="t('shopping.addItem')"
      @close="closeAddItem"
    >
      <div class="add-item-form">
        <FormItem
          :label="t('recipe.ingredientName')"
          required
        >
          <Input
            v-model="newItem.name"
            :placeholder="t('recipe.ingredientName')"
          />
        </FormItem>
        <div class="form-row">
          <FormItem
            :label="t('recipe.amount')"
            required
          >
            <Input
              v-model.number="newItem.quantity"
              type="number"
              min="0"
            />
          </FormItem>
          <FormItem
            :label="t('common.minutes')"
            required
          >
            <Input
              v-model="newItem.unit"
              :placeholder="t('common.minutes')"
            />
          </FormItem>
        </div>
        <FormItem :label="t('category.name')">
          <Input
            v-model="newItem.category"
            :placeholder="t('category.name')"
          />
        </FormItem>
        <div class="form-actions">
          <Button
            variant="secondary"
            @click="closeAddItem"
          >
            {{ t('common.cancel') }}
          </Button>
          <Button
            variant="primary"
            :disabled="!isValidItem"
            @click="addItem"
          >
            {{ t('common.add') }}
          </Button>
        </div>
      </div>
    </Modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useShoppingStore } from '@/stores/shopping'
import Button from '@/components/common/Button.vue'
import Checkbox from '@/components/common/Checkbox.vue'
import Input from '@/components/common/Input.vue'
import FormItem from '@/components/common/FormItem.vue'
import Modal from '@/components/common/Modal.vue'
import Loading from '@/components/common/Loading.vue'
import type { ShoppingItem } from '@/db/schemas'
import { exportToText } from '@/utils/export'

const { t } = useI18n()
const router = useRouter()
const shoppingStore = useShoppingStore()

const items = computed(() => shoppingStore.items)
const isLoading = computed(() => shoppingStore.isLoading)

const showAddItem = ref(false)
const editingItem = ref<ShoppingItem | null>(null)

const newItem = ref({
  name: '',
  quantity: 1,
  unit: '',
  category: ''
})

const isValidItem = computed(() => {
  return newItem.value.name.trim() !== '' && newItem.value.quantity > 0
})

const checkedItems = computed(() => items.value.filter((item) => item.checked))

const itemsByCategory = computed(() => {
  const grouped: Record<string, ShoppingItem[]> = {}
  items.value.forEach((item) => {
    const category = item.ingredient.category || 'other'
    if (!grouped[category]) {
      grouped[category] = []
    }
    grouped[category].push(item)
  })
  return grouped
})

onMounted(async () => {
  await shoppingStore.fetchItems()
})

function toggleItem(id: string) {
  shoppingStore.toggleItemChecked(id)
}

function closeAddItem() {
  showAddItem.value = false
  editingItem.value = null
  newItem.value = {
    name: '',
    quantity: 1,
    unit: '',
    category: ''
  }
}

function editItem(item: ShoppingItem) {
  editingItem.value = item
  newItem.value = {
    name: item.ingredient.name,
    quantity: item.quantity,
    unit: item.ingredient.unit,
    category: item.ingredient.category || ''
  }
  showAddItem.value = true
}

async function addItem() {
  if (!isValidItem.value) return

  const itemData = {
    planId: '',
    ingredient: {
      name: newItem.value.name,
      amount: newItem.value.quantity,
      unit: newItem.value.unit,
      category: newItem.value.category || undefined
    },
    checked: false,
    quantity: newItem.value.quantity
  }

  if (editingItem.value) {
    await shoppingStore.updateItem(editingItem.value.id, itemData)
    const index = items.value.findIndex((i) => i.id === editingItem.value!.id)
    if (index !== -1) {
      items.value[index] = { ...items.value[index], ...itemData }
    }
  } else {
    const newItemResult = await shoppingStore.addItem(itemData)
    if (newItemResult) {
      items.value.push(newItemResult)
    }
  }

  closeAddItem()
}

async function deleteItem(id: string) {
  await shoppingStore.deleteItem(id)
}

async function clearChecked() {
  await shoppingStore.clearCheckedItems()
}

function goToPlans() {
  router.push('/plans')
}

function goToHome() {
  router.back()
}

function exportList() {
  let content = `${t('shopping.title')}\n`
  content += '='.repeat(20) + '\n\n'

  Object.entries(itemsByCategory.value).forEach(([category, categoryItems]) => {
    content += `${category}:\n`
    categoryItems.forEach((item) => {
      const checkMark = item.checked ? '[✓]' : '[ ]'
      content += `  ${checkMark} ${item.ingredient.name} - ${item.quantity} ${item.ingredient.unit}\n`
    })
    content += '\n'
  })

  exportToText(content, { filename: 'shopping-list' })
}
</script>

<style scoped>
.shopping-list-view {
  padding: 24px;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.shopping-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.shopping-header h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 12px;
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

.shopping-content {
  flex: 1;
  overflow: auto;
}

.category-sections {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.category-section {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.category-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: #f5f5f5;
  border-bottom: 1px solid #e0e0e0;
}

.category-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.item-count {
  font-size: 12px;
  color: #666;
}

.items-list {
  padding: 8px;
}

.shopping-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 4px;
  transition: background 0.2s;
}

.shopping-item:hover {
  background: #f8fff8;
}

.shopping-item.checked {
  opacity: 0.6;
}

.shopping-item.checked .item-name {
  text-decoration: line-through;
}

.item-info {
  flex: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
}

.item-name {
  font-weight: 500;
}

.item-amount {
  color: #666;
  font-size: 14px;
}

.item-actions {
  display: flex;
  gap: 8px;
}

.edit-btn,
.delete-btn {
  padding: 4px 8px;
  border: none;
  background: #f5f5f5;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
}

.edit-btn:hover {
  background: #eee;
}

.delete-btn {
  color: #f44336;
}

.delete-btn:hover {
  background: #ffebee;
}

.add-item-form {
  width: 400px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}
</style>
