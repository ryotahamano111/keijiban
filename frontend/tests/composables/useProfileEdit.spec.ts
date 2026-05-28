import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useProfileStore } from '~/stores/profile'
import { useProfileEdit } from '~/composables/useProfileEdit'
import type { User } from '~/types'

const mockApi = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
}))

vi.mock('~/composables/useApiClient', () => ({
  useApiClient: () => mockApi,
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

describe('useProfileEdit', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('start を呼ぶと editing が true になり現在のプロフィール値がセットされる', () => {
    const profileStore = useProfileStore()
    profileStore.profile = { ...mockUser }

    const { editing, name, email, start } = useProfileEdit()
    start()

    expect(editing.value).toBe(true)
    expect(name.value).toBe('テストユーザー')
    expect(email.value).toBe('test@example.com')
  })

  it('cancel を呼ぶと editing が false になる', () => {
    const profileStore = useProfileStore()
    profileStore.profile = { ...mockUser }

    const { editing, start, cancel } = useProfileEdit()
    start()
    cancel()

    expect(editing.value).toBe(false)
  })

  it('submit 成功時は success が true になり editing が false になる', async () => {
    const updatedUser = { ...mockUser, name: '更新後' }
    mockApi.patch.mockResolvedValue({ data: updatedUser })

    const profileStore = useProfileStore()
    profileStore.profile = { ...mockUser }

    const { editing, success, start, submit } = useProfileEdit()
    start()
    await submit()

    expect(editing.value).toBe(false)
    expect(success.value).toBe(true)
  })

  it('submit 失敗時は error にメッセージがセットされる', async () => {
    mockApi.patch.mockRejectedValue({
      response: { data: { message: '更新に失敗' } },
    })

    const profileStore = useProfileStore()
    profileStore.profile = { ...mockUser }

    const { error, start, submit } = useProfileEdit()
    start()
    await submit()

    expect(error.value).toBe('更新に失敗')
  })
})
