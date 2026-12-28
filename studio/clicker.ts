import { BackSide, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, Path, Shape } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { hardware, layoutSize, motifs, type Clicker, type Key } from '~/data/clicker'
import { plastic as makePlastic } from './materials'

function roundedRectangle(x: number, width: number, height: number, radius: number, centerY = 0) {
  const shape = new Shape()
  const left = x - width / 2
  const right = x + width / 2
  const top = height / 2 + centerY
  const bottom = centerY - height / 2
  shape.moveTo(left + radius, bottom)
  shape.lineTo(right - radius, bottom)
  shape.quadraticCurveTo(right, bottom, right, bottom + radius)
  shape.lineTo(right, top - radius)
  shape.quadraticCurveTo(right, top, right - radius, top)
  shape.lineTo(left + radius, top)
  shape.quadraticCurveTo(left, top, left, top - radius)
  shape.lineTo(left, bottom + radius)
  shape.quadraticCurveTo(left, bottom, left + radius, bottom)
  return shape
}


function solid(shape: Shape | Shape[], thickness: number) {
  return new ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, curveSegments: 8 })
    .rotateX(-Math.PI / 2)
}

function capGeometry() {
  const { cap, capHeight } = hardware
  const geometry = new RoundedBoxGeometry(cap, capHeight, cap, 4, 2)
  const positions = geometry.attributes.position!
  for (let i = 0; i < positions.count; i++) {
    const y = positions.getY(i)
    const scale = 1 - .15 * (y / capHeight + .5)
    positions.setXYZ(i, positions.getX(i) * scale, y, positions.getZ(i) * scale)
  }
  geometry.computeVertexNormals()
  return geometry
}

async function decoration(key: Key) {
  if (key.mode === 'Text' && key.text.trim()) {
    const { lettering, loadFont } = await import('./keychain')
    const font = await loadFont(key.font)
    const { shapes } = lettering(font, key.text, 11, 10)
    const geometry = solid(shapes, .65).center().translate(0, .325, 0)
    return [{ geometry, color: key.ink }]
  }
  if (key.mode !== 'Design') return []
  const motif = motifs.find(m => m.id === key.motif && m.available)!
  const { SVGLoader } = await import('three/addons/loaders/SVGLoader.js')
  const loader = new SVGLoader()
  return [motif.primary, motif.accent].filter(Boolean).map((d, i) => {
    const svg = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`)
    const shapes = svg.paths.flatMap(path => SVGLoader.createShapes(path))
    const geometry = solid(shapes, i ? .85 : .6)
    geometry.translate(-12, 0, 12).scale(.5, -1, -.5).translate(0, i ? .85 : .6, 0)
    return { geometry, color: i ? key.accent : key.ink }
  })
}

export async function clicker(group: Group, board: Clicker, depth: number, tint: MeshStandardMaterial) {
  const { rows, columns, loop } = board
  const { width, height } = layoutSize(rows, columns)
  const { opening, floor, pitch, inset, capHeight, socket, plate, ringRadius, holeRadius } = hardware
  const keys = board.keys.slice(0, rows * columns).map(key => ({ ...key }))
  const centers = keys.map((_, i) => ({
    x: (i % columns - (columns - 1) / 2) * pitch,
    z: (Math.floor(i / columns) - (rows - 1) / 2) * pitch,
  }))
  const materials = new Map<string, MeshStandardMaterial>()
  function plastic(color: string) {
    if (!materials.has(color)) materials.set(color, makePlastic(color))
    return materials.get(color)!
  }
  function layer(name: string, shape: Shape, bottom: number, top: number) {
    const mesh = new Mesh(solid(shape, top - bottom), tint)
    mesh.name = name
    mesh.position.y = bottom
    group.add(mesh)
  }
  const outline = () => roundedRectangle(0, width, height, 1.5)
  const walls = outline()
  walls.holes = centers.map(({ x, z }) => roundedRectangle(x, opening, opening, 1.3, -z))
  layer('Closed bottom', outline(), 0, floor)
  layer('Housing', walls, floor, depth)
  if (loop) {
    const x = -width / 2
    const tab = new Shape()
    tab.absarc(x - ringRadius, 0, ringRadius, Math.PI / 2, 1.5 * Math.PI, false)
    tab.lineTo(x, -ringRadius)
    tab.lineTo(x, ringRadius)
    tab.closePath()
    const hole = new Path()
    hole.absarc(x - ringRadius, 0, holeRadius, 0, 2 * Math.PI, true)
    tab.holes.push(hole)
    layer('Keyring tab', tab, 1, 5)
  }

  const cap = capGeometry()
  const mount = roundedRectangle(0, opening, opening, 1.3)
  mount.holes.push(roundedRectangle(0, socket, socket, .45))
  const support = solid(mount, plate)
  const switchHeight = depth - inset - floor
  const mechanism = new RoundedBoxGeometry(socket - .2, switchHeight, socket - .2, 2, .45)
  // Render just the silhouette of a slightly enlarged cap, without tinting the chosen color.
  const focus = new MeshBasicMaterial({ color: '#6823db', side: BackSide })
  for (const [index, key] of keys.entries()) {
    const { x, z } = centers[index]!
    const assembly = new Group()
    assembly.position.set(x, 0, z)
    assembly.name = 'Key ' + (index + 1)
    group.add(assembly)
    const seat = new Mesh(support, tint)
    seat.name = 'Mount'
    seat.position.y = depth - inset - plate
    const part = new Mesh(mechanism, plastic('#423749'))
    part.name = 'Switch'
    part.userData.purchased = true
    part.visible = false
    part.position.y = floor + switchHeight / 2
    const top = new Mesh(cap, makePlastic(key.color))
    top.name = 'Keycap'
    top.position.y = depth - inset + capHeight / 2
    top.userData.keyIndex = index
    top.userData.finish = 'color'
    const marker = new Mesh(cap, focus)
    marker.name = 'Selection'
    marker.userData.selection = index
    marker.userData.previewOnly = true
    marker.position.copy(top.position)
    marker.scale.set(1.065, 1.11, 1.065)
    marker.visible = board.selected === index
    assembly.add(seat, part, top, marker)
    for (const [layer, { geometry, color }] of (await decoration(key)).entries()) {
      const art = new Mesh(geometry, makePlastic(color))
      art.name = 'Decoration'
      art.position.y = depth - inset + capHeight
      art.userData.keyIndex = index
      art.userData.finish = layer ? 'accent' : 'ink'
      assembly.add(art)
    }
  }
}
