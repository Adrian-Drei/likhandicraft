export async function hasStudioAccess() {
  try {
    const session = await $fetch('/api/admin/session', { retry: 0 })
    return session.admin
  } catch {
    return false
  }
}
