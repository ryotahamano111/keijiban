import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { defineComponent, ref } from 'vue'
import { useAuthStore } from '~/stores/auth'
import { useAvatarUrl } from '~/composables/useAvatarUrl'
import AppHeader from '~/components/AppHeader.vue'

vi.mock('vuetify', () => ({
  useDisplay: () => ({ mobile: ref(false) }),
}))

const mockApi = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }))
vi.mock('~/composables/useApiClient', () => ({ useApiClient: () => mockApi }))

const VAppBar = { template: '<header><slot /><slot name="append" /></header>' }
const VToolbarTitle = { template: '<div><slot /></div>' }
const VBtn = defineComponent({
  inheritAttrs: false,
  props: ['to', 'variant', 'size'],
  emits: ['click'],
  template: '<button class="v-btn" v-bind="$attrs" @click="$emit(\'click\')"><slot /></button>',
})
const VAvatar = { template: '<div class="v-avatar"><slot /></div>' }
const VImg = { template: '<img />' }
const VIcon = { template: '<span />' }

const stubs = { VAppBar, VToolbarTitle, VBtn, VAvatar, VImg, VIcon }

const mockUser = {
  id: 1,
  name: 'テストユーザー',
  email: 'test@example.com',
  role: 'USER' as const,
  avatarUrl: null,
  isActive: true,
  createdAt: '2024-01-01T00:00:00.000Z',
}

describe('AppHeader', () => {
  let pinia: ReturnType<typeof createPinia>

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
    Object.assign(globalThis, { useAuthStore, useAvatarUrl })
    vi.clearAllMocks()
  })

  function mountComponent() {
    return mount(AppHeader, { global: { plugins: [pinia], stubs } })
  }

  it('未ログイン時はログインボタンと登録ボタンが表示される', () => {
    const wrapper = mountComponent()
    expect(wrapper.text()).toContain('ログイン')
    expect(wrapper.text()).toContain('登録')
  })

  it('未ログイン時はログアウトボタンが表示されない', () => {
    const wrapper = mountComponent()
    expect(wrapper.text()).not.toContain('ログアウト')
  })

  it('ログイン時はユーザー名が表示される', () => {
    const authStore = useAuthStore()
    authStore.user = mockUser
    const wrapper = mountComponent()
    expect(wrapper.text()).toContain('テストユーザー')
  })

  it('ログアウトボタンをクリックすると authStore がリセットされる', async () => {
    const authStore = useAuthStore()
    authStore.user = mockUser
    authStore.token = 'mock-token'

    const wrapper = mountComponent()
    const logoutBtn = wrapper.findAll('button').find((b) => b.text().includes('ログアウト'))
    await logoutBtn!.trigger('click')

    expect(authStore.user).toBeNull()
    expect(authStore.token).toBeNull()
  })
})
