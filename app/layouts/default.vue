<script setup lang="ts">
import { Bell, LogIn, LogOut, Menu, X } from 'lucide-vue-next'
import NavMenu from '~/components/nav/NavMenu.vue'
import UserAvatar from '~/components/common/UserAvatar.vue'
import WorkFlowLogo from '~/components/common/WorkFlowLogo.vue'

/**
 * Общий layout приложения — по макету Figma:
 * верхняя панель (WorkFlow · Обзор · Заявки · колокольчик · аватар «АК» + «Оператор»),
 * на мобильных — та же панель + раскрывающееся меню (гамбургер).
 */
const { user, isLoggedIn, logout } = useAuth()
const router = useRouter()
const menuOpen = ref(false)
const roleLabel = computed(() => user.value?.role ?? 'Оператор')

function onLogout() {
  logout()
  menuOpen.value = false
  router.push('/login')
}
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <!-- Верхняя панель -->
    <header class="sticky top-0 z-30 border-b border-wf-border bg-wf-bg/90 backdrop-blur">
      <div class="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 py-4 sm:px-6 lg:px-10">
        <NuxtLink
          to="/"
          class="rounded focus-visible:outline-none"
          aria-label="WorkFlow — на главную"
        >
          <WorkFlowLogo />
        </NuxtLink>

        <!-- Разделы (desktop / tablet) -->
        <div class="hidden md:block">
          <NavMenu variant="topbar" />
        </div>

        <div class="ml-auto flex items-center gap-4">
          <!-- Уведомления -->
          <button
            type="button"
            class="hidden cursor-pointer rounded p-1.5 text-wf-text-muted transition hover:text-wf-text sm:block"
            aria-label="Уведомления (3 новых)"
            title="Уведомления: 3 новых"
          >
            <Bell class="size-5" aria-hidden="true" />
          </button>

          <!-- Пользователь: аватар + роль (desktop) -->
          <NuxtLink
            v-if="isLoggedIn"
            to="/profile"
            class="hidden items-center gap-2 rounded px-1 py-1 lg:flex"
            aria-label="Профиль пользователя"
          >
            <UserAvatar :name="user!.name" />
            <span class="text-xs font-medium text-wf-text-muted">{{ roleLabel }}</span>
          </NuxtLink>
          <NuxtLink
            v-else
            to="/login"
            class="hidden items-center gap-2 rounded px-1 py-1 lg:flex"
            aria-label="Войти в систему"
          >
            <UserAvatar name="Гость" />
            <span class="text-xs font-medium text-wf-text-muted">Войти</span>
          </NuxtLink>

          <!-- Кнопка выхода (desktop) -->
          <button
            v-if="isLoggedIn"
            type="button"
            class="hidden cursor-pointer items-center gap-2 rounded border border-wf-border-strong bg-wf-surface px-4 py-2 text-sm font-medium text-wf-text transition hover:bg-wf-surface-2 lg:inline-flex"
            @click="onLogout"
          >
            <LogOut class="size-4" aria-hidden="true" />
            Выйти
          </button>

          <!-- Гамбургер (mobile) -->
          <button
            type="button"
            class="cursor-pointer rounded p-1.5 text-wf-text-muted transition hover:text-wf-text md:hidden"
            :aria-expanded="menuOpen"
            aria-controls="mobile-nav"
            :aria-label="menuOpen ? 'Закрыть меню' : 'Открыть меню'"
            @click="menuOpen = !menuOpen"
          >
            <X v-if="menuOpen" class="size-5" aria-hidden="true" />
            <Menu v-else class="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <!-- Раскрывающееся меню (mobile) -->
      <div v-if="menuOpen" id="mobile-nav" class="border-t border-wf-border md:hidden">
        <nav class="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3" aria-label="Основное меню">
          <NavMenu variant="mobile" />
          <div class="mt-2 flex flex-col gap-2 border-t border-wf-border pt-3">
            <NuxtLink
              to="/profile"
              class="flex items-center gap-2.5 rounded px-3 py-2.5 text-sm font-medium text-wf-text-muted transition hover:bg-wf-surface hover:text-wf-text"
              aria-current="page"
              @click="menuOpen = false"
            >
              <UserAvatar :name="user?.name ?? 'Гость'" />
              {{ user?.name ?? 'Профиль' }}
            </NuxtLink>
            <NuxtLink
              v-if="!isLoggedIn"
              to="/login"
              class="inline-flex items-center gap-2 rounded px-3 py-2.5 text-sm font-medium text-wf-text-muted transition hover:bg-wf-surface hover:text-wf-text"
              @click="menuOpen = false"
            >
              <LogIn class="size-4" aria-hidden="true" />
              Войти
            </NuxtLink>
            <button
              v-else
              type="button"
              class="inline-flex cursor-pointer items-center gap-2 rounded px-3 py-2.5 text-left text-sm font-medium text-wf-text-muted transition hover:bg-wf-surface hover:text-wf-text"
              @click="onLogout"
            >
              <LogOut class="size-4" aria-hidden="true" />
              Выйти
            </button>
          </div>
        </nav>
      </div>
    </header>

    <!-- Контент -->
    <main class="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
      <slot />
    </main>
  </div>
</template>
