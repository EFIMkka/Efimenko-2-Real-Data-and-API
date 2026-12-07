<script setup lang="ts">
import StatusBadge from '~/components/requests/StatusBadge.vue'
import PriorityBadge from '~/components/requests/PriorityBadge.vue'
import { formatDate } from '~/utils/format'
import type { WorkRequest } from '~/utils/types'

/** Карточка заявки — мобильное представление строки таблицы (по данным из Figma) */
defineProps<{ request: WorkRequest }>()
</script>

<template>
  <NuxtLink
    :to="`/requests/${request.id}`"
    class="group block border-t border-wf-border p-4 transition hover:bg-wf-surface-2/60 focus-visible:outline-none"
  >
    <div class="flex items-center justify-between gap-3">
      <span class="text-xs font-medium text-wf-text-muted">
        #{{ request.id.replace('REQ-', '') }} · {{ request.client }}
      </span>
      <PriorityBadge :priority="request.priority" />
    </div>

    <p class="mt-2 text-sm font-medium text-wf-text transition group-hover:text-white">
      {{ request.title }}
    </p>

    <div class="mt-3 flex items-center justify-between gap-3">
      <StatusBadge :status="request.status" />
      <span class="text-xs text-wf-text-muted">
        {{ request.assignee ?? 'Не назначен' }} · {{ formatDate(request.createdAt) }}
      </span>
    </div>
  </NuxtLink>
</template>
