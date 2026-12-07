<script setup lang="ts">
/**
 * Универсальная кнопка — по дизайн-системе Figma (1.11):
 * primary — градиент #635BFF→#C548AB; secondary — #23204D + рамка #615B94;
 * ghost — без фона. Состояния hover / focus-visible / disabled (opacity 0.45).
 */
withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'ghost'
    size?: 'sm' | 'md' | 'lg'
    type?: 'button' | 'submit'
    disabled?: boolean
    loading?: boolean
    block?: boolean
  }>(),
  { variant: 'primary', size: 'md', type: 'button', disabled: false, loading: false, block: false },
)

const variantClasses: Record<string, string> = {
  primary: 'wf-action-gradient text-white',
  secondary:
    'bg-wf-surface border border-wf-border-strong text-wf-text hover:bg-wf-surface-2 active:bg-wf-surface-2',
  ghost: 'text-wf-text-muted hover:bg-wf-surface hover:text-wf-text',
}

const sizeClasses: Record<string, string> = {
  sm: 'px-3 py-1.5 text-sm gap-1.5',
  md: 'px-4 py-2.5 text-sm gap-2',
  lg: 'px-6 py-3 text-sm gap-2',
}
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    class="inline-flex cursor-pointer items-center justify-center rounded font-medium transition-colors duration-150 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45"
    :class="[variantClasses[variant], sizeClasses[size], block ? 'w-full' : '']"
  >
    <svg
      v-if="loading"
      class="size-4 animate-spin"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
      <path
        class="opacity-90"
        fill="currentColor"
        d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
    <slot />
  </button>
</template>
