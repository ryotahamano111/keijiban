import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useAuthStore } from '~/stores/auth'
import type { User } from '~/types'

const mockAxiosInstance = vi.hoisted(() => ({
  post: vi.fn(),
  get: vi.fn(),
}))

vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => mockAxiosInstance),
  },
}))

const mockUser: User = {
  id: 1,
  name: 'テストユーザー',
  email: 'test@example.com',
  role: 'USER',
  avatarUrl: null,
  isActive: true,
  createdAt: '2024-01-01T00:00:00.000Z',
}

describe('useAuthStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('初期状態は user と token が null', () => {
    const store = useAuthStore()
    expect(store.user).toBeNull()
    expect(store.token).toBeNull()
  })

  describe('login', () => {
    it('成功時に user と token がストアにセットされる', async () => {
      mockAxiosInstance.post.mockResolvedValue({ data: { token: 'mock-token', user: mockUser } })

      const store = useAuthStore()
      await store.login('test@example.com', 'password')

      expect(store.user).toEqual(mockUser)
      expect(store.token).toBe('mock-token')
    })

    it('正しいエンドポイントに POST する', async () => {
      mockAxiosInstance.post.mockResolvedValue({ data: { token: 'mock-token', user: mockUser } })

      const store = useAuthStore()
      await store.login('test@example.com', 'password')

      expect(mockAxiosInstance.post).toHaveBeenCalledWith('/api/auth/login', {
        email: 'test@example.com',
        password: 'password',
      })
    })
  })

  describe('logout', () => {
    it('user と token が null になる', () => {
      const store = useAuthStore()
      store.user = mockUser
      store.token = 'mock-token'

      store.logout()

      expect(store.user).toBeNull()
      expect(store.token).toBeNull()
    })
  })

  describe('fetchMe', () => {
    it('token がある場合は user がセットされる', async () => {
      mockAxiosInstance.get.mockResolvedValue({ data: mockUser })

      const store = useAuthStore()
      store.token = 'mock-token'
      await store.fetchMe()

      expect(store.user).toEqual(mockUser)
    })

    it('token がない場合は API を呼ばない', async () => {
      const store = useAuthStore()
      store.token = null
      await store.fetchMe()

      expect(mockAxiosInstance.get).not.toHaveBeenCalled()
    })

    it('API エラー時は logout が呼ばれる', async () => {
      mockAxiosInstance.get.mockRejectedValue(new Error('Unauthorized'))

      const store = useAuthStore()
      store.token = 'mock-token'
      await store.fetchMe()

      expect(store.user).toBeNull()
      expect(store.token).toBeNull()
    })
  })
})
