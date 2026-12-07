/** Дата в формате «28 ноя 2026» */
export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(iso))
}

/** Дата и время в формате «28 ноя 2026, 14:05» */
export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}

/** Склонение существительных: plural(5, 'заявка', 'заявки', 'заявок') */
export function plural(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few
  return many
}

/** Инициалы из ФИО: «Анна Смирнова» → «АС» */
export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}

/** Время «09:14» для записей timeline */
export function formatTime(iso: string): string {
  return new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso))
}

/** Дата и время в формате «1 декабря, 09:14» (как в макете Figma) */
export function formatDayTime(iso: string): string {
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}

/** Срок решения: «Сегодня, 13:14» / «5 декабря» (как в макете Figma) */
export function formatDeadline(iso: string, now: string): string {
  const date = new Date(iso)
  const nowDate = new Date(now)
  const time = new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit' }).format(date)
  const sameDay =
    date.getFullYear() === nowDate.getFullYear() &&
    date.getMonth() === nowDate.getMonth() &&
    date.getDate() === nowDate.getDate()
  if (sameDay) return `Сегодня, ${time}`
  const diffDays = Math.round((date.setHours(0, 0, 0, 0) - nowDate.setHours(0, 0, 0, 0)) / 86_400_000)
  if (diffDays === 1) return `Завтра, ${time}`
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' }).format(date)
}
