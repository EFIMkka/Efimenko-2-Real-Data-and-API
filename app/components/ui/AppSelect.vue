<script setup lang="ts">
/**
 * Селект с меткой — стилизованный нативный <select>:
 * клавиатурная навигация реализуется браузером (стрелки, Home/End, ввод символа),
 * что даёт доступность из коробки. Оформление — по дизайн-системе Figma.
 */
const props = defineProps<{
  modelValue: string
  label?: string
  id?: string
  options: { value: string; label: string }[]
  disabled?: boolean
}>()

const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const fieldId = computed(
  () => props.id ?? `select-${(props.label ?? 'field').toLowerCase().replace(/[^a-zа-я0-9]+/gi, '-')}`,
)

function onChange(event: Event) {
  emit('update:modelValue', (event.target as HTMLSelectElement).value)
}
</script>

<template>
  <div class="flex flex-col gap-2">
    <label v-if="label" class="text-xs leading-4 font-semibold text-wf-text" :for="fieldId">{{ label }}</label>
    <div class="relative">
      <select
        :id="fieldId"
        :value="modelValue"
        :disabled="disabled"
        class="w-full cursor-pointer appearance-none rounded border border-wf-border bg-wf-surface py-3 pr-9 pl-3.5 text-sm text-wf-text transition hover:border-[#7066B3] focus:border-wf-accent focus:outline-none disabled:cursor-not-allowed disabled:opacity-45"
        @change="onChange"
      >
        <option v-for="option in options" :key="option.value" :value="option.value">
          {{ option.label }}
        </option>
      </select>
      <svg
        class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-wf-text-muted"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        aria-hidden="true"
      >
        <path stroke-linecap="round" stroke-linejoin="round" d="m6 9 6 6 6-6" />
      </svg>
    </div>
  </div>
</template>
