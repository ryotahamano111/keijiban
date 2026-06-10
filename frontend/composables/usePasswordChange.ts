import { ref } from 'vue'
import { useProfileStore } from '~/stores/profile'

export function usePasswordChange() {
  const profileStore = useProfileStore()

  const editing = ref(false)
  const currentPassword = ref('')
  const newPassword = ref('')
  const confirmPassword = ref('')
  const loading = ref(false)
  const error = ref('')
  const success = ref(false)

  function start() {
    currentPassword.value = ''
    newPassword.value = ''
    confirmPassword.value = ''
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
    if (newPassword.value !== confirmPassword.value) {
      error.value = 'パスワードが一致しません'
      return
    }
    loading.value = true
    try {
      await profileStore.changePassword(currentPassword.value, newPassword.value)
      success.value = true
      editing.value = false
      currentPassword.value = ''
      newPassword.value = ''
      confirmPassword.value = ''
    } catch (e: unknown) {
      const err = e as { response?: { data?: { message?: string } } }
      error.value = err.response?.data?.message || 'パスワードの変更に失敗しました'
    } finally {
      loading.value = false
    }
  }

  return {
    editing,
    currentPassword,
    newPassword,
    confirmPassword,
    loading,
    error,
    success,
    start,
    cancel,
    reset,
    submit,
  }
}
