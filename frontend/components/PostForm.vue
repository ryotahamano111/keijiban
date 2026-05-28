<template>
  <div>
    <v-textarea
      v-model="form.body"
      label="投稿内容"
      rows="3"
      auto-grow
      :disabled="postsStore.loading"
    />
    <div class="mt-2">
      <v-btn
        color="primary"
        :loading="postsStore.loading"
        :disabled="!form.body.trim()"
        @click="handleSubmit"
      >
        投稿
      </v-btn>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ threadId: number }>()

const postsStore = usePostsStore()
// フォームフィールドが複数ある場合のオブジェクト管理に reactive を使用
// プリミティブ単体なら ref、関連フィールドをまとめる場合は reactive が適切
const form = reactive({ body: '' })

async function handleSubmit() {
  if (!form.body.trim()) return
  await postsStore.createPost(props.threadId, form.body.trim())
  form.body = ''
}
</script>
