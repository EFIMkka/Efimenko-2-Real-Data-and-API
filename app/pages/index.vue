<script setup lang="ts">
/** Лендинг — по макету Figma 1.01 «Главная»: hero, шаги, возможности, подвал */
definePageMeta({ layout: 'public' })
</script>

<template>
  <div>
    <!-- Первый экран: текст и графика -->
    <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-10">
      <div class="flex flex-col items-center gap-10 lg:flex-row">
        <div class="flex max-w-xl flex-col gap-6 text-center lg:text-left">
          <p class="text-xs leading-4 font-semibold tracking-wider text-wf-text-soft uppercase">
            Заявки · Команда · Результат
          </p>
          <h1 class="text-4xl leading-tight font-bold text-white sm:text-5xl">
            Поддержка, в&nbsp;которой ничего не&nbsp;теряется
          </h1>
          <p class="text-sm leading-5 text-wf-text-soft">
            От первого обращения до решения — управляйте заявками, назначайте исполнителей
            и&nbsp;держите сроки под контролем.
          </p>
          <div class="flex justify-center lg:justify-start">
            <NuxtLink
              to="/login"
              class="wf-action-gradient inline-flex items-center rounded px-6 py-2.5 text-sm font-medium text-white transition focus-visible:outline-none"
            >
              Начать работу
            </NuxtLink>
          </div>
        </div>

        <!-- Графика: октагональное кольцо (по макету Figma) -->
        <div class="relative mx-auto flex size-56 shrink-0 items-center justify-center sm:size-72 lg:size-96" aria-hidden="true">
          <svg viewBox="0 0 200 200" class="size-full">
            <defs>
              <linearGradient id="ring-grad-a" x1="0" y1="0" x2="200" y2="200" gradientUnits="userSpaceOnUse">
                <stop stop-color="#79CEE8" />
                <stop offset="0.55" stop-color="#635BFF" />
                <stop offset="1" stop-color="#C548AB" />
              </linearGradient>
              <linearGradient id="ring-grad-b" x1="200" y1="0" x2="0" y2="200" gradientUnits="userSpaceOnUse">
                <stop stop-color="#C548AB" />
                <stop offset="0.5" stop-color="#635BFF" />
                <stop offset="1" stop-color="#79CEE8" />
              </linearGradient>
            </defs>
            <path d="M100 8 168 32l24 68-24 68-68 24-68-24-24-68 24-68L100 8Z" fill="none" stroke="url(#ring-grad-a)" stroke-width="3" opacity="0.9" />
            <path d="M100 26 150 44l18 56-18 56-50 18-50-18-18-56 18-56L100 26Z" fill="none" stroke="url(#ring-grad-b)" stroke-width="2" opacity="0.55" />
            <path d="M100 48 132 60l12 40-12 40-32 12-32-12-12-40 12-40L100 48Z" fill="none" stroke="url(#ring-grad-a)" stroke-width="2" opacity="0.4" />
            <path d="M100 74 116 82l8 18-8 18-16 8-16-8-8-18 8-18L100 74Z" fill="url(#ring-grad-a)" opacity="0.22" />
          </svg>
        </div>
      </div>
    </section>

    <!-- Пример рабочего процесса: 01 · 02 · 03 -->
    <section id="steps" class="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-10">
      <div class="grid gap-4 sm:grid-cols-3">
        <div class="wf-card p-6">
          <h3 class="text-base leading-6 font-semibold text-wf-text">01&nbsp;&nbsp;Создайте заявку</h3>
          <p class="mt-3 text-sm leading-5 text-wf-text-muted">
            Опишите проблему — заявка попадёт в общий список со статусом и приоритетом.
          </p>
        </div>
        <div class="wf-card p-6">
          <h3 class="text-base leading-6 font-semibold text-wf-text">02&nbsp;&nbsp;Назначьте исполнителя</h3>
          <p class="mt-3 text-sm leading-5 text-wf-text-muted">
            У каждой заявки есть ответственный — видно, кто ведёт обращение.
          </p>
        </div>
        <div class="wf-card p-6">
          <h3 class="text-base leading-6 font-semibold text-wf-text">03&nbsp;&nbsp;Подтвердите решение</h3>
          <p class="mt-3 text-sm leading-5 text-wf-text-muted">
            Сроки реакции и решения всегда на виду, история сохраняется.
          </p>
        </div>
      </div>
    </section>

    <!-- Возможности: «Одна система для всей команды» -->
    <section id="features" class="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-10">
      <h2 class="text-2xl leading-9 font-bold text-wf-text">Одна система для всей команды</h2>
      <div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div class="wf-card flex flex-col gap-4 p-6">
          <h3 class="text-base leading-6 font-semibold text-wf-text">Все обращения рядом</h3>
          <p class="text-sm leading-5 text-wf-text-muted">
            Статусы, приоритеты и история общения — в одном списке.
          </p>
        </div>
        <div class="wf-card flex flex-col gap-4 p-6">
          <h3 class="text-base leading-6 font-semibold text-wf-text">Понятная ответственность</h3>
          <p class="text-sm leading-5 text-wf-text-muted">
            У каждой заявки есть исполнитель.
          </p>
        </div>
        <div class="wf-card flex flex-col gap-4 p-6">
          <h3 class="text-base leading-6 font-semibold text-wf-text">Контроль сроков</h3>
          <p class="text-sm leading-5 text-wf-text-muted">
            Сроки реакции и решения всегда видны.
          </p>
        </div>
      </div>
    </section>
  </div>
</template>
