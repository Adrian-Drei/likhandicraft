import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { createServer } from 'vite'
import init from 'manifold-3d'
import opentype from 'opentype.js'
import { unzipSync, strFromU8 } from 'fflate'

test('Bambu projects have closed meshes, separate colors and text-only ironing', async t => {
  const vite = await createServer({
    configFile: false, resolve: { alias: { '~': process.cwd() } },
    server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true },
  })
  t.after(() => vite.close())
  const { printObjects } = await vite.ssrLoadModule('/studio/print.ts')
  const { packageProject } = await vite.ssrLoadModule('/studio/threeMf.ts')
  const { fontFiles } = await vite.ssrLoadModule('/data/fontFiles.ts')
  const { studioProducts, initialPreview } = await vite.ssrLoadModule('/data/studio.ts')
  const api = await init()
  api.setup()
  async function load(id) {
    const bytes = await readFile('.' + fontFiles.find(f => f.id === id).url)
    return opentype.parse(Uint8Array.from(bytes).buffer)
  }
  for (const product of studioProducts) {
    const config = initialPreview(product)
    if (config.board) Object.assign(config.board.keys[0], { mode: 'Text', text: 'A' })
    const { objects } = await printObjects(api, config, load)
    assert.equal(objects.length, config.design ? 1 : 4)
    for (const obj of objects) for (const part of obj.parts) {
      const { triVerts: indices } = part.solid.getMesh()
      const edges = new Set()
      for (let i = 0; i < indices.length; i++) {
        const a = indices[i], b = indices[i % 3 === 2 ? i - 2 : i + 1]
        assert.notEqual(a, b)
        assert.ok(!edges.has(a + ',' + b))
        if (!edges.delete(b + ',' + a)) edges.add(a + ',' + b)
      }
      assert.equal(edges.size, 0)
    }
    const bytes = packageProject(objects, !!config.design)
    if (process.env.WRITE_PRINT_FIXTURES) await writeFile('.data/' + product.id + '.3mf', bytes)
    const zip = unzipSync(bytes)
    const settings = JSON.parse(strFromU8(zip['Metadata/project_settings.config']))
    assert.equal(settings.wall_generator, 'arachne')
    const parts = strFromU8(zip['Metadata/model_settings.config'])
    if (config.design) {
      assert.equal(settings.ironing_type, 'topmost')
      assert.equal(settings.filament_colour.length, 2)
      assert.match(parts, /Backing[^]*ironing_type" value="no ironing"[^]*Raised text[^]*ironing_type" value="top"/)
    } else {
      assert.doesNotMatch(parts, /Switch|Selection|ironing_type" value="top"/)
    }
  }
})
