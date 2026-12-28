<script setup lang="ts">
import { initialPreview, studioProducts } from '~/data/studio'
import { defaults, type NameRow, type Cap } from '~/data/printSettings'
import type { PrintPart } from '~/studio/printPreview'

const props = defineProps<{ product: 'name-keychain'|'clicker'|'calendar', order?: import('~/data/studio').PreviewConfig }>()
const product = computed(()=>props.product)
const printing = ref(!props.order || useRoute().query.print === '1')
const panel = ref<HTMLElement>()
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
let started = false
function activate() {
  printing.value = true
  if (started) return
  started = true
  initialize()
}
onMounted(()=>{
  window.addEventListener('message',receive)
  if (printing.value) {
    activate()
    if (props.order) nextTick(()=>panel.value?.scrollIntoView())
  }
})
onUnmounted(()=>{
  window.removeEventListener('message',receive)
  clearTimeout(timer)
  clearProject()
})
watch([product,values,names,batch,caps],refresh,{deep:true,flush:'post'})
</script>
<template>
  <div class="customizer">
    <iframe v-if="engine" ref="frame" hidden aria-hidden="true" tabindex="-1" title="Geometry engine" sandbox="allow-scripts" :srcdoc="engine"/>
    <div class="preview">
        <LazyProductViewport v-if="order && !printing" :item="item" :config="order"
          @select="index=>{if(order?.board)order.board.selected=index}"/>
        <LazyProductViewport v-else-if="parts?.length" :key="product" :item="item" :config="config" :parts="parts" :product-name="product==='calendar' ? 'Calendar Stand and Rings' : item.name"
          @select="index=>{if(product==='clicker' && values.ckType==='1')selected=index}"/>
        <p v-else class="p-8" role="status">{{ error || 'Loading 3D preview…' }}</p>
      </div>
      <section class="min-w-0">
        <div v-if="order" @focusin="printing=false" @click.capture="printing=false">
          <slot/>
        </div>
        <section ref="panel" class="plate" :class="{ separated: order }">
          <h2 v-if="order" class="text-2xl">Batch and print settings</h2>
          <h1 v-else class="text-3xl">Calendar Stand &amp; Rings</h1>
          <p v-if="order" class="my-3">Edit a print plate here to preview it in 3D. Check the lettering and colors before exporting. Only the design above goes to checkout.</p>
          <p v-if="product==='clicker'" class="mb-4">Choose Wavy name to print multiple names.</p>
          <form ref="form" @focusin="activate" @click.capture="activate" @input="edited=true" @click="edited=true" @submit.prevent="admin && send('export')">
            <PrintSettings v-model="selected" :product="product" :values="values" :names="names" :batch="batch" :caps="caps"/>
            <div v-if="printing" class="summary">
              <p v-if="error" role="alert" class="text-red-800">{{ error }}</p>
              <template v-if="admin">
                <button class="button button-primary" :disabled="!ready || busy">{{ busy?'Preparing…':'Download 3MF' }}</button>
                <button v-if="product==='calendar'" type="button" class="button button-outline" :disabled="busy || !ready" @click="send('board')">Download board</button>
                <a v-if="project" id="save-project" class="detail-link break-all" :href="project.url" :download="project.name">Save {{ project.name }} again</a>
              </template>
              <NuxtLink v-else class="detail-link" to="/admin/" target="_blank">Admin sign in for 3MF downloads</NuxtLink>
            </div>
          </form>
        </section>
      </section>
  </div>
</template>
<style scoped>
.separated { border-top: 1px solid var(--border); margin-top: 2rem; padding-top: 2rem; }
@media(max-width:840px) and (min-height:551px){.plate{scroll-margin-top:calc(clamp(15rem,43dvh,26rem) + 1rem)}}
</style>
