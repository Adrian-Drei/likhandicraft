import { createHash } from 'node:crypto'
import { isConfig, orderConfig, quote, validation } from '../../data/commerce'
import { shipping } from '../../data/rates'
import type { Order } from '../../data/orders'

export default defineEventHandler(async event => {
  const invalid = () => createError({ statusCode: 400, statusMessage: 'Check customer details and designs' })
  if (getHeader(event, 'content-type')?.split(';')[0] !== 'application/json') throw invalid()
  const size = Number(getHeader(event, 'content-length'))
  if (!Number.isFinite(size) || size < 1 || size > 128000) throw invalid()
  const body = await readBody(event)
  if (!Array.isArray(body?.items) || body.items.length < 1 || body.items.length > 40 ||
    typeof body.requestId !== 'string' || !/^[a-f0-9]{32}$/.test(body.requestId)) throw invalid()
  const field = (name: string, max: number, required = true) => {
    const value = body.customer?.[name]
    if (typeof value !== 'string' || value.length > max || (required && !value.trim())) throw invalid()
    return value.trim()
  }
  const customer = {
    name: field('name', 120), email: field('email', 254), phone: field('phone', 40),
    address: field('address', 600), notes: field('notes', 1500, false), delivery: field('delivery', 20),
  }
  const method = shipping.find(s => s.id === customer.delivery)
  if (!method || !/^\S+@[^\s@]+\.[^\s@]+$/.test(customer.email) || !/\d/.test(customer.phone)) throw invalid()
  const items: Order['items'] = body.items.map((config: unknown) => {
    if (!isConfig(config) || validation(config)) throw invalid()
    // Ignore client totals and inactive slots, including options hidden by a smaller layout.
    return { config: orderConfig(config), price: quote(config) }
  })
  const total = items.reduce((sum, item) => sum + item.price.subtotal, method.fee)
  if (total !== body.expectedTotal)
    throw createError({ statusCode: 409, statusMessage: 'Estimate changed. Refresh checkout.' })
  const id = createHash('sha256').update(JSON.stringify([body.requestId, customer, items])).digest('hex').slice(0, 24)
  await orderStore(event).submit({
    id, created: new Date().toISOString(), status: 'Pending review', customer, items, shipping: method.fee, total,
  })
  return { id }
})
