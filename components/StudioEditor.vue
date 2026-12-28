<script setup lang="ts">
import { initialPreview, studioProducts } from '~/data/studio'
import { defaults, type NameRow, type Cap } from '~/data/printSettings'
import type { PrintPart } from '~/studio/printPreview'

const props = defineProps<{ product: 'name-keychain'|'clicker'|'calendar', order?: import('~/data/studio').PreviewConfig }>()
const product = computed(()=>props.product)
const printing = ref(!props.order || useRoute().query.print === '1')
const emit = defineEmits<{select:[]}>()
const panel = ref<HTMLElement>()
const back = ref<HTMLButtonElement>()
async function switchMode() {
  if (printing.value) printing.value = false
  else activate()
  await nextTick()
  if (panel.value) panel.value.scrollTop = 0
  if (printing.value) back.value?.focus({preventScroll:true})
  else panel.value?.querySelector<HTMLElement>('h1')?.focus({preventScroll:true})
}
const keyboard = ref(false)
const height = ref<string>()
function measure() {
  const viewport = window.visualViewport
  keyboard.value = !!viewport && viewport.scale === 1 && window.innerHeight - viewport.height > 100
  if (keyboard.value && panel.value?.contains(document.activeElement))
    requestAnimationFrame(()=>document.activeElement?.scrollIntoView({block:'nearest'}))
  height.value = viewport && viewport.scale === 1 ? viewport.height+'px' : undefined
}
const item = computed(() => studioProducts[product.value === 'name-keychain' ? 0 : 1])
const config = computed(() => initialPreview(item.value))
const values = reactive({...defaults})
const names = ref<NameRow[]>([{name:'Samantha',settings:{}}])
const batch = ref<NameRow[]>([])
const caps = ref<Cap[]>(Array.from({length:24},()=>({})))
const selected = ref(0)
const frame = ref<HTMLIFrameElement>()
const form = ref<HTMLFormElement>()
const engine = ref('')
const parts = shallowRef<PrintPart[]>()
const admin = ref(false)
const ready = ref(false)
const busy = ref(false)
const error = ref('')
const project = ref<{ url: string, name: string }>()
let revision = 0
let timer: ReturnType<typeof setTimeout>
function clearProject() {
  if (project.value) URL.revokeObjectURL(project.value.url)
  project.value = undefined
}
async function initialize() {
  error.value = ''
  admin.value = await hasStudioAccess()
  try {
    engine.value = await $fetch<string>(admin.value ? '/api/admin/print' : '/api/print', { responseType:'text', retry:0 })
  } catch { error.value = 'Could not load the studio. Refresh and try again.' }
}
function send(action: 'preview'|'export'|'board') {
  if (!ready.value) return
  if (action!=='board' && !form.value?.checkValidity()) {
    error.value = 'Check the highlighted dimensions and names.'
    if(action==='export')form.value?.reportValidity()
    return
  }
  error.value = ''
  busy.value = action!=='preview'
  const rows = product.value==='clicker' ? (values.ckType==='2'?batch.value:[]) : names.value
  frame.value?.contentWindow?.postMessage(JSON.parse(JSON.stringify({
    product:product.value, values, rows, keys:caps.value, action, revision,
  })), '*')
}
function refresh() {
  revision++
  clearProject()
  busy.value=false
  clearTimeout(timer)
  if (!ready.value) return
  timer=setTimeout(()=>send('preview'),100)
}
async function receive(event: MessageEvent) {
  if (!frame.value || event.source!==frame.value.contentWindow || event.origin!=='null') return
  const data=event.data
  if (data?.kind==='ready') { ready.value=true; refresh();return }
  if (data?.kind==='geometry' && data.revision===revision) {
    parts.value=data.parts
    return
  }
  if (data?.kind==='problem' && data.revision===revision) {
    busy.value=false
    error.value=data.message
    return
  }
  if (!admin.value || data?.kind!=='project' || !(data.bytes instanceof Uint8Array)
    || typeof data.name!=='string' || !data.name.endsWith('.3mf')) return
  busy.value=false
  if (!await hasStudioAccess()) {
    error.value='Sign in again in another tab, then retry your download.'
    return
  }
  clearProject()
  const url=URL.createObjectURL(new Blob([new Uint8Array(data.bytes)],{ type:'model/3mf' }))
  project.value={ url,name:data.name }
  await nextTick()
  document.getElementById('save-project')?.click()
}
// Seed a separate plate from compatible fields until its first edit.
const edited = ref(false)
watch(() => props.order, order => {
  if (!order || edited.value) return
  const { design, board, color } = order
  if (design) {
    names.value[0]!.name = design.text
    values.base = color
    values.ink = design.ink
    values.styleChoice = design.font === 'goldman' ? 'Goldman Bold 700' : design.font === 'lobster' ? 'Lobster Two' : 'Pacifico'
    values.totalLength = Math.max(68, order.targetLength ?? 68)
  }
  if (board) {
    values.ckBase = color
    values.ckCount = board.rows * board.columns
    values.ckLayout = board.rows > 1 ? 'grid' : 'line'
    values.ckColumns = board.columns
    values.ckShape = 'square'
    const symbols: Record<string,string> = { heart:'\u2665', star:'\u2605', flower:'\u273f' }
    const keys = board.keys.slice(0, values.ckCount)
    const marks = keys.map(key => key.mode==='Text' ? key.text : key.mode==='Design' ? symbols[key.motif] : '')
    values.ckName = marks.every(mark=>mark?.length===1) ? marks.join('') : ''
    values.ckCap = keys[0]?.color ?? defaults.ckCap
    values.ckInk = keys[0]?.ink ?? defaults.ckInk
    keys.forEach((key,i)=>{
      caps.value[i] = {
        cap: key.color === values.ckCap ? undefined : key.color,
        ink: key.ink === values.ckInk ? undefined : key.ink,
      }
    })
  }
}, {deep:true, immediate:true})
const started = ref(false)
function activate() {
  printing.value = true
  if (started.value) return
  started.value = true
  initialize()
}
onMounted(()=>{
  measure()
  window.visualViewport?.addEventListener('resize',measure)
  window.addEventListener('message',receive)
  if (printing.value) {
    activate()

  }
})
onUnmounted(()=>{
  window.visualViewport?.removeEventListener('resize',measure)
  window.removeEventListener('message',receive)
  clearTimeout(timer)
  clearProject()
})
watch([product,values,names,batch,caps],refresh,{deep:true,flush:'post'})
</script>
<template>
  <div class="customizer" :class="{keyboard}" :style="{'--screen':height}">
    <iframe v-if="engine" ref="frame" hidden aria-hidden="true" tabindex="-1" title="Geometry engine" sandbox="allow-scripts" :srcdoc="engine"/>
    <div class="preview">
        <LazyProductViewport v-if="order && !printing" interactive :item="item" :config="order"
          @select="index=>{if(order?.board){order.board.selected=index;emit('select')}}"/>
        <LazyProductViewport v-else-if="parts?.length" :key="product" :item="item" :config="config" :parts="parts" :product-name="product==='calendar' ? 'Calendar Stand and Rings' : item.name"
          @select="index=>{if(product==='clicker' && values.ckType==='1')selected=index}"/>
        <p v-else class="p-8" role="status">{{ error || 'Loading 3D preview…' }}</p>
      </div>
      <section class="inspector">
        <div class="controls" ref="panel">
          <div v-show="!printing" v-if="order">
            <slot/>
            <button class="production" @click="switchMode">Batch and print settings <span aria-hidden="true">→</span></button>
          </div>
          <section v-show="printing" class="plate">
            <button v-if="order" ref="back" class="production" @click="switchMode">← Back to design</button>
            <h1>{{ order ? 'Batch and print settings' : 'Calendar stand & rings' }}</h1>
            <p v-if="order" class="text-sm mb-4">Plate edits are separate from your cart.{{ product==='clicker'?' Select Wavy name for batches.':'' }}</p>
            <form v-if="printing || started" id="plate" ref="form" @input="edited=true" @click="edited=true" @submit.prevent="admin && send('export')">
            <LazyPrintSettings v-model="selected" :product="product" :values="values" :names="names" :batch="batch" :caps="caps"/>
            </form>
          </section>
        </div>
        <div v-if="!printing" class="purchase"><slot name="purchase"/></div>
        <div v-else class="purchase flex flex-wrap gap-2">
              <p v-if="error" role="alert" class="text-red-800">{{ error }}</p>
              <template v-if="admin">
                <button form="plate" class="button button-primary" :disabled="!ready || busy">{{ busy?'Preparing…':'Download 3MF' }}</button>
                <button v-if="product==='calendar'" type="button" class="button button-outline" :disabled="busy || !ready" @click="send('board')">Download board</button>
                <a v-if="project" id="save-project" class="detail-link break-all" :href="project.url" :download="project.name">Save {{ project.name }} again</a>
              </template>
              <NuxtLink v-else class="detail-link" to="/admin/" target="_blank">Admin sign in for 3MF downloads</NuxtLink>
            </div>
      </section>
  </div>
</template>
