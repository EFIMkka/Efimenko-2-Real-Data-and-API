<script setup lang="ts">
import { ArrowUp, Minus, AlertTriangle, Zap } from 'lucide-vue-next'
import { PRIORITY_META } from '~/utils/constants'
import type { RequestPriority } from '~/utils/types'

/** Бейдж приоритета: иконка + цветной текст (Octagon / PriorityBadge из Figma) */
const props = defineProps<{ priority: RequestPriority }>()

const iconByPriority: Record<RequestPriority, unknown> = {
  low: Minus,
  normal: Minus,
  high: ArrowUp,
  critical: AlertTriangle,
}
</script>

<template>
  <span
    class="inline-flex shrink-0 items-center gap-1.5 text-xs leading-4 font-medium whitespace-nowrap"
    :class="PRIORITY_META[props.priority].textClass"
  >
    <component
      :is="iconByPriority[props.priority]"
      class="size-4 shrink-0"
      :stroke-width="1.7"
      aria-hidden="true"
    />
    {{ PRIORITY_META[props.priority].label }}
  </span>
</template>
