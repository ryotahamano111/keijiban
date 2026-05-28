import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'happy-dom',
    setupFiles: ['./tests/setup.ts'],
    globals: true,
  },
  resolve: {
    alias: {
      '~': resolve(__dirname, '.'),
      '#app': resolve(__dirname, 'tests/__mocks__/nuxt-app.ts'),
      '#imports': resolve(__dirname, 'tests/__mocks__/nuxt-imports.ts'),
    },
  },
})
