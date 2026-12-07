<script setup lang="ts">
/** Многострочное поле ввода (форма комментария) — тёмная тема по Figma */
const props = defineProps<{
  modelValue: string
  id?: string
  placeholder?: string
  rows?: number
  disabled?: boolean
  maxChars?: number
  label?: string
}>()

const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const fieldId = computed(() => props.id ?? 'comment-textarea')

function onInput(event: Event) {
  let value = (event.target as HTMLTextAreaElement).value
  if (props.maxChars && value.length > props.maxChars) {
    value = value.slice(0, props.maxChars)
  }
  emit('update:modelValue', value)
}
</script>

<template>
  <textarea
    :id="fieldId"
    :value="modelValue"
    :placeholder="placeholder"
    :rows="rows ?? 3"
    :disabled="disabled"
    :aria-label="label ?? 'Текст комментария'"
    class="w-full cursor-text resize-none rounded border border-wf-border bg-wf-surface px-3.5 py-3 text-sm text-wf-text transition placeholder:text-wf-text-muted hover:border-[#7066B3] focus:border-wf-accent focus:outline-none disabled:cursor-not-allowed disabled:opacity-45"
    @input="onInput"
  />
</template>
