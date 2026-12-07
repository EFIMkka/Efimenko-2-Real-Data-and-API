import { useAuth } from '~/composables/useAuth'

/**
 * Глобальный маршрутный guard: без авторизации нельзя попасть
 * в защищённые разделы (dashboard, заявки, профиль) — редирект на /login.
 * Уже авторизованного пользователя с /login отправляем на /dashboard.
 */
const PROTECTED_PREFIXES = ['/dashboard', '/requests', '/profile']

export default defineNuxtRouteMiddleware((to) => {
  const { isLoggedIn } = useAuth()

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => to.path === prefix || to.path.startsWith(`${prefix}/`),
  )

  if (isProtected && !isLoggedIn.value) {
    return navigateTo('/login', { replace: true })
  }

  if (to.path === '/login' && isLoggedIn.value) {
    return navigateTo('/dashboard', { replace: true })
  }
})
