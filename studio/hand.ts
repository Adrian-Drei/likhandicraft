import { CatmullRomCurve3, ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, Shape, TubeGeometry, Vector3 } from 'three'

// Stylized open palm in the same millimetre space as the keychain.
// The palm is centered at the origin, with fingers to the right.
export function scaleHand() {
  const group = new Group()
  group.name = 'Hand for scale'
  group.userData.previewOnly = true
  const outline = new Shape()
  outline.moveTo(-67, -24)
  outline.bezierCurveTo(-46, -23, -39, -35, -13, -38)
  outline.quadraticCurveTo(7, -41, 33, -38)
  // Little finger
  outline.bezierCurveTo(51, -38, 72, -41, 87, -38)
  outline.bezierCurveTo(95, -36, 94, -28, 86, -27)
  outline.lineTo(43, -24)
  outline.quadraticCurveTo(39, -22, 44, -20)
  // Ring finger
  outline.bezierCurveTo(67, -21, 90, -22, 106, -19)
  outline.bezierCurveTo(116, -17, 115, -7, 105, -6)
  outline.lineTo(49, -4)
  outline.quadraticCurveTo(45, -2, 49, 0)
  // Middle and index fingers
  outline.bezierCurveTo(74, 1, 99, 0, 117, 4)
  outline.bezierCurveTo(126, 7, 124, 17, 115, 17)
  outline.lineTo(49, 16)
  outline.quadraticCurveTo(44, 18, 49, 20)
  outline.bezierCurveTo(71, 22, 91, 24, 104, 28)
  outline.bezierCurveTo(114, 31, 111, 42, 101, 42)
  outline.bezierCurveTo(74, 41, 53, 38, 29, 38)
  // Web and thumb
  outline.bezierCurveTo(12, 38, 3, 43, 13, 53)
  outline.bezierCurveTo(22, 62, 34, 70, 38, 78)
  outline.bezierCurveTo(43, 90, 30, 91, 20, 83)
  outline.bezierCurveTo(2, 69, -20, 61, -32, 43)
  outline.quadraticCurveTo(-44, 25, -67, 25)
  outline.quadraticCurveTo(-73, 0, -67, -24)
  const skin = new MeshStandardMaterial({ color: '#dba98a', roughness: .88 })
  const geometry = new ExtrudeGeometry(outline, {
    depth: 8, bevelEnabled: true, bevelSize: 1.4, bevelThickness: 3.5, bevelSegments: 6, curveSegments: 12,
  })
  geometry.translate(0, 0, -11.5).rotateX(-Math.PI / 2)
  const palm = new Mesh(geometry, skin)
  palm.receiveShadow = true
  group.add(palm)

  const crease = new MeshStandardMaterial({ color: '#bc896e', roughness: 1 })
  function line(...points: [number, number][]) {
    const curve = new CatmullRomCurve3(points.map(([x, y]) => new Vector3(x, 0, -y)))
    group.add(new Mesh(new TubeGeometry(curve, 16, .31, 5, false), crease))
  }
  line([-38, 13], [-15, 5], [6, 10], [21, 30])
  line([7, -29], [21, -9], [26, 12])
  line([26, -31], [32, -9], [32, 8])
  line([-53, -17], [-50, 0], [-54, 19])
  for (const [x, y] of [[63,-32], [79,-13], [83,8], [73,29], [79,-32], [97,-13], [105,10], [93,33], [19,68]] as const)
    line([x, y - 4], [x - 1, y], [x, y + 4])
  // Include the bevel in the 170 mm wrist-to-fingertip measurement.
  geometry.computeBoundingBox()
  const bounds = geometry.boundingBox!
  group.scale.setScalar(170 / (bounds.max.x - bounds.min.x))
  return group
}
