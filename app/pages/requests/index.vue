<script setup lang="ts">
import { Plus, RefreshCw, WifiOff } from 'lucide-vue-next'
import AppButton from '~/components/ui/AppButton.vue'
import StatCard from '~/components/dashboard/StatCard.vue'
import RequestsList from '~/components/requests/RequestsList.vue'
import RequestsFilters from '~/components/requests/RequestsFilters.vue'
import { apiErrorMessage } from '~/utils/api'
import { PRIORITY_ORDER, STATUS_ORDER } from '~/utils/constants'
import type { PriorityFilter, RequestFilters, SortMode, StatusFilter } from '~/utils/types'
import { useCategories, useCustomers, useRequestList, useUsers } from '~/composables/useRequests'
import { useDebounce } from '~/composables/useDebounce'

/**
 * Заявки — по макету Figma 1.04 «Все заявки».
 *
 * Этап 2: данные приходят с GET /api/requests через useFetch; состояние
 * поиска/фильтрации/сортировки/пагинации живёт в query-параметрах URL —
 * прямая ссылка с параметрами полностью восстанавливает страницу.
 * Поиск отправляется с debounce 400 мс (не на каждый символ).
 */

const route = useRoute()
const router = useRouter()

/* ---------- Чтение состояния из URL (источник истины) ---------- */

const SORT_MODES: SortMode[] = ['newest', 'oldest', 'deadline', 'priority']
const STATUS_FILTERS: StatusFilter[] = [...STATUS_ORDER, 'all']
const PRIORITY_FILTERS: PriorityFilter[] = [...PRIORITY_ORDER, 'all']

interface UrlState {
  q: string
  status: StatusFilter
  priority: PriorityFilter
  assignee: string
  client: string
  category: string
  sort: SortMode
  page: number
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function asEnum<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : fallback
}

function asPositiveInt(value: unknown, fallback: number): number {
  const parsed = typeof value === 'string' ? Number.parseInt(value, 10) : Number.NaN
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : fallback
}

function readUrlState(): UrlState {
  const query = route.query
  return {
    q: asString(query.q),
    status: asEnum(query.status, STATUS_FILTERS, 'all'),
    priority: asEnum(query.priority, PRIORITY_FILTERS, 'all'),
    assignee: asString(query.assignee) || 'all',
    client: asString(query.client) || 'all',
    category: asString(query.category) || 'all',
    sort: asEnum(query.sort, SORT_MODES, 'newest'),
    page: asPositiveInt(query.page, 1),
  }
}

const urlState = computed<UrlState>(readUrlState)

const filters = computed<RequestFilters>(() => ({
  status: urlState.value.status,
  priority: urlState.value.priority,
  assignee: urlState.value.assignee,
  client: urlState.value.client,
  category: urlState.value.category,
  sort: urlState.value.sort,
}))

/* ---------- Запись состояния в URL ---------- */

/** Значения по умолчанию в URL не пишем — ссылки остаются читаемыми */
function syncUrl(patch: Partial<UrlState>) {
  const next = { ...urlState.value, ...patch }
  if (!('page' in patch)) next.page = 1
  const query: Record<string, string> = {}
  if (next.q) query.q = next.q
  if (next.status !== 'all') query.status = next.status
  if (next.priority !== 'all') query.priority = next.priority
  if (next.assignee !== 'all') query.assignee = next.assignee
  if (next.client !== 'all') query.client = next.client
  if (next.category !== 'all') query.category = next.category
  if (next.sort !== 'newest') query.sort = next.sort
  if (next.page > 1) query.page = String(next.page)
  router.replace({ query })
}

/* ---------- Поиск с debounce ---------- */

const SEARCH_DEBOUNCE_MS = 400

const searchInput = ref(urlState.value.q)
const debouncedSearch = useDebounce(searchInput, SEARCH_DEBOUNCE_MS)

/** Ввод → (debounce) → URL → запрос к API */
watch(debouncedSearch, (value) => {
  if (value !== urlState.value.q) syncUrl({ q: value })
})

/** Изменение URL «снаружи» (назад/вперёд, прямая ссылка) → поле ввода */
watch(
  () => urlState.value.q,
  (q) => {
    if (q !== searchInput.value) searchInput.value = q
  },
)

function onFiltersUpdate(next: RequestFilters) {
  syncUrl({
    status: next.status,
    priority: next.priority,
    assignee: next.assignee,
    client: next.client,
    category: next.category,
    sort: next.sort,
  })
}

function goToPage(page: number) {
  syncUrl({ page })
}

function resetFilters() {
  searchInput.value = ''
  syncUrl({ q: '', status: 'all', priority: 'all', assignee: 'all', client: 'all', category: 'all', sort: 'newest' })
}

