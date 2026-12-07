import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  app: {
    baseURL: process.env.NUXT_APP_BASE_URL || '/',
  },
  nitro: {
    prerender: {
      concurrency: 1,
    },
  },
  routeRules: {
    '/dashboard': { prerender: false },
    '/profile': { prerender: false },
    '/requests': { prerender: false },
    '/requests/**': { prerender: false },
  },
  css: ['~/assets/css/main.css'],
  vite: {
    plugins: [tailwindcss()],
  },
})
