<script setup lang="ts">
/** Поле ввода с меткой, подсказкой и ошибкой валидации — по дизайн-системе Figma */
const props = withDefaults(
  defineProps<{
    modelValue: string
    label: string
    id?: string
    type?: string
    placeholder?: string
    error?: string
    hint?: string
    autocomplete?: string
    required?: boolean
    disabled?: boolean
  }>(),
  {
    id: undefined,
    type: 'text',
    placeholder: '',
    error: '',
    hint: '',
    autocomplete: 'off',
    required: false,
    disabled: false,
  },
)

const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const fieldId = computed(() => props.id ?? `field-${props.label.toLowerCase().replace(/[^a-zа-я0-9]+/gi, '-')}`)

function onInput(event: Event) {
  emit('update:modelValue', (event.target as HTMLInputElement).value)
}
</script>

<template>
  <div class="flex flex-col gap-2">
    <label class="text-xs leading-4 font-semibold text-wf-text" :for="fieldId">
      {{ label }}<span v-if="required" class="text-priority-critical"> *</span>
    </label>
    <input
      :id="fieldId"
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      :required="required"
      :disabled="disabled"
      :aria-invalid="!!error"
      :aria-describedby="error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined"
      class="w-full cursor-text rounded border border-wf-border bg-wf-surface px-3.5 py-3.5 text-sm text-wf-text transition placeholder:text-wf-text-muted hover:border-[#7066B3] focus:border-wf-accent focus:outline-none disabled:cursor-not-allowed disabled:opacity-45"
      :class="error ? 'border-priority-critical hover:border-priority-critical' : ''"
      @input="onInput"
    />
    <p v-if="error" :id="`${fieldId}-error`" class="text-xs text-priority-critical" role="alert">
      {{ error }}
    </p>
    <p v-else-if="hint" :id="`${fieldId}-hint`" class="text-xs text-wf-text-muted">
      {{ hint }}
    </p>
  </div>
</template>
