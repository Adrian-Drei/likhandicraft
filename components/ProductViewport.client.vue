<script setup lang="ts">
import { sampleImage, type PreviewConfig, type StudioProduct } from '~/data/studio'
import { createScene, type View } from '~/studio/scene'

const props = defineProps<{ item: StudioProduct, config: PreviewConfig }>()
const canvas = ref<HTMLCanvasElement>()
const panel = ref<HTMLElement>()
const loading = ref(true)
const failed = ref(false)
const spinning = ref(false)
const expanded = ref(false)
const views: View[] = ['Perspective', 'Top', 'Front', 'Side']
let scene: ReturnType<typeof createScene> | undefined
function fallback() {
  failed.value = true
  scene?.dispose()
  scene = undefined
}
async function refresh() {
  loading.value = true
  try {
    await scene?.update(props.config.depthMm, props.config.color)
    scene?.color(props.config.color)
  } catch {
    fallback()
  } finally {
    loading.value = false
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
watch(() => props.config.depthMm, refresh)
watch(() => props.config.color, color => scene?.color(color))
onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', fullscreenChanged)
  scene?.dispose()
})
</script>

<template>
  <div ref="panel" class="viewer" :class="{ expanded }" @keydown.esc="expanded = false">
    <template v-if="failed">
      <img class="max-h-[65%] mx-auto" :src="sampleImage(item).src" :alt="sampleImage(item).alt">
      <p role="status">3D preview unavailable. Showing a catalog sample.</p>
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
        :aria-label="item.name + ' 3D sample. Drag to rotate, scroll or pinch to zoom.'"
        @webglcontextlost="fallback" />
      <p v-if="loading" role="status" class="absolute inset-x-0 top-1/2">Loading 3D preview…</p>
    </template>
    <div class="tools">
      <template v-if="!failed">
        <button aria-label="Zoom out" @click="scene?.zoom(1.2)">−</button>
        <button aria-label="Zoom in" @click="scene?.zoom(1 / 1.2)">+</button>
        <span class="hidden md:inline font-normal">Drag to rotate</span>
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
button, select { background: white; border-radius: .6rem; min-width: 42px; min-height: 40px; padding: .4rem .6rem; }
button:hover, select:hover { background: var(--lavender); }
button[aria-pressed=true] { background: var(--purple); color: white; }
canvas { cursor: grab; }
canvas:active { cursor: grabbing; }
</style>
