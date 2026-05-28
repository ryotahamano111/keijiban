import { defineStore } from 'pinia'
import { ref } from 'vue'
import axios from 'axios'
import { useRuntimeConfig } from '#app'
import type { User, AuthResponse } from '~/types'

export const useAuthStore = defineStore(
  'auth',
  () => {
    const user = ref<User | null>(null)
    const token = ref<string | null>(null)

    function createClient() {
      const config = useRuntimeConfig()
      return axios.create({ baseURL: config.public.apiBase as string })
    }

    async function login(email: string, password: string) {
      const { data } = await createClient().post<AuthResponse>('/api/auth/login', {
        email,
        password,
      })
      token.value = data.token
      user.value = data.user
    }

    async function register(name: string, email: string, password: string) {
      const { data } = await createClient().post<AuthResponse>('/api/auth/register', {
        name,
        email,
        password,
      })
      token.value = data.token
      user.value = data.user
    }

    function logout() {
      token.value = null
      user.value = null
    }

    async function fetchMe() {
      if (!token.value) return
      try {
        const client = createClient()
        const { data } = await client.get<User>('/api/auth/me', {
          headers: { Authorization: `Bearer ${token.value}` },
        })
        user.value = data
      } catch {
        logout()
      }
    }

    return { user, token, login, register, logout, fetchMe }
  },
  {
    persist: {
      paths: ['token', 'user'],
    },
  }
)
