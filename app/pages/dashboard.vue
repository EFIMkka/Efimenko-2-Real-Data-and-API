<script setup lang="ts">
import { RefreshCw } from 'lucide-vue-next'
import AppButton from '~/components/ui/AppButton.vue'
import StatCard from '~/components/dashboard/StatCard.vue'
import RequestsList from '~/components/requests/RequestsList.vue'
import { apiErrorMessage, emptyRequestList, transformListResponse } from '~/utils/api'
import type { ApiRequestListResponseDTO } from '#shared/types/api'
import type { RequestListResult } from '~/utils/types'

/**
 * Обзор — по макету Figma 1.03 «Dashboard»: заголовок «Обзор», четыре
 * показателя и таблица «Последние заявки» с кнопкой «Все заявки».
 * Этап 2: показатели (stats) и последние заявки приходят с GET /api/requests.
 */
const { data, status, error, refresh } = useAsyncData<ApiRequestListResponseDTO, unknown, RequestListResult>(
  'requests:recent',
  () => $fetch<ApiRequestListResponseDTO>('/api/requests', { params: { sort: 'newest', pageSize: 3 } }),
  {
    transform: transformListResponse,
    default: () => emptyRequestList(),
  },
)

const loading = computed(() => status.value === 'pending')
const result = computed<RequestListResult>(() => data.value ?? emptyRequestList())
const stats = computed(() => result.value.stats)
const recent = computed(() => result.value.items)
const errorMessage = computed(() => (error.value ? apiErrorMessage(error.value) : ''))

useHead(() => ({ title: 'Обзор · WorkFlow' }))
</script>

<template>
  <div class="flex flex-col gap-6">
    <header class="flex flex-col gap-1">
      <h1 class="text-2xl leading-9 font-bold text-wf-text">Обзор</h1>
      <p class="text-sm leading-5 text-wf-text-muted">Обзор работы поддержки</p>
    </header>

    <!-- Ошибка загрузки (в т.ч. временный сбой сервера) -->
    <div v-if="error" class="wf-card flex flex-col items-center gap-4 px-6 py-12 text-center" role="alert">
      <span
        class="flex size-12 items-center justify-center rounded-full bg-status-work/40 text-priority-high"
        aria-hidden="true"
      >
        <RefreshCw class="size-6" />
      </span>
      <div>
        <p class="font-semibold text-wf-text">Не удалось загрузить данные</p>
        <p class="mx-auto mt-1 max-w-sm text-sm text-wf-text-muted">{{ errorMessage }}</p>
      </div>
      <AppButton :loading="loading" @click="refresh()">
        <RefreshCw class="size-4" aria-hidden="true" />
        Загрузить ещё раз
      </AppButton>
    </div>

    <template v-else>
      <!-- Показатели (агрегированная статистика из API) -->
      <section class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Ключевые показатели">
        <StatCard label="Новые заявки" :value="stats.new" hint="Ожидают назначения" />
        <StatCard label="В работе" :value="stats.inProgress" hint="Назначены исполнителям" />
        <StatCard label="Ожидают ответа" :value="stats.pending" hint="Нужна информация" />
        <StatCard label="Решены" :value="stats.done" hint="За эту неделю" />
      </section>

      <!-- Последние заявки -->
      <section class="flex flex-col gap-4" aria-label="Последние заявки">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h2 class="text-xl leading-7 font-semibold text-wf-text">Последние заявки</h2>
          <NuxtLink
            to="/requests"
            class="wf-action-gradient inline-flex items-center rounded px-4 py-2.5 text-sm font-medium text-white transition focus-visible:outline-none"
          >
            Все заявки
          </NuxtLink>
        </div>

        <RequestsList
          :requests="recent"
          :loading="loading"
          empty-title="Заявок пока нет"
          empty-description="Новые обращения появятся здесь, как только поступят."
        />
      </section>
    </template>
  </div>
</template>
