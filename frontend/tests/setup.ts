import { config } from '@vue/test-utils'
import * as Vue from 'vue'
import { useRouter, useRoute, navigateTo, useRuntimeConfig } from '#app'
import { formatDate, formatDateTime } from '~/utils/date'

// Nuxt auto-imports のうち、ストア非依存のものだけ globalThis に注入
// （ストアは vi.mock 後に各テストファイルの beforeEach で注入する）
Object.assign(globalThis, {
  ref: Vue.ref,
  reactive: Vue.reactive,
  computed: Vue.computed,
  watch: Vue.watch,
  watchEffect: Vue.watchEffect,
  onMounted: Vue.onMounted,
  onUnmounted: Vue.onUnmounted,
  nextTick: Vue.nextTick,
  useRouter,
  useRoute,
  navigateTo,
  useRuntimeConfig,
  formatDate,
  formatDateTime,
})

config.global.stubs = {
  NuxtLink: { template: '<a href="#"><slot /></a>' },
}
// テンプレートスコープからの関数アクセス（render proxy 経由）
config.global.mocks = {
  formatDate,
  formatDateTime,
}
