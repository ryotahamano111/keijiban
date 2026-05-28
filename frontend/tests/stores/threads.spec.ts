import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useThreadsStore } from '~/stores/threads'

const mockApi = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  delete: vi.fn(),
}))

vi.mock('~/composables/useApiClient', () => ({
  useApiClient: () => mockApi,
}))

const mockThread = {
  id: 1,
  title: 'テストスレッド',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
  authorId: 1,
  author: { id: 1, name: 'ユーザー', avatarUrl: null },
  _count: { posts: 0 },
}

describe('useThreadsStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  describe('fetchThreads', () => {
    it('スレッド一覧を取得して threads にセットする', async () => {
      mockApi.get.mockResolvedValue({ data: [mockThread] })
      const store = useThreadsStore()
      await store.fetchThreads()
      expect(store.threads).toEqual([mockThread])
    })

    it('検索クエリがある場合は params に q を付与する', async () => {
      mockApi.get.mockResolvedValue({ data: [] })
      const store = useThreadsStore()
      await store.fetchThreads('Vue')
      expect(mockApi.get).toHaveBeenCalledWith('/api/threads', { params: { q: 'Vue' } })
    })

    it('検索クエリがない場合は params が空オブジェクト', async () => {
      mockApi.get.mockResolvedValue({ data: [] })
      const store = useThreadsStore()
      await store.fetchThreads()
      expect(mockApi.get).toHaveBeenCalledWith('/api/threads', { params: {} })
    })
  })

  describe('fetchThread', () => {
    it('指定 ID のスレッドを取得して currentThread にセットする', async () => {
      mockApi.get.mockResolvedValue({ data: mockThread })
      const store = useThreadsStore()
      await store.fetchThread(1)
      expect(store.currentThread).toEqual(mockThread)
    })
  })

  describe('createThread', () => {
    it('新しいスレッドを POST して返す', async () => {
      mockApi.post.mockResolvedValue({ data: mockThread })
      const store = useThreadsStore()
      const result = await store.createThread('テストスレッド')
      expect(mockApi.post).toHaveBeenCalledWith('/api/threads', { title: 'テストスレッド' })
      expect(result).toEqual(mockThread)
    })
  })

  describe('deleteThread', () => {
    it('指定 ID のスレッドを threads から削除する', async () => {
      mockApi.delete.mockResolvedValue({})
      const store = useThreadsStore()
      store.threads = [
        { ...mockThread, id: 1 },
        { ...mockThread, id: 2, title: '別スレッド' },
      ]
      await store.deleteThread(1)
      expect(store.threads).toHaveLength(1)
      expect(store.threads[0].id).toBe(2)
    })

    it('正しいエンドポイントに DELETE する', async () => {
      mockApi.delete.mockResolvedValue({})
      const store = useThreadsStore()
      store.threads = [{ ...mockThread, id: 1 }]
      await store.deleteThread(1)
      expect(mockApi.delete).toHaveBeenCalledWith('/api/threads/1')
    })
  })
})
