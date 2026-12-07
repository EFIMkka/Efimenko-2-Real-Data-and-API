/** Статусы заявки — как в дизайн-системе Figma WorkFlow */
export type RequestStatus = 'new' | 'assigned' | 'in_progress' | 'pending' | 'done' | 'closed'

/** Приоритеты заявки */
export type RequestPriority = 'low' | 'normal' | 'high' | 'critical'

/** Значения фильтра «Статус» (все + конкретный статус) */
export type StatusFilter = RequestStatus | 'all'

/** Значения фильтра «Приоритет» (все + конкретный приоритет) */
export type PriorityFilter = RequestPriority | 'all'

/** Значения фильтра «Исполнитель» ('all' | 'unassigned' | имя исполнителя) */
export type AssigneeFilter = 'all' | 'unassigned' | string

/** Значения фильтров справочников ('all' | имя из справочника) */
export type ClientFilter = 'all' | string
export type CategoryFilter = 'all' | string

/** Режим сортировки списка заявок */
export type SortMode = 'newest' | 'oldest' | 'deadline' | 'priority'

/** Элемент справочника { id, name } (пользователи, клиенты, категории) */
export interface RefOption {
  id: string
  name: string
}

/** Фильтры списка заявок (поиск синхронизируется отдельно, с debounce) */
export interface RequestFilters {
  status: StatusFilter
  priority: PriorityFilter
  assignee: AssigneeFilter
  client: ClientFilter
  category: CategoryFilter
  sort: SortMode
}

/** Агрегированные показатели списка заявок (приходят из API) */
export interface RequestListStats {
  new: number
  inProgress: number
  pending: number
  done: number
}

/** Доменный результат GET /api/requests — после преобразования DTO */
export interface RequestListResult {
  items: WorkRequest[]
  total: number
  page: number
  pageSize: number
  totalPages: number
  stats: RequestListStats
}

/** Событие timeline жизненного цикла заявки */
export interface TimelineEvent {
  id: string
  type: 'created' | 'assigned' | 'status' | 'comment' | 'closed' | 'sla'
  title: string
  description?: string
  actor: string
  at: string
}

/** Комментарий к заявке */
export interface RequestComment {
  id: string
  author: string
  role: string
  text: string
  at: string
  own?: boolean
}

/** Заявка */
export interface WorkRequest {
  /** Номер вида «REQ-1042» (в интерфейсе отображается как «#1042») */
  id: string
  title: string
  /** Необязательное поле: может отсутствовать в записи API */
  description: string | null
  status: RequestStatus
  priority: RequestPriority
  category: string
  /** Клиент-организация, например АО «Вектор» */
  client: string
  author: string
  assignee: string | null
  createdAt: string
  updatedAt: string
  /** Необязательное поле: может отсутствовать в записи API */
  deadline: string | null
  timeline: TimelineEvent[]
  comments: RequestComment[]
}

/** Пользователь приложения */
export interface AppUser {
  name: string
  email: string
  role: string
  initials: string
}
