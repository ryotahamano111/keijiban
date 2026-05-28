import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { defineComponent } from 'vue'
import { useAuthStore } from '~/stores/auth'
import { useThreadsStore } from '~/stores/threads'
import { useThreadPermissions } from '~/composables/usePermissions'
import ThreadCard from '~/components/ThreadCard.vue'
import type { Thread } from '~/types'

const mockApi = vi.hoisted(() => ({ get: vi.fn(), delete: vi.fn() }))
vi.mock('~/composables/useApiClient', () => ({ useApiClient: () => mockApi }))

const VCard = defineComponent({
  emits: ['click'],
  template: '<div @click="$emit(\'click\')"><slot /></div>',
})
const VCardTitle = { template: '<div class="card-title"><slot /></div>' }
const VCardSubtitle = { template: '<div class="card-subtitle"><slot /></div>' }
const VBtn = defineComponent({
  props: ['color', 'icon', 'variant', 'size'],
  emits: ['click'],
  template: '<button class="v-btn" @click="$emit(\'click\', $event)"><slot /></button>',
})
const VDialog = defineComponent({
  props: ['modelValue', 'maxWidth'],
  template: '<div v-if="modelValue" class="v-dialog"><slot /></div>',
})
const VCardText = { template: '<div><slot /></div>' }
const VCardActions = { template: '<div class="v-card-actions"><slot /></div>' }

const stubs = { VCard, VCardTitle, VCardSubtitle, VBtn, VDialog, VCardText, VCardActions }

const mockThread: Thread = {
  id: 1,
  title: 'テストスレッド',
  authorId: 10,
  author: { id: 10, name: 'テストユーザー', avatarUrl: null },
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
  _count: { posts: 5 },
}

const mockUser = {
  id: 10,
  name: 'テストユーザー',
  email: 'test@example.com',
  role: 'USER' as const,
  avatarUrl: null,
  isActive: true,
  createdAt: '2024-01-01T00:00:00.000Z',
}

describe('ThreadCard', () => {
  let pinia: ReturnType<typeof createPinia>

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
    Object.assign(globalThis, { useAuthStore, useThreadsStore, useThreadPermissions })
    vi.clearAllMocks()
  })

  function mountComponent() {
    return mount(ThreadCard, {
      global: { plugins: [pinia], stubs },
      props: { thread: mockThread },
    })
  }

  it('スレッドのタイトルが表示される', () => {
    const wrapper = mountComponent()
    expect(wrapper.text()).toContain('テストスレッド')
  })

  it('スレッドの投稿数が表示される', () => {
    const wrapper = mountComponent()
    expect(wrapper.text()).toContain('5件の投稿')
  })

  it('未ログイン時は削除ボタンが表示されない', () => {
    const wrapper = mountComponent()
    expect(wrapper.find('.v-btn').exists()).toBe(false)
  })

  it('スレッド作成者には削除ボタンが表示される', () => {
    const authStore = useAuthStore()
    authStore.user = mockUser
    const wrapper = mountComponent()
    expect(wrapper.find('.v-btn').exists()).toBe(true)
  })

  it('削除確認で OK を押すと deleteThread が呼ばれ deleted が emit される', async () => {
    mockApi.delete.mockResolvedValue({})
    const authStore = useAuthStore()
    authStore.user = mockUser
    const threadsStore = useThreadsStore()
    threadsStore.threads = [mockThread]

    const wrapper = mountComponent()
    await wrapper.find('.v-btn').trigger('click') // 確認ダイアログを開く

    const okBtn = wrapper.findAll('button').find((b) => b.text() === 'OK')
    await okBtn!.trigger('click')
    await wrapper.vm.$nextTick()

    expect(mockApi.delete).toHaveBeenCalledWith('/api/threads/1')
    expect(wrapper.emitted('deleted')).toBeTruthy()
  })
})
