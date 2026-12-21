import type { Manifold, ManifoldToplevel, Vec2 } from 'manifold-3d'
import { ShapeUtils, type Shape, type Vector2 } from 'three'
import { hardware, layoutSize, motifs, type Key } from '~/data/clicker'
import type { PreviewConfig } from '~/data/studio'
import { limits, lettering, loadFont, outlines } from './keychain'

export interface Part {
  name: string
  color: string
  solid: Manifold
  iron?: boolean
}
export interface PrintObject {
  name: string
  x: number
  y: number
  parts: Part[]
}

function contour(points: Vector2[], hole = false) {
  if (ShapeUtils.isClockWise(points) !== hole) points.reverse()
  return points.map(p => [p.x, p.y] as Vec2)
}

function section(api: ManifoldToplevel, shapes: Shape[]) {
  return new api.CrossSection(shapes.flatMap(shape => {
    const { shape: outer, holes } = shape.extractPoints(32)
    return [contour(outer), ...holes.map(points => contour(points, true))]
  }))
}

async function inserts(api: ManifoldToplevel, key: Key, getFont: typeof loadFont): Promise<Part[]> {
  const z = hardware.capHeight
  if (key.mode === 'Blank') return []
  if (key.mode === 'Text') {
    const font = await getFont(key.font)
    const text = section(api, lettering(font, key.text, 11, 10).shapes).extrude(.6)
    const { min, max } = text.boundingBox()
    return [{ name: 'Lettering', color: key.ink, solid: text.translate(-(min[0]+max[0])/2, -(min[1]+max[1])/2, z) }]
  }
  const { SVGLoader } = await import('three/addons/loaders/SVGLoader.js')
  const loader = new SVGLoader()
  const motif = motifs.find(m => m.id === key.motif)!
  function path(d: string) {
    const svg = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`)
    return section(api, svg.paths.flatMap(p => SVGLoader.createShapes(p))).translate(-12, -12).scale([.5, -.5])
  }
  const face = path(motif.primary)
  const detail = motif.accent ? path(motif.accent) : null
  const main = detail ? face.subtract(detail) : face
  const parts = [{ name: motif.name, color: key.ink, solid: main.extrude(.6).translate(0, 0, z) }]
  if (detail) parts.push({ name: 'Accent', color: key.accent, solid: detail.extrude(.8).translate(0, 0, z) })
  return parts
}

// This generator uses solids in millimetres, independent of viewport transforms and highlights.
export async function printObjects(api: ManifoldToplevel, config: PreviewConfig, getFont = loadFont) {
  const { CrossSection: C, Manifold: M } = api
  const depth = config.depthMm
  const objects: PrintObject[] = []
  let thin = false
  if (config.design) {
    const design = config.design
    const result = outlines(await getFont(design.font), design.text, config.targetLength!)
    const backing = section(api, [result.base]).extrude(depth)
    const { min, max } = backing.boundingBox()
    const dx = -(min[0] + max[0]) / 2
    const dy = -(min[1] + max[1]) / 2
    const letters = section(api, result.shapes).extrude(limits.relief)
    thin = result.thin
    objects.push({ name: 'Name keychain', x: 128, y: 128, parts: [
      { name: 'Backing', color: config.color, solid: backing.translate(dx, dy, 0) },
      { name: 'Raised text', color: design.ink, solid: letters.translate(dx, dy, depth), iron: true },
    ] })
  } else {
    const board = config.board!
    const { rows, columns, loop } = board
    const { width, height } = layoutSize(rows, columns)
    const { opening, pitch, floor, plate, socket, cap, capHeight, inset, ringRadius, holeRadius } = hardware
    const rounded = (w: number, h: number, r: number) =>
      C.square([w - 2*r, h - 2*r], true).offset(r, 'Round', 2, 32)
    const outside = rounded(width, height, 1.5)
    const wells = []
    const sockets = []
    const keys = board.keys.slice(0, rows * columns)
    for (const [i, key] of keys.entries()) {
      const x = (i % columns - (columns - 1) / 2) * pitch
      const y = ((rows - 1) / 2 - Math.floor(i / columns)) * pitch
      wells.push(rounded(opening, opening, 1.3).translate(x, y))
      sockets.push(rounded(socket, socket, .45).translate(x, y))
      // Provisional MX cross socket. Print open side down with a supported roof.
      const shell = rounded(cap, cap, 2).extrude(capHeight, 0, 0, .85)
      const cavity = rounded(cap - 3, cap - 3, 1).extrude(capHeight - 1.8, 0, 0, .85)
      const boss = M.cylinder(capHeight - 1.6, 3, 3, 48)
      const cross = C.square([4.2, 1.35], true).add(C.square([1.35, 4.2], true))
      const solid = shell.subtract(cavity).add(boss).subtract(cross.extrude(4.2))
      objects.push({ name: 'Key ' + (i + 1), x: 128 + x * 1.25, y: 78 + y * 1.25,
        parts: [{ name: 'Keycap', color: key.color, solid }, ...await inserts(api, key, getFont)] })
    }
    const openings = C.union(wells)
    const walls = outside.subtract(openings).extrude(depth - floor).translate(0, 0, floor)
    const mounts = outside.subtract(C.union(sockets)).extrude(plate).translate(0, 0, depth - inset - plate)
    let base = outside.extrude(floor).add(walls).add(mounts)
    if (loop) {
      const tab = C.circle(ringRadius, 64).add(C.square([ringRadius, 2 * ringRadius]).translate(0, -ringRadius))
      base = base.add(tab.subtract(C.circle(holeRadius, 64)).extrude(4).translate(-width/2 - ringRadius, 0, 0))
    }
    objects.unshift({ name: 'Clicker housing', x: 128, y: 164,
      parts: [{ name: 'Case and switch mounts', color: config.color, solid: base }] })
  }
  return { objects, thin }
}
