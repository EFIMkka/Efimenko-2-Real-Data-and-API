/** Код статуса из ошибки useFetch ($fetch / H3Error / NuxtError). */
export function apiStatusCode(error: unknown): number | undefined {
  if (typeof error !== 'object' || error === null) return undefined

  const err = error as {
    statusCode?: unknown
    response?: { status?: unknown } | null
  }
  if (typeof err.statusCode === 'number') return err.statusCode
  if (typeof err.response?.status === 'number') return err.response.status
  return undefined
}

/** Человекочитаемое сообщение для ошибки API или демо-режима сбоя. */
export function apiErrorMessage(error: unknown): string {
  const code = apiStatusCode(error)
  const fallback = 'Не удалось загрузить данные. Попробуйте ещё раз.'

  if (typeof error === 'object' && error !== null) {
    const message = (error as { message?: unknown }).message
    if (code === undefined && typeof message === 'string' && message) return message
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
