import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { usePasswordChange } from '~/composables/usePasswordChange'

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

describe('usePasswordChange', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('start を呼ぶと editing が true になる', () => {
    const { editing, start } = usePasswordChange()
    start()
    expect(editing.value).toBe(true)
  })

  it('cancel を呼ぶと editing が false になる', () => {
    const { editing, start, cancel } = usePasswordChange()
    start()
    cancel()
    expect(editing.value).toBe(false)
  })

  it('newPassword と confirmPassword が一致しない場合は error がセットされる', async () => {
    const { newPassword, confirmPassword, error, start, submit } = usePasswordChange()
    start()
    newPassword.value = 'newPass123'
    confirmPassword.value = 'differentPass'
    await submit()

    expect(error.value).toBe('パスワードが一致しません')
  })

  it('submit 成功時は success が true になり editing が false になる', async () => {
    mockApi.patch.mockResolvedValue({})

    const { editing, currentPassword, newPassword, confirmPassword, success, start, submit } =
      usePasswordChange()
    start()
    currentPassword.value = 'oldPass123'
    newPassword.value = 'newPass456'
    confirmPassword.value = 'newPass456'
    await submit()

    expect(editing.value).toBe(false)
    expect(success.value).toBe(true)
  })

  it('submit 失敗時は error にメッセージがセットされる', async () => {
    mockApi.patch.mockRejectedValue({
      response: { data: { message: 'Invalid password' } },
    })

    const { currentPassword, newPassword, confirmPassword, error, start, submit } =
      usePasswordChange()
    start()
    currentPassword.value = 'wrong'
    newPassword.value = 'newPass456'
    confirmPassword.value = 'newPass456'
    await submit()

    expect(error.value).toBe('Invalid password')
  })
})
