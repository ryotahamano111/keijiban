<template>
  <v-card
    variant="outlined"
    style="border-color: rgba(0, 0, 0, 0.2)"
  >
    <v-card-text>
      <div
        v-if="mobile"
        class="d-flex align-center justify-space-between mb-2"
      >
        <div class="d-flex align-center ga-2">
          <NuxtLink :to="`/users/${post.author.id}`">
            <v-avatar size="28">
              <v-img
                v-if="post.author.avatarUrl"
                :src="avatarUrl(post.author.avatarUrl)"
              />
              <span v-else>{{ post.author.name[0] }}</span>
            </v-avatar>
          </NuxtLink>
          <div>
            <div class="text-caption font-weight-medium">
              {{ post.author.name }}
            </div>
            <div class="text-caption text-grey">
              {{ formatDateTime(post.createdAt) }}
            </div>
          </div>
        </div>
        <div v-if="!editing">
          <v-btn
            v-if="canEdit"
            icon="mdi-pencil"
            variant="text"
            size="small"
            @click="startEdit"
          />
          <v-btn
            v-if="canDelete"
            icon="mdi-delete"
            variant="text"
            size="small"
            color="error"
            @click="confirmDialog = true"
          />
        </div>
      </div>

      <v-row v-if="!mobile">
        <v-col>
          <template v-if="editing">
            <v-textarea
              v-model="editBody"
              rows="3"
              auto-grow
            />
            <div class="mt-2">
              <v-btn
                color="primary"
                size="small"
                :loading="postsStore.loading"
                @click="handleUpdate"
              >
                保存
              </v-btn>
              <v-btn
                variant="text"
                size="small"
                class="ml-2"
                @click="editing = false"
              >
                キャンセル
              </v-btn>
            </div>
          </template>
          <template v-else>
            <p>{{ post.body }}</p>
          </template>
        </v-col>
        <v-col
          cols="auto"
          class="text-right"
        >
          <NuxtLink :to="`/users/${post.author.id}`">
            <v-avatar
              size="32"
              class="mb-1"
            >
              <v-img
                v-if="post.author.avatarUrl"
                :src="avatarUrl(post.author.avatarUrl)"
              />
              <span v-else>{{ post.author.name[0] }}</span>
            </v-avatar>
          </NuxtLink>
          <div class="text-caption">
            {{ post.author.name }}
          </div>
          <div class="text-caption text-grey">
            {{ formatDateTime(post.createdAt) }}
          </div>
          <template v-if="!editing">
            <v-btn
              v-if="canEdit"
              icon="mdi-pencil"
              variant="text"
              size="small"
              @click="startEdit"
            />
            <v-btn
              v-if="canDelete"
              icon="mdi-delete"
              variant="text"
              size="small"
              color="error"
              @click="confirmDialog = true"
            />
          </template>
        </v-col>
      </v-row>

      <template v-if="mobile">
        <template v-if="editing">
          <v-textarea
            v-model="editBody"
            rows="3"
            auto-grow
          />
          <div class="mt-2">
            <v-btn
              color="primary"
              size="small"
              :loading="postsStore.loading"
              @click="handleUpdate"
            >
              保存
            </v-btn>
            <v-btn
              variant="text"
              size="small"
              class="ml-2"
              @click="editing = false"
            >
              キャンセル
            </v-btn>
          </div>
        </template>
        <template v-else>
          <p class="mb-0">
            {{ post.body }}
          </p>
        </template>
      </template>
    </v-card-text>
  </v-card>

  <v-dialog
    v-model="confirmDialog"
    max-width="400"
  >
    <v-card>
      <v-card-title>投稿の削除</v-card-title>
      <v-card-text>この投稿を削除しますか？</v-card-text>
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
import { useDisplay } from 'vuetify'
import type { Post } from '~/types'

const props = defineProps<{ post: Post }>()

const postsStore = usePostsStore()
const { mobile } = useDisplay()
const { avatarUrl } = useAvatarUrl()

const editing = ref(false)
const editBody = ref('')
const confirmDialog = ref(false)

const { canEdit, canDelete } = usePostPermissions(props.post.authorId)

function startEdit() {
  editBody.value = props.post.body
  editing.value = true
}

async function handleUpdate() {
  await postsStore.updatePost(props.post.id, editBody.value)
  editing.value = false
}

async function handleDelete() {
  await postsStore.deletePost(props.post.id)
  confirmDialog.value = false
}
</script>
