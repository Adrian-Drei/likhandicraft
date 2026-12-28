<script setup lang="ts">
import { sampleImage, type PreviewConfig, type StudioProduct } from '~/data/studio'
import { createScene, type View } from '~/studio/scene'
import { clickSound } from '~/studio/interaction'
import { nameError } from '~/data/keychain'

const props = defineProps<{ item: StudioProduct, config: PreviewConfig, review?: boolean, interactive?: boolean, parts?: import('~/studio/printPreview').PrintPart[], productName?: string }>()
const emit = defineEmits<{ select: [index: number], snapshot: [value: string] }>()
const modes = ['Edit','Try','Parts'] as const
const mode = ref<typeof modes[number]>('Edit')
const sound = ref(false)
const audioFailed = ref(false)
let audio: AudioContext | undefined
function toggleSound() {
  if (sound.value) { sound.value=false; return }
  try {
    audio ??= new AudioContext()
    sound.value=true
    audioFailed.value=false
    audio.resume().catch(()=>{sound.value=false;audioFailed.value=true})
  } catch {audioFailed.value=true}
}
function changeMode(next:typeof modes[number]) {
  mode.value=next
  spin(false)
  scene?.interaction(next)
  scene?.select(next==='Edit' ? props.config.board!.selected : -1)
}
function press(index:number) {
  if (mode.value!=='Try') return
  scene?.press(index)
  if (sound.value && audio) clickSound(audio)
}
let pointer: PointerEvent | undefined
function startPick(event: PointerEvent) {
  if (mode.value==='Try' && event.button===0) {
    pointer=undefined
    const index = scene?.pick(event.clientX,event.clientY)
    if (index !== undefined) press(index)
    return
  }
  pointer = event.isPrimary && event.button === 0 ? event : undefined
}
function endPick(event: PointerEvent) {
  const start = pointer
  pointer = undefined
  if (mode.value!=='Edit' || !props.config.board || start?.pointerId !== event.pointerId ||
    Math.hypot(event.clientX - start.clientX, event.clientY - start.clientY) > 5) return
  const index = scene?.pick(event.clientX, event.clientY)
  if (index !== undefined) emit('select', index)
}
const canvas = ref<HTMLCanvasElement>()
const panel = ref<HTMLElement>()
const loading = ref(true)
const failed = ref(false)
const message = ref('')
const dimensions = ref('')
const showHand = ref(false)
function toggleHand() {
  showHand.value = !showHand.value
  scene?.handForScale(showHand.value)
}
let timer: ReturnType<typeof setTimeout>
let revision = 0
const spinning = ref(false)
const expanded = ref(false)
const views: View[] = ['Perspective', 'Top', 'Front', 'Side']
let scene: ReturnType<typeof createScene> | undefined
function fallback() {
  failed.value = true
  if (props.review) emit('snapshot', '')
  scene?.dispose()
  scene = undefined
}
async function refresh() {
  const token = ++revision
  message.value = ''
  if (props.config.design && nameError(props.config.design.text)) {
    loading.value = false
    message.value = 'Enter valid text to update the preview.'
    return
  }
  try {
    const result = await scene?.update(props.config, props.parts)
    if (token !== revision || !result) return
    if (!props.parts) scene?.color(props.config.color, props.config.design?.ink)
    if (!props.parts && props.config.board) scene?.keyColors(props.config.board)
    if (props.review) {
      scene?.select(-1)
      emit('snapshot', scene?.snapshot() ?? '')
    } else if (props.parts) {
      dimensions.value = 'Print plate | ' + result.width.toFixed(1) + ' × ' + result.height.toFixed(1) + ' mm'
    } else if (props.config.board) {
      scene?.select(mode.value==='Edit'?props.config.board.selected:-1)
      dimensions.value = props.config.board.selected < 0 ? props.config.board.rows * props.config.board.columns + ' keys' : 'Key ' + (props.config.board.selected + 1)
    } else if (props.config.design) {
      dimensions.value = result.width.toFixed(1) + ' × ' + result.height.toFixed(1) + ' mm'
      if (result.thin) message.value = 'Fine details may be too thin. Try a shorter name or bolder font.'
    }
  } catch {
    if (token === revision) message.value = 'Preview couldn’t update. Try another font or design.'
  } finally {
    if (token === revision) loading.value = false
  }
}
function spin(value: boolean) {
  spinning.value = value
  scene?.spin(value)
}
function preset(view: View) {
  spin(false)
  scene?.view(view)
}
function fullscreenChanged() {
  expanded.value = document.fullscreenElement === panel.value
}
async function fullscreen() {
  if (document.fullscreenElement) await document.exitFullscreen()
  else if (expanded.value) expanded.value = false
  else {
    try { await panel.value!.requestFullscreen() }
    catch { expanded.value = true }
  }
}
onMounted(() => {
  document.addEventListener('fullscreenchange', fullscreenChanged)
  try {
    if (!canvas.value?.getContext('webgl2', { antialias: true, alpha: true })) return fallback()
    scene = createScene(canvas.value, props.item)
    refresh()
  } catch {
    fallback()
  }
})
watch(() => props.parts, refresh)
watch(() => props.config.board?.selected, index => {
  if (index === undefined) return
  scene?.select(mode.value==='Edit'?index:-1)
  dimensions.value = 'Key ' + (index + 1)
})
watch(() => {
  const board = props.config.board
  return [props.config.depthMm, props.config.targetLength, props.config.design?.text, props.config.design?.font,
    board?.rows, board?.columns, board?.loop,
    board?.keys.slice(0,board.rows*board.columns).map(k=>[k.mode,k.text,k.font,k.motif])]
}, () => {
  clearTimeout(timer)
  timer = setTimeout(refresh, 80)
}, { deep: true })
watch(() => props.config.board?.keys.map(k=>[k.color,k.ink,k.accent]), () => {
  if (!props.parts && props.config.board) scene?.keyColors(props.config.board)
})
watch(() => [props.config.color, props.config.design?.ink] as const, ([color, ink]) => scene?.color(color, ink))
onBeforeUnmount(() => {
  revision++
  void audio?.close()
  clearTimeout(timer)
  document.removeEventListener('fullscreenchange', fullscreenChanged)
  scene?.dispose()
})
</script>

