<script setup lang="ts">
import { AlertCircle, Info } from 'lucide-vue-next'
import AppButton from '~/components/ui/AppButton.vue'
import AppInput from '~/components/ui/AppInput.vue'
import { DEMO_PASSWORD, DEMO_USER } from '~/utils/mock-data'

/** Страница входа — по макету Figma 1.02 «Вход»: центрированная карточка 440px */
definePageMeta({ layout: 'public' })

const { login, isLoggedIn } = useAuth()
const router = useRouter()

// Тестовые данные предзаполнены, чтобы можно было сразу войти на этапе 1 (без backend)
const email = ref(DEMO_USER.email)
const password = ref(DEMO_PASSWORD)
const formError = ref('')
const submitting = ref(false)

const emailError = computed(() =>
  email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value) ? 'Некорректный e-mail' : '',
)

onMounted(() => {
  if (isLoggedIn.value) {
    router.replace('/dashboard')
  }
})

async function submit() {
  if (submitting.value) return
  formError.value = ''

  if (!email.value || !password.value) {
    formError.value = 'Заполните e-mail и пароль'
    return
  }

  submitting.value = true
  const result = await login(email.value, password.value)
  submitting.value = false

  if (result.ok) {
    router.push('/dashboard')
  } else {
    formError.value = result.error ?? 'Не удалось войти'
  }
}
</script>

<template>
  <div class="flex flex-1 items-center justify-center px-4 py-16 sm:px-6">
    <div class="w-full max-w-[440px]">
      <form
        class="wf-card flex flex-col gap-4 p-6"
        aria-label="Форма входа"
        @submit.prevent="submit"
      >
        <h1 class="text-2xl leading-9 font-bold text-wf-text">С возвращением</h1>
        <p class="text-sm leading-5 text-wf-text-muted">Войдите для работы с заявками</p>

        <div
          v-if="formError"
          class="flex items-start gap-2.5 rounded border border-priority-critical/40 bg-status-work/30 px-3.5 py-3 text-sm text-priority-critical"
          role="alert"
        >
          <AlertCircle class="mt-0.5 size-4.5 shrink-0" aria-hidden="true" />
          {{ formError }}
        </div>

        <div class="mt-2 flex flex-col gap-4">
          <AppInput
            v-model="email"
            label="Электронная почта"
            type="email"
            placeholder="0000@mail.demo"
            autocomplete="email"
            required
            :error="emailError"
            :disabled="submitting"
          />

          <AppInput
            v-model="password"
            label="Пароль"
            type="password"
            placeholder="••••••••"
            autocomplete="current-password"
            required
            :disabled="submitting"
          />
        </div>

        <div class="mt-2">
          <AppButton type="submit" block :loading="submitting">
            {{ submitting ? 'Проверяем данные…' : 'Войти' }}
          </AppButton>
        </div>

        <p class="mt-1 text-xs leading-4 font-medium text-wf-link">
          Нет аккаунта? Зарегистрироваться
        </p>
      </form>

      <!-- Подсказка с тестовым доступом (этап 1 — без backend) -->
      <div
        class="mt-4 flex items-start gap-2.5 rounded border border-wf-border bg-wf-surface px-3.5 py-3 text-sm text-wf-text-muted"
        role="note"
      >
        <Info class="mt-0.5 size-4 shrink-0 text-wf-link" aria-hidden="true" />
        <p>
          Тестовый пользователь:
          <span class="font-medium text-wf-text">{{ DEMO_USER.email }}</span> /
          <span class="font-medium text-wf-text">{{ DEMO_PASSWORD }}</span>
          — данные уже заполнены, просто нажмите «Войти».
        </p>
      </div>
    </div>
  </div>
</template>