/* ---------- Демо-режим сбоя сервера (429 / 500) ---------- */

type SimulateMode = 'off' | '429' | '500'
const SIMULATE_ORDER: SimulateMode[] = ['off', '429', '500']
const simulate = ref<SimulateMode>('off')

const simulateLabel = computed(
  () =>
    ({
      off: 'выкл',
      '429': '429',
      '500': '500',
    })[simulate.value],
)

function cycleSimulate() {
  const next = SIMULATE_ORDER.indexOf(simulate.value) + 1
  simulate.value = SIMULATE_ORDER[next % SIMULATE_ORDER.length] ?? 'off'
}

/* ---------- Данные: GET /api/requests (реактивные параметры) ---------- */

const listParams = computed(() => {
  const s = urlState.value
  const params: Record<string, string | number> = { sort: s.sort, page: s.page }
  if (s.q) params.q = s.q
  if (s.status !== 'all') params.status = s.status
  if (s.priority !== 'all') params.priority = s.priority
  if (s.assignee !== 'all') params.assignee = s.assignee
  if (s.client !== 'all') params.client = s.client
  if (s.category !== 'all') params.category = s.category
  if (simulate.value !== 'off') params.simulate = simulate.value
  return params
})

const { result, loading, error, refresh } = useRequestList(listParams)

/* Справочники для фильтров: GET /api/users, /api/customers, /api/categories */
const { users } = useUsers()
const { customers } = useCustomers()
const { categories } = useCategories()

/* ---------- Производное состояние ---------- */

const stats = computed(() => result.value.stats)
const items = computed(() => result.value.items)
const totalPages = computed(() => result.value.totalPages)
const currentPage = computed(() => result.value.page)
const total = computed(() => result.value.total)

const rangeLabel = computed(() => {
  if (!total.value) return 'Показано 0 из 0'
  const from = (currentPage.value - 1) * result.value.pageSize + 1
  const to = Math.min(currentPage.value * result.value.pageSize, total.value)
  return `Показано ${from}–${to} из ${total.value}`
})

/** Активны ли «результато-влияющие» фильтры (для текста empty state) */
const hasActiveFilters = computed(() => {
  const s = urlState.value
  return Boolean(
    s.q || s.status !== 'all' || s.priority !== 'all' || s.assignee !== 'all' || s.client !== 'all' || s.category !== 'all',
  )
})

const emptyTitle = computed(() => (hasActiveFilters.value ? 'Ничего не найдено' : 'Заявок пока нет'))
const emptyDescription = computed(
  () =>
    hasActiveFilters.value
      ? 'По заданным условиям заявок нет. Измените фильтры или сбросьте их.'
      : 'Новые обращения появятся здесь, как только поступят.',
)

const errorMessage = computed(() => (error.value ? apiErrorMessage(error.value) : ''))

useHead(() => ({ title: 'Заявки · WorkFlow' }))
</script>

