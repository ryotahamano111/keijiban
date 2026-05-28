import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { defineComponent, ref } from 'vue'
import { useAuthStore } from '~/stores/auth'
import { usePostsStore } from '~/stores/posts'
import { useThreadsStore } from '~/stores/threads'
import { usePostPermissions } from '~/composables/usePermissions'
import { useAvatarUrl } from '~/composables/useAvatarUrl'
import PostItem from '~/components/PostItem.vue'
import type { Post } from '~/types'

vi.mock('vuetify', () => ({
  useDisplay: () => ({ mobile: ref(false) }),
}))

const mockApi = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  delete: vi.fn(),
}))
vi.mock('~/composables/useApiClient', () => ({ useApiClient: () => mockApi }))

const VCard = { template: '<div class="v-card"><slot /></div>' }
const VCardText = { template: '<div><slot /></div>' }
const VRow = { template: '<div class="v-row"><slot /></div>' }
const VCol = { template: '<div class="v-col"><slot /></div>' }
const VBtn = defineComponent({
  props: ['color', 'icon', 'variant', 'size', 'loading'],
  emits: ['click'],
  template: '<button class="v-btn" @click="$emit(\'click\', $event)"><slot /></button>',
})
const VTextarea = defineComponent({
  props: ['modelValue', 'rows', 'autoGrow'],
  emits: ['update:modelValue'],
  template: `<textarea
    class="v-textarea"
    :value="modelValue"
    @input="$emit('update:modelValue', $event.target.value)"
  ></textarea>`,
})
const VDialog = defineComponent({
  props: ['modelValue', 'maxWidth'],
  template: '<div v-if="modelValue" class="v-dialog"><slot /></div>',
})
const VCardTitle = { template: '<div><slot /></div>' }
const VCardActions = { template: '<div class="v-card-actions"><slot /></div>' }
const VAvatar = { template: '<div><slot /></div>' }
const VImg = { template: '<img />' }

const stubs = {
  VCard,
  VCardText,
  VRow,
  VCol,
  VBtn,
  VTextarea,
  VDialog,
  VCardTitle,
  VCardActions,
  VAvatar,
  VImg,
}

const mockPost: Post = {
  id: 1,
  body: 'テスト投稿内容',
  threadId: 1,
  authorId: 5,
  author: { id: 5, name: '投稿者', avatarUrl: null },
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
}

const mockUser = {
  id: 5,
  name: '投稿者',
  email: 'author@example.com',
  role: 'USER' as const,
  avatarUrl: null,
  isActive: true,
  createdAt: '2024-01-01T00:00:00.000Z',
}

describe('PostItem', () => {
  let pinia: ReturnType<typeof createPinia>

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
    Object.assign(globalThis, {
      useAuthStore,
      usePostsStore,
      usePostPermissions,
      useAvatarUrl,
    })
    vi.clearAllMocks()
  })

  function mountComponent() {
    return mount(PostItem, {
      global: { plugins: [pinia], stubs },
      props: { post: mockPost },
    })
  }

  it('投稿本文が表示される', () => {
    const wrapper = mountComponent()
    expect(wrapper.text()).toContain('テスト投稿内容')
  })

  it('未ログイン時は編集・削除ボタンが表示されない', () => {
    const wrapper = mountComponent()
    expect(wrapper.find('.v-btn').exists()).toBe(false)
  })

  it('投稿作者が編集ボタンをクリックするとテキストエリアが表示される', async () => {
    const authStore = useAuthStore()
    authStore.user = mockUser

    const wrapper = mountComponent()
    // デスクトップレイアウトでの先頭ボタンが編集ボタン（mdi-pencil）
    const editBtn = wrapper.findAll('.v-btn')[0]
    await editBtn.trigger('click')

    expect(wrapper.find('.v-textarea').exists()).toBe(true)
  })

  it('削除確認で OK を押すと deletePost が呼ばれる', async () => {
    mockApi.delete.mockResolvedValue({})
    const authStore = useAuthStore()
    authStore.user = mockUser

    const threadsStore = useThreadsStore()
    threadsStore.currentThread = {
      id: 1,
      title: 'Test',
      authorId: 1,
      author: { id: 1, name: 'A', avatarUrl: null },
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-01T00:00:00.000Z',
      posts: [mockPost],
    }

    const wrapper = mountComponent()
    // 削除ボタンは編集ボタンの次（index 1）
    const deleteBtn = wrapper.findAll('.v-btn')[1]
    await deleteBtn.trigger('click') // 確認ダイアログを開く

    const okBtn = wrapper.findAll('button').find((b) => b.text() === 'OK')
    await okBtn!.trigger('click')
    await wrapper.vm.$nextTick()

    expect(mockApi.delete).toHaveBeenCalledWith('/api/posts/1')
  })
})
