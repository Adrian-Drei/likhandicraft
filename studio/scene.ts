import {
  Box3, DirectionalLight, HemisphereLight, Mesh, PerspectiveCamera, PlaneGeometry,
  Scene, ShadowMaterial, Vector3, WebGLRenderer, PCFSoftShadowMap, Spherical, Raycaster, Vector2,
} from 'three'
import { clickerMotion, separation } from './interaction'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { buildSample, disposeModel } from './models'
import { setFinish } from './materials'
import { scaleHand } from './hand'
import { buildPrintPreview, type PrintPart } from './printPreview'
import type { PreviewConfig, StudioProduct } from '~/data/studio'

const directions = {
  Perspective: [1, 2.6, 2], Top: [0, 1, .0001], Front: [0, 0, 1], Side: [1, 0, 0],
} as const
export type View = keyof typeof directions

export function createScene(canvas: HTMLCanvasElement, item: StudioProduct) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFSoftShadowMap
  const scene = new Scene()
  const camera = new PerspectiveCamera(35, 1, .1, 3000)
  const views = item.id === 'name-keychain'
    ? { ...directions, Perspective: [0, 5, 1] as const }
    : directions
  camera.position.fromArray(views.Perspective)
  const controls = new OrbitControls(camera, canvas)
  controls.enablePan = false
  controls.autoRotateSpeed = 1
  const sun = new DirectionalLight(0xfff7ef, 2.25)
  sun.position.set(-45, 80, 45)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -65, right: 65, top: 65, bottom: -65 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.normalBias = .08
  const floor = new Mesh(new PlaneGeometry(200, 200), new ShadowMaterial({ opacity: .16 }))
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(sun, floor, new HemisphereLight(0xffffff, 0xe5ddff, 1.85))

  let sample: Awaited<ReturnType<typeof buildSample>> | undefined
  let hand: ReturnType<typeof scaleHand> | undefined
  function positionProduct() {
    if (!sample) return
    const offset = hand?.visible ? hand.position : undefined
    sample.group.position.x = sample.group.userData.centerX + (offset?.x ?? 0)
    sample.group.position.z = sample.group.userData.centerZ + (offset?.z ?? 0)
  }
  let motion: ReturnType<typeof clickerMotion> | undefined
  let exploded = false
  const assembled = new Vector3()
  function arrange() {
    if (!motion || !sample) return
    motion.position(exploded,performance.now())
    caseSize.copy(assembled)
    const offset = exploded ? separation : 0
    caseSize.y += 2 * offset
    sample.group.position.y = sample.group.userData.centerY - offset
    floor.position.y = sample.group.position.y - .05
    radius = caseSize.length()/2
  }
  let revision = 0
  let radius = 32
  let faceHeight = 26
  const caseSize = new Vector3()
  let distance = 100
  let frame = 0
  let last = 0
  let transition: ((time: number) => boolean) | undefined
  function invalidate() {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  function draw(time: number) {
    frame = 0
    if (transition && !transition(time)) transition = undefined
    controls.update(Math.min(.05, (time - last) / 1000))
    if (item.id === 'clicker' && sample && !transition) {
      const fitDistance = caseDistance(camera.position)
      if (Math.abs(fitDistance - distance) > .01) {
        camera.position.setLength(Math.max(controls.minDistance, camera.position.length() * fitDistance / distance))
        distance = fitDistance
      }
    }
    if (motion?.active && motion.position(exploded,time)) invalidate()
    last = time
    floor.visible = !hand?.visible && camera.position.y > floor.position.y
    renderer.render(scene, camera)
    if (controls.autoRotate || transition) invalidate()
  }
  controls.addEventListener('change', invalidate)
  controls.addEventListener('start', () => { transition = undefined })

  // Project all eight case corners into the desired view, including their depth.
  function caseDistance(direction: Vector3) {
    const normal = direction.clone().normalize()
    const right = new Vector3().crossVectors(camera.up, normal).normalize()
    const up = new Vector3().crossVectors(normal, right)
    const tangent = Math.tan(camera.fov * Math.PI / 360)
    let required = radius * 1.45
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
      const corner = new Vector3(x, y, z).multiply(caseSize).multiplyScalar(.5)
      const half = Math.max(Math.abs(corner.dot(right)) / camera.aspect, Math.abs(corner.dot(up)))
      required = Math.max(required, corner.dot(normal) + half * 1.18 / tangent)
    }
    return required
  }
  function fit() {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    const tangent = Math.tan(camera.fov * Math.PI / 360)
    distance = caseDistance(camera.position)
    if (item.id === 'name-keychain') {
      // Fit the long name to the canvas width while leaving room for tall initials.
      distance = Math.max(radius * 1.85, Math.max(radius / camera.aspect, faceHeight / 2) * 1.25 / tangent)
      if (hand?.visible) distance = Math.max(110 / camera.aspect, 76, (caseSize.x / 2 + 32) / camera.aspect, faceHeight / 2 + 30) / tangent + 20
    }
    controls.minDistance = radius * 1.06
    controls.maxDistance = Math.max(distance * 3, radius * 12)
    transition = undefined
    camera.position.setLength(distance)
    invalidate()
  }
  const observer = new ResizeObserver(fit)
  observer.observe(canvas)
  const ray = new Raycaster()

  return {
    interaction(mode:'Edit'|'Try'|'Parts') {
      controls.enabled = mode !== 'Try'
      if (exploded !== (mode === 'Parts')) {
        exploded = mode === 'Parts'
        arrange()
        camera.position.fromArray(exploded ? [1,1,2] : views.Perspective)
        transition = undefined
        fit()
      }
    },
    press(index:number) {
      if (!motion || exploded || matchMedia('(prefers-reduced-motion: reduce)').matches) return
      motion.press(index,performance.now())
      invalidate()
    },
    handForScale(show: boolean) {
      if (show && !hand) {
        hand = scaleHand()
        hand.position.set(-26, floor.position.y, 24)
        scene.add(hand)
      }
      if (hand) hand.visible = show
      positionProduct()
      fit()
    },
    snapshot() {
      camera.lookAt(0, 0, 0)
      renderer.render(scene, camera)
      const thumbnail = document.createElement('canvas')
      thumbnail.width = Math.round(480 * Math.min(camera.aspect, 1))
      thumbnail.height = Math.round(480 / Math.max(camera.aspect, 1))
      thumbnail.getContext('2d')?.drawImage(canvas, 0, 0, thumbnail.width, thumbnail.height)
      return thumbnail.toDataURL('image/webp', .85)
    },
    pick(clientX: number, clientY: number): number | undefined {
      if (!sample) return
      const rect = canvas.getBoundingClientRect()
      ray.setFromCamera(new Vector2(
        2 * (clientX - rect.left) / rect.width - 1,
        1 - 2 * (clientY - rect.top) / rect.height,
      ), camera)
      const hit = ray.intersectObject(sample.group).find(h => h.object.visible && !h.object.userData.previewOnly)
      return hit?.object.userData.keyIndex
    },
    select(index: number) {
      sample?.group.traverse(node => {
        if (node.userData.previewOnly) node.visible = node.userData.selection === index
      })
      invalidate()
    },
    async update(config: PreviewConfig, parts?: PrintPart[]) {
      const token = ++revision
      const next = parts ? buildPrintPreview(parts) : await buildSample(item, config)
      if (token !== revision) return disposeModel(next.group)
      if (sample) {
        scene.remove(sample.group)
        disposeModel(sample.group)
      }
      sample = next
      const bounds = new Box3().setFromObject(next.group)
      bounds.getCenter(next.group.position).negate()
      next.group.userData.centerX = next.group.position.x
      next.group.userData.centerZ = next.group.position.z
      positionProduct()
      const size = bounds.getSize(new Vector3())
      caseSize.copy(size)
      const previousRadius = radius
      const previousHeight = faceHeight
      faceHeight = size.z
      radius = size.length() / 2
      floor.position.y = next.group.position.y - .05
      if (hand) hand.position.y = floor.position.y
      motion = !parts && config.board ? clickerMotion(next.group) : undefined
      next.group.userData.centerY = next.group.position.y
      assembled.copy(size)
      arrange()
      scene.add(next.group)
      if (token === 1 || ((parts || !hand?.visible) && (Math.abs(previousRadius - radius) > 2 || Math.abs(previousHeight - faceHeight) > 2))) fit()
      else invalidate()
      return { width: size.x, height: size.z, thin: next.thin }
    },
    color(value: string, ink?: string) {
      if (sample) setFinish(sample.tint, value)
      if (ink && sample?.ink) setFinish(sample.ink, ink)
      invalidate()
    },
    keyColors(board: NonNullable<PreviewConfig['board']>) {
      sample?.group.traverse(node => {
        if (!(node instanceof Mesh)) return
        const finish: 'color'|'ink'|'accent' = node.userData.finish
        const key = board.keys[node.userData.keyIndex]
        if (key && finish) setFinish(node.material, key[finish])
      })
      invalidate()
    },
    spin(enabled: boolean) {
      controls.autoRotate = enabled
      invalidate()
    },
    zoom(factor: number) {
      camera.position.multiplyScalar(factor)
      invalidate()
    },
    view(name: View) {
      const start = performance.now()
      const from = new Spherical().setFromVector3(camera.position)
      const direction = new Vector3(...views[name])
      if (item.id === 'clicker') distance = caseDistance(direction)
      const to = new Spherical().setFromVector3(direction.setLength(distance))
      const angle = to.theta - from.theta
      const delta = Math.atan2(Math.sin(angle), Math.cos(angle))
      const instant = matchMedia('(prefers-reduced-motion: reduce)').matches
      transition = time => {
        const t = instant ? 1 : Math.min(1, Math.max(0, time - start) / 200)
        const k = t * t * (3 - 2 * t)
        camera.position.setFromSphericalCoords(from.radius + k * (distance - from.radius),
          from.phi + k * (to.phi - from.phi), from.theta + k * delta)
        return t < 1
      }
      invalidate()
    },
    dispose() {
      revision++
      observer.disconnect()
      cancelAnimationFrame(frame)
      controls.dispose()
      if (hand) disposeModel(hand)
      if (sample) disposeModel(sample.group)
      floor.geometry.dispose()
      floor.material.dispose()
      sun.dispose()
      renderer.dispose()
    },
  }
}
