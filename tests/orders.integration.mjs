// Run after npm run build. Isolate all sample orders from the live database.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { randomBytes } from 'node:crypto'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

test('built storefront, unpaid order and private review queue', { timeout: 30000 }, async t => {
  const folder = await mkdtemp(join(tmpdir(), 'likhandicraft-test-'))
  const token = randomBytes(32).toString('hex')
  const server = spawn(process.execPath, [resolve('.output/server/index.mjs')], {
    cwd: folder, windowsHide: true, env: {
      HOST: '127.0.0.1', PORT: '0', NUXT_ADMIN_PASSWORD: token,
      SYSTEMROOT: process.env.SYSTEMROOT, PATH: process.env.PATH,
    },
  })
  t.after(async () => {
    if (server.exitCode === null) {
      const exit = once(server, 'exit')
      server.kill()
      await exit
    }
    await rm(folder, { recursive: true, force: true })
  })
  const [startup] = await once(server.stdout, 'data')
  const base = startup.toString().match(/http:\/\/127\.0\.0\.1:\d+/)?.[0]
  assert.ok(base)
  const headers = { authorization: 'Bearer ' + token }
  const admin = base + '/api/admin/orders'
  assert.equal((await fetch(admin)).status, 401)
  const request = {
    requestId: 'a'.repeat(32), expectedTotal: 199,
    customer: { name: 'Sample order', email: 'sample@example.com', phone: '0000000000',
      address: 'Test address', notes: 'Test only', delivery: 'standard' },
    items: [{ version: 1, product: 'name-keychain', targetLength: 68, color: '#8846bf', depthMm: 3,
      design: { text: 'Samantha', font: 'pacifico', attachment: 'Split ring', quantity: 1, ink: '#ffffff' } }],
  }
  const post = data => fetch(base + '/api/orders', {
    method: 'POST', body: JSON.stringify(data), headers: { 'Content-Type': 'application/json' },
  })
  assert.equal((await post({ ...request, items: [{}] })).status, 400)
  assert.equal((await post({ ...request, expectedTotal: 1 })).status, 409)
  const submitted = await post(request)
  assert.equal(submitted.status, 200)
  const { id } = await submitted.json()
  assert.equal((await (await post(request)).json()).id, id)
  const list = async () => (await fetch(admin, { headers })).json()
  const orders = await list()
  assert.equal(orders.length, 1)
  assert.equal(orders[0].status, 'Pending review')
  assert.equal(orders[0].total, 199)
  assert.deepEqual(orders[0].items[0].config, request.items[0])
  const patch = await fetch(admin, { method: 'PATCH', headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, status: 'Approved' }) })
  assert.equal(patch.status, 200)
  assert.equal((await list())[0].status, 'Approved')
  const home = await (await fetch(base)).text()
  assert.match(home, /Personalized Name Keychain/)
  assert.match(home, /Custom Mechanical Clicker/)
  assert.doesNotMatch(home, /Wedding|Couple Keychain|Custom Printing|Bag Tag/)
  assert.equal((await fetch(base + '/products/wedding-favor-keychain')).status, 404)
  const sitemap = await (await fetch(base + '/sitemap.xml')).text()
  assert.equal(sitemap.match(/<loc>/g)?.length, 4)
  assert.doesNotMatch(sitemap, /admin|products\//)
})
