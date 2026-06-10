<template>
  <v-container>
    <v-row
      class="mb-4"
      align="center"
    >
      <v-col
        cols="12"
        sm
      >
        <SearchField
          v-model="searchQuery"
          @search="search"
          @clear="clearSearch"
        />
      </v-col>
      <v-col
        cols="12"
        sm="auto"
      >
        <v-btn
          color="primary"
          to="/threads/new"
          prepend-icon="mdi-plus"
          :block="mobile"
        >
          スレッド作成
        </v-btn>
      </v-col>
    </v-row>

    <v-progress-linear
      v-if="pending"
      indeterminate
    />
    <v-row v-else>
      <v-col
        v-for="thread in threadsStore.threads"
        :key="thread.id"
        cols="12"
      >
        <ThreadCard
          :thread="thread"
          @deleted="refresh()"
        />
      </v-col>
      <v-col
        v-if="threadsStore.threads.length === 0"
        cols="12"
      >
        <v-alert type="info">
          スレッドがありません
        </v-alert>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { useDisplay } from 'vuetify'

const threadsStore = useThreadsStore()
const { searchQuery, search, clear: clearSearch } = useThreadSearch()
const { mobile } = useDisplay()

const { pending, refresh } = await useAsyncData('threads', () => threadsStore.fetchThreads())

await useFetch('/api/health')
</script>
