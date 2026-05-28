<template>
  <v-container>
    <v-progress-linear
      v-if="pending"
      indeterminate
    />
    <template v-else-if="profileStore.profile">
      <v-card class="mb-6">
        <v-card-text>
          <v-row align="center">
            <v-col cols="auto">
              <v-avatar
                :size="mobile ? 56 : 80"
                color="primary"
              >
                <v-img
                  v-if="profileStore.profile.avatarUrl"
                  :src="avatarUrl(profileStore.profile.avatarUrl)"
                />
                <span
                  v-else
                  :class="mobile ? 'text-h5' : 'text-h4'"
                >{{
                  profileStore.profile.name[0]
                }}</span>
              </v-avatar>
            </v-col>
            <v-col>
              <div class="d-flex flex-wrap align-center ga-2 mb-1">
                <span :class="mobile ? 'text-h6' : 'text-h5'">{{ profileStore.profile.name }}</span>
                <v-chip
                  v-if="authStore.user?.role === 'ADMIN'"
                  :color="profileStore.profile.role === 'ADMIN' ? 'error' : 'primary'"
                  size="small"
                  label
                >
                  {{ profileStore.profile.role === 'ADMIN' ? '管理者' : '一般ユーザー' }}
                </v-chip>
              </div>
              <div class="text-body-2 text-grey">
                {{ profileStore.profile.email }}
              </div>
              <div class="text-caption text-grey">
                登録日: {{ formatDate(profileStore.profile.createdAt) }}
              </div>
              <div
                v-if="isOwnProfile"
                class="mt-3"
              >
                <AvatarUpload />
              </div>
              <div
                v-if="isAdminViewingOther"
                class="mt-3"
              >
                <v-btn
                  :color="profileStore.profile.isActive ? 'error' : 'success'"
                  variant="outlined"
                  @click="deactivateDialog = true"
                >
                  {{ profileStore.profile.isActive ? '無効化する' : '有効化する' }}
                </v-btn>
              </div>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>

      <v-dialog
        v-model="deactivateDialog"
        max-width="400"
      >
        <v-card>
          <v-card-title>確認</v-card-title>
          <v-card-text>
            {{
              profileStore.profile.isActive
                ? 'このユーザーを無効化します。よろしいですか？'
                : 'このユーザーを有効化します。よろしいですか？'
            }}
          </v-card-text>
          <v-card-actions>
            <v-spacer />
            <v-btn
              variant="text"
              @click="deactivateDialog = false"
            >
              キャンセル
            </v-btn>
            <v-btn
              :color="profileStore.profile.isActive ? 'error' : 'success'"
              :loading="toggleLoading"
              @click="handleToggleActive"
            >
              OK
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <template v-if="isOwnProfile">
        <v-card class="mb-4">
          <v-card-title>プロフィール</v-card-title>
          <v-card-text>
            <v-alert
              v-if="profileError"
              type="error"
              class="mb-3"
            >
              {{ profileError }}
            </v-alert>
            <v-alert
              v-if="profileSuccess"
              type="success"
              class="mb-3"
            >
              更新しました
            </v-alert>
            <template v-if="editingProfile">
              <v-text-field
                v-model="editName"
                label="名前"
                class="mb-2"
              />
              <v-text-field
                v-model="editEmail"
                label="メールアドレス"
                type="email"
              />
            </template>
            <template v-else>
              <div class="mb-2">
                <span class="text-caption text-grey">名前</span>
                <div>{{ profileStore.profile.name }}</div>
              </div>
              <div>
                <span class="text-caption text-grey">メールアドレス</span>
                <div>{{ profileStore.profile.email }}</div>
              </div>
            </template>
          </v-card-text>
          <v-card-actions class="px-4 pb-4">
            <template v-if="editingProfile">
              <v-btn
                color="primary"
                :loading="profileLoading"
                @click="handleUpdateProfile"
              >
                保存
              </v-btn>
              <v-btn
                variant="text"
                @click="cancelEditProfile"
              >
                キャンセル
              </v-btn>
            </template>
            <v-btn
              v-else
              variant="outlined"
              @click="startEditProfile"
            >
              変更
            </v-btn>
          </v-card-actions>
        </v-card>

        <v-card class="mb-4">
          <v-card-title>パスワード</v-card-title>
          <v-card-text>
            <v-alert
              v-if="passwordError"
              type="error"
              class="mb-3"
            >
              {{ passwordError }}
            </v-alert>
            <v-alert
              v-if="passwordSuccess"
              type="success"
              class="mb-3"
            >
              パスワードを変更しました
            </v-alert>
            <template v-if="editingPassword">
              <v-text-field
                v-model="currentPassword"
                label="現在のパスワード"
                type="password"
                class="mb-2"
              />
              <v-text-field
                v-model="newPassword"
                label="新しいパスワード"
                type="password"
                class="mb-2"
              />
              <v-text-field
                v-model="confirmPassword"
                label="新しいパスワード（確認）"
                type="password"
              />
            </template>
            <div
              v-else
              class="text-body-2 text-grey"
            >
              ••••••••
            </div>
          </v-card-text>
          <v-card-actions class="px-4 pb-4">
            <template v-if="editingPassword">
              <v-btn
                color="primary"
                :loading="passwordLoading"
                @click="handleChangePassword"
              >
                保存
              </v-btn>
              <v-btn
                variant="text"
                @click="cancelEditPassword"
              >
                キャンセル
              </v-btn>
            </template>
            <v-btn
              v-else
              variant="outlined"
              @click="startEditPassword"
            >
              変更
            </v-btn>
          </v-card-actions>
        </v-card>
      </template>

      <v-tabs
        v-model="tab"
        class="mb-4"
      >
        <v-tab value="threads">
          スレッド
        </v-tab>
        <v-tab value="posts">
          投稿
        </v-tab>
      </v-tabs>

      <v-window v-model="tab">
        <v-window-item value="threads">
          <ThreadCard
            v-for="thread in profileStore.userThreads"
            :key="thread.id"
            :thread="thread"
            class="mb-3"
            @deleted="refresh()"
          />
          <v-alert
            v-if="profileStore.userThreads.length === 0"
            type="info"
          >
            スレッドがありません
          </v-alert>
        </v-window-item>
        <v-window-item value="posts">
          <v-card
            v-for="post in profileStore.userPosts"
            :key="post.id"
            class="mb-3"
          >
            <v-card-text>
              <div>{{ post.body }}</div>
              <div class="text-caption text-grey mt-1">
                <NuxtLink :to="`/threads/${post.thread.id}`">
                  スレッドへ
                </NuxtLink>
                · {{ formatDate(post.createdAt) }}
              </div>
            </v-card-text>
          </v-card>
          <v-alert
            v-if="profileStore.userPosts.length === 0"
            type="info"
          >
            投稿がありません
          </v-alert>
        </v-window-item>
      </v-window>
    </template>
  </v-container>
