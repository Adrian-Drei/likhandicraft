<script setup lang="ts">
import { sampleImage, type PreviewConfig, type StudioProduct } from '~/data/studio'
import { createScene, type View } from '~/studio/scene'
import { nameError } from '~/data/keychain'

const props = defineProps<{ item: StudioProduct, config: PreviewConfig, review?: boolean, parts?: import('~/studio/printPreview').PrintPart[], productName?: string }>()
const emit = defineEmits<{ select: [index: number], snapshot: [value: string] }>()
let pointer: PointerEvent | undefined
function startPick(event: PointerEvent) {
  pointer = event.isPrimary && event.button === 0 ? event : undefined
}
function endPick(event: PointerEvent) {
  const start = pointer
  pointer = undefined
  if (!props.config.board || start?.pointerId !== event.pointerId ||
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
    if (props.review) {
      scene?.select(-1)
      emit('snapshot', scene?.snapshot() ?? '')
    } else if (props.parts) {
      dimensions.value = 'Print plate | ' + result.width.toFixed(1) + ' × ' + result.height.toFixed(1) + ' mm'
    } else if (props.config.board) {
      scene?.select(props.config.board.selected)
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
  scene?.select(index)
  dimensions.value = 'Key ' + (index + 1)
})
watch(() => {
  const board = props.config.board
  return [props.config.depthMm, props.config.targetLength, props.config.design?.text, props.config.design?.font,
    board?.rows, board?.columns, board?.loop, board?.keys]
}, () => {
  clearTimeout(timer)
  timer = setTimeout(refresh, 80)
}, { deep: true })
watch(() => [props.config.color, props.config.design?.ink] as const, ([color, ink]) => scene?.color(color, ink))
onBeforeUnmount(() => {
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
      <div class="tools">
        <select aria-label="Camera view" value="" @change="preset(($event.target as HTMLSelectElement).value as View); ($event.target as HTMLSelectElement).value = ''">
          <option value="" disabled>Views</option>
          <option v-for="view in views" :key="view">{{ view }}</option>
        </select>
        <button @click="preset('Perspective')">Reset</button>
        <button :aria-pressed="spinning" @click="spin(!spinning)">Auto-rotate</button>
      </div>
      <canvas ref="canvas" class="w-full h-full min-h-0" role="img"
        @pointerdown="startPick" @pointerup="endPick" @pointercancel="pointer = undefined"
        :aria-label="(productName || item.name + ' ' + (config.design?.text || '')) + '. Drag to rotate, scroll or pinch to zoom.'"
        @webglcontextlost="fallback" />
      <p v-if="loading" role="status" class="absolute inset-x-0 top-1/2">Loading 3D preview…</p>
      <p v-if="message" role="status" class="absolute bottom-14 inset-x-2 rounded bg-white text-sm text-red-800">{{ message }}</p>
      <button v-if="config.design && !review" class="scale-toggle" :aria-pressed="showHand" @click="toggleHand">
        Hand for scale<span v-if="showHand"> · 17 cm</span>
      </button>
    </template>
    <div class="tools">
      <template v-if="!failed">
        <button aria-label="Zoom out" @click="scene?.zoom(1.2)">−</button>
        <button aria-label="Zoom in" @click="scene?.zoom(1 / 1.2)">+</button>
        <span class="text-xs font-normal">{{ dimensions || 'Drag to rotate' }}</span>
      </template>
      <button v-if="expanded || !failed" class="ml-auto" @click="fullscreen">{{ expanded ? 'Exit fullscreen' : 'Fullscreen' }}</button>
    </div>
  </div>
</template>

<style scoped>
.viewer { display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr) auto; height: 100%; position: relative; background: #f6f5f8; border-radius: inherit; text-align: center; }
.viewer:has(img) { display: flex; flex-direction: column; justify-content: center; }
.expanded { position: fixed; inset: 0; z-index: 10; border-radius: 0; }
.tools { display: flex; align-items: center; gap: .4rem; padding: .45rem; font-size: .875rem; font-weight: 650; }
.scale-toggle { position: absolute; right: .45rem; top: .45rem; font-size: .85rem; font-weight: 650; }
@media(max-width: 600px) {
  .viewer:has(.scale-toggle) { grid-template-rows: auto auto minmax(0, 1fr) auto; }
  .scale-toggle { position: static; grid-row: 2; justify-self: start; margin-left: .45rem; min-height: 30px; padding: .25rem .5rem; }
}
button, select { background: white; border-radius: .6rem; min-width: 42px; min-height: 40px; padding: .4rem .6rem; }
button:hover, select:hover { background: var(--lavender); }
button[aria-pressed=true] { background: var(--purple); color: white; }
canvas { cursor: grab; }
canvas:active { cursor: grabbing; }
</style>
