import { MeshStandardMaterial } from 'three'
import { colors } from '~/data/filament'

export function setFinish(material: MeshStandardMaterial, color: string) {
  const clear = color === colors.Clear
  const silver = color === colors.Silver
  material.color.set(color)
  material.roughness = silver ? .43 : clear ? .36 : .74
  material.metalness = silver ? .22 : 0
  material.opacity = clear ? .56 : 1
  if (material.transparent !== clear) {
    material.transparent = clear
    material.needsUpdate = true
  }
  return material
}

export function plastic(color: string) {
  return setFinish(new MeshStandardMaterial(), color)
}
