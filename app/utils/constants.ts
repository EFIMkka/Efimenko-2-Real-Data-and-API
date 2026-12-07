import type { RequestPriority, RequestStatus } from './types'

/**
 * Метаданные статусов — цвета бейджей из дизайн-системы Figma
 * (Octagon / StatusBadge): пилюля с точкой.
 */
export const STATUS_META: Record<
  RequestStatus,
  { label: string; badgeClass: string; dotClass: string; textClass: string }
> = {
  new: {
    label: 'Новая',
    badgeClass: 'bg-status-new',
    dotClass: 'bg-status-new-dot',
    textClass: 'text-status-new-dot',
  },
  assigned: {
    label: 'Назначена',
    badgeClass: 'bg-status-assigned',
    dotClass: 'bg-status-assigned-dot',
    textClass: 'text-status-assigned-dot',
  },
  in_progress: {
    label: 'В работе',
    badgeClass: 'bg-status-work',
    dotClass: 'bg-status-work-dot',
    textClass: 'text-status-work-dot',
  },
  pending: {
    label: 'Ожидание',
    badgeClass: 'bg-status-pending',
    dotClass: 'bg-status-pending-dot',
    textClass: 'text-status-pending-dot',
  },
  done: {
    label: 'Решена',
    badgeClass: 'bg-status-done',
    dotClass: 'bg-status-done-dot',
    textClass: 'text-status-done-dot',
  },
  closed: {
    label: 'Закрыта',
    badgeClass: 'bg-status-closed',
    dotClass: 'bg-status-closed-dot',
    textClass: 'text-status-closed-dot',
  },
}

/**
 * Метаданные приоритетов — цвета из Figma (Octagon / PriorityBadge):
 * иконка + цветной текст.
 */
export const PRIORITY_META: Record<RequestPriority, { label: string; textClass: string }> = {
  low: { label: 'Низкий', textClass: 'text-priority-low' },
  normal: { label: 'Обычный', textClass: 'text-priority-normal' },
  high: { label: 'Высокий', textClass: 'text-priority-high' },
  critical: { label: 'Критический', textClass: 'text-priority-critical' },
}

export const STATUS_ORDER: RequestStatus[] = [
  'new',
  'assigned',
  'in_progress',
  'pending',
  'done',
  'closed',
]

/** Порядок сортировки приоритетов: критический — самый важный */
export const PRIORITY_WEIGHT: Record<RequestPriority, number> = {
  critical: 0,
  high: 1,
  normal: 2,
  low: 3,
}

export const PRIORITY_ORDER: RequestPriority[] = ['low', 'normal', 'high', 'critical']
