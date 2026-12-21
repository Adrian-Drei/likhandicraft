import type { PreviewConfig } from './studio'
import type { quote } from './commerce'

export const statuses = ['Pending review', 'Approved', 'In production', 'Completed', 'Cancelled'] as const
export type Status = typeof statuses[number]
export interface Contact {
  name: string
  email: string
  phone: string
  address: string
  notes: string
  delivery: string
}
export interface Order {
  id: string
  created: string
  status: Status
  customer: Contact
  items: { config: PreviewConfig, price: ReturnType<typeof quote> }[]
  shipping: number
  total: number
}
