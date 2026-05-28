import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useApiClient } from '~/composables/useApiClient'
import { useAuthStore } from '~/stores/auth'
import type { User, Thread, Post } from '~/types'

export type UserProfile = User

export const useProfileStore = defineStore('profile', () => {
  const profile = ref<UserProfile | null>(null)
  const userThreads = ref<Thread[]>([])
  const userPosts = ref<(Post & { thread: { id: number; title: string } })[]>([])
  const loading = ref(false)

  async function fetchProfile(userId: number) {
    const client = useApiClient()
    loading.value = true
    try {
      const [profileRes, threadsRes, postsRes] = await Promise.all([
        client.get<UserProfile>(`/api/users/${userId}`),
        client.get<Thread[]>(`/api/users/${userId}/threads`),
        client.get<(Post & { thread: { id: number; title: string } })[]>(
          `/api/users/${userId}/posts`
        ),
      ])
      profile.value = profileRes.data
      userThreads.value = threadsRes.data
      userPosts.value = postsRes.data
    } finally {
      loading.value = false
    }
  }

  async function updateProfile(name: string, email: string) {
    const client = useApiClient()
    const { data } = await client.patch<User>('/api/users/me', { name, email })
    profile.value = data
    const authStore = useAuthStore()
    if (authStore.user) {
      authStore.user.name = data.name
      authStore.user.email = data.email
    }
  }

  async function changePassword(currentPassword: string, newPassword: string) {
    const client = useApiClient()
    await client.patch('/api/users/me/password', { currentPassword, newPassword })
  }

  async function uploadAvatar(file: File) {
    const client = useApiClient()
    const form = new FormData()
    form.append('avatar', file)
    const { data } = await client.post<{ avatarUrl: string }>('/api/users/me/avatar', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    if (profile.value) profile.value.avatarUrl = data.avatarUrl
    const authStore = useAuthStore()
    if (authStore.user) authStore.user.avatarUrl = data.avatarUrl
  }

  async function deleteAvatar() {
    const client = useApiClient()
    await client.delete('/api/users/me/avatar')
    if (profile.value) profile.value.avatarUrl = null
    const authStore = useAuthStore()
    if (authStore.user) authStore.user.avatarUrl = null
  }

  async function toggleActive(userId: number, isActive: boolean) {
    const client = useApiClient()
    await client.patch(`/api/admin/users/${userId}/active`, { isActive })
    if (profile.value) profile.value.isActive = isActive
  }

  return {
    profile,
    userThreads,
    userPosts,
    loading,
    fetchProfile,
    updateProfile,
    changePassword,
    uploadAvatar,
    deleteAvatar,
    toggleActive,
  }
})
