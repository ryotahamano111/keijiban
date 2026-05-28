export function useAvatarUrl() {
  const config = useRuntimeConfig()

  function avatarUrl(path: string | null | undefined): string | undefined {
    if (!path) return undefined
    if (path.startsWith('http')) return path
    return `${config.public.apiBase}${path}`
  }

  return { avatarUrl }
}