<template>
  <div ref="panel" class="viewer" :class="{ expanded }" @keydown.esc="expanded = false">
    <template v-if="failed">
      <img v-if="!parts" class="max-h-[65%] mx-auto" :src="sampleImage(item).src" :alt="sampleImage(item).alt">
      <p role="status">3D preview unavailable. {{ parts ? 'Enable WebGL to view this model.' : 'Showing a catalog sample.' }}</p>
    </template>
    <template v-else>
      <div v-if="interactive && config.board" class="modes" role="group" aria-label="Clicker preview mode">
        <button v-for="option in modes" :key="option" :aria-pressed="option===mode" @click="changeMode(option)">{{ option }}</button>
        <button v-if="mode==='Try'" :aria-pressed="sound" @click="toggleSound">{{ sound?'Mute':'Sound' }}</button>
      </div>
      <canvas ref="canvas" class="w-full h-full min-h-0" role="img"
        @pointerdown="startPick" @pointerup="endPick" @pointercancel="pointer = undefined"
        :aria-label="(productName || item.name + ' ' + (config.design?.text || '')) + '. Drag to rotate, scroll or pinch to zoom.'"
        @webglcontextlost="fallback" />
      <p v-if="loading" role="status" class="absolute inset-x-0 top-1/2">Loading 3D preview…</p>
      <p v-if="message" role="status" class="absolute bottom-14 inset-x-2 rounded bg-white text-sm text-red-800">{{ message }}</p>
    </template>
    <div v-if="!failed" class="tools" role="group" aria-label="3D preview controls">
      <label title="Camera view">
        <svg viewBox="0 0 24 24"><path d="M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5m-9 5v10"/></svg>
        <select aria-label="Camera view" value="" @change="preset(($event.target as HTMLSelectElement).value as View); ($event.target as HTMLSelectElement).value = ''">
          <option value="" disabled>Views</option><option v-for="v in views" :key="v">{{ v }}</option>
        </select>
      </label>
      <button title="Reset view" aria-label="Reset view" @click="preset('Perspective')"><svg viewBox="0 0 24 24"><path d="M3 4v6h6M4 9a8.5 8.5 0 1 1 0 6"/></svg></button>
      <button :disabled="mode==='Try'" title="Auto-rotate" aria-label="Auto-rotate" :aria-pressed="spinning" @click="spin(!spinning)"><svg viewBox="0 0 24 24"><path d="M9 7C-1 8-1 17 12 17s13-9 3-10M8 13l4 4-4 4"/></svg></button>
      <button v-if="config.design && !review" title="Hand for scale · 17 cm" aria-label="Hand for scale · 17 cm" :aria-pressed="showHand" @click="toggleHand"><svg viewBox="0 0 24 24"><path d="M7 13V6a1.6 1.6 0 0 1 3.2 0v5-7a1.6 1.6 0 0 1 3.2 0v7-5a1.6 1.6 0 0 1 3.2 0v6-3a1.6 1.6 0 0 1 3.2 0v6a7 7 0 0 1-12.6 4L3 13q-1-4 4 0Z"/></svg></button>
      <button aria-label="Zoom out" title="Zoom out" @click="scene?.zoom(1.2)">−</button>
      <button aria-label="Zoom in" title="Zoom in" @click="scene?.zoom(1 / 1.2)">+</button>
      <button :aria-label="expanded?'Exit fullscreen':'Fullscreen'" title="Fullscreen" @click="fullscreen"><svg viewBox="0 0 24 24"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/></svg></button>
    </div>
    <button v-else-if="expanded" @click="fullscreen">Exit fullscreen</button>
    <div v-if="!failed && mode!=='Edit'" class="mode-tip">
      <template v-if="mode==='Try'">
        <button @click="press(config.board!.selected)">Press key {{ config.board!.selected+1 }}</button>
        <span v-if="audioFailed">Sound unavailable</span>
      </template>
      <span v-else>Keycaps · Switches · Base</span>
    </div>
    <span v-if="!failed && mode==='Edit'" class="dims">{{ dimensions }}{{ showHand?' · 17 cm hand':'' }}</span>
    <span v-if="!loading && !failed && !review && mode==='Edit'" class="hint">Drag to rotate</span>
  </div>