<template>
  <div class="flex flex-col gap-6">
    <header class="flex flex-col gap-1">
      <h1 class="text-2xl leading-9 font-bold text-wf-text">Рабочий день под контролем</h1>
      <p class="text-sm leading-5 text-wf-text-muted" aria-live="polite">
        <template v-if="loading">Загружаем заявки…</template>
        <template v-else-if="error">Данные недоступны</template>
        <template v-else>Заявки, которые требуют вашего внимания</template>
      </p>
    </header>

    <template v-if="!error">
      <!-- Показатели (агрегированная статистика из API) -->
      <section class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Ключевые показатели">
        <StatCard label="Новые заявки" :value="stats.new" hint="Ожидают назначения" />
        <StatCard label="В работе" :value="stats.inProgress" hint="Назначены исполнителям" />
        <StatCard label="Ожидают ответа" :value="stats.pending" hint="Нужна информация" />
        <StatCard label="Решены" :value="stats.done" hint="За эту неделю" />
      </section>

      <!-- Заголовок секции + кнопка «Создать заявку» -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-xl leading-7 font-semibold text-wf-text">Заявки</h2>
        <div class="flex flex-wrap items-center gap-2">
          <!-- Демо-переключатель сбоя сервера: выкл → 429 → 500 → выкл -->
          <button
            type="button"
            :aria-pressed="simulate !== 'off'"
            class="inline-flex cursor-pointer items-center gap-1.5 rounded border px-3 py-2 text-xs font-medium transition duration-150 focus-visible:outline-none"
            :class="
              simulate !== 'off'
                ? 'border-priority-critical/50 bg-status-work/30 text-priority-critical'
                : 'border-wf-border bg-wf-surface text-wf-text-muted hover:bg-wf-surface-2 hover:text-wf-text'
            "
            :title="
              simulate === 'off'
                ? 'Включить демо-режим: следующая загрузка вернёт HTTP 429'
                : `Демо-режим активен (HTTP ${simulate}). Ещё одно нажатие${simulate === '500' ? ' выключит его' : ' переключит на ' + (simulate === '429' ? '500' : 'выкл')}`
            "
            @click="cycleSimulate"
          >
            <WifiOff class="size-4" aria-hidden="true" />
            Сбой сервера: {{ simulateLabel }}
          </button>

          <AppButton disabled title="Создание заявок появится на следующем этапе, после записи в backend">
            <Plus class="size-4" aria-hidden="true" />
            Создать заявку
          </AppButton>
        </div>
      </div>

      <!-- Фильтры: поиск (debounce), статус, приоритет, исполнитель, клиент, категория, сортировка -->
      <section class="wf-card p-4" aria-label="Фильтры заявок">
        <RequestsFilters
          :query="filters"
          :search="searchInput"
          :assignee-options="users"
          :customer-options="customers"
          :category-options="categories"
          @update:query="onFiltersUpdate"
          @update:search="searchInput = $event"
        />
      </section>

      <!-- Список / скелетоны / пустой результат -->
      <RequestsList :requests="items" :loading="loading" :empty-title="emptyTitle" :empty-description="emptyDescription">
        <template #empty-action>
          <AppButton v-if="hasActiveFilters" variant="secondary" size="sm" @click="resetFilters">
            Сбросить фильтры
          </AppButton>
        </template>
      </RequestsList>

      <!-- Пагинация (страница — тоже query-параметр) -->
      <nav
        v-if="!loading && total"
        class="flex flex-wrap items-center justify-between gap-3"
        aria-label="Пагинация списка заявок"
      >
        <p class="text-xs font-medium text-wf-text-muted">{{ rangeLabel }}</p>
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="cursor-pointer rounded border border-wf-border-strong bg-wf-surface px-3 py-1.5 text-sm font-medium text-wf-text transition hover:bg-wf-surface-2 disabled:cursor-not-allowed disabled:opacity-45"
            :disabled="currentPage <= 1"
            :aria-label="`Предыдущая страница (из ${totalPages})`"
            @click="goToPage(currentPage - 1)"
          >
            ←
          </button>
          <button
            v-for="p in totalPages"
            :key="p"
            type="button"
            class="size-8 cursor-pointer rounded border text-sm font-medium transition disabled:cursor-not-allowed"
            :class="
              p === currentPage
                ? 'wf-action-gradient border-transparent text-white'
                : 'border-wf-border-strong bg-wf-surface text-wf-text hover:bg-wf-surface-2'
            "
            :aria-current="p === currentPage ? 'page' : undefined"
            @click="goToPage(p)"
          >
            {{ p }}
          </button>
          <button
            type="button"
            class="cursor-pointer rounded border border-wf-border-strong bg-wf-surface px-3 py-1.5 text-sm font-medium text-wf-text transition hover:bg-wf-surface-2 disabled:cursor-not-allowed disabled:opacity-45"
            :disabled="currentPage >= totalPages"
            :aria-label="`Следующая страница (из ${totalPages})`"
            @click="goToPage(currentPage + 1)"
          >
            →
          </button>
        </div>
      </nav>
    </template>

    <!-- Ошибка загрузки (в т.ч. демо-режим HTTP 429 / 500) -->
    <div v-else class="wf-card flex flex-col items-center gap-4 px-6 py-16 text-center" role="alert">
      <span
        class="flex size-12 items-center justify-center rounded-full bg-status-work/40 text-priority-high"
        aria-hidden="true"
      >
        <WifiOff class="size-6" />
      </span>
      <div>
        <p class="font-semibold text-wf-text">Не удалось загрузить заявки</p>
        <p class="mx-auto mt-1 max-w-sm text-sm text-wf-text-muted">{{ errorMessage }}</p>
      </div>
      <div class="flex flex-wrap justify-center gap-2">
        <AppButton :loading="loading" @click="refresh()">
          <RefreshCw class="size-4" aria-hidden="true" />
          Загрузить ещё раз
        </AppButton>
        <AppButton v-if="simulate !== 'off'" variant="secondary" @click="simulate = 'off'">
          Выключить демо-режим
        </AppButton>
      </div>
      <p class="text-xs text-wf-text-muted">
        Демо-режим показывает, как интерфейс ведёт себя при HTTP 429 и 500.
        Текущее состояние:
        <button
          type="button"
          class="cursor-pointer font-medium text-wf-link underline underline-offset-2"
          @click="cycleSimulate"
        >
          {{ simulateLabel }}
        </button>
      </p>
    </div>
  </div>
</template>
