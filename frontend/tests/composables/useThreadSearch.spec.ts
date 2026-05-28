import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useThreadsStore } from '~/stores/threads'
import { useThreadSearch } from '~/composables/useThreadSearch'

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

describe('useThreadSearch', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('search を呼ぶと searchQuery を使って fetchThreads が呼ばれる', async () => {
    mockApi.get.mockResolvedValue({ data: [] })
    const threadsStore = useThreadsStore()
    const fetchSpy = vi.spyOn(threadsStore, 'fetchThreads')

    const { searchQuery, search } = useThreadSearch()
    searchQuery.value = 'Vue'
    await search()

    expect(fetchSpy).toHaveBeenCalledWith('Vue')
  })

  it('clear を呼ぶと searchQuery が空になり全件取得される', async () => {
    mockApi.get.mockResolvedValue({ data: [] })
    const threadsStore = useThreadsStore()
    const fetchSpy = vi.spyOn(threadsStore, 'fetchThreads')

    const { searchQuery, clear } = useThreadSearch()
    searchQuery.value = 'Vue'
    await clear()

    expect(searchQuery.value).toBe('')
    expect(fetchSpy).toHaveBeenCalledWith(undefined)
  })
})
