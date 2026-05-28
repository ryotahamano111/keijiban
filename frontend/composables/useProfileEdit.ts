import { ref } from 'vue'
import { useProfileStore } from '~/stores/profile'

export function useProfileEdit() {
  const profileStore = useProfileStore()

  const editing = ref(false)
  const name = ref('')
  const email = ref('')
  const loading = ref(false)
  const error = ref('')
  const success = ref(false)

  function start() {
    name.value = profileStore.profile!.name
    email.value = profileStore.profile!.email
    error.value = ''
    success.value = false
    editing.value = true
  }

  function cancel() {
    editing.value = false
    error.value = ''
  }

  function reset() {
    editing.value = false
    error.value = ''
    success.value = false
  }

  async function submit() {
    error.value = ''
    success.value = false
    loading.value = true
    try {
      await profileStore.updateProfile(name.value, email.value)
      success.value = true
      editing.value = false
    } catch (e: unknown) {
      const err = e as { response?: { data?: { message?: string } } }
      error.value = err.response?.data?.message || '更新に失敗しました'
    } finally {
      loading.value = false
    }
  }

  return { editing, name, email, loading, error, success, start, cancel, reset, submit }
}
