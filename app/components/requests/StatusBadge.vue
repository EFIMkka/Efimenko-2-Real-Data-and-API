<script setup lang="ts">
import { STATUS_META } from '~/utils/constants'
import type { RequestStatus } from '~/utils/types'

/** Бейдж статуса — пилюля с точкой (Octagon / StatusBadge из Figma) */
defineProps<{ status: RequestStatus }>()
</script>

<template>
  <span
    class="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs leading-4 font-semibold whitespace-nowrap"
    :class="STATUS_META[status].badgeClass"
  >
    <span class="size-1.5 rounded-full" :class="STATUS_META[status].dotClass" aria-hidden="true" />
    {{ STATUS_META[status].label }}
  </span>
</template>
