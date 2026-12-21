import { statuses } from '../../../data/orders'

export default defineEventHandler(async event => {
  requireAdmin(event)
  const body = await readBody(event)
  if (typeof body?.id !== 'string' || !/^[0-9a-f]{24}$/.test(body.id) || !statuses.includes(body.status))
    throw createError({ statusCode: 400 })
  await orderStore(event).update(body.id, body.status)
  return { status: body.status }
})
