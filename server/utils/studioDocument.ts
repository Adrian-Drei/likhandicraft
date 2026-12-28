import type { H3Event } from 'h3'

// The supplied designer runs in an opaque, script-only iframe. The print routines
// and the original calendar board are separate, authenticated server assets.
export async function studioDocument(event: H3Event, admin: boolean) {
  const storage = useStorage('assets:server')
  async function asset(name: string) {
    const bytes = await storage.getItemRaw<Buffer>('print/' + name + '.txt')
    if (!bytes) throw createError({ statusCode: 503 })
    return Buffer.from(bytes).toString('utf8')
  }
  const template = await asset('studio')
  const handlers = admin ? JSON.parse(await asset('exports')) : {}
  const adapters: Record<string, string> = {
    clicker: await asset('clicker'),
    calendar: await asset('calendar'),
  }
  const source = template
    .replace('function xml(id,name,material=0){', '$&if(window.previewMesh)return [v,t];')
    .replace(/\/\*EXPORT_(\w+)\*\//g, (_, key) => (adapters[key] || '') + ';' + (handlers[key] || ''))
  setHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  setHeader(event, 'X-Content-Type-Options', 'nosniff')
  return source + '<script>' + await asset('bridge') + '</script>'
}
