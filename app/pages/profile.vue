<script setup lang="ts">
import AppButton from '~/components/ui/AppButton.vue'
import AppInput from '~/components/ui/AppInput.vue'
import AppSelect from '~/components/ui/AppSelect.vue'
import UserAvatar from '~/components/common/UserAvatar.vue'
import { DEMO_USER } from '~/utils/mock-data'

/**
 * Профиль — по макету Figma 1.06: карточка данных (имя, e-mail, роль,
 * «Сохранить изменения»), карточка «Настройки интерфейса» (плотность списка)
 * и кнопка «Выйти из аккаунта».
 */
const { user, isLoggedIn, logout } = useAuth()
const router = useRouter()

const name = ref(user.value?.name ?? DEMO_USER.name)
const email = ref(user.value?.email ?? DEMO_USER.email)
const density = ref('comfortable')
const saving = ref(false)
const saved = ref(false)
const nameError = computed(() => (name.value.trim().length < 2 ? 'Введите имя' : ''))
const emailError = computed(() =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value) ? '' : 'Некорректный e-mail',
)

const DENSITY_OPTIONS = [
  { value: 'comfortable', label: 'Комфортная' },
  { value: 'compact', label: 'Компактная' },
]

async function save() {
  if (saving.value || nameError.value || emailError.value) return
  saving.value = true
  // Имитация запроса к серверу
  await new Promise((resolve) => setTimeout(resolve, 600))
  if (user.value) {
    user.value = { ...user.value, name: name.value, email: email.value }
  }
  saving.value = false
  saved.value = true
  setTimeout(() => (saved.value = false), 2500)
}

function onLogout() {
  logout()
  router.push('/login')
}

useHead(() => ({ title: 'Профиль · WorkFlow' }))
</script>

<template>
  <div class="flex max-w-3xl flex-col gap-6">
    <header class="flex flex-col gap-1">
      <h1 class="text-2xl leading-9 font-bold text-wf-text">Профиль</h1>
      <p class="text-sm leading-5 text-wf-text-muted">Ваши данные и настройки интерфейса</p>
    </header>

    <form class="wf-card flex flex-col gap-5 p-6" aria-label="Личные данные" @submit.prevent="save">
      <h2 class="text-base leading-6 font-semibold text-wf-text">Личные данные</h2>

      <div class="flex items-center gap-4">
        <UserAvatar :name="name || DEMO_USER.name" size="lg" />
        <div class="text-sm text-wf-text-muted">Роль: {{ user?.role ?? DEMO_USER.role }}</div>
      </div>

      <div class="grid gap-4 sm:grid-cols-2">
        <AppInput v-model="name" label="Имя" placeholder="Анна Кузнецова" :error="nameError" />
        <AppInput
          v-model="email"
          label="Электронная почта"
          type="email"
          placeholder="0000@mail.demo"
          :error="emailError"
          hint="Изменения сохраняются локально (mock-режим)"
        />
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <AppButton type="submit" :loading="saving" :disabled="!!nameError || !!emailError">
          Сохранить изменения
        </AppButton>
        <p v-if="saved" class="text-sm text-status-done-dot" role="status" aria-live="polite">
          Изменения сохранены
        </p>
      </div>
    </form>

    <section class="wf-card flex flex-col gap-5 p-6" aria-label="Настройки интерфейса">
      <h2 class="text-base leading-6 font-semibold text-wf-text">Настройки интерфейса</h2>
      <div class="w-full sm:max-w-[336px]">
        <AppSelect v-model="density" label="Плотность списка" :options="DENSITY_OPTIONS" />
      </div>
      <p class="text-xs text-wf-text-muted">
        Плотность повлияет на таблицу заявок после подключения backend (этап 2).
      </p>
    </section>

    <div>
      <AppButton v-if="isLoggedIn" variant="secondary" @click="onLogout">Выйти из аккаунта</AppButton>
      <AppButton v-else variant="secondary" @click="navigateTo('/login')">Войти</AppButton>
    </div>
  </div>
</template>
