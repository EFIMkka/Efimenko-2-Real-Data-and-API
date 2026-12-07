<script setup lang="ts">
import AppButton from '~/components/ui/AppButton.vue'
import AppTextarea from '~/components/ui/AppTextarea.vue'
import UserAvatar from '~/components/common/UserAvatar.vue'
import { formatDateTime } from '~/utils/format'
import type { RequestComment } from '~/utils/types'

/**
 * Комментарии к заявке — по макету Figma: список (автор · время, текст)
 * и форма добавления («Ваш комментарий» + кнопка «Отправить комментарий»).
 */
const props = defineProps<{
  comments: RequestComment[]
  currentUserName: string
}>()

const emit = defineEmits<{ submit: [text: string] }>()

const draft = ref('')
const sending = ref(false)
const maxChars = 500

const trimmed = computed(() => draft.value.trim())
const canSend = computed(() => trimmed.value.length > 0 && !sending.value)

async function submit() {
  if (!canSend.value) return
  sending.value = true
  // Имитация отправки на сервер
  await new Promise((resolve) => setTimeout(resolve, 400))
  emit('submit', trimmed.value)
  draft.value = ''
  sending.value = false
}
</script>

<template>
  <div class="flex flex-col gap-5">
    <ul v-if="comments.length" class="flex flex-col gap-4" aria-label="Комментарии">
      <li v-for="comment in comments" :key="comment.id" class="flex gap-3">
        <UserAvatar :name="comment.author" size="sm" />
        <div class="min-w-0 flex-1 rounded border border-wf-border bg-wf-bg/40 px-4 py-3">
          <p class="text-xs font-semibold text-wf-text">
            {{ comment.author }}
            <span class="ml-1 font-normal text-wf-text-muted">· {{ formatDateTime(comment.at) }}</span>
          </p>
          <p class="mt-1 text-sm leading-relaxed whitespace-pre-line text-wf-text-soft">
            {{ comment.text }}
          </p>
        </div>
      </li>
    </ul>
    <p v-else class="rounded border border-wf-border bg-wf-bg/40 px-4 py-3 text-sm text-wf-text-muted">
      Комментариев пока нет. Задайте вопрос автору заявки или уточните детали.
    </p>

    <form class="flex flex-col gap-3" @submit.prevent="submit">
      <label for="new-comment" class="text-xs leading-4 font-semibold text-wf-text">
        Ваш комментарий
      </label>
      <AppTextarea
        id="new-comment"
        v-model="draft"
        placeholder="Напишите сообщение…"
        :rows="3"
        :disabled="sending"
        :max-chars="maxChars"
      />
      <div class="flex items-center justify-between gap-3">
        <span class="text-xs text-wf-text-muted tabular-nums" aria-live="polite">
          {{ draft.length }} / {{ maxChars }}
        </span>
        <AppButton type="submit" size="sm" :disabled="!canSend" :loading="sending">
          Отправить комментарий
        </AppButton>
      </div>
    </form>
  </div>
</template>
