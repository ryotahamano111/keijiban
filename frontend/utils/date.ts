export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('ja-JP')
}

export function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleString('ja-JP')
}
