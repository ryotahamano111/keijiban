import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { defineComponent } from 'vue'
import SearchField from '~/components/SearchField.vue'

// v-text-field をネイティブ input として動作するスタブに置換
const VTextField = defineComponent({
  props: ['modelValue', 'label', 'prependInnerIcon', 'clearable', 'hideDetails'],
  emits: ['update:modelValue', 'keyup', 'click:clear'],
  template: `
    <div>
      <input
        :value="modelValue"
        @input="$emit('update:modelValue', $event.target.value)"
        @keyup="$emit('keyup', $event)"
      />
      <button class="clear-btn" @click="$emit('click:clear')">×</button>
    </div>
  `,
})

describe('SearchField', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('modelValue がテキストフィールドに表示される', () => {
    const wrapper = mount(SearchField, {
      global: { stubs: { VTextField } },
      props: { modelValue: 'Vue' },
    })
    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('Vue')
  })

  it('入力変更時に update:modelValue を emit する', async () => {
    const wrapper = mount(SearchField, {
      global: { stubs: { VTextField } },
      props: { modelValue: '' },
    })
    await wrapper.find('input').setValue('Nuxt')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['Nuxt'])
  })

  it('Enter キーで search を emit する', async () => {
    const wrapper = mount(SearchField, {
      global: { stubs: { VTextField } },
      props: { modelValue: '' },
    })
    await wrapper.find('input').trigger('keyup', { key: 'Enter' })
    expect(wrapper.emitted('search')).toBeTruthy()
  })

  it('クリアボタンクリックで clear を emit する', async () => {
    const wrapper = mount(SearchField, {
      global: { stubs: { VTextField } },
      props: { modelValue: 'Vue' },
    })
    await wrapper.find('.clear-btn').trigger('click')
    expect(wrapper.emitted('clear')).toBeTruthy()
  })
})
