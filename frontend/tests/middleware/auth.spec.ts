import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useAuthStore } from '~/stores/auth'

const mockAxiosInstance = vi.hoisted(() => ({
  post: vi.fn(),
  get: vi.fn(),
}))

vi.mock('axios', () => ({
  default: { create: vi.fn(() => mockAxiosInstance) },
}))

const navigateToMock = vi.hoisted(() => vi.fn())
vi.mock('#app', async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>()
  return { ...actual, navigateTo: navigateToMock }
})

describe('auth middleware', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    navigateToMock.mockClear()
  })

  it('token がない場合は /login にリダイレクトされる', async () => {
    const authStore = useAuthStore()
    authStore.token = null

    const middleware = await import('~/middleware/auth').then((m) => m.default)
    middleware({} as Parameters<typeof middleware>[0])

    expect(navigateToMock).toHaveBeenCalledWith('/login')
  })

  it('token がある場合はリダイレクトされない', async () => {
    const authStore = useAuthStore()
    authStore.token = 'mock-token'

    const middleware = await import('~/middleware/auth').then((m) => m.default)
    middleware({} as Parameters<typeof middleware>[0])

    expect(navigateToMock).not.toHaveBeenCalled()
  })
})
