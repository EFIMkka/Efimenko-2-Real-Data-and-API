<script setup lang="ts">
/** Карточка показателя — по макету Figma: подпись, крупная цифра (KPI), пояснение */
defineProps<{
  label: string
  value: number | string
  hint?: string
}>()
</script>

<template>
  <div class="wf-card flex flex-col gap-4 p-6 transition-colors hover:border-wf-border-strong">
    <p class="text-xs leading-4 font-medium text-wf-text-muted">{{ label }}</p>
    <p class="text-4xl leading-10 font-bold text-wf-text tabular-nums">{{ value }}</p>
    <p v-if="hint" class="text-xs leading-4 font-medium text-wf-text-muted">{{ hint }}</p>
  </div>
</template>