</template>

<script setup lang="ts">
import { useDisplay } from 'vuetify'

definePageMeta({ middleware: 'auth' })

const route = useRoute()
const router = useRouter()
const profileStore = useProfileStore()
const authStore = useAuthStore()
const { mobile } = useDisplay()
const { avatarUrl } = useAvatarUrl()

const tab = ref('threads')
const userId = computed(() => Number(route.params.id))
const isOwnProfile = computed(() => authStore.user?.id === userId.value)
const isAdminViewingOther = computed(() => authStore.user?.role === 'ADMIN' && !isOwnProfile.value)

const deactivateDialog = ref(false)
const toggleLoading = ref(false)

async function handleToggleActive() {
  if (!profileStore.profile) return
  toggleLoading.value = true
  try {
    await profileStore.toggleActive(userId.value, !profileStore.profile.isActive)
    deactivateDialog.value = false
  } finally {
    toggleLoading.value = false
  }
}

const {
  editing: editingProfile,
  name: editName,
  email: editEmail,
  loading: profileLoading,
  error: profileError,
  success: profileSuccess,
  start: startEditProfile,
  cancel: cancelEditProfile,
  reset: resetProfileEdit,
  submit: handleUpdateProfile,
} = useProfileEdit()

const {
  editing: editingPassword,
  currentPassword,
  newPassword,
  confirmPassword,
  loading: passwordLoading,
  error: passwordError,
  success: passwordSuccess,
  start: startEditPassword,
  cancel: cancelEditPassword,
  reset: resetPasswordChange,
  submit: handleChangePassword,
} = usePasswordChange()

const { pending, refresh } = await useAsyncData(`profile-${userId.value}`, () =>
  profileStore.fetchProfile(userId.value)
)

if (profileStore.profile?.role === 'ADMIN' && authStore.user?.role !== 'ADMIN') {
  await navigateTo('/')
}

watch(userId, async (id) => {
  await profileStore.fetchProfile(id)
  if (profileStore.profile?.role === 'ADMIN' && authStore.user?.role !== 'ADMIN') {
    await navigateTo('/')
    return
  }
  resetProfileEdit()
  resetPasswordChange()
})
</script>
