export default defineEventHandler(event => {
  if (!getCookie(event, 'studio_admin')) return { admin: false }
  return ordersApi<{ admin: boolean }>(event, 'GET', undefined, 'session')
})
