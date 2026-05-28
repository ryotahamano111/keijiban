import { computed } from 'vue'
import { useAuthStore } from '~/stores/auth'

export function useThreadPermissions(authorId: number) {
  const authStore = useAuthStore()

  const canDelete = computed(() => {
    if (!authStore.user) return false
    return authStore.user.id === authorId || authStore.user.role === 'ADMIN'
  })

  return { canDelete }
}

export function usePostPermissions(authorId: number) {
  const authStore = useAuthStore()

  const canEdit = computed(() => authStore.user?.id === authorId)

  const canDelete = computed(() => {
    if (!authStore.user) return false
    return authStore.user.id === authorId || authStore.user.role === 'ADMIN'
  })

  return { canEdit, canDelete }
}
