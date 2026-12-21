import { createHash, timingSafeEqual, randomUUID } from 'node:crypto'
import { mkdir, readFile, writeFile, readdir, rename, link, unlink } from 'node:fs/promises'
import { join } from 'node:path'
import type { H3Event } from 'h3'
import type { Order, Status } from '../../data/orders'

export function requireAdmin(event: H3Event) {
  const password = useRuntimeConfig(event).adminPassword
  const digest = (input: string) => createHash('sha256').update(input).digest()
  const auth = getHeader(event, 'authorization') || ''
  if (password.length < 24 || !timingSafeEqual(digest(auth), digest('Bearer ' + password)))
    throw createError({ statusCode: 401, statusMessage: 'Admin access required' })
}

const folder = () => join(process.cwd(), '.data', 'orders')
const unavailable = () => createError({ statusCode: 503, statusMessage: 'Order storage unavailable' })
const index = 'likhandicraft:orders'
const key = (id: string) => index + ':' + id

export function orderStore(event: H3Event) {
  const { ordersRedisUrl: url, ordersRedisToken: token, adminPassword } = useRuntimeConfig(event)
  if (adminPassword.length < 24 || ((process.env.VERCEL || url || token) && (!url.startsWith('https://') || !token)))
    throw unavailable()

  async function redis<T>(...command: (string | number)[]): Promise<T> {
    try {
      const res = await $fetch<{ result: T, error?: string }>(url, {
        method: 'POST', body: command, headers: { Authorization: 'Bearer ' + token },
        timeout: 8000, retry: 0, redirect: 'error',
      })
      if (res.error || res.result === undefined) throw unavailable()
      return res.result
    } catch { throw unavailable() }
  }

  async function localSave(order: Order, replace: boolean) {
    await mkdir(folder(), { recursive: true, mode: 0o700 })
    const temp = join(folder(), randomUUID() + '.tmp')
    const filename = join(folder(), order.id + '.json')
    await writeFile(temp, JSON.stringify(order), { flag: 'wx', mode: 0o600 })
    try {
      // A retry cannot replace an existing order or reset its review status.
      if (replace) await rename(temp, filename)
      else await link(temp, filename)
    } catch (err: any) {
      if (replace || err.code !== 'EEXIST') throw unavailable()
    } finally {
      await unlink(temp).catch(() => {})
    }
  }
  return {
    async submit(order: Order) {
      if (!url) return localSave(order, false)
      await redis('EVAL', `if redis.call('SETNX',KEYS[1],ARGV[1]) == 1 then
        redis.call('ZADD',KEYS[2],ARGV[2],ARGV[3]) end return 1`,
        2, key(order.id), index, JSON.stringify(order), Date.now(), order.id)
    },
    async list(offset: number) {
      const limit = 20
      if (url) {
        const ids = await redis<string[]>('ZREVRANGE', index, offset, offset + limit - 1)
        if (!ids.length) return []
        const rows = await redis<string[]>('MGET', ...ids.map(key))
        return rows.filter(Boolean).map(row => JSON.parse(row) as Order)
      }
      await mkdir(folder(), { recursive: true, mode: 0o700 })
      const files = (await readdir(folder())).filter(file => file.endsWith('.json'))
      const records = await Promise.all(files.map(async file =>
        JSON.parse(await readFile(join(folder(), file), 'utf8')) as Order))
      return records.sort((a, b) => b.created.localeCompare(a.created)).slice(offset, offset + limit)
    },
    async update(id: string, status: Status) {
      const raw = url ? await redis<string | null>('GET', key(id)) :
        await readFile(join(folder(), id + '.json'), 'utf8').catch(() => null)
      if (!raw) throw createError({ statusCode: 404, statusMessage: 'Order not found' })
      const order: Order = JSON.parse(raw)
      order.status = status
      if (url) await redis('SET', key(id), JSON.stringify(order), 'XX')
      else await localSave(order, true)
    },
  }
}
