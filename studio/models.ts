import { Group, Mesh, MeshStandardMaterial } from 'three'
import { clicker } from './clicker'
import type { PreviewConfig, StudioProduct } from '~/data/studio'

const plastic = (color: string) => new MeshStandardMaterial({ color, roughness: .74 })

export async function buildSample(item: StudioProduct, config: PreviewConfig) {
  const group = new Group()
  const tint = plastic(config.color)
  let details
  if (item.id === 'name-keychain' && config.design) {
    const { keychain } = await import('./keychain')
    details = await keychain(group, config.design, item.dimensions.width, config.depthMm, tint)
  } else {
    try {
      await clicker(group, config.board!, config.depthMm, tint)
    } catch (error) {
      disposeModel(group)
      throw error
    }
  }
  group.traverse(node => {
    if (node instanceof Mesh && !node.userData.previewOnly) node.castShadow = node.receiveShadow = true
  })
  return { group, tint, ...details }
}

export function disposeModel(group: Group) {
  const resources = new Set<{ dispose(): void }>()
  group.traverse(node => {
    if (node instanceof Mesh) {
      resources.add(node.geometry)
      resources.add(node.material)
    }
  })
  resources.forEach(resource => resource.dispose())
}
