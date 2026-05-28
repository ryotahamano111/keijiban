import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { defineComponent } from 'vue'
import { usePostsStore } from '~/stores/posts'
import PostForm from '~/components/PostForm.vue'

const mockApi = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  delete: vi.fn(),
}))
vi.mock('~/composables/useApiClient', () => ({ useApiClient: () => mockApi }))

const VTextarea = defineComponent({
  props: ['modelValue', 'label', 'rows', 'autoGrow', 'disabled'],
  emits: ['update:modelValue'],
  template: `<textarea
    :value="modelValue"
    :disabled="disabled"
    @input="$emit('update:modelValue', $event.target.value)"
  ></textarea>`,
})

const VBtn = defineComponent({
  props: ['color', 'loading', 'disabled'],
  emits: ['click'],
  template: '<button :disabled="disabled || loading" @click="$emit(\'click\')"><slot /></button>',
})

describe('PostForm', () => {
  let pinia: ReturnType<typeof createPinia>

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
    Object.assign(globalThis, { usePostsStore })
    vi.clearAllMocks()
  })

  function mountComponent() {
    return mount(PostForm, {
      global: { plugins: [pinia], stubs: { VTextarea, VBtn } },
      props: { threadId: 1 },
    })
  }

  it('初期状態では投稿ボタンが disabled', () => {
    const wrapper = mountComponent()
    expect((wrapper.find('button').element as HTMLButtonElement).disabled).toBe(true)
  })

  it('テキストを入力すると投稿ボタンが有効になる', async () => {
    const wrapper = mountComponent()
    await wrapper.find('textarea').setValue('テスト投稿')
    expect((wrapper.find('button').element as HTMLButtonElement).disabled).toBe(false)
  })

  it('投稿ボタンをクリックすると createPost が呼ばれる', async () => {
    mockApi.post.mockResolvedValue({
      data: { id: 1, body: 'テスト投稿', author: { id: 1, name: 'Test', avatarUrl: null } },
    })
    const wrapper = mountComponent()
    await wrapper.find('textarea').setValue('テスト投稿')
    await wrapper.find('button').trigger('click')
    expect(mockApi.post).toHaveBeenCalledWith('/api/threads/1/posts', { body: 'テスト投稿' })
  })

  it('送信後にテキストエリアがクリアされる', async () => {
    mockApi.post.mockResolvedValue({
      data: { id: 1, body: 'テスト', author: { id: 1, name: 'Test', avatarUrl: null } },
    })
    const wrapper = mountComponent()
    await wrapper.find('textarea').setValue('テスト投稿')
    await wrapper.find('button').trigger('click')
    await flushPromises()
    expect((wrapper.find('textarea').element as HTMLTextAreaElement).value).toBe('')
  })
})
