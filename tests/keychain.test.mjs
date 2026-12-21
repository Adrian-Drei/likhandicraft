import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createServer } from 'vite'
import opentype from 'opentype.js'
import { ShapeUtils } from 'three'

test('keychain outlines across the font library', async t => {
  const vite = await createServer({
    configFile: false, resolve: { alias: { '~': process.cwd() } },
    server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true },
  })
  t.after(() => vite.close())
  const { fontFiles: fonts } = await vite.ssrLoadModule('/data/fontFiles.ts')
  const { nameError } = await vite.ssrLoadModule('/data/keychain.ts')
  const { outlines } = await vite.ssrLoadModule('/studio/keychain.ts')
  assert.ok(nameError('   '))
  assert.ok(nameError('A'.repeat(17)))
  for (const face of fonts) {
    const buffer = await readFile('.' + face.url)
    const font = opentype.parse(Uint8Array.from(buffer).buffer)
    for (const length of [30, 55, 84, 100]) {
      const points = outlines(font, 'Samantha', length).base.getPoints()
      const width = Math.max(...points.map(p => p.x)) - Math.min(...points.map(p => p.x))
      assert.ok(Math.abs(width - length) < .1, face.name + ' at ' + length)
    }
    for (const name of ['Samantha', 'Mia Rose', 'i', 'JOSÉ', 'O’Neil', 'W'.repeat(16)]) {
      const { base, shapes } = outlines(font, name, 68)
      const points = base.getPoints()
      const width = Math.max(...points.map(p => p.x)) - Math.min(...points.map(p => p.x))
      assert.ok(width <= 68.1 && (name !== 'Samantha' || width > 67.9), face.name + ' ' + name)
      assert.equal(base.holes.length, 1)
      assert.ok(shapes.length > 0)
      const { shape, holes } = base.extractPoints(32)
      const faces = ShapeUtils.triangulateShape(shape, holes)
      assert.ok(faces.length > 0)
      const verts = shape.concat(...holes)
      const area = faces.reduce((sum, face) =>
        sum + Math.abs(ShapeUtils.area(face.map(i => verts[i]))), 0)
      assert.ok(Math.abs(area - Math.abs(ShapeUtils.area(shape)) + Math.abs(ShapeUtils.area(holes[0]))) < .01)
    }
  }
})
