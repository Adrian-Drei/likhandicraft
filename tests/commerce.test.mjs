import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

test('pricing, review, independent cart lines and checkout serialization', async t => {
  const vite = await createServer({
    configFile: false, resolve: { alias: { '~': process.cwd() } },
    server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true },
  })
  t.after(() => vite.close())
  const { studioProducts, initialPreview } = await vite.ssrLoadModule('/data/studio.ts')
  const { finishes, colors } = await vite.ssrLoadModule('/data/filament.ts')
  assert.deepEqual(finishes.map(f => f.name), [
    'Green', 'Yellow', 'Clear', 'Brown', 'Orange', 'Gray', 'Dark Blue', 'Light Blue',
    'Pink', 'Silver', 'Red', 'Black', 'White', 'Purple',
  ])
  const { quote, validation, orderConfig } = await vite.ssrLoadModule('/data/commerce.ts')
  const { initialClicker, layouts } = await vite.ssrLoadModule('/data/clicker.ts')
  const { commitDraft, emptyState, copyConfig, saveStudio, loadStudio } = await vite.ssrLoadModule('/studio/storage.ts')
  const clicker = initialPreview(studioProducts.find(p => p.id === 'clicker'))
  const name = initialPreview(studioProducts.find(p => p.id === 'name-keychain'))
  const state = emptyState()
  const storage = { setItem(k, v) { this[k] = v }, getItem(k) { return this[k] } }
  const {encodeDesign,decodeDesign} = await vite.ssrLoadModule('/studio/share.ts')
  const shared = copyConfig(name)
  shared.design.text = 'María'
  shared.design.quantity = 3
  assert.deepEqual(copyConfig(decodeDesign(studioProducts[0], encodeDesign(shared))), shared)
  assert.equal(decodeDesign(studioProducts[1], encodeDesign(shared)), undefined)
  assert.equal(decodeDesign(studioProducts[0], 'broken'), undefined)
  shared.design.quantity = 100
  assert.equal(decodeDesign(studioProducts[0], encodeDesign(shared)), undefined)
  const totals = []
  for (const [rows, columns] of layouts) {
    Object.assign(clicker.board, { rows, columns })
    totals.push(quote(clicker).subtotal)
    const sample = copyConfig(clicker)
    Object.assign(sample.board.keys[0],{mode:'Text',text:'XY'})
    const restored = decodeDesign(studioProducts[1],encodeDesign(sample))
    assert.deepEqual(copyConfig(orderConfig(restored)),orderConfig(sample))
    assert.deepEqual(quote(restored),quote(sample))
  }
  assert.deepEqual(totals, [119, 159, 199, 239, 279, 249, 329, 409, 459])
  Object.assign(name.design, { text: 'María', quantity: 2, attachment: 'Ball chain' })
  name.targetLength = 85
  name.color = colors.Clear
  name.design.ink = colors.Silver
  assert.equal(quote(name).subtotal, 218)
  state.drafts['name-keychain'] = name
  state.drafts.clicker = clicker
  Object.assign(clicker.board, { rows: 2, columns: 2, selected: 3, quantity: 2, loop: false })
  Object.assign(clicker.board.keys[0], { mode: 'Text', font: 'lobster', text: 'MJ' })
  Object.assign(clicker.board.keys[3], { mode: 'Design', motif: 'bear', accent: '#91d6e7' })
  assert.equal(quote(clicker).subtotal, 498)
  assert.equal(validation(clicker), '')
  saveStudio(storage, state)
  const legacy = loadStudio({ getItem: () => JSON.stringify(state).replaceAll(colors.Purple, '#b490e4') })
  assert.equal(legacy.drafts.clicker.color, colors.Purple)
  const restored = loadStudio(storage)
  assert.deepEqual(restored.drafts.clicker, copyConfig(clicker))
  assert.ok(commitDraft(restored, 'clicker', ''))
  assert.ok(!commitDraft(restored, 'clicker', ''))
  restored.drafts.clicker = { ...clicker, board: initialClicker() }
  assert.ok(commitDraft(restored, 'clicker', ''))
  assert.ok(commitDraft(restored, 'name-keychain', ''))
  assert.equal(restored.cart.length, 3)
  const first = restored.cart[0]
  restored.drafts[first.id] = copyConfig(first.config)
  restored.drafts[first.id].board.keys[0].text = 'ABC'
  assert.equal(first.config.board.keys[0].text, 'MJ')
  assert.ok(commitDraft(restored, first.id, ''))
  saveStudio(storage, restored)
  const checkout = loadStudio(storage).cart
  assert.equal(checkout.length, 3)
  assert.equal(quote(checkout[1].config).subtotal, 199)
  assert.deepEqual(checkout[2].config, copyConfig(name))
  const order = orderConfig(checkout[0].config)
  assert.equal(order.board.keys.length, 4)
  assert.equal(order.board.keys[0].text, 'ABC')
  assert.deepEqual(order.board.keys[3], { ...clicker.board.keys[3], id: 'key-4', row: 2, column: 2 })
  assert.equal(order.board.loop, false)
  assert.equal(order.board.quantity, 2)
  clicker.board.keys[0].text = ''
  assert.match(validation(clicker), /key 1/)
  clicker.board.quantity = 0
  assert.match(validation(clicker), /quantity/)
})
