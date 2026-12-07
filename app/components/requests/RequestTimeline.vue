<script setup lang="ts">
import { formatTime } from '~/utils/format'
import type { TimelineEvent } from '~/utils/types'

/**
 * Timeline жизненного цикла заявки — по макету карточки заявки из Figma:
 * компактные записи «время · событие» с точкой-маркером.
 */
const props = defineProps<{ events: TimelineEvent[] }>()

const ordered = computed(() => [...props.events].sort((a, b) => a.at.localeCompare(b.at)))
</script>

<template>
  <ol class="flex flex-col gap-0" aria-label="История заявки">
    <li v-for="(event, index) in ordered" :key="event.id" class="relative flex gap-3 pb-5 last:pb-0">
      <!-- Вертикальная линия -->
      <span
        v-if="index < ordered.length - 1"
        class="absolute top-4 left-[5px] -bottom-1 w-px bg-wf-border"
        aria-hidden="true"
      />
      <span
        class="relative z-10 mt-1.5 size-[11px] shrink-0 rounded-full border-2"
        :class="
          event.type === 'closed'
            ? 'border-status-done-dot'
            : event.type === 'sla'
              ? 'border-priority-high'
              : 'border-wf-link'
        "
        aria-hidden="true"
      />
      <div class="min-w-0 flex-1">
        <p class="text-sm font-medium text-wf-text">
          {{ event.title }}
          <span v-if="event.description" class="font-normal text-wf-text-muted">
            — {{ event.description }}
          </span>
        </p>
        <p class="mt-0.5 text-xs text-wf-text-muted">
          {{ formatTime(event.at) }} · {{ event.actor }}
        </p>
      </div>
    </li>
  </ol>
</template>
