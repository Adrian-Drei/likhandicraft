import { Group, Mesh, MeshStandardMaterial, Shape, Path, ExtrudeGeometry } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { StudioProduct } from '~/data/studio'

type Dimensions = StudioProduct['dimensions']
const plastic = (color: string) => new MeshStandardMaterial({ color, roughness: .74 })

// Closed contours traced from the supplied Samantha sample, in reference pixels.
function contour(points: number[][]) {
  const shape = new Shape()
  points.forEach((point, i) => {
    const next = points[(i + 1) % points.length]!
    const x = point[0]!
    const y = -point[1]!
    if (!i) {
      const last = points[points.length - 1]!
      shape.moveTo((last[0]! + x) / 2, (y - last[1]!) / 2)
    }
    shape.quadraticCurveTo(x, y, (x + next[0]!) / 2, (y - next[1]!) / 2)
  })
  return shape
}

async function nameKeychain(group: Group, dimensions: Dimensions, depth: number, tint: MeshStandardMaterial) {
  const { default: sample } = await import('./samantha.json')
  const scale = dimensions.width / 488
  const outline = contour(sample.base)
  const hole = new Path()
  hole.absarc(68, -163, 17, 0, Math.PI * 2, true)
  outline.holes.push(hole)
  const script = contour(sample.script)
  script.holes = sample.counters.map(contour)

  function layer(shapes: Shape | Shape[], thickness: number) {
    const mesh = new ExtrudeGeometry(shapes, {
      depth: thickness, bevelEnabled: false, curveSegments: 3,
    })
    return mesh.translate(-275, 162, 0).scale(scale, scale, 1).rotateX(-Math.PI / 2)
  }
  const letters = layer([contour(sample.initial), script], 1.2)
  letters.translate(0, depth, 0)
  group.add(new Mesh(layer(outline, depth), tint), new Mesh(letters, plastic('#ffffff')))
}

function roundedRectangle(x: number, width: number, height: number, radius: number) {
  const shape = new Shape()
  const left = x - width / 2
  const right = x + width / 2
  const top = height / 2
  shape.moveTo(left + radius, -top)
  shape.lineTo(right - radius, -top)
  shape.quadraticCurveTo(right, -top, right, -top + radius)
  shape.lineTo(right, top - radius)
  shape.quadraticCurveTo(right, top, right - radius, top)
  shape.lineTo(left + radius, top)
  shape.quadraticCurveTo(left, top, left, top - radius)
  shape.lineTo(left, -top + radius)
  shape.quadraticCurveTo(left, -top, left + radius, -top)
  return shape
}

function clicker(group: Group, { width, height }: Dimensions, depth: number, tint: MeshStandardMaterial) {
  const centers = [-20, 0, 20]
  const housing = roundedRectangle(0, width, height, 1.4)
  housing.holes = centers.map(x => roundedRectangle(x, 19, 19, 1.2))
  const walls = new ExtrudeGeometry(housing, {
    depth: depth - 1.2, bevelEnabled: false, curveSegments: 5,
  })
  walls.rotateX(-Math.PI / 2).translate(0, 1.2, 0)
  const bottom = new ExtrudeGeometry(roundedRectangle(0, width, height, 1.4), {
    depth: 1.2, bevelEnabled: false, curveSegments: 5,
  })
  group.add(new Mesh(walls, tint), new Mesh(bottom.rotateX(-Math.PI / 2), tint))

  // Seat the cap skirts below the rim, leaving only a narrow clearance gap.
  const cap = new RoundedBoxGeometry(18, 10, 18, 4, 2)
  const positions = cap.attributes.position!
  for (let i = 0; i < positions.count; i++) {
    const y = positions.getY(i)
    const scale = 1 - .015 * (y + 5)
    positions.setXYZ(i, positions.getX(i) * scale, y, positions.getZ(i) * scale)
  }
  cap.computeVertexNormals()
  const cream = plastic('#fff8ef')
  for (const x of centers) {
    const key = new Mesh(cap, x ? cream : tint)
    key.position.set(x, depth + 2.5, 0)
    group.add(key)
  }
}

const generators = { 'name-keychain': nameKeychain, clicker }
export async function buildSample(item: StudioProduct, depth: number, color: string) {
  const group = new Group()
  const tint = plastic(color)
  await generators[item.id](group, item.dimensions, depth, tint)
  group.traverse(node => {
    if (node instanceof Mesh) node.castShadow = node.receiveShadow = true
  })
  return { group, tint }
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