</template>
<style scoped>
.viewer {height:100%;position:relative;background:#f5f5f7;display:grid;grid-template: minmax(0,1fr) auto / minmax(0,1fr);justify-items:center;text-align:center;border-radius:inherit}
.viewer:has(img){display:flex;flex-direction:column;justify-content:center}
.viewer.expanded {position:fixed;inset:0;z-index:20;height:100dvh}
.tools {display:flex;max-width:100%;flex-wrap:wrap;justify-content:center;background:white;border-radius:12px;margin-bottom:clamp(8px,2vh,24px);box-shadow:0 1px 5px #0001}
.tools>* {height:44px;width:44px;display:grid;place-items:center;position:relative;font-size:21px;border-radius:9px}
.tools svg {width:19px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.tools select {position:absolute;inset:0;width:100%;opacity:0;cursor:pointer}
.tools label:focus-within {outline:2px solid var(--purple)}
.tools>*:hover,.tools [aria-pressed=true]{background:#eee9f8;color:var(--purple)}
.dims,.hint {position:absolute;top:12px;font-size:13px;color:#595961;pointer-events:none}
.dims {left:16px}
.hint {right:16px;animation:fade .2s 3s forwards}
@keyframes fade {to{opacity:0}}
canvas {cursor:grab;touch-action:none}
canvas:active {cursor:grabbing}
@media(max-width:360px){.tools{max-width:100%;flex-wrap:wrap}.viewer:not(.expanded) .hint{display:none}}
@media(max-width:500px){.tools {margin-bottom:6px}.tools>*{width:44px}.dims,.hint{font-size:11px;top:5px}}
@media(prefers-reduced-motion:reduce),(max-height:540px){.hint{display:none}}
.viewer:has(.modes){grid-template-rows:auto minmax(0,1fr) auto}
.modes {display:flex;background:white;border-radius:10px;margin-top:12px;font-size:14px}
.modes button,.mode-tip button {min-height:44px;padding:0 14px;border-radius:9px;font-weight:550}
.modes [aria-pressed=true]{color:var(--purple);background:#ebe5f7}
.mode-tip {position:absolute;top:62px;color:var(--muted);font-size:13px}
.mode-tip button {text-decoration:underline;color:var(--purple)}
.tools button:disabled{opacity:.35}
@media(max-width:899px){
  .viewer:has(.modes) .hint,.viewer:has(.modes) .dims{display:none}
  .modes{margin-top:4px}
  .modes button{padding:0 10px}
  .mode-tip{top:48px;left:8px;font-size:11px;pointer-events:none}
  .mode-tip button{pointer-events:auto;padding:0 4px}
}
</style>
