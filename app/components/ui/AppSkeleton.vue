<script setup lang="ts">
/** Плитка-скелетон для состояния loading — по палитре тёмной темы */
const props = withDefaults(defineProps<{ class?: string }>(), {})
</script>

<template>
  <div class="animate-pulse rounded bg-wf-skeleton" :class="props.class" aria-hidden="true" />
</template>
