<script setup lang="ts">
import AppSkeleton from '~/components/ui/AppSkeleton.vue'
import AppState from '~/components/ui/AppState.vue'
import RequestCard from '~/components/requests/RequestCard.vue'
import StatusBadge from '~/components/requests/StatusBadge.vue'
import PriorityBadge from '~/components/requests/PriorityBadge.vue'
import type { WorkRequest } from '~/utils/types'

/**
 * Список заявок — таблица по макету Figma (колонки: Номер · Заявка · Клиент ·
 * Исполнитель · Статус · Приоритет). На мобильных ширинах строки превращаются
 * в карточки (RequestCard). Состояния: loading (скелетоны) и empty.
 */
defineProps<{
  requests: WorkRequest[]
  loading: boolean
  emptyTitle: string
  emptyDescription: string
}>()
</script>

<template>
  <!-- Загрузка: подпись + 6 строк-скелетонов, как в макете «Заявки · Загрузка» -->
  <div v-if="loading" class="wf-card overflow-hidden" aria-busy="true" aria-label="Загрузка заявок">
    <p class="px-4 pt-4 text-sm text-wf-text-muted" role="status">Загружаем заявки…</p>
    <div class="mt-3 flex flex-col">
      <div
        v-for="i in 6"
        :key="i"
        class="flex items-center gap-3 border-t border-wf-border px-4 py-4"
      >
        <AppSkeleton class="h-4 w-12 shrink-0" />
        <AppSkeleton class="h-4 flex-1" />
        <AppSkeleton class="hidden h-4 w-24 sm:block" />
        <AppSkeleton class="hidden h-4 w-20 md:block" />
        <AppSkeleton class="h-6 w-20 shrink-0 rounded-full" />
        <AppSkeleton class="hidden h-4 w-16 shrink-0 lg:block" />
      </div>
    </div>
  </div>

  <!-- Пустой результат фильтрации -->
  <AppState v-else-if="!requests.length" :title="emptyTitle" :description="emptyDescription">
    <template #icon>
      <svg
        class="size-6"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        aria-hidden="true"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          d="M20 13V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v13a1 1 0 0 0 1 1h6m9-3h-6m0 0 3-3m-3 3 3 3"
        />
      </svg>
    </template>
    <template #action>
      <slot name="empty-action" />
    </template>
  </AppState>

  <!-- Таблица (планшет и шире) -->
  <div v-else class="wf-card overflow-hidden" aria-label="Список заявок">
    <table class="hidden w-full md:table">
      <thead>
        <tr class="bg-wf-surface-2">
          <th scope="col" class="px-4 py-3 text-left text-xs leading-4 font-semibold text-wf-text-muted">
            Номер
          </th>
          <th scope="col" class="px-3 py-3 text-left text-xs leading-4 font-semibold text-wf-text-muted">
            Заявка
          </th>
          <th scope="col" class="px-3 py-3 text-left text-xs leading-4 font-semibold text-wf-text-muted">
            Клиент
          </th>
          <th scope="col" class="px-3 py-3 text-left text-xs leading-4 font-semibold text-wf-text-muted">
            Исполнитель
          </th>
          <th scope="col" class="px-3 py-3 text-left text-xs leading-4 font-semibold text-wf-text-muted">
            Статус
          </th>
          <th scope="col" class="px-4 py-3 text-left text-xs leading-4 font-semibold text-wf-text-muted">
            Приоритет
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="request in requests"
          :key="request.id"
          class="group border-t border-wf-border transition-colors hover:bg-wf-surface-2/60"
        >
          <td class="px-4 py-3 text-xs leading-4 font-medium whitespace-nowrap text-wf-text-muted">
            #{{ request.id.replace('REQ-', '') }}
          </td>
          <td class="px-3 py-3">
            <NuxtLink
              :to="`/requests/${request.id}`"
              class="text-sm leading-5 font-medium text-wf-text transition group-hover:text-white focus-visible:outline-none"
            >
              {{ request.title }}
            </NuxtLink>
          </td>
          <td class="px-3 py-3 text-xs leading-4 font-medium whitespace-nowrap text-wf-text">
            {{ request.client }}
          </td>
          <td class="px-3 py-3 text-xs leading-4 font-medium whitespace-nowrap text-wf-text">
            {{ request.assignee ?? 'Не назначен' }}
          </td>
          <td class="px-3 py-3">
            <NuxtLink :to="`/requests/${request.id}`" class="inline-block rounded focus-visible:outline-none">
              <StatusBadge :status="request.status" />
            </NuxtLink>
          </td>
          <td class="px-4 py-3">
            <PriorityBadge :priority="request.priority" />
          </td>
        </tr>
      </tbody>
    </table>

    <!-- Карточки (только мобильные) -->
    <ul class="flex flex-col md:hidden" aria-label="Список заявок">
      <li v-for="request in requests" :key="request.id">
        <RequestCard :request="request" />
      </li>
    </ul>
  </div>
</template>
