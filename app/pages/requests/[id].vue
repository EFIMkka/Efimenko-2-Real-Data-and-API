<script setup lang="ts">
import { ArrowLeft, RefreshCw } from 'lucide-vue-next'
import AppButton from '~/components/ui/AppButton.vue'
import AppModal from '~/components/ui/AppModal.vue'
import AppSkeleton from '~/components/ui/AppSkeleton.vue'
import AppState from '~/components/ui/AppState.vue'
import AppSelect from '~/components/ui/AppSelect.vue'
import StatusBadge from '~/components/requests/StatusBadge.vue'
import PriorityBadge from '~/components/requests/PriorityBadge.vue'
import RequestTimeline from '~/components/requests/RequestTimeline.vue'
import RequestComments from '~/components/requests/RequestComments.vue'
import { formatDayTime, formatDeadline, plural } from '~/utils/format'
import { MOCK_NOW } from '~/utils/mock-data'
import { apiErrorMessage, apiStatusCode } from '~/utils/api'
import type { RequestStatus } from '~/utils/types'
import { addComment, setAssignee, setStatus, useRequestDetail, useUsers } from '~/composables/useRequests'

/**
 * Карточка заявки — по макету Figma 1.05.
 * Этап 2: данные приходят с GET /api/requests/:id через useFetch.
 * 404 — «заявка не найдена», 429/500 и сетевые ошибки — error-состояние
 * с понятным сообщением и повторным запросом.
 */
const route = useRoute()
const { user, displayName } = useAuth()

const requestId = String(route.params.id)
const { request, loading, error, refresh } = useRequestDetail(requestId)

/** Исполнители для селекта и модального окна: GET /api/users */
const { users } = useUsers()
const executorOptions = computed(() => users.value.map((u) => ({ value: u.name, label: u.name })))

const showModal = ref(false)
const saving = ref(false)

/** 404 — заявка не найдена; остальные ошибки — временный сбой */
const isNotFound = computed(() => error.value !== null && apiStatusCode(error.value) === 404)
const errorMessage = computed(() => (error.value ? apiErrorMessage(error.value) : ''))

const sidebarAssignee = computed({
  get: () => request.value?.assignee ?? 'unassigned',
  set: (value: string) => {
    if (!request.value) return
    if (value !== 'unassigned') {
      setAssignee(request.value, value, user.value?.name ?? displayName.value)
    }
  },
})

async function applyAssignee(assignee: string) {
  if (!request.value || saving.value) return
  saving.value = true
  // Имитация запроса к серверу (запись на сервере появится на следующих этапах)
  await new Promise((resolve) => setTimeout(resolve, 400))
  setAssignee(request.value, assignee, user.value?.name ?? displayName.value)
  if (request.value.status === 'new') {
    setStatus(request.value, 'assigned' as RequestStatus, user.value?.name ?? displayName.value)
  }
  saving.value = false
  showModal.value = false
}

function onSubmitComment(text: string) {
  if (!request.value) return
  addComment(request.value, text, user.value?.name ?? displayName.value)
}

useHead(() => ({
  title: request.value
    ? `${request.value.title} · #${request.value.id.replace('REQ-', '')} — WorkFlow`
    : 'Заявка · WorkFlow',
}))
</script>

