<script setup lang="ts">
/**
 * Главное меню приложения с клавиатурной навигацией (roving tabindex):
 * стрелки (вверх/вниз — мобильное меню, влево/вправо — верхняя панель),
 * Home / End — первый и последний пункт.
 */
const props = withDefaults(defineProps<{ variant?: 'topbar' | 'mobile' }>(), { variant: 'topbar' })

const route = useRoute()

const items = [
  { label: 'Обзор', to: '/dashboard' },
  { label: 'Заявки', to: '/requests' },
]

const navRef = ref<HTMLElement | null>(null)

function isActive(to: string): boolean {
  return route.path === to || route.path.startsWith(`${to}/`)
}

function onKeydown(event: KeyboardEvent) {
  const handled = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End']
  if (!handled.includes(event.key)) return

  const links = Array.from(navRef.value?.querySelectorAll<HTMLAnchorElement>('a[href]') ?? [])
  if (!links.length) return
  event.preventDefault()

  const current = links.findIndex((link) => link === document.activeElement)
  let next: number
  if (event.key === 'Home') next = 0
  else if (event.key === 'End') next = links.length - 1
  else {
    const forward = props.variant === 'topbar' ? ['ArrowRight', 'ArrowDown'] : ['ArrowDown']
    const delta = forward.includes(event.key) ? 1 : -1
    next = current === -1 ? 0 : (current + delta + links.length) % links.length
  }
  links[next]?.focus()
}
</script>

<template>
  <nav
    ref="navRef"
    :aria-label="variant === 'topbar' ? 'Разделы приложения' : 'Основное меню (мобильная версия)'"
    :class="variant === 'topbar' ? 'flex items-center gap-4' : 'flex flex-col gap-1'"
    @keydown="onKeydown"
  >
    <NuxtLink
      v-for="item in items"
      :key="item.to"
      :to="item.to"
      :tabindex="isActive(item.to) ? 0 : -1"
      :aria-current="isActive(item.to) ? 'page' : undefined"
      class="rounded text-sm font-medium transition-colors duration-150 focus-visible:outline-none"
      :class="
        variant === 'topbar'
          ? [isActive(item.to) ? 'text-wf-text' : 'text-wf-text-muted hover:text-wf-text']
          : [
              'px-3 py-2.5',
              isActive(item.to)
                ? 'bg-wf-surface text-wf-text'
                : 'text-wf-text-muted hover:bg-wf-surface hover:text-wf-text',
            ]
      "
    >
      {{ item.label }}
    </NuxtLink>
  </nav>
</template>
