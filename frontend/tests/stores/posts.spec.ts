import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { usePostsStore } from '~/stores/posts'
import { useThreadsStore } from '~/stores/threads'

const mockApi = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  delete: vi.fn(),
}))

vi.mock('~/composables/useApiClient', () => ({
  useApiClient: () => mockApi,
}))

const mockAuthor = { id: 1, name: 'ユーザー', avatarUrl: null }

const makePost = (id: number, body: string) => ({
  id,
  body,
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
  authorId: 1,
  author: mockAuthor,
  threadId: 10,
})

describe('usePostsStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  describe('createPost', () => {
    it('投稿を POST して currentThread.posts に追加する', async () => {
      const newPost = makePost(1, '新しい投稿')
      mockApi.post.mockResolvedValue({ data: newPost })

      const threadsStore = useThreadsStore()
      threadsStore.currentThread = {
        id: 10,
        title: 'スレッド',
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z',
        authorId: 1,
        author: mockAuthor,
        posts: [],
      }

      const store = usePostsStore()
      await store.createPost(10, '新しい投稿')

      expect(mockApi.post).toHaveBeenCalledWith('/api/threads/10/posts', { body: '新しい投稿' })
      expect(threadsStore.currentThread.posts).toHaveLength(1)
      expect(threadsStore.currentThread.posts![0]).toEqual(newPost)
    })

    it('currentThread が null の場合でもエラーにならない', async () => {
      mockApi.post.mockResolvedValue({ data: makePost(1, 'test') })
      const threadsStore = useThreadsStore()
      threadsStore.currentThread = null

      const store = usePostsStore()
      await expect(store.createPost(10, 'test')).resolves.not.toThrow()
    })
  })

  describe('updatePost', () => {
    it('投稿を PUT して currentThread.posts の該当要素をインプレース更新する', async () => {
      const updatedPost = makePost(2, '編集後の内容')
      mockApi.put.mockResolvedValue({ data: updatedPost })

      const threadsStore = useThreadsStore()
      threadsStore.currentThread = {
        id: 10,
        title: 'スレッド',
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z',
        authorId: 1,
        author: mockAuthor,
        posts: [makePost(2, '編集前の内容')],
      }

      const store = usePostsStore()
      await store.updatePost(2, '編集後の内容')

      expect(mockApi.put).toHaveBeenCalledWith('/api/posts/2', { body: '編集後の内容' })
      expect(threadsStore.currentThread.posts![0].body).toBe('編集後の内容')
    })
  })

  describe('deletePost', () => {
    it('投稿を DELETE して currentThread.posts から除外する', async () => {
      mockApi.delete.mockResolvedValue({})

      const threadsStore = useThreadsStore()
      threadsStore.currentThread = {
        id: 10,
        title: 'スレッド',
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z',
        authorId: 1,
        author: mockAuthor,
        posts: [makePost(1, '投稿A'), makePost(2, '投稿B')],
      }

      const store = usePostsStore()
      await store.deletePost(1)

      expect(mockApi.delete).toHaveBeenCalledWith('/api/posts/1')
      expect(threadsStore.currentThread.posts).toHaveLength(1)
      expect(threadsStore.currentThread.posts![0].id).toBe(2)
    })
  })
})
