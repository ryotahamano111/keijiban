import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useApiClient } from '~/composables/useApiClient'
import type { Thread } from '~/types'

export const useThreadsStore = defineStore('threads', () => {
  const threads = ref<Thread[]>([])
  const currentThread = ref<Thread | null>(null)
  const loading = ref(false)

  async function fetchThreads(q?: string) {
    const client = useApiClient()
    loading.value = true
    try {
      const params = q ? { q } : {}
      const { data } = await client.get<Thread[]>('/api/threads', { params })
      threads.value = data
    } finally {
      loading.value = false
    }
  }

  async function fetchThread(id: number) {
    const client = useApiClient()
    loading.value = true
    try {
      const { data } = await client.get<Thread>(`/api/threads/${id}`)
      currentThread.value = data
    } finally {
      loading.value = false
    }
  }

  async function createThread(title: string) {
    const client = useApiClient()
    const { data } = await client.post<Thread>('/api/threads', { title })
    return data
  }

  async function deleteThread(id: number) {
    const client = useApiClient()
    await client.delete(`/api/threads/${id}`)
    threads.value = threads.value.filter((t) => t.id !== id)
  }

  return { threads, currentThread, loading, fetchThreads, fetchThread, createThread, deleteThread }
})
