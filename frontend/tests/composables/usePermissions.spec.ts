import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useAuthStore } from '~/stores/auth'
import { useThreadPermissions, usePostPermissions } from '~/composables/usePermissions'
import type { User } from '~/types'

const makeUser = (overrides: Partial<User> = {}): User => ({
  id: 1,
  name: 'テストユーザー',
  email: 'test@example.com',
  role: 'USER',
  avatarUrl: null,
  isActive: true,
  createdAt: '2024-01-01T00:00:00.000Z',
  ...overrides,
})

describe('useThreadPermissions', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('未ログイン時は canDelete が false', () => {
    const { canDelete } = useThreadPermissions(1)
    expect(canDelete.value).toBe(false)
  })

  it('スレッド作成者は canDelete が true', () => {
    const authStore = useAuthStore()
    authStore.user = makeUser({ id: 1 })

    const { canDelete } = useThreadPermissions(1)
    expect(canDelete.value).toBe(true)
  })

  it('他ユーザー（一般）は canDelete が false', () => {
    const authStore = useAuthStore()
    authStore.user = makeUser({ id: 2, role: 'USER' })

    const { canDelete } = useThreadPermissions(1)
    expect(canDelete.value).toBe(false)
  })

  it('管理者は他ユーザーのスレッドでも canDelete が true', () => {
    const authStore = useAuthStore()
    authStore.user = makeUser({ id: 2, role: 'ADMIN' })

    const { canDelete } = useThreadPermissions(1)
    expect(canDelete.value).toBe(true)
  })
})

describe('usePostPermissions', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('未ログイン時は canEdit と canDelete が false', () => {
    const { canEdit, canDelete } = usePostPermissions(1)
    expect(canEdit.value).toBe(false)
    expect(canDelete.value).toBe(false)
  })

  it('投稿者は canEdit と canDelete が true', () => {
    const authStore = useAuthStore()
    authStore.user = makeUser({ id: 1 })

    const { canEdit, canDelete } = usePostPermissions(1)
    expect(canEdit.value).toBe(true)
    expect(canDelete.value).toBe(true)
  })

  it('他ユーザー（一般）は canEdit が false、canDelete が false', () => {
    const authStore = useAuthStore()
    authStore.user = makeUser({ id: 2, role: 'USER' })

    const { canEdit, canDelete } = usePostPermissions(1)
    expect(canEdit.value).toBe(false)
    expect(canDelete.value).toBe(false)
  })

  it('管理者は canEdit が false、canDelete が true', () => {
    const authStore = useAuthStore()
    authStore.user = makeUser({ id: 2, role: 'ADMIN' })

    const { canEdit, canDelete } = usePostPermissions(1)
    expect(canEdit.value).toBe(false)
    expect(canDelete.value).toBe(true)
  })
})
