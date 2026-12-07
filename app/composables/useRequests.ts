import { computed, type ComputedRef } from 'vue'
import type { ApiCategoryDTO, ApiCustomerDTO, ApiRequestDTO, ApiRequestListResponseDTO, ApiUserDTO } from '#shared/types/api'
import { STATUS_META } from '~/utils/constants'
import {
  emptyRequestList,
  transformCategory,
  transformCustomer,
  transformListResponse,
  transformRequest,
  transformUser,
} from '~/utils/api'
import type { RefOption, RequestListResult, RequestStatus, WorkRequest } from '~/utils/types'

/**
 * Хранилище заявок на API (этап 2).
 *
 * Чтение — через useFetch/useAsyncData (GET /api/requests, /api/requests/:id,
 * /api/users, /api/customers, /api/categories). Параметры передаются реактивно,
 * поэтому смена query-параметров автоматически перезапрашивает данные.
 *
 * Преобразование DTO → доменная модель выполняется слоем utils/api
 * и здесь только подключается через transform.
 */

/** Параметры запроса списка (уже валидированы страницей: URL — источник истины) */
export type RequestListParams = Record<string, string | number>

/**
 * Список заявок: useAsyncData + $fetch c реактивными параметрами.
 * params — ComputedRef, обычно собранный из route.query; при изменении
 * (watch) данные перезапрашиваются автоматически (skeleton loading на время запроса).
 * DTO → доменная модель: transform (слой utils/api).
 */
export function useRequestList(params: ComputedRef<RequestListParams>) {
  const { data, status, error, refresh } = useAsyncData<ApiRequestListResponseDTO, unknown, RequestListResult>(
    'requests:list',
    () => $fetch<ApiRequestListResponseDTO>('/api/requests', { params: params.value }),
    {
      transform: transformListResponse,
      default: () => emptyRequestList(),
      watch: [params],
    },
  )

  const loading = computed(() => status.value === 'pending')
  /** До завершения первой загрузки — пустой результат (без undefined на уровне типов) */
  const result = computed<RequestListResult>(() => data.value ?? emptyRequestList())

  return { result, loading, error, refresh }
}

/** Карточка заявки: GET /api/requests/:id через useAsyncData + $fetch */
export function useRequestDetail(id: string) {
  const { data, status, error, refresh } = useAsyncData<ApiRequestDTO, unknown, WorkRequest | null>(
    `request:${id}`,
    () => $fetch<ApiRequestDTO>(`/api/requests/${id}`),
    {
      transform: transformRequest,
      default: () => null,
    },
  )

  const loading = computed(() => status.value === 'pending')
  const request = computed<WorkRequest | null>(() => data.value ?? null)

  return { request, loading, error, refresh }
}

/* ---------- Справочники (опции фильтров и селектов) ---------- */

/** GET /api/users → список { id, name } */
export function useUsers() {
  const { data, status, error, refresh } = useAsyncData<ApiUserDTO[], unknown, RefOption[]>(
    'users',
    () => $fetch<ApiUserDTO[]>('/api/users'),
    {
      transform: (dtos) => dtos.map(transformUser),
      default: () => [],
    },
  )
  const users = computed<RefOption[]>(() => data.value ?? [])
  return { users, loading: computed(() => status.value === 'pending'), error, refresh }
}

/** GET /api/customers → список { id, name } */
export function useCustomers() {
  const { data, status, error, refresh } = useAsyncData<ApiCustomerDTO[], unknown, RefOption[]>(
    'customers',
    () => $fetch<ApiCustomerDTO[]>('/api/customers'),
    {
      transform: (dtos) => dtos.map(transformCustomer),
      default: () => [],
    },
  )
  const customers = computed<RefOption[]>(() => data.value ?? [])
  return { customers, loading: computed(() => status.value === 'pending'), error, refresh }
}

/** GET /api/categories → список { id, name } */
export function useCategories() {
  const { data, status, error, refresh } = useAsyncData<ApiCategoryDTO[], unknown, RefOption[]>(
    'categories',
    () => $fetch<ApiCategoryDTO[]>('/api/categories'),
    {
      transform: (dtos) => dtos.map(transformCategory),
      default: () => [],
    },
  )
  const categories = computed<RefOption[]>(() => data.value ?? [])
  return { categories, loading: computed(() => status.value === 'pending'), error, refresh }
}

/* ---------- Локальные изменения заявки (этап 2 — запись на сервере пока нет) ---------- */

/**
 * Мутации работают напрямую с доменной моделью, полученной из useFetch,
 * поэтому изменения переживают навигацию (данные живут в кэше Nuxt по ключу).
 */

/** Добавление комментария */
export function addComment(request: WorkRequest, text: string, author: string): void {
  const now = new Date().toISOString()
  request.comments.push({
    id: `c-${Date.now()}`,
    author,
    role: 'Оператор',
    text,
    at: now,
    own: true,
  })
  request.timeline.push({
    id: `t-${Date.now()}`,
    type: 'comment',
    title: 'Добавлен комментарий',
    description: text.length > 80 ? `${text.slice(0, 80)}…` : text,
    actor: author,
    at: now,
  })
  request.updatedAt = now
}

/** Смена статуса */
export function setStatus(request: WorkRequest, status: RequestStatus, actor: string): void {
  if (request.status === status) return
  const previous = request.status
  request.status = status
  const now = new Date().toISOString()
  request.updatedAt = now
  request.timeline.push({
    id: `t-${Date.now()}`,
    type: status === 'done' || status === 'closed' ? 'closed' : 'status',
    title:
      status === 'done'
        ? 'Заявка решена'
        : status === 'closed'
          ? 'Заявка закрыта'
          : `Статус изменён: ${STATUS_META[previous].label} → ${STATUS_META[status].label}`,
    actor,
    at: now,
  })
}

/** Назначение исполнителя */
export function setAssignee(request: WorkRequest, assignee: string, actor: string): void {
  if (request.assignee === assignee) return
  request.assignee = assignee
  const now = new Date().toISOString()
  request.updatedAt = now
  request.timeline.push({
    id: `t-${Date.now()}`,
    type: 'assigned',
    title: 'Назначен исполнитель',
    description: assignee,
    actor,
    at: now,
  })
}
