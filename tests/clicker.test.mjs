import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { Box3, Raycaster, Vector3 } from 'three'

test('clicker keys sit inside a closed housing for every layout', async t => {
  const vite = await createServer({
    configFile: false, resolve: { alias: { '~': process.cwd() } },
    server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true },
  })
  t.after(() => vite.close())
  const { layouts, layoutSize, distribute, hardware } = await vite.ssrLoadModule('/data/clicker.ts')
  const { studioProducts, initialPreview } = await vite.ssrLoadModule('/data/studio.ts')
  const { buildSample, disposeModel } = await vite.ssrLoadModule('/studio/models.ts')
  const { clickerMotion } = await vite.ssrLoadModule('/studio/interaction.ts')
  const product = studioProducts.find(p => p.id === 'clicker')
  const config = initialPreview(product)
  const board = config.board
  for (const [rows, columns] of layouts) {
    Object.assign(board, { rows, columns, loop: rows === 1 })
    const { group } = await buildSample(product, config)
    const motion = clickerMotion(group)
    const top = group.getObjectByName('Keycap')
    const rest = top.position.y
    motion.press(0,0)
    assert.ok(motion.position(false,48))
    assert.ok(top.position.y < rest)
    assert.equal(motion.position(false,200),false)
    assert.equal(top.position.y,rest)
    motion.position(true,210)
    assert.ok(top.position.y>rest)
    assert.ok(group.getObjectByName('Switch').visible)
    motion.position(false,230)
    assert.equal(group.getObjectByName('Switch').visible,false)
    assert.equal(top.position.y,rest)
    group.updateMatrixWorld()
    const housing = group.getObjectByName('Housing')
    const size = new Box3().setFromObject(housing).getSize(new Vector3())
    const { width, height } = layoutSize(rows, columns)
    assert.ok(Math.abs(size.x - width) < .001 && Math.abs(size.z - height) < .001)
    assert.equal(housing.geometry.parameters.shapes.holes.length, rows * columns)
    assert.equal(!!group.getObjectByName('Keyring tab'), board.loop)
    const keys = group.children.filter(child => child.isGroup)
    assert.equal(keys.length, rows * columns)
    for (const [index, key] of keys.entries()) {
      const { x, z } = key.position
      const cap = key.getObjectByName('Keycap')
      const mechanism = key.getObjectByName('Switch')
      assert.ok(mechanism.userData.purchased)
      assert.ok(new Box3().setFromObject(mechanism).max.y < config.depthMm)
      assert.ok(new Box3().setFromObject(cap).min.y < config.depthMm)
      assert.equal(cap.userData.keyIndex, index)
      const hit = (a, b, c, dx, dy, dz) =>
        new Raycaster(new Vector3(a, b, c), new Vector3(dx, dy, dz))
          .intersectObject(group).find(i => !i.object.userData.previewOnly)?.object.name
      assert.equal(hit(x, 50, z, 0, -1, 0), 'Keycap')
      assert.equal(hit(x, -50, z, 0, 1, 0), 'Closed bottom')
      assert.equal(hit(x, 5, 100, 0, 0, -1), 'Housing')
      assert.equal(hit(-100, 7, z, 1, 0, 0), 'Housing')
      assert.equal(hit(x + hardware.opening / 2 - .1, 50, z, 0, -1, 0), 'Mount')
    }
    disposeModel(group)
  }
  board.rows = 2
  board.columns = 2
  distribute(board, 'LOVE')
  assert.deepEqual(board.keys.slice(0, 4).map(k => k.text), ['L', 'O', 'V', 'E'])
})
