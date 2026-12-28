import type { Status } from '../../../data/orders'

export default defineEventHandler(async event => {
  const { id, status } = await readBody(event) ?? {}
  return ordersApi<{ status: Status }>(event, 'PATCH', { id, status })
})
