import { BufferGeometry, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Group, Mesh, ShapePath } from 'three'
import { plastic } from './materials'

export interface PrintPart {
  color: string
  x?: number
  y?: number
  z?: number
  key?: number
  mesh?: [number[][], number[][]]
  paths?: { X: number, Y: number }[][]
  depth?: number
}

// Convert the print engine's XY bed and Z-up meshes to the viewport's Y-up space.
export function buildPrintPreview(parts: PrintPart[]) {
  const group = new Group()
  const cache = new Map<NonNullable<PrintPart['mesh']>, BufferGeometry>()
  for (const part of parts) {
    let geometry: BufferGeometry
    if (part.mesh) {
      const [vertices, triangles] = part.mesh
      geometry = cache.get(part.mesh) ?? new BufferGeometry()
      if (!cache.has(part.mesh)) {
        geometry.setAttribute('position', new Float32BufferAttribute(vertices.flat(), 3))
        geometry.setIndex(triangles.flat())
        geometry = geometry.toNonIndexed()
        geometry.computeVertexNormals()
        cache.set(part.mesh, geometry)
      }
    } else {
      const path = new ShapePath()
      for (const contour of part.paths ?? []) {
        contour.forEach(({ X, Y }, index) => {
          if (!index) path.moveTo(X / 1000, Y / 1000)
          else path.lineTo(X / 1000, Y / 1000)
        })
      }
      geometry = new ExtrudeGeometry(path.toShapes(true), { depth: part.depth, bevelEnabled: false })
    }
    const material = plastic(part.color)
    material.side = DoubleSide
    const object = new Mesh(geometry, material)
    object.rotation.x = -Math.PI / 2
    object.position.set(part.x ?? 0, part.z ?? 0, -(part.y ?? 0))
    object.userData.keyIndex = part.key
    object.castShadow = object.receiveShadow = true
    group.add(object)
  }
  return { group, tint: (group.children[0] as Mesh<BufferGeometry, ReturnType<typeof plastic>>).material, thin: false }
}
