<template>
  <v-text-field
    :model-value="modelValue"
    label="スレッドを検索"
    prepend-inner-icon="mdi-magnify"
    clearable
    hide-details
    @update:model-value="$emit('update:modelValue', $event)"
    @keyup.enter="$emit('search')"
    @click:clear="$emit('clear')"
  />
</template>

<script setup lang="ts">
defineProps<{ modelValue: string }>()

defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'search'): void
  (e: 'clear'): void
}>()
</script>
