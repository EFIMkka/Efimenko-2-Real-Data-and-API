<script setup lang="ts">
import AppInput from '~/components/ui/AppInput.vue'
import AppSelect from '~/components/ui/AppSelect.vue'
import type { AssigneeFilter, CategoryFilter, ClientFilter, PriorityFilter, RefOption, RequestFilters, SortMode, StatusFilter } from '~/utils/types'
import { STATUS_ORDER, STATUS_META, PRIORITY_ORDER, PRIORITY_META } from '~/utils/constants'

/**
 * Фильтры заявок — по макету Figma: поиск, статус, приоритет, исполнитель,
 * клиент, категория и сортировка. Опции справочников приходят из API
 * (/api/users, /api/customers, /api/categories).
 *
 * Поиск и фильтры синхронизируются с URL на странице-родителе
 * (поиск — через debounce), сюда значения приходят props'ами.
 */
const props = defineProps<{
  query: RequestFilters
  /** Текст поиска (до debounce — мгновенный отклик поля ввода) */
  search: string
  assigneeOptions: RefOption[]
  customerOptions: RefOption[]
  categoryOptions: RefOption[]
}>()

const emit = defineEmits<{
  'update:query': [value: RequestFilters]
  'update:search': [value: string]
}>()

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'Все статусы' },
  ...STATUS_ORDER.map((s) => ({ value: s as StatusFilter, label: STATUS_META[s].label })),
]

const PRIORITY_OPTIONS: { value: PriorityFilter; label: string }[] = [
  { value: 'all', label: 'Все приоритеты' },
  ...PRIORITY_ORDER.map((p) => ({ value: p as PriorityFilter, label: PRIORITY_META[p].label })),
]

const ASSIGNEE_SELECT_OPTIONS = computed(() => [
  { value: 'all', label: 'Все исполнители' },
  { value: 'unassigned', label: 'Без исполнителя' },
  ...props.assigneeOptions.map((o) => ({ value: o.name, label: o.name })),
])

const CUSTOMER_SELECT_OPTIONS = computed(() => [
  { value: 'all', label: 'Все клиенты' },
  ...props.customerOptions.map((o) => ({ value: o.name, label: o.name })),
])

const CATEGORY_SELECT_OPTIONS = computed(() => [
  { value: 'all', label: 'Все категории' },
  ...props.categoryOptions.map((o) => ({ value: o.name, label: o.name })),
])

const SORT_OPTIONS: { value: SortMode; label: string }[] = [
  { value: 'newest', label: 'Сначала новые' },
  { value: 'oldest', label: 'Сначала старые' },
  { value: 'deadline', label: 'По сроку решения' },
  { value: 'priority', label: 'По приоритету' },
]

function patch(fields: Partial<RequestFilters>) {
  emit('update:query', { ...props.query, ...fields })
}
</script>

<template>
  <div class="flex flex-wrap items-end gap-3">
    <div class="min-w-[200px] flex-1 basis-56">
      <AppInput
        :model-value="search"
        label="Поиск"
        placeholder="Номер или название заявки"
        @update:model-value="$emit('update:search', $event)"
      />
    </div>

    <div class="w-[180px]">
      <AppSelect
        :model-value="query.status"
        label="Статус"
        :options="STATUS_OPTIONS"
        @update:model-value="patch({ status: $event as StatusFilter })"
      />
    </div>

    <div class="w-[180px]">
      <AppSelect
        :model-value="query.priority"
        label="Приоритет"
        :options="PRIORITY_OPTIONS"
        @update:model-value="patch({ priority: $event as PriorityFilter })"
      />
    </div>

    <div class="w-[200px]">
      <AppSelect
        :model-value="query.assignee"
        label="Исполнитель"
        :options="ASSIGNEE_SELECT_OPTIONS"
        @update:model-value="patch({ assignee: $event as AssigneeFilter })"
      />
    </div>

    <div class="w-[180px]">
      <AppSelect
        :model-value="query.client"
        label="Клиент"
        :options="CUSTOMER_SELECT_OPTIONS"
        @update:model-value="patch({ client: $event as ClientFilter })"
      />
    </div>

    <div class="w-[200px]">
      <AppSelect
        :model-value="query.category"
        label="Категория"
        :options="CATEGORY_SELECT_OPTIONS"
        @update:model-value="patch({ category: $event as CategoryFilter })"
      />
    </div>

    <div class="w-[200px]">
      <AppSelect
        :model-value="query.sort"
        label="Сортировка"
        :options="SORT_OPTIONS"
        @update:model-value="patch({ sort: $event as SortMode })"
      />
    </div>
  </div>
</template>
