// Run after npm run build. Isolate all sample orders from the live database.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn, execFileSync } from 'node:child_process'
import { createServer } from 'node:net'
import { once } from 'node:events'
import { randomBytes } from 'node:crypto'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

test('built storefront, unpaid order and private review queue', { timeout: 30000 }, async t => {
  const folder = await mkdtemp(join(tmpdir(), 'likhandicraft-test-'))
  const token = randomBytes(32).toString('hex')
  const key = randomBytes(32).toString('hex')
  const db = join(folder, 'test.sqlite')
  await writeFile(db, '')
  const php = process.env.PHP_BINARY || 'php'
  const flags = execFileSync(php, ['-m']).toString().includes('pdo_sqlite') ? [] : ['-d', 'extension=pdo_sqlite']
  const options = { cwd: resolve('backend'), windowsHide: true, env: {
    PATH: process.env.PATH, SYSTEMROOT: process.env.SYSTEMROOT, TEMP: tmpdir(),
    APP_ENV: 'testing', DB_CONNECTION: 'sqlite', DB_DATABASE: db, CACHE_STORE: 'array',
    ADMIN_PASSWORD: token, ORDERS_SERVICE_KEY: key,
  } }
  execFileSync(php, [...flags, 'artisan', 'migrate', '--force'], options)
  const socket = createServer().listen(0, '127.0.0.1')
  await once(socket, 'listening')
  const address = '127.0.0.1:' + socket.address().port
  socket.close()
  await once(socket, 'close')
  const api = spawn(php, [...flags, '-S', address, '-t', 'public'], options)
  t.after(async () => {
    if (api.exitCode === null) {
      const exit = once(api, 'exit')
      api.kill()
      await exit
    }
  })
  await once(api.stderr, 'data')
  assert.equal((await fetch('http://' + address + '/api/orders', {
    method: 'POST', headers: { Accept: 'application/json' },
  })).status, 401)
  const server = spawn(process.execPath, [resolve('.output/server/index.mjs')], {
    cwd: folder, windowsHide: true, env: {
      HOST: '127.0.0.1', PORT: '0', NUXT_ORDERS_SERVICE_KEY: key, NUXT_ORDERS_API: 'http://' + address,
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
  const account = { email: 'admin@example.com', password: randomBytes(16).toString('hex') }
  const auth = (action, body, headers = {}) => fetch(base + '/api/admin/' + action, {
    method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json', ...headers },
  })
  const registration = { ...account, name: 'Sample', password_confirmation: account.password }
  assert.equal((await auth('register', registration)).status, 403)
  assert.equal((await auth('register', { ...registration, invite: token })).status, 200)
  const login = await auth('login', account)
  assert.equal(login.status, 200)
  const headers = { cookie: login.headers.get('set-cookie').split(';')[0] }
  assert.match(headers.cookie, /^studio_admin=/)
  assert.equal((await fetch(base + '/api/admin/print')).status, 401)
  const guest = await (await fetch(base + '/api/print')).text()
  const studio = await (await fetch(base + '/api/admin/print', { headers })).text()
  for (const handler of ['save.onclick=', "('ckSave').onclick=", "('calSave').onclick=", "('boardSave').onclick="]) {
    assert.ok(!guest.includes(handler))
    assert.ok(studio.includes(handler), handler)
  }
  assert.match(studio, /id="ckTaperSize"[^>]*value="73"/)
  for (const html of [guest, studio]) {
    for (const script of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(script[1])
  }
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
  await post(request)
  assert.equal((await list())[0].status, 'Approved')
  const keys = Array.from({ length: 9 }, () => ({
    color: '#ffffff', ink: '#8846bf', accent: '#ffffff', font: 'fredoka',
    motif: 'flower', mode: 'Blank', text: '',
  }))
  keys[1].mode = 'Design'
  const clicker = { version: 1, product: 'clicker', depthMm: 12, color: '#8846bf',
    board: { rows: 1, columns: 3, selected: 1, loop: true, quantity: 1, keys } }
  const second = await post({ ...request, requestId: 'b'.repeat(32), items: [clicker], expectedTotal: 299 })
  assert.equal(second.status, 200)
  const saved = (await list()).find(order => order.total === 299)
  assert.equal(saved.items[0].config.board.keys.length, 3)
  assert.equal(saved.items[0].config.board.keys[1].mode, 'Design')
  assert.equal(saved.items[0].config.board.keys[0].text, '')
  assert.equal(saved.items[0].price.unit, 199)
  assert.equal((await auth('logout', {}, headers)).status, 200)
  assert.equal((await fetch(base + '/api/admin/print', { headers })).status, 401)
  assert.equal((await fetch(admin, { headers })).status, 401)
  for (const product of ['name-keychain', 'clicker']) {
    const legacy = await fetch(base + '/studio/print/?product=' + product)
    assert.equal(new URL(legacy.url).pathname, '/studio/' + product + '/')
    assert.equal(new URL(legacy.url).searchParams.get('print'), '1')
    assert.equal(legacy.status, 200)
  }
  const calendar = await fetch(base + '/studio/print/?product=calendar')
  assert.match(await calendar.text(), /Stand width/)
  const home = await (await fetch(base)).text()
  assert.match(home.replace(/<[^>]+>/g, ''), /Made by us\. Designed by you\./)
  for (const id of ['shop','how-it-works','gallery','bulk','faq'])
    assert.ok(home.includes('id="' + id + '"'), id)
  assert.match(home, /View in 3D/)
  const schema = JSON.parse(home.match(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/s)[1])
  const collection = schema['@graph'].find(node => node['@type'] === 'ItemList')
  assert.equal(collection.itemListElement.length, 2)
  for (const item of collection.itemListElement) {
    const path = new URL(item.url).pathname
    assert.ok(home.includes('href="' + path + '"'))
    assert.equal((await fetch(base + path)).status, 200)
  }
  for (const [, path] of home.matchAll(/<img[^>]+src="(\/images\/[^"]+)"/g)) {
    assert.equal((await fetch(base + path, { method: 'HEAD' })).status, 200, path)
  }
  assert.match(home, /Personalized Name Keychain/)
  assert.match(home, /Custom Mechanical Clicker/)
  assert.doesNotMatch(home, /Wedding|Couple Keychain|Custom Printing|Bag Tag/)
  assert.equal((await fetch(base + '/products/wedding-favor-keychain')).status, 404)
  const sitemap = await (await fetch(base + '/sitemap.xml')).text()
  assert.equal(sitemap.match(/<loc>/g)?.length, 5)
  assert.match(sitemap, /studio\/print\//)
  assert.doesNotMatch(sitemap, /admin|products\//)
})
