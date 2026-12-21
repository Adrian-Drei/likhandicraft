import init from 'manifold-3d'
import wasm from 'manifold-3d/manifold.wasm?url'
import type { PreviewConfig } from '~/data/studio'
import { printObjects } from './print'
import { packageProject } from './threeMf'

export async function exportProject(config: PreviewConfig, filename: string) {
  // Isolate WASM memory to this job, including intermediate boolean solids.
  const api = await init({ locateFile: () => wasm })
  api.setup()
  const { objects, thin } = await printObjects(api, config)
  const bytes = packageProject(objects, !!config.design)
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'model/3mf' }))
  link.download = filename + '.3mf'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 10000)
  return thin
}
