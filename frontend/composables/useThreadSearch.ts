import { ref } from 'vue'
import { useThreadsStore } from '~/stores/threads'

export function useThreadSearch() {
  const threadsStore = useThreadsStore()
  const searchQuery = ref('')

  async function search() {
    await threadsStore.fetchThreads(searchQuery.value || undefined)
  }

  async function clear() {
    searchQuery.value = ''
    await threadsStore.fetchThreads(undefined)
  }

  return { searchQuery, search, clear }
}
