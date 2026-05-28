import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useProfileStore } from '~/stores/profile'
import { useAuthStore } from '~/stores/auth'
import type { User } from '~/types'

const mockApi = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
}))

vi.mock('~/composables/useApiClient', () => ({
  useApiClient: () => mockApi,
}))

const mockAxiosInstance = vi.hoisted(() => ({
  post: vi.fn(),
  get: vi.fn(),
}))

vi.mock('axios', () => ({
  default: { create: vi.fn(() => mockAxiosInstance) },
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

const mockThread = {
  id: 1,
  title: 'スレッド',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
  authorId: 1,
  author: { id: 1, name: 'テストユーザー', avatarUrl: null },
}

const mockPost = {
  id: 1,
  body: '投稿本文',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
  authorId: 1,
  author: { id: 1, name: 'テストユーザー', avatarUrl: null },
  threadId: 1,
  thread: { id: 1, title: 'スレッド' },
}

describe('useProfileStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  describe('fetchProfile', () => {
    it('プロフィール・スレッド・投稿を並列取得してストアにセットする', async () => {
      mockApi.get
        .mockResolvedValueOnce({ data: mockUser })
        .mockResolvedValueOnce({ data: [mockThread] })
        .mockResolvedValueOnce({ data: [mockPost] })

      const store = useProfileStore()
      await store.fetchProfile(1)

      expect(store.profile).toEqual(mockUser)
      expect(store.userThreads).toEqual([mockThread])
      expect(store.userPosts).toEqual([mockPost])
    })

    it('取得中は loading が true になる', async () => {
      let resolveProfile!: (v: unknown) => void
      mockApi.get.mockReturnValueOnce(new Promise((r) => (resolveProfile = r)))
      mockApi.get.mockResolvedValue({ data: [] })

      const store = useProfileStore()
      const fetchPromise = store.fetchProfile(1)
      expect(store.loading).toBe(true)

      resolveProfile({ data: mockUser })
      await fetchPromise
      expect(store.loading).toBe(false)
    })
  })

  describe('updateProfile', () => {
    it('プロフィールを更新して profile と authStore を同期する', async () => {
      const updatedUser = { ...mockUser, name: '更新後', email: 'new@example.com' }
      mockApi.patch.mockResolvedValue({ data: updatedUser })

      const store = useProfileStore()
      store.profile = { ...mockUser }

      const authStore = useAuthStore()
      authStore.user = { ...mockUser }

      await store.updateProfile('更新後', 'new@example.com')

      expect(store.profile).toEqual(updatedUser)
      expect(authStore.user!.name).toBe('更新後')
      expect(authStore.user!.email).toBe('new@example.com')
    })

    it('authStore.user が null の場合もエラーにならない', async () => {
      mockApi.patch.mockResolvedValue({ data: mockUser })

      const store = useProfileStore()
      store.profile = { ...mockUser }

      const authStore = useAuthStore()
      authStore.user = null

      await expect(store.updateProfile('名前', 'email@example.com')).resolves.not.toThrow()
    })
  })

  describe('uploadAvatar', () => {
    it('アバターをアップロードして profile と authStore の avatarUrl を更新する', async () => {
      const newAvatarUrl = '/uploads/avatars/new.jpg'
      mockApi.post.mockResolvedValue({ data: { avatarUrl: newAvatarUrl } })

      const store = useProfileStore()
      store.profile = { ...mockUser }

      const authStore = useAuthStore()
      authStore.user = { ...mockUser }

      const file = new File(['dummy'], 'avatar.jpg', { type: 'image/jpeg' })
      await store.uploadAvatar(file)

      expect(store.profile!.avatarUrl).toBe(newAvatarUrl)
      expect(authStore.user!.avatarUrl).toBe(newAvatarUrl)
    })
  })

  describe('deleteAvatar', () => {
    it('アバターを削除して profile と authStore の avatarUrl を null にする', async () => {
      mockApi.delete.mockResolvedValue({})

      const store = useProfileStore()
      store.profile = { ...mockUser, avatarUrl: '/uploads/avatars/old.jpg' }

      const authStore = useAuthStore()
      authStore.user = { ...mockUser, avatarUrl: '/uploads/avatars/old.jpg' }

      await store.deleteAvatar()

      expect(store.profile!.avatarUrl).toBeNull()
      expect(authStore.user!.avatarUrl).toBeNull()
    })
  })

  describe('toggleActive', () => {
    it('ユーザーを無効化すると profile.isActive が false になる', async () => {
      mockApi.patch.mockResolvedValue({})

      const store = useProfileStore()
      store.profile = { ...mockUser, isActive: true }

      await store.toggleActive(1, false)

      expect(mockApi.patch).toHaveBeenCalledWith('/api/admin/users/1/active', { isActive: false })
      expect(store.profile!.isActive).toBe(false)
    })

    it('ユーザーを有効化すると profile.isActive が true になる', async () => {
      mockApi.patch.mockResolvedValue({})

      const store = useProfileStore()
      store.profile = { ...mockUser, isActive: false }

      await store.toggleActive(1, true)

      expect(mockApi.patch).toHaveBeenCalledWith('/api/admin/users/1/active', { isActive: true })
      expect(store.profile!.isActive).toBe(true)
    })

    it('profile が null の場合でもエラーにならない', async () => {
      mockApi.patch.mockResolvedValue({})

      const store = useProfileStore()
      store.profile = null

      await expect(store.toggleActive(1, false)).resolves.not.toThrow()
    })
  })
})
