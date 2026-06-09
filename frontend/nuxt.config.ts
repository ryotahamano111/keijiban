export default defineNuxtConfig({
  devServer: {
    port: 3001,
  },
  modules: ['@pinia/nuxt', '@pinia-plugin-persistedstate/nuxt'],
  css: ['vuetify/styles', '@mdi/font/css/materialdesignicons.css'],
  build: {
    transpile: ['vuetify'],
  },
  runtimeConfig: {
    apiBaseSSR: process.env.API_BASE_URL || 'http://localhost:3000',
    public: {
      apiBase: '',
    },
  },
  vite: {
    define: {
      'process.env.DEBUG': false,
    },
    ssr: {
      noExternal: ['vuetify'],
    },
  },
  compatibilityDate: '2024-07-01',
})
