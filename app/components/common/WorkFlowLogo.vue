<script setup lang="ts">
withDefaults(defineProps<{ size?: 'md' | 'lg' }>(), { size: 'md' })
</script>

<template>
  <!-- Текстовый логотип по макету Figma: Montserrat 600, #FFFFFF (главная — 20px, приложение — 14px) -->
  <span
    class="inline-flex select-none items-center gap-2 font-semibold text-white"
    :class="size === 'lg' ? 'text-xl leading-7' : 'text-sm font-medium text-wf-text'"
  >
    <svg
      v-if="size === 'lg'"
      class="size-7 shrink-0"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="wf-logo-grad" x1="4" y1="2" x2="28" y2="30" gradientUnits="userSpaceOnUse">
          <stop stop-color="#79CEE8" />
          <stop offset="0.5" stop-color="#635BFF" />
          <stop offset="1" stop-color="#C548AB" />
        </linearGradient>
      </defs>
      <path
        d="M16 2 28 9v14L16 30 4 23V9L16 2Z"
        stroke="url(#wf-logo-grad)"
        stroke-width="2.4"
        stroke-linejoin="round"
      />
      <path d="M16 9.5 22 13v7l-6 3.5L10 20v-7l6-3.5Z" fill="url(#wf-logo-grad)" opacity="0.35" />
    </svg>
    WorkFlow
  </span>
</template>
