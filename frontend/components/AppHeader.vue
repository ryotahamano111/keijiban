<template>
  <v-app-bar color="primary">
    <v-toolbar-title>
      <NuxtLink
        to="/"
        class="text-white text-decoration-none"
      >
        掲示板
      </NuxtLink>
    </v-toolbar-title>
    <template #append>
      <template v-if="authStore.user">
        <v-btn
          :to="`/users/${authStore.user.id}`"
          class="mr-1 mr-sm-2"
        >
          <v-avatar
            size="32"
            :class="mobile ? '' : 'mr-2'"
          >
            <v-img
              v-if="authStore.user.avatarUrl"
              :src="avatarUrl(authStore.user.avatarUrl)"
            />
            <span v-else>{{ authStore.user.name[0] }}</span>
          </v-avatar>
          <span class="d-none d-sm-inline">{{ authStore.user.name }}</span>
        </v-btn>
        <v-btn
          variant="outlined"
          size="small"
          @click="handleLogout"
        >
          <span class="d-none d-sm-inline">ログアウト</span>
          <v-icon class="d-sm-none">
            mdi-logout
          </v-icon>
        </v-btn>
      </template>
      <template v-else>
        <v-btn
          to="/login"
          class="mr-1 mr-sm-2"
          size="small"
        >
          ログイン
        </v-btn>
        <v-btn
          to="/register"
          variant="outlined"
          size="small"
        >
          登録
        </v-btn>
      </template>
    </template>
  </v-app-bar>
</template>

<script setup lang="ts">
import { useDisplay } from 'vuetify'

const router = useRouter()
const authStore = useAuthStore()
const { mobile } = useDisplay()
const { avatarUrl } = useAvatarUrl()

function handleLogout() {
  authStore.logout()
  router.push('/')
}
</script>
