<script setup lang="ts">
import { initialsOf } from '~/utils/format'

/** Аватар с инициалами — по макету Figma: фон #302B69, текст #79CEE8, круглый */
withDefaults(defineProps<{ name: string; size?: 'sm' | 'md' | 'lg' }>(), { size: 'md' })

const sizeClass = computed(
  () =>
    ({
      sm: 'size-7 text-[10px]',
      md: 'size-8 text-xs',
      lg: 'size-14 text-lg',
    }) as Record<string, string>,
)
</script>

<template>
  <span
    class="inline-flex shrink-0 items-center justify-center rounded-full bg-wf-avatar font-semibold text-wf-link"
    :class="sizeClass[size]"
    :aria-label="name"
    role="img"
  >
    {{ initialsOf(name) }}
  </span>
</template>
