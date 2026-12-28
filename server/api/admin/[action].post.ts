export default defineEventHandler(async event => {
  const action = getRouterParam(event, 'action')
  if (action !== 'login' && action !== 'register' && action !== 'logout')
    throw createError({ statusCode: 404 })
  if (getHeader(event, 'content-type')?.split(';')[0] !== 'application/json')
    throw createError({ statusCode: 400 })
  const body = await readBody(event)
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw createError({ statusCode: 400 })
  const options = { path: '/api/admin', httpOnly: true, sameSite: 'strict' as const, secure: getRequestURL(event).protocol === 'https:' }
  try {
    const result = await ordersApi<{ token?: string }>(event, 'POST', body, action)
    if (action === 'login' && result.token) {
      setCookie(event, 'studio_admin', result.token, { ...options, maxAge: 8 * 3600 })
      return { signedIn: true }
    }
    return result
  } finally {
    if (action === 'logout') deleteCookie(event, 'studio_admin', options)
  }
})
