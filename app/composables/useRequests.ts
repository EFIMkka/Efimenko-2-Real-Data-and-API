import { computed, type ComputedRef } from 'vue'
import { PRIORITY_WEIGHT, STATUS_META } from '~/utils/constants'
import { DEMO_CATEGORIES, DEMO_CUSTOMERS, DEMO_REQUESTS, DEMO_USERS } from '~/utils/mock-data'
import type { RefOption, RequestListResult, RequestListStats, RequestStatus, WorkRequest } from '~/utils/types'

/** Параметры списка заявок, которые страница собирает из URL. */
export type RequestListParams = Record<string, string | number>

function cloneRequest(request: WorkRequest): WorkRequest {
  return {
    ...request,
    timeline: request.timeline.map((event) => ({ ...event })),
    comments: request.comments.map((comment) => ({ ...comment })),
  }
}

function useRequestStore() {
  return useState<WorkRequest[]>('workflow:requests', () => DEMO_REQUESTS.map(cloneRequest))
}

function readPositiveNumber(value: string | number | undefined, fallback: number): number {
  const parsed = typeof value === 'number' ? value : Number.parseInt(value ?? '', 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

function computeStats(requests: WorkRequest[]): RequestListStats {
  return requests.reduce<RequestListStats>(
    (stats, request) => {
      if (request.status === 'new') stats.new += 1
      if (request.status === 'assigned' || request.status === 'in_progress') stats.inProgress += 1
      if (request.status === 'pending') stats.pending += 1
      if (request.status === 'done') stats.done += 1
      return stats
    },
    { new: 0, inProgress: 0, pending: 0, done: 0 },
  )
}

function sortRequests(requests: WorkRequest[], sort: string): WorkRequest[] {
  const sorted = [...requests]
  switch (sort) {
    case 'oldest':
      return sorted.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    case 'deadline':
      return sorted.sort((a, b) => {
        if (!a.deadline) return b.deadline ? 1 : 0
        if (!b.deadline) return -1
        return a.deadline.localeCompare(b.deadline)
      })
    case 'priority':
      return sorted.sort((a, b) => PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority])
    case 'newest':
    default:
      return sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }
}

function simulatedError(mode: string | number | undefined): { statusCode: number } | null {
  return mode === '429' || mode === '500' ? { statusCode: Number(mode) } : null
}

/**
 * Список заявок из локального демо-хранилища. Поиск, фильтрация, сортировка
 * и пагинация выполняются на клиенте, поэтому сервер API не нужен.
 */
export function useRequestList(params: ComputedRef<RequestListParams>) {
  const requests = useRequestStore()

  const result = computed<RequestListResult>(() => {
    const query = params.value
    const search = String(query.q ?? '').trim().toLocaleLowerCase('ru')
    const status = String(query.status ?? '')
    const priority = String(query.priority ?? '')
    const assignee = String(query.assignee ?? '')
    const client = String(query.client ?? '')
    const category = String(query.category ?? '')

    let filtered = requests.value.filter((request) => {
      if (status && status !== 'all' && request.status !== status) return false
      if (priority && priority !== 'all' && request.priority !== priority) return false
      if (assignee === 'unassigned' && request.assignee !== null) return false
      if (assignee && assignee !== 'all' && assignee !== 'unassigned' && request.assignee !== assignee) return false
      if (client && client !== 'all' && request.client !== client) return false
      if (category && category !== 'all' && request.category !== category) return false
      if (
        search &&
        ![request.id, request.title, request.description ?? '', request.author, request.client]
          .join(' ')
          .toLocaleLowerCase('ru')
          .includes(search)
      ) {
        return false
      }
      return true
    })

    filtered = sortRequests(filtered, String(query.sort ?? 'newest'))
    const total = filtered.length
    const pageSize = readPositiveNumber(query.pageSize, 12)
    const totalPages = Math.max(1, Math.ceil(total / pageSize))
    const page = Math.min(readPositiveNumber(query.page, 1), totalPages)

    return {
      items: filtered.slice((page - 1) * pageSize, page * pageSize),
      total,
      page,
      pageSize,
      totalPages,
      stats: computeStats(requests.value),
    }
  })

  const error = computed(() => simulatedError(params.value.simulate))
  const loading = computed(() => false)
  const refresh = () => Promise.resolve()

  return { result, loading, error, refresh }
}

/** Карточка заявки из локального демо-хранилища. */
export function useRequestDetail(id: string) {
  const requests = useRequestStore()
  const request = computed(() => requests.value.find((item) => item.id === id) ?? null)
  const error = computed(() => (request.value ? null : { statusCode: 404 }))
  const loading = computed(() => false)
  const refresh = () => Promise.resolve()

  return { request, loading, error, refresh }
}

function useLocalOptions(options: RefOption[]) {
  return {
    options: computed(() => options),
    loading: computed(() => false),
  }
}

export function useUsers() {
  const { options, loading } = useLocalOptions(DEMO_USERS)
  return { users: options, loading }
}

export function useCustomers() {
  const { options, loading } = useLocalOptions(DEMO_CUSTOMERS)
  return { customers: options, loading }
}

export function useCategories() {
  const { options, loading } = useLocalOptions(DEMO_CATEGORIES)
  return { categories: options, loading }
}

/** Добавление комментария в текущую локальную сессию */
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

/** Смена статуса в текущей локальной сессии */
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

/** Назначение исполнителя в текущей локальной сессии */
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
