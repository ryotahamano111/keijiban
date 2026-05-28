import { vi } from 'vitest'
import { ref, computed, watch, onMounted, reactive } from 'vue'

export { ref, computed, watch, onMounted, reactive }

export const useRuntimeConfig = () => ({
  public: { apiBase: 'http://localhost:3000' },
})

export const navigateTo = vi.fn()

export const defineNuxtRouteMiddleware = ( fn: (...args: unknown[]) => unknown ) => fn

export const useRoute = vi.fn(() => ({
  params: {},
  query: {},
}))

export const useRouter = vi.fn(() => ({
  push: vi.fn(),
  replace: vi.fn(),
}))
