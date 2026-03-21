<template>
  <Modal
    :model-value="modelValue"
    :title="isEdit ? t('plan.edit') : t('plan.create')"
    :size="size"
    @close="$emit('close')"
  >
    <div class="plan-form">
      <FormItem
        :label="t('plan.planName')"
        required
      >
        <Input
          v-model="formData.name"
          :placeholder="t('plan.planNamePlaceholder')"
        />
      </FormItem>
      
      <FormItem :label="t('plan.description')">
        <Textarea
          v-model="formData.description"
          :placeholder="t('plan.descriptionPlaceholder')"
          :rows="3"
        />
      </FormItem>
      
      <FormItem
        :label="t('plan.week')"
        required
      >
        <Input
          v-model="formData.week"
          type="week"
          @update:model-value="handleWeekChange"
        />
      </FormItem>
      
      <div class="form-actions">
        <Button
          variant="secondary"
          @click="$emit('close')"
        >
          {{ t('common.cancel') }}
        </Button>
        <Button
          variant="primary"
          :disabled="!isValid"
          @click="handleSubmit"
        >
          {{ t('common.save') }}
        </Button>
      </div>
    </div>
  </Modal>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import dayjs from 'dayjs'
import weekOfYear from 'dayjs/plugin/weekOfYear'
import isoWeek from 'dayjs/plugin/isoWeek'
import Modal from '@/components/common/Modal.vue'
import FormItem from '@/components/common/FormItem.vue'
import Input from '@/components/common/Input.vue'
import Textarea from '@/components/common/Textarea.vue'
import Button from '@/components/common/Button.vue'
import type { MealPlan } from '@/db/schemas'

interface Props {
  modelValue: boolean
  plan?: MealPlan | null
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

const props = withDefaults(defineProps<Props>(), {
  size: 'lg'
})

const emit = defineEmits<{
  close: []
  submit: [data: Omit<MealPlan, 'id' | 'createdAt' | 'updatedAt'>]
}>()

const { t } = useI18n()

dayjs.extend(weekOfYear)
dayjs.extend(isoWeek)

function formatWeekNumber(date: dayjs.Dayjs): string {
  const year = date.year()
  const jan4 = dayjs(`${year}-01-04`)
  const dayOfWeek = jan4.day()
  const daysToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
  const firstMonday = jan4.add(daysToMonday, 'day')
  const week = date.diff(firstMonday, 'week') + 1
  return `${year}-W${week.toString().padStart(2, '0')}`
}

function getWeekDates(year: number, week: number): { start: dayjs.Dayjs; end: dayjs.Dayjs } {
  const jan4 = dayjs(`${year}-01-04`)
  const dayOfWeek = jan4.day()
  const daysToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
  const firstMonday = jan4.add(daysToMonday, 'day')
  const start = firstMonday.add(week - 1, 'week')
  const end = start.add(6, 'day')
  return { start, end }
}

const formData = ref({
  name: '',
  description: '',
  week: '',
  startDate: '',
  endDate: '',
  isTemplate: false
})

const isEdit = computed(() => !!props.plan)

const isValid = computed(() => {
  return (
    formData.value.name.trim() !== '' &&
    formData.value.startDate !== '' &&
    formData.value.startDate !== null &&
    formData.value.endDate !== '' &&
    formData.value.endDate !== null
  )
})

function handleWeekChange(weekValue: string | number) {
  if (weekValue && typeof weekValue === 'string') {
    const parts = weekValue.split('-W')
    if (parts.length === 2) {
      const year = parseInt(parts[0])
      const week = parseInt(parts[1])
      const { start, end } = getWeekDates(year, week)
      formData.value.startDate = start.format('YYYY-MM-DD')
      formData.value.endDate = end.format('YYYY-MM-DD')
    }
  } else if (!weekValue) {
    formData.value.startDate = ''
    formData.value.endDate = ''
  }
}

watch(
  () => [props.modelValue, props.plan] as const,
  ([newVal, plan]) => {
    if (newVal) {
      if (plan) {
        const startDate = dayjs(plan.startDate)
        const weekNum = formatWeekNumber(startDate)
        formData.value = {
          name: plan.name,
          description: plan.description || '',
          week: weekNum,
          startDate: startDate.format('YYYY-MM-DD'),
          endDate: dayjs(plan.endDate).format('YYYY-MM-DD'),
          isTemplate: plan.isTemplate
        }
      } else {
        const today = dayjs()
        const weekNum = formatWeekNumber(today)
        formData.value = {
          name: '',
          description: '',
          week: weekNum,
          startDate: today.startOf('week').format('YYYY-MM-DD'),
          endDate: today.endOf('week').format('YYYY-MM-DD'),
          isTemplate: false
        }
      }
    }
  }
)

function handleSubmit() {
  if (!isValid.value) return

  let startDate = formData.value.startDate
  let endDate = formData.value.endDate
  
  if (!startDate && formData.value.week) {
    const parts = formData.value.week.split('-W')
    if (parts.length === 2) {
      const year = parseInt(parts[0])
      const week = parseInt(parts[1])
      const { start, end } = getWeekDates(year, week)
      startDate = start.format('YYYY-MM-DD')
      endDate = end.format('YYYY-MM-DD')
    }
  }
  
  const [startYear, startMonth, startDay] = startDate.split('-').map(Number)
  const [endYear, endMonth, endDay] = endDate.split('-').map(Number)
  
  emit('submit', {
    name: formData.value.name.trim(),
    description: formData.value.description.trim() || undefined,
    startDate: new Date(startYear, startMonth - 1, startDay),
    endDate: new Date(endYear, endMonth - 1, endDay),
    isTemplate: formData.value.isTemplate
  })
}
</script>

<style scoped>
.plan-form {
  width: 100%;
  min-width: 0;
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
  padding-top: 16px;
  border-top: 1px solid #eee;
}
</style>
