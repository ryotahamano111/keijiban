<template>
  <v-container max-width="600">
    <v-card>
      <v-card-title class="text-h5 pa-4">
        スレッド作成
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
          v-model="title"
          label="タイトル"
        />
      </v-card-text>
      <v-card-actions class="px-4 pb-4">
        <v-btn
          variant="text"
          @click="router.push('/')"
        >
          キャンセル
        </v-btn>
        <v-spacer />
        <v-btn
          color="primary"
          :loading="loading"
          @click="handleCreate"
        >
          作成
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-container>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const router = useRouter()
const threadsStore = useThreadsStore()

const title = ref('')
const loading = ref(false)
const error = ref('')

async function handleCreate() {
  if (!title.value.trim()) {
    error.value = 'タイトルを入力してください'
    return
  }
  loading.value = true
  try {
    const thread = await threadsStore.createThread(title.value.trim())
    router.push(`/threads/${thread.id}`)
  } catch (e: unknown) {
    const err = e as { response?: { data?: { message?: string } } }
    error.value = err.response?.data?.message || 'スレッドの作成に失敗しました'
  } finally {
    loading.value = false
  }
}
</script>
