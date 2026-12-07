<script setup lang="ts">
/** Переключатель (настройки интерфейса в профиле). Клавиатура: Space / Enter */
const props = withDefaults(defineProps<{ modelValue: boolean; label: string; disabled?: boolean }>(), {
  disabled: false,
})

const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()

function toggle() {
  if (!props.disabled) emit('update:modelValue', !props.modelValue)
}
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="modelValue"
    :aria-label="label"
    :disabled="disabled"
    class="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45"
    :class="modelValue ? 'wf-action-gradient' : 'bg-wf-surface-2 border border-wf-border'"
    @click="toggle"
    @keydown.space.prevent="toggle"
  >
    <span
      class="pointer-events-none inline-block size-4.5 rounded-full bg-white shadow transition-transform duration-200"
      :class="modelValue ? 'translate-x-6' : 'translate-x-1'"
    />
  </button>
</template>
