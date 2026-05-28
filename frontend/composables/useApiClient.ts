import axios from 'axios'
import type { AxiosInstance } from 'axios'
import { useRuntimeConfig, navigateTo } from '#app'
import { useAuthStore } from '~/stores/auth'

export function useApiClient(): AxiosInstance {
  const config = useRuntimeConfig()
  const authStore = useAuthStore()

  const client = axios.create({
    baseURL: config.public.apiBase as string,
  })

  client.interceptors.request.use((cfg) => {
    if (authStore.token) {
      cfg.headers.Authorization = `Bearer ${authStore.token}`
    }
    return cfg
  })

  client.interceptors.response.use(
    (res) => res,
    async (error) => {
      if (error.response?.status === 401) {
        authStore.logout()
        await navigateTo('/login')
      }
      return Promise.reject(error)
    },
  )

  return client
}
