<template>
  <div>
    <v-alert
      v-if="error"
      type="error"
      class="mb-3"
    >
      {{ error }}
    </v-alert>
    <div>
      <v-btn
        variant="outlined"
        size="small"
        prepend-icon="mdi-camera"
        @click="fileInput?.click()"
      >
        画像を変更
      </v-btn>
      <v-btn
        v-if="profileStore.profile?.avatarUrl"
        color="error"
        variant="text"
        size="small"
        class="ml-2"
        @click="handleDelete"
      >
        削除
      </v-btn>
    </div>

    <input
      ref="fileInput"
      type="file"
      accept="image/jpeg,image/png,image/gif"
      style="display: none"
      @change="onFileSelect"
    >

    <v-dialog
      v-model="cropDialog"
      max-width="500"
    >
      <v-card>
        <v-card-title>画像をトリミング</v-card-title>
        <v-card-text>
          <Cropper
            v-if="rawImageUrl"
            ref="cropperRef"
            :src="rawImageUrl"
            :stencil-props="{ aspectRatio: 1 }"
            style="height: 300px"
          />
        </v-card-text>
        <v-card-actions>
          <v-btn
            variant="text"
            @click="cancelCrop"
          >
            キャンセル
          </v-btn>
          <v-spacer />
          <v-btn
            color="primary"
            @click="confirmCrop"
          >
            確定
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { onUnmounted } from 'vue'
import { Cropper } from 'vue-advanced-cropper'
import 'vue-advanced-cropper/dist/style.css'

const profileStore = useProfileStore()

const fileInput = ref<HTMLInputElement | null>(null)
const cropperRef = ref<{ getResult(): { canvas: HTMLCanvasElement } } | null>(null)
const cropDialog = ref(false)
const rawImageUrl = ref('')
const error = ref('')

onUnmounted(() => {
  if (rawImageUrl.value) {
    URL.revokeObjectURL(rawImageUrl.value)
  }
})

const MAX_SIZE_MB = 5
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif']

function onFileSelect(e: Event) {
  error.value = ''
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  if (!ALLOWED_TYPES.includes(file.type)) {
    error.value = 'jpeg / png / gif のみ対応しています'
    return
  }
  if (file.size > MAX_SIZE_MB * 1024 * 1024) {
    error.value = `${MAX_SIZE_MB}MB以下のファイルを選択してください`
    return
  }
  rawImageUrl.value = URL.createObjectURL(file)
  cropDialog.value = true
}

function cancelCrop() {
  cropDialog.value = false
  rawImageUrl.value = ''
  if (fileInput.value) fileInput.value.value = ''
}

async function confirmCrop() {
  if (!cropperRef.value) return
  const { canvas } = cropperRef.value.getResult()
  if (!canvas) return
  canvas.toBlob(
    async (blob: Blob | null) => {
      if (!blob) return
      const file = new File([blob], 'avatar.jpg', { type: 'image/jpeg' })
      try {
        await profileStore.uploadAvatar(file)
        cropDialog.value = false
      } catch (e: unknown) {
        const err = e as { response?: { data?: { message?: string } } }
        error.value = err.response?.data?.message || 'アップロードに失敗しました'
      }
    },
    'image/jpeg',
    0.9,
  )
}

async function handleDelete() {
  try {
    await profileStore.deleteAvatar()
  } catch (e: unknown) {
    const err = e as { response?: { data?: { message?: string } } }
    error.value = err.response?.data?.message || '削除に失敗しました'
  }
}
</script>
