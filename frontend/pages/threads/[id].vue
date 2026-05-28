<template>
  <v-container>
    <v-btn
      icon="mdi-arrow-left"
      class="mb-4"
      @click="router.push('/')"
    />

    <v-progress-linear
      v-if="pending"
      indeterminate
    />
    <template v-else-if="threadsStore.currentThread">
      <h1 class="text-h4 mb-6">
        {{ threadsStore.currentThread.title }}
      </h1>

      <PostItem
        v-for="post in threadsStore.currentThread.posts"
        :key="post.id"
        :post="post"
        class="mb-3"
      />

      <v-divider class="my-6" />

      <PostForm
        v-if="authStore.user"
        :thread-id="threadsStore.currentThread.id"
      />
      <v-alert
        v-else
        type="info"
      >
        投稿するには<NuxtLink to="/login">
          ログイン
        </NuxtLink>してください
      </v-alert>
    </template>
  </v-container>
</template>

<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const threadsStore = useThreadsStore()
const authStore = useAuthStore()

const { pending } = await useAsyncData(
  `thread-${route.params.id}`,
  () => threadsStore.fetchThread(Number(route.params.id)),
)
</script>
