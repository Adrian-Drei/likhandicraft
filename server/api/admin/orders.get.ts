export default defineEventHandler(async event => {
  requireAdmin(event)
  const offset = Number(getQuery(event).offset ?? 0)
  if (!Number.isSafeInteger(offset) || offset < 0) throw createError({ statusCode: 400 })
  return orderStore(event).list(offset)
})
