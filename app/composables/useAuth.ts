import type { AppUser } from '~/utils/types'
import { DEMO_PASSWORD, DEMO_USER, MOCK_NOW } from '~/utils/mock-data'

/**
 * Mock-авторизация без backend.
 * Сессия хранится в cookie, поэтому переживает перезагрузку страницы
 * и ручной ввод адреса в строке браузера.
 *
 * Тестовый пользователь: 0000@mail.demo / demo1234
 */
export function useAuth() {
  // useCookie вместо useState: значение доступно и на SSR, и после полной перезагрузки
  const user = useCookie<AppUser | null>('wf_user', {
    default: () => null,
    maxAge: 60 * 60 * 24 * 7, // 7 дней
    sameSite: 'lax',
  })

  const isLoggedIn = computed(() => user.value !== null)

  /** Имитация запроса к серверу: валидация + задержка */
  async function login(email: string, password: string): Promise<{ ok: boolean; error?: string }> {
    await new Promise((resolve) => setTimeout(resolve, 900))

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, error: 'Введите корректный e-mail, например 0000@mail.demo' }
    }
    if (password.length < 6) {
      return { ok: false, error: 'Пароль должен содержать не менее 6 символов' }
    }
    if (email.trim().toLowerCase() !== DEMO_USER.email || password !== DEMO_PASSWORD) {
      return {
        ok: false,
        error: `Неверный e-mail или пароль. Тестовый доступ: ${DEMO_USER.email} / ${DEMO_PASSWORD}`,
      }
    }

    user.value = { ...DEMO_USER, email: DEMO_USER.email }
    return { ok: true }
  }

  function logout() {
    // Присвоение null удаляет cookie
    user.value = null
  }

  /** Имя текущего пользователя для подписей комментариев */
  const displayName = computed(() => user.value?.name ?? DEMO_USER.name)

  return { user, isLoggedIn, login, logout, displayName, now: MOCK_NOW }
}
