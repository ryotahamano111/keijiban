<template>
  <v-container
    class="fill-height"
    max-width="480"
  >
    <v-row
      justify="center"
      align="center"
      class="fill-height"
    >
      <v-col>
        <v-card>
          <v-card-title class="text-h5 pa-4">
            ログイン
          </v-card-title>
          <v-card-text>
            <v-alert
              v-if="error"
              type="error"
              class="mb-4"
            >
              {{ error }}
            </v-alert>
            <v-text-field
              v-model="email"
              label="メールアドレス"
              type="email"
              class="mb-2"
            />
            <v-text-field
              v-model="password"
              label="パスワード"
              type="password"
            />
          </v-card-text>
          <v-card-actions class="px-4 pb-4">
            <v-btn
              color="primary"
              block
              :loading="loading"
              @click="handleLogin"
            >
              ログイン
            </v-btn>
          </v-card-actions>
          <v-card-text class="text-center">
            <NuxtLink to="/register">
              新規登録はこちら
            </NuxtLink>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
const router = useRouter()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')

async function handleLogin() {
  error.value = ''
  loading.value = true
  try {
    await authStore.login(email.value, password.value)
    router.push('/')
  } catch (e: unknown) {
    const err = e as { response?: { data?: { message?: string } } }
    const msg = err.response?.data?.message
    if (msg === 'Account is disabled') {
      error.value = 'このアカウントは無効化されています'
    } else {
      error.value = 'メールアドレスまたはパスワードが正しくありません'
    }
  } finally {
    loading.value = false
  }
}
</script>
