import { fontFiles as fonts } from '~/data/fontFiles'
import C from 'clipper-lib'
import { plastic } from './materials'
import { parse, type Font } from 'opentype.js'
import { ExtrudeGeometry, Mesh, MeshStandardMaterial, Path, Shape, Vector2, type Group } from 'three'
import { nameError, type Design } from '~/data/keychain'

// Preview constraints in millimetres. Calibrate against actual filament and hardware.
export const limits = {
  border: 2.1, hole: 4.4, wall: 2.1, stroke: .55, minBase: 2, relief: 1.2, maxHeight: 26,
}
const unit = 1000
const cache = new Map<string, Font>()
export async function loadFont(id: Design['font']) {
  const cached = cache.get(id)
  if (cached) return cached
  const response = await fetch(fonts.find(f => f.id === id)!.url)
  if (!response.ok) throw new Error('Unable to load font')
  const font = parse(await response.arrayBuffer())
  cache.set(id, font)
  return font
}

function union(paths: C.Paths) {
  const clip = new C.Clipper()
  clip.AddPaths(paths, C.PolyType.ptSubject, true)
  const tree = new C.PolyTree()
  const fill = C.PolyFillType.pftNonZero
  clip.Execute(C.ClipType.ctUnion, tree, fill, fill)
  return C.JS.PolyTreeToExPolygons(tree)
}

function expand(paths: C.Paths, mm: number, open = false) {
  const offset = new C.ClipperOffset(2, 15)
  offset.AddPaths(paths, C.JoinType.jtRound, open ? C.EndType.etOpenRound : C.EndType.etClosedPolygon)
  const result: C.Paths = []
  offset.Execute(result, mm * unit)
  return result
}

// Bridge only disconnected islands (e.g. the dot on an i or a space between words).
function connect(paths: C.Paths) {
  const remaining = [...paths]
  const joined = [remaining.shift()!]
  const bridges: C.Paths = []
  while (remaining.length) {
    let distance = Infinity
    let index = 0
    let link: C.Path = []
    for (const path of joined) for (const a of path) {
      remaining.forEach((other, i) => {
        for (const b of other) {
          const d = (a.X - b.X) ** 2 + (a.Y - b.Y) ** 2
          if (d < distance) {
            distance = d
            index = i
            link = [a, b]
          }
        }
      })
    }
    bridges.push(...expand([link], limits.border, true))
    joined.push(remaining.splice(index, 1)[0]!)
  }
  const result = union([...joined, ...bridges])
  if (result.length !== 1) throw new Error('Disconnected outline')
  return result[0]!.outer
}

const vectors = (path: C.Path) => path.map(p => new Vector2(p.X / unit, p.Y / unit))

export function lettering(font: Font, input: string, width: number, maxHeight: number) {
  const text = input.trim().replace(/ +/g, ' ')
  if (nameError(input) || [...text].some(c => !font.charToGlyphIndex(c)))
    throw new Error('Unsupported text')
  const glyphs = font.getPath(text, 0, 0, 100)
  const box = glyphs.getBoundingBox()
  const scale = Math.min(width / (box.x2 - box.x1), maxHeight / (box.y2 - box.y1))
  const x = (v: number) => (v - box.x1) * scale
  const y = (v: number) => (box.y2 - v) * scale
  const paths: C.Paths = []
  let path = new Path()
  for (const c of glyphs.commands) {
    switch (c.type) {
      case 'M': path = new Path(); path.moveTo(x(c.x), y(c.y)); break
      case 'L': path.lineTo(x(c.x), y(c.y)); break
      case 'Q': path.quadraticCurveTo(x(c.x1), y(c.y1), x(c.x), y(c.y)); break
      case 'C': path.bezierCurveTo(x(c.x1), y(c.y1), x(c.x2), y(c.y2), x(c.x), y(c.y)); break
      case 'Z': paths.push(path.getPoints(8).map(p => ({
        X: Math.round(p.x * unit), Y: Math.round(p.y * unit),
      })))
    }
  }
  const letters = union(paths)
  const shapes = letters.map(({ outer, holes }) => {
    const shape = new Shape(vectors(outer))
    shape.holes = holes.map(h => new Path(vectors(h)))
    return shape
  })
  return { shapes, letters, height: y(box.y1) }
}

export function outlines(font: Font, input: string, width: number) {
  const ring = limits.hole / 2 + limits.wall
  const { shapes, letters, height } = lettering(font, input, width - 2 * ring - limits.border,
    limits.maxHeight - 2 * limits.border)
  const edges = letters.map(l => l.outer)
  const padded = expand(edges, limits.border).filter(p => C.Clipper.Orientation(p))
  const centerY = height / 2
  const loop = Array.from({ length: 64 }, (_, i) => {
    const angle = i * Math.PI / 32
    return {
      X: Math.round(ring * (Math.cos(angle) - 1) * unit),
      Y: Math.round((centerY + ring * Math.sin(angle)) * unit),
    }
  })
  const outer = connect(union([...padded, loop]).map(p => p.outer))
  // Round narrow inward cusps where adjacent letters meet.
  const smoothed = expand(expand([outer], .85), -.85).filter(p => C.Clipper.Orientation(p))
  const base = new Shape(vectors(smoothed.length === 1 ? smoothed[0]! : outer))
  const hole = new Path()
  hole.absarc(-ring, centerY, limits.hole / 2, 0, Math.PI * 2, true)
  base.holes.push(hole)
  // A component that disappears or splits under erosion is a thin-feature warning.
  const thin = letters.some(({ outer, holes }) =>
    expand([outer, ...holes], -limits.stroke / 2).filter(p => C.Clipper.Orientation(p)).length !== 1)
  return { shapes, base, thin }
}

export async function keychain(group: Group, design: Design, width: number, depth: number, tint: MeshStandardMaterial) {
  if (depth < limits.minBase) throw new Error('Base too thin')
  const { shapes, base, thin } = outlines(await loadFont(design.font), design.text, width)
  function layer(name: string, shape: Shape | Shape[], thickness: number, material: MeshStandardMaterial) {
    const geometry = new ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, curveSegments: 32 })
    geometry.rotateX(-Math.PI / 2)
    const mesh = new Mesh(geometry, material)
    mesh.name = name
    group.add(mesh)
    return mesh
  }
  layer('Backing', base, depth, tint)
  const ink = plastic(design.ink)
  layer('Lettering', shapes, limits.relief, ink).position.y = depth
  return { ink, thin }
}
