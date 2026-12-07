<script setup lang="ts">
/** Плашка состояния: empty / error. Переиспользуется на всех страницах */
defineProps<{
  title: string
  description?: string
}>()
</script>

<template>
  <div
    class="wf-card flex flex-col items-center justify-center gap-4 px-6 py-14 text-center"
    role="status"
  >
    <div
      class="flex size-12 items-center justify-center rounded-full bg-wf-surface-2 text-wf-text-muted"
      aria-hidden="true"
    >
      <slot name="icon" />
    </div>
    <div>
      <p class="font-semibold text-wf-text">{{ title }}</p>
      <p v-if="description" class="mt-1.5 max-w-sm text-sm text-wf-text-muted">
        {{ description }}
      </p>
    </div>
    <slot name="action" />
  </div>
</template>
