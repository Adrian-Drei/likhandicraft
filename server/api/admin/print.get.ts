export default defineEventHandler(async event => {
  await ordersApi(event, 'GET', undefined, 'session')
  return studioDocument(event, true)
})
