import { describe, it, expect } from 'vitest'
import { formatDate, formatDateTime } from '~/utils/date'

describe('formatDate', () => {
  it('ISO 8601 文字列を ja-JP ロケールの日付文字列に変換する', () => {
    const result = formatDate('2024-04-01T09:00:00.000Z')
    expect(result).toMatch(/2024/)
    expect(result).toMatch(/4/)
    expect(result).toMatch(/1/)
  })
})

describe('formatDateTime', () => {
  it('ISO 8601 文字列を ja-JP ロケールの日時文字列に変換する', () => {
    const result = formatDateTime('2024-04-01T09:00:00.000Z')
    expect(result).toMatch(/2024/)
  })
})
