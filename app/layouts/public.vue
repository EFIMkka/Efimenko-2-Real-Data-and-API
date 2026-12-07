<script setup lang="ts">
import WorkFlowLogo from '~/components/common/WorkFlowLogo.vue'

/** Публичный layout (главная и страница входа) — тёмная тема по макету Figma */
const { isLoggedIn } = useAuth()

const publicLinks = [
  { label: 'Главная', to: '/' },
  { label: 'Статьи', to: '/#steps' },
  { label: 'Помощь', to: '/#features' },
  { label: 'FAQ', to: '/#features' },
]
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <header class="sticky top-0 z-30 border-b border-wf-border bg-wf-bg/90 backdrop-blur">
      <div class="mx-auto flex max-w-7xl items-center gap-6 px-4 py-4 sm:px-6 lg:px-10">
        <NuxtLink to="/" class="rounded focus-visible:outline-none" aria-label="WorkFlow — на главную">
          <WorkFlowLogo size="lg" />
        </NuxtLink>

        <!-- Публичная навигация: Nunito Sans по дизайн-системе -->
        <nav class="ml-auto hidden items-center gap-4 font-[Nunito_Sans] sm:flex" aria-label="Публичное меню">
          <NuxtLink
            v-for="link in publicLinks"
            :key="link.label"
            :to="link.to"
            class="rounded px-1 py-1 text-sm text-wf-text-soft transition hover:text-wf-text"
          >
            {{ link.label }}
          </NuxtLink>
        </nav>

        <NuxtLink
          to="/login"
          class="ml-auto inline-flex items-center rounded border border-wf-border-strong bg-wf-surface px-4 py-2 text-sm font-medium text-wf-text transition hover:bg-wf-surface-2 sm:ml-0"
        >
          {{ isLoggedIn ? 'Продолжить' : 'Войти' }}
        </NuxtLink>
      </div>
    </header>

    <main class="flex flex-1 flex-col">
      <slot />
    </main>

    <!-- Подвал по макету: #1B1A2E, WorkFlow © 2026 + ссылка «Помощь · FAQ» -->
    <footer class="bg-wf-footer">
      <div
        class="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 text-xs font-medium text-wf-text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10"
      >
        <p>WorkFlow © 2026</p>
        <a href="#features" class="w-fit rounded text-wf-link transition hover:opacity-80">
          Помощь · FAQ
        </a>
      </div>
    </footer>
  </div>
</template>
