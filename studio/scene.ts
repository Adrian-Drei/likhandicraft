import {
  Box3, DirectionalLight, HemisphereLight, Mesh, PerspectiveCamera, PlaneGeometry,
  Scene, ShadowMaterial, Vector3, WebGLRenderer, PCFSoftShadowMap, Spherical,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { buildSample, disposeModel } from './models'
import type { StudioProduct } from '~/data/studio'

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
  Object.assign(sun.shadow.camera, { left: -50, right: 50, top: 50, bottom: -50 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.normalBias = .08
  const floor = new Mesh(new PlaneGeometry(200, 200), new ShadowMaterial({ opacity: .16 }))
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(sun, floor, new HemisphereLight(0xffffff, 0xe5ddff, 1.85))

  let sample: Awaited<ReturnType<typeof buildSample>> | undefined
  let revision = 0
  let radius = 32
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
    last = time
    floor.visible = camera.position.y > floor.position.y
    renderer.render(scene, camera)
    if (controls.autoRotate || transition) invalidate()
  }
  controls.addEventListener('change', invalidate)
  controls.addEventListener('start', () => { transition = undefined })

  function fit() {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    distance = radius * 1.22 / Math.sin(Math.atan(Math.tan(camera.fov * Math.PI / 360) * Math.min(1, camera.aspect)))
    controls.minDistance = radius * 1.06
    controls.maxDistance = distance * 3
    transition = undefined
    camera.position.setLength(distance)
    invalidate()
  }
  const observer = new ResizeObserver(fit)
  observer.observe(canvas)

  return {
    async update(depth: number, color: string) {
      const token = ++revision
      const next = await buildSample(item, depth, color)
      if (token !== revision) return disposeModel(next.group)
      if (sample) {
        scene.remove(sample.group)
        disposeModel(sample.group)
      }
      sample = next
      const bounds = new Box3().setFromObject(next.group)
      bounds.getCenter(next.group.position).negate()
      radius = bounds.getSize(new Vector3()).length() / 2
      floor.position.y = next.group.position.y - .05
      scene.add(next.group)
      fit()
    },
    color(value: string) {
      sample?.tint.color.set(value)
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
      const to = new Spherical().setFromVector3(new Vector3(...views[name]).setLength(distance))
      const angle = to.theta - from.theta
      const delta = Math.atan2(Math.sin(angle), Math.cos(angle))
      const instant = matchMedia('(prefers-reduced-motion: reduce)').matches
      transition = time => {
        const t = instant ? 1 : Math.min(1, Math.max(0, time - start) / 400)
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
      if (sample) disposeModel(sample.group)
      floor.geometry.dispose()
      floor.material.dispose()
      sun.dispose()
      renderer.dispose()
    },
  }
}