<template>
  <div class="flex flex-col gap-6">
    <!-- Назад к списку -->
    <nav aria-label="Навигация">
      <NuxtLink
        to="/requests"
        class="inline-flex items-center gap-1.5 rounded text-sm font-medium text-wf-link transition hover:opacity-80"
      >
        <ArrowLeft class="size-4" aria-hidden="true" />
        К списку заявок
      </NuxtLink>
    </nav>

    <!-- Скелетоны (карточка загружается с API) -->
    <div
      v-if="loading && !request"
      class="flex flex-col gap-6"
      aria-busy="true"
      aria-label="Загрузка заявки"
    >
      <div class="flex flex-col gap-3">
        <AppSkeleton class="h-5 w-40" />
        <AppSkeleton class="h-9 w-2/3" />
        <div class="flex gap-2">
          <AppSkeleton class="h-6 w-20 rounded-full" />
          <AppSkeleton class="h-6 w-24 rounded-full" />
        </div>
      </div>
      <div class="grid gap-6 lg:grid-cols-3">
        <div class="flex flex-col gap-4 lg:col-span-2">
          <AppSkeleton class="h-36" />
          <AppSkeleton class="h-64" />
        </div>
        <AppSkeleton class="h-80" />
      </div>
    </div>

    <!-- Временная ошибка сервера (429 / 500 / сеть) — понятное сообщение + повтор -->
    <div v-else-if="error && !isNotFound" class="wf-card flex flex-col items-center gap-4 px-6 py-16 text-center" role="alert">
      <span
        class="flex size-12 items-center justify-center rounded-full bg-status-work/40 text-priority-high"
        aria-hidden="true"
      >
        <RefreshCw class="size-6" />
      </span>
      <div>
        <p class="font-semibold text-wf-text">Не удалось загрузить заявку</p>
        <p class="mx-auto mt-1 max-w-sm text-sm text-wf-text-muted">{{ errorMessage }}</p>
      </div>
      <AppButton :loading="loading" @click="refresh()">
        <RefreshCw class="size-4" aria-hidden="true" />
        Загрузить ещё раз
      </AppButton>
    </div>

    <!-- Заявка не найдена (HTTP 404) -->
    <AppState
      v-else-if="error && isNotFound"
      title="Заявка не найдена"
      :description="`Заявки с номером ${requestId} не существует, или она была удалена. Проверьте номер и попробуйте ещё раз.`"
    >
      <template #icon>
        <svg
          class="size-6"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path stroke-linecap="round" d="M12 8v4m0 4h.01" />
        </svg>
      </template>
      <template #action>
        <AppButton variant="secondary" size="sm" @click="navigateTo('/requests')">
          Вернуться к списку
        </AppButton>
      </template>
    </AppState>

    <template v-else-if="request">
      <!-- Заголовок: номер · дата, бейджи статуса и приоритета -->
      <header class="flex flex-col gap-3">
        <h1 class="text-2xl leading-9 font-bold text-wf-text">{{ request.title }}</h1>
        <p class="text-sm text-wf-text-muted">
          #{{ request.id.replace('REQ-', '') }} · Создана {{ formatDayTime(request.createdAt) }}
        </p>
        <div class="flex flex-wrap items-center gap-2">
          <StatusBadge :status="request.status" />
          <PriorityBadge :priority="request.priority" />
        </div>
      </header>

      <div class="grid gap-6 lg:grid-cols-3">
        <!-- Основная колонка -->
        <div class="flex flex-col gap-6 lg:col-span-2">
          <!-- Описание проблемы (поле необязательное — есть fallback) -->
          <section class="wf-card p-6" aria-label="Описание проблемы">
            <h2 class="mb-3 text-base leading-6 font-semibold text-wf-text">Описание проблемы</h2>
            <p class="text-sm leading-relaxed whitespace-pre-line text-wf-text-soft">
              {{ request.description || 'Описание не заполнено — уточните детали у автора заявки.' }}
            </p>
          </section>

          <!-- Комментарии -->
          <section class="wf-card p-6" aria-label="Комментарии">
            <h2 class="mb-5 text-base leading-6 font-semibold text-wf-text">
              Комментарии · {{ request.comments.length }}
            </h2>
            <RequestComments
              :comments="request.comments"
              :current-user-name="user?.name ?? displayName"
              @submit="onSubmitComment"
            />
          </section>

          <!-- История заявки -->
          <section class="wf-card p-6" aria-label="История заявки">
            <h2 class="mb-5 text-base leading-6 font-semibold text-wf-text">
              История заявки ·
              {{ request.timeline.length }}
              {{ plural(request.timeline.length, 'событие', 'события', 'событий') }}
            </h2>
            <RequestTimeline :events="request.timeline" />
          </section>
        </div>

        <!-- Сайдбар: параметры -->
        <aside class="flex flex-col gap-6">
          <section class="wf-card p-6" aria-label="Параметры заявки">
            <h2 class="mb-5 text-base leading-6 font-semibold text-wf-text">Параметры</h2>
            <dl class="flex flex-col gap-5">
              <div class="flex flex-col gap-1.5">
                <dt class="text-xs leading-4 font-semibold text-wf-text-muted">Клиент</dt>
                <dd class="text-sm text-wf-text">{{ request.client }}</dd>
              </div>
              <div class="flex flex-col gap-1.5">
                <dt class="text-xs leading-4 font-semibold text-wf-text-muted">Категория</dt>
                <dd class="text-sm text-wf-text">{{ request.category }}</dd>
              </div>
              <div class="flex flex-col gap-2">
                <AppSelect
                  v-model="sidebarAssignee"
                  label="Исполнитель"
                  :options="[{ value: 'unassigned', label: 'Не назначен' }, ...executorOptions]"
                />
              </div>
              <div class="flex flex-col gap-1.5">
                <dt class="text-xs leading-4 font-semibold text-wf-text-muted">Приоритет</dt>
                <dd>
                  <PriorityBadge :priority="request.priority" />
                </dd>
              </div>
              <div class="flex flex-col gap-1.5">
                <dt class="text-xs leading-4 font-semibold text-wf-text-muted">Срок решения</dt>
                <dd class="text-sm font-medium text-wf-link">
                  {{ request.deadline ? formatDeadline(request.deadline, MOCK_NOW) : 'Не указан' }}
                </dd>
              </div>
            </dl>

            <AppButton block class="mt-6" :disabled="!!request.assignee" @click="showModal = true">
              {{ request.assignee ? 'Исполнитель назначен' : 'Назначить исполнителя' }}
            </AppButton>
          </section>
        </aside>
      </div>

      <!-- Модальное окно назначения исполнителя: Esc — закрыть, Tab — циклический фокус, Enter — выбор -->
      <AppModal
        v-model="showModal"
        title="Назначить исполнителя"
        :description="`${request.id} — выберите, кто будет вести заявку. Изменение применяется локально (mock-режим).`"
      >
        <div class="flex flex-col gap-2" role="radiogroup" aria-label="Исполнитель заявки">
          <button
            v-for="executor in executorOptions"
            :key="executor.value"
            type="button"
            role="radio"
            :aria-checked="request.assignee === executor.value"
            :disabled="saving"
            class="flex cursor-pointer items-center justify-between gap-3 rounded border px-4 py-3 text-left text-sm font-medium transition duration-150 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45"
            :class="
              request.assignee === executor.value
                ? 'border-wf-link bg-wf-surface-2 text-wf-text'
                : 'border-wf-border bg-wf-surface text-wf-text hover:border-wf-border-strong'
            "
            @click="applyAssignee(executor.value)"
          >
            {{ executor.label }}
            <span v-if="request.assignee === executor.value" class="text-xs font-normal text-wf-link">
              текущий
            </span>
            <span v-else-if="saving" class="text-xs font-normal text-wf-text-muted">
              назначение…
            </span>
          </button>
        </div>
        <div class="mt-5 flex justify-end gap-2">
          <AppButton variant="ghost" :disabled="saving" @click="showModal = false">Отмена</AppButton>
        </div>
      </AppModal>
    </template>
  </div>
</template>
