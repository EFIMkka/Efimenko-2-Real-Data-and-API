import type {
  ApiCategoryDTO,
  ApiCommentDTO,
  ApiCustomerDTO,
  ApiErrorDTO,
  ApiRefDTO,
  ApiRequestDTO,
  ApiRequestListResponseDTO,
  ApiTimelineEventDTO,
  ApiUserDTO,
} from '#shared/types/api'
import type {
  RefOption,
  RequestComment,
  RequestListResult,
  RequestListStats,
  TimelineEvent,
  WorkRequest,
} from '~/utils/types'

/**
 * Единственное место преобразования данных API → доменные модели.
 * Компоненты работают только с доменными типами из utils/types,
 * поэтому любое изменение контракта API фиксируется здесь, а не по компонентам.
 *
 * Все необязательные поля DTO нормализуются: отсутствующее поле
 * не ломает интерфейс (deadline/description → null, timeline/comments → []).
 */

/* ---------- Заявка ---------- */

export function transformRequest(dto: ApiRequestDTO): WorkRequest {
  return {
    id: dto.id,
    title: dto.title,
    description: dto.description ?? null,
    status: dto.status,
    priority: dto.priority,
    category: dto.category?.name ?? 'Без категории',
    client: dto.client?.name ?? 'Не указан',
    author: dto.author,
    assignee: dto.assignee?.name ?? null,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
    deadline: dto.deadline ?? null,
    timeline: (dto.timeline ?? []).map(transformTimelineEvent),
    comments: (dto.comments ?? []).map(transformComment),
  }
}

function transformTimelineEvent(dto: ApiTimelineEventDTO): TimelineEvent {
  return {
    id: dto.id,
    type: dto.type,
    title: dto.title,
    description: dto.description,
    actor: dto.actor,
    at: dto.at,
  }
}

function transformComment(dto: ApiCommentDTO): RequestComment {
  return {
    id: dto.id,
    author: dto.author,
    role: dto.role,
    text: dto.text,
    at: dto.at,
    own: dto.own,
  }
}

/* ---------- Список заявок ---------- */

export function transformListResponse(dto: ApiRequestListResponseDTO): RequestListResult {
  return {
    items: dto.items.map(transformRequest),
    total: dto.total,
    page: dto.page,
    pageSize: dto.pageSize,
    totalPages: dto.totalPages,
    stats: transformStats(dto.stats),
  }
}

function transformStats(dto: ApiRequestListResponseDTO['stats']): RequestListStats {
  return {
    new: dto.new,
    inProgress: dto.inProgress,
    pending: dto.pending,
    done: dto.done,
  }
}

/** Пустой результат по умолчанию (используется до первой загрузки) */
export function emptyRequestList(): RequestListResult {
  return {
    items: [],
    total: 0,
    page: 1,
    pageSize: 12,
    totalPages: 1,
    stats: { new: 0, inProgress: 0, pending: 0, done: 0 },
  }
}

/* ---------- Справочники ---------- */

export function transformRef(dto: ApiRefDTO): RefOption {
  return { id: dto.id, name: dto.name }
}

export function transformUser(dto: ApiUserDTO): RefOption {
  return { id: dto.id, name: dto.name }
}

export function transformCustomer(dto: ApiCustomerDTO): RefOption {
  return { id: dto.id, name: dto.name }
}

export function transformCategory(dto: ApiCategoryDTO): RefOption {
  return { id: dto.id, name: dto.name }
}

/* ---------- Обработка ошибок API ---------- */

/** Код статуса из ошибки useFetch ($fetch / H3Error / NuxtError) */
export function apiStatusCode(error: unknown): number | undefined {
  if (typeof error !== 'object' || error === null) return undefined
  const err = error as ApiErrorDTO & { response?: { status?: unknown } | null }
  if (typeof err.statusCode === 'number') return err.statusCode
  if (typeof err.response?.status === 'number') return err.response.status
  return undefined
}

/** Человекочитаемое сообщение об ошибке загрузки — единое место формулировок */
export function apiErrorMessage(error: unknown): string {
  const code = apiStatusCode(error)
  const fallback = 'Не удалось загрузить данные. Попробуйте ещё раз.'

  if (typeof error === 'object' && error !== null) {
    const err = error as ApiErrorDTO
    // Сообщение сервера (createError) используется как основа
    if (code === undefined && typeof err.message === 'string' && err.message) {
      return err.message
    }
  }

  switch (code) {
    case 429:
      return 'Слишком много запросов к сервису. Подождите несколько секунд и повторите попытку.'
    case 404:
      return 'Данные не найдены.'
    case undefined:
      return 'Нет соединения с сервером. Проверьте подключение к сети и попробуйте ещё раз.'
    default:
      return code >= 500
        ? 'Сервис временно недоступен. Мы уже разбираемся — повторите запрос через минуту.'
        : fallback
  }
}
