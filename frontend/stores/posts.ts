import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useApiClient } from '~/composables/useApiClient'
import { useThreadsStore } from '~/stores/threads'
import type { Post } from '~/types'

export const usePostsStore = defineStore('posts', () => {
  const loading = ref(false)

  async function createPost(threadId: number, body: string) {
    const client = useApiClient()
    loading.value = true
    try {
      const { data } = await client.post<Post>(`/api/threads/${threadId}/posts`, { body })
      const threadsStore = useThreadsStore()
      if (threadsStore.currentThread) {
        threadsStore.currentThread.posts = [...(threadsStore.currentThread.posts || []), data]
      }
      return data
    } finally {
      loading.value = false
    }
  }

  async function updatePost(postId: number, body: string) {
    const client = useApiClient()
    loading.value = true
    try {
      const { data } = await client.put<Post>(`/api/posts/${postId}`, { body })
      const threadsStore = useThreadsStore()
      if (threadsStore.currentThread?.posts) {
        const idx = threadsStore.currentThread.posts.findIndex((p) => p.id === postId)
        if (idx !== -1) threadsStore.currentThread.posts[idx] = data
      }
      return data
    } finally {
      loading.value = false
    }
  }

  async function deletePost(postId: number) {
    const client = useApiClient()
    loading.value = true
    try {
      await client.delete(`/api/posts/${postId}`)
      const threadsStore = useThreadsStore()
      if (threadsStore.currentThread?.posts) {
        threadsStore.currentThread.posts = threadsStore.currentThread.posts.filter(
          (p) => p.id !== postId
        )
      }
    } finally {
      loading.value = false
    }
  }

  return { loading, createPost, updatePost, deletePost }
})
