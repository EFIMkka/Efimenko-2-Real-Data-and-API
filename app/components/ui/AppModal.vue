<script setup lang="ts">
/**
 * Модальное окно с клавиатурной навигацией:
 * Esc — закрыть, Tab / Shift+Tab — циклический фокус внутри окна,
 * после закрытия фокус возвращается на элемент-инициатор.
 */
const props = defineProps<{
  modelValue: boolean
  title: string
  description?: string
}>()

const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()

const dialogRef = ref<HTMLElement | null>(null)
let previouslyFocused: HTMLElement | null = null

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

function close() {
  emit('update:modelValue', false)
}

watch(
  () => props.modelValue,
  (open) => {
    if (open) {
      previouslyFocused = document.activeElement as HTMLElement | null
      document.body.style.overflow = 'hidden'
      nextTick(() => {
        const focusable = dialogRef.value?.querySelectorAll<HTMLElement>(FOCUSABLE)
        ;(focusable && focusable.length ? focusable[0] : dialogRef.value)?.focus()
      })
    } else {
      document.body.style.overflow = ''
      previouslyFocused?.focus()
      previouslyFocused = null
    }
  },
)

function onKeydown(event: KeyboardEvent) {
  if (!dialogRef.value) return

  if (event.key === 'Escape') {
    event.stopPropagation()
    close()
    return
  }

  if (event.key === 'Tab') {
    const focusable = Array.from(dialogRef.value.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (el) => el.offsetParent !== null,
    )
    if (!focusable.length) return
    const first = focusable[0]!
    const last = focusable[focusable.length - 1]!

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }
}

onBeforeUnmount(() => {
  document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0"
      leave-active-class="transition duration-100 ease-in"
      leave-to-class="opacity-0"
    >
      <div
        v-if="modelValue"
        class="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center"
        @keydown="onKeydown"
      >
        <!-- Затемнение: клик по фону тоже закрывает окно -->
        <div class="absolute inset-0" aria-hidden="true" @click="close" />

        <div
          ref="dialogRef"
          role="dialog"
          aria-modal="true"
          :aria-label="title"
          tabindex="-1"
          class="wf-card relative w-full max-w-md p-6 focus:outline-none"
        >
          <div class="mb-4 flex items-start justify-between gap-4">
            <div>
              <h2 class="text-lg font-semibold text-wf-text">{{ title }}</h2>
              <p v-if="description" class="mt-1 text-sm text-wf-text-muted">{{ description }}</p>
            </div>
            <button
              type="button"
              class="cursor-pointer rounded p-1.5 text-wf-text-muted transition hover:bg-wf-surface-2 hover:text-wf-text"
              aria-label="Закрыть окно"
              @click="close"
            >
              <svg
                class="size-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                aria-hidden="true"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <slot />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
