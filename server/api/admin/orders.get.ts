import type { Order } from '../../../data/orders'

export default defineEventHandler(event => ordersApi<Order[]>(event, 'GET'))
