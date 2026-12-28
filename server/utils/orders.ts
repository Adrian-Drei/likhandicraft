import type { H3Event } from 'h3'

export async function ordersApi<T>(event: H3Event, method: 'POST' | 'GET' | 'PATCH', body?: Record<string, unknown>, action?: 'login' | 'register' | 'logout' | 'session') {
  const { ordersApi: origin, ordersServiceKey } = useRuntimeConfig(event)
  const admin = method !== 'POST' || !!action
  if (ordersServiceKey.length < 32) throw createError({ statusCode: 503 })
  try {
    return await $fetch<T>(admin ? '/api/admin/' + (action || 'orders') : '/api/orders', {
      baseURL: origin, method, body, redirect: 'error', retry: 0, timeout: 8000,
      query: method === 'GET' ? { offset: getQuery(event).offset ?? 0 } : undefined,
      headers: {
        Accept: 'application/json',
        'X-Orders-Key': ordersServiceKey,
        Authorization: admin ? getHeader(event, 'authorization') || 'Bearer ' + (getCookie(event, 'studio_admin') || '') : '',
      },
    })
  } catch (error: any) {
    const code = error.response?.status
    throw createError({ statusCode: code === 422 ? 400 : [401, 403, 404, 409, 429].includes(code) ? code : 503 })
  }
}
