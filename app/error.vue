<script setup lang="ts">
import type { NuxtError } from '#app'

/**
 * Системная ошибка — по макету Figma 1.10 «Системная ошибка / 404»:
 * крупная цифра 404 (#79CEE8), «Страница не найдена», кнопка «Вернуться к заявкам».
 */
const props = defineProps<{ error: NuxtError }>()

const isNotFound = computed(() => props.error.statusCode === 404)

function goRequests() {
  clearError({ redirect: '/requests' })
}
</script>

<template>
  <div class="flex min-h-screen flex-col items-center justify-center px-4 text-center">
    <p class="text-7xl font-bold tabular-nums text-wf-link sm:text-8xl">{{ error.statusCode }}</p>
    <h1 class="mt-4 text-xl font-bold text-white">
      {{ isNotFound ? 'Страница не найдена' : 'Что-то пошло не так' }}
    </h1>
    <p class="mt-2 max-w-md text-sm text-wf-text-muted">
      {{
        isNotFound
          ? 'Проверьте адрес или вернитесь к заявкам.'
          : 'Произошла непредвиденная ошибка. Попробуйте вернуться к заявкам.'
      }}
    </p>
    <button
      type="button"
      class="wf-action-gradient mt-8 inline-flex cursor-pointer items-center rounded px-6 py-2.5 text-sm font-medium text-white transition focus-visible:outline-none"
      @click="goRequests"
    >
      Вернуться к заявкам
    </button>
  </div>
</template>
