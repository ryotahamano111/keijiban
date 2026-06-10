<template>
  <v-card @click="router.push(`/threads/${thread.id}`)">
    <v-card-title class="d-flex align-center">
      <span class="flex-grow-1">{{ thread.title }}</span>
      <v-btn
        v-if="canDelete"
        icon="mdi-delete"
        variant="text"
        color="error"
        size="small"
        @click.stop="confirmDialog = true"
      />
    </v-card-title>
    <v-card-subtitle>
      {{ thread.author.name }} · {{ formatDate(thread.createdAt) }}
      <span v-if="thread._count"> · {{ thread._count.posts }}件の投稿</span>
    </v-card-subtitle>
  </v-card>

  <v-dialog
    v-model="confirmDialog"
    max-width="400"
    @click:outside="confirmDialog = false"
  >
    <v-card>
      <v-card-title>スレッドの削除</v-card-title>
      <v-card-text>このスレッドを削除しますか？</v-card-text>
      <v-card-actions class="justify-end">
        <v-btn
          variant="text"
          @click="confirmDialog = false"
        >
          キャンセル
        </v-btn>
        <v-btn
          color="error"
          @click="handleDelete"
        >
          OK
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import type { Thread } from '~/types'

const props = defineProps<{ thread: Thread }>()
const emit = defineEmits<{ (e: 'deleted'): void }>()

const router = useRouter()
const threadsStore = useThreadsStore()

const confirmDialog = ref(false)
const { canDelete } = useThreadPermissions(props.thread.authorId)

async function handleDelete() {
  await threadsStore.deleteThread(props.thread.id)
  confirmDialog.value = false
  emit('deleted')
}
</script>
