<script setup lang="ts">
import { capFonts, typefaces, defaults, type Settings, type NameRow, type Cap } from '~/data/printSettings'
const props = defineProps<{ product: string, values: Settings, names: NameRow[], batch: NameRow[], caps: Cap[] }>()
const v = props.values
const selected = defineModel<number>({required:true})
const wavy = computed(()=>v.ckType==='2')
const cap = computed(()=>props.caps[selected.value]!)
const letters = computed(()=>Array.from(v.ckName.replace(/\s/g,'')))
const bulk = ref('')
const rows = computed(()=> props.product==='clicker' ? props.batch : props.names)
function addNames() {
  const list = bulk.value.split(/[,;\t\n]/).map(name=>name.trim()).filter(Boolean)
  if (rows.value.length===1 && !rows.value[0]?.name) rows.value.splice(0)
  rows.value.push(...list.map(name=>({name,settings:{}})))
  bulk.value=''
}
let previousFont = v.ckFont
watch(()=>v.ckType, type=>{
  if(type==='2'){previousFont=v.ckFont;v.ckFont='7'}
  else v.ckFont=previousFont
  selected.value=0
})
watch(()=>v.ckCount, n=>{ if (selected.value>=n) selected.value=0 })
function resetCalendar(){
  for (const [id,value] of Object.entries(defaults)) if(id.startsWith('c') && !id.startsWith('ck')) Object.assign(v,{[id]:value})
}
</script>
<template>
  <div class="space-y-5 fields">
    <template v-if="product==='clicker'">
      <label>Clicker type<select v-model="v.ckType">
        <option value="1">Original</option><option value="2">Wavy name · single switch</option>
      </select></label>
      <label>{{ wavy ? 'Name' : 'Letters or symbols' }}
        <input v-model="v.ckName" maxlength="24" type="text">
      </label>
      <div class="flex gap-2" v-if="!wavy">
        <button v-for="symbol in ['♥','★','✿']" :key="symbol" class="button button-outline" type="button"
          :disabled="v.ckName.length>=24" @click="v.ckName+=symbol">{{ symbol }}</button>
      </div>
    </template>
    <template v-if="product==='name-keychain' || (product==='clicker' && wavy)">
      <div v-for="(row,i) in rows" :key="i" class="space-y-2">
        <div class="flex items-end gap-2">
          <label class="flex-1">{{ product==='clicker' ? 'Batch name' : 'Name or text' }} {{ i+1 }}
            <input v-model="row.name" maxlength="24" type="text" required>
          </label>
          <button v-if="product==='clicker'||rows.length>1" class="button button-outline" type="button" @click="rows.splice(i,1)">Remove</button>
        </div>
        <details>
          <summary>Options for {{ row.name || 'this name' }}</summary>
          <PrintNameOptions v-if="product==='name-keychain'" :row="row" :values="v" />
          <div v-else class="flex gap-4">
            <label v-for="k in (['base','cap','ink'] as const)" :key="k">{{ k }}
              <input type="color" :value="row[k] || (k==='base'?v.ckBase:k==='cap'?v.ckCap:v.ckInk)" @input="row[k]=($event.target as HTMLInputElement).value">
            </label>
          </div>
        </details>
      </div>
      <details open>
        <summary>Bulk names</summary>
        <label>One name per line<textarea v-model="bulk" rows="4" placeholder="Adrian, Samantha, Christopher"></textarea></label>
        <button class="button button-outline" type="button" @click="addNames">Add names to list</button>
        <button class="detail-link ml-3" type="button" @click="rows.splice(0);bulk='';if(product==='name-keychain')rows.push({name:'',settings:{}})">Clear batch</button>
        <p v-if="product==='clicker'" class="sample-note">Batch names replace the single name. Maximum 20 per plate and four colors.</p>
      </details>
      <button type="button" class="detail-link" @click="rows.push({name:'',settings:{}})">+ Add name</button>
    </template>
    <template v-if="product==='name-keychain'">
      <PrintNameOptions :values="v" />
      <label><input type="checkbox" v-model="v.tower"> Enable prime tower</label>
      <p class="sample-note">P2S · 0.4 mm nozzle · 0.20 mm layers · Arachne · 2 walls · 5 top layers · Ironing off</p>
    </template>
    <template v-else-if="product==='clicker'">
      <template v-if="!wavy">
        <PrintRange field="ckCount" v-model="v.ckCount"/>
        <label>Layout<select v-model="v.ckLayout">
          <option value="line">Horizontal strip</option><option value="grid">Grid · custom housing</option>
        </select></label>
        <PrintRange v-if="v.ckLayout==='grid'" field="ckColumns" v-model="v.ckColumns"/>
        <label>Shape<select v-model="v.ckShape">
          <option value="mixed">Square base / circular top</option><option value="round">Circular base / circular top</option>
          <option value="square">Square base / square top</option>
        </select></label>
      </template>
      <label>Keycap profile<select v-model="v.ckProfile">
        <option value="standard">Standard</option><option value="tapered">Tapered · sloped sides</option>
      </select></label>
      <div v-if="v.ckProfile==='tapered'">
        <PrintRange field="ckTaperSize" v-model="v.ckTaperSize"/>
        <p class="sample-note">If letters exceed the tapered face at 73%, try a 10 mm letter size.</p>
      </div>
      <label>Print style<select v-model="v.ckPrintStyle">
        <option value="embossed">Embossed · face up</option><option value="embossedDown">Embossed · face down</option>
        <option value="flush">Flush · face down</option>
      </select></label>
      <label>Font<select v-model="v.ckFont"><option v-for="(f,i) in capFonts" :key="f" :value="String(i)">{{ f }}</option></select></label>
      <PrintRange field="ckSize" v-model="v.ckSize"/>
      <PrintColors label="Base color" v-model="v.ckBase"/>
      <PrintColors label="Default cap color" v-model="v.ckCap"/>
      <PrintColors label="Default lettering color" v-model="v.ckInk"/>
      <div v-if="!wavy && cap" class="space-y-3">
        <h2 class="text-xl">Key {{ selected+1 }}</h2>
        <div class="flex gap-2 flex-wrap">
          <button type="button" v-for="(_,i) in caps.slice(0,v.ckCount)" :key="i" :aria-label="'Key '+(i+1)"
            class="button button-outline" :aria-pressed="selected===i" :class="{'ring-2 ring-purple-600':selected===i}"
            @click="selected=i">{{ letters[i] || i+1 }}</button>
        </div>
        <label>Letter font<select :value="cap.font??''" @change="cap.font=($event.target as HTMLSelectElement).value">
          <option value="">Default font</option><option v-for="(f,i) in capFonts" :key="f" :value="i">{{ f }}</option>
        </select></label>
        <label>Letter size (mm)<input v-model.number="cap.size" type="number" min="4" step=".5" :placeholder="String(v.ckSize)"></label>
        <div class="flex gap-4">
          <label>Cap <input type="color" :value="cap.cap || v.ckCap" @input="cap.cap=($event.target as HTMLInputElement).value"></label>
          <label>Letter <input type="color" :value="cap.ink || v.ckInk" @input="cap.ink=($event.target as HTMLInputElement).value"></label>
        </div>
        <button type="button" class="detail-link" @click="caps[selected]={}">Use defaults</button>
      </div>
    </template>
    <template v-else>
      <StudioSection open title="Stand" :value="v.cw+' mm'">
      <PrintRange v-for="k in (['cw','cf','cs','ca','cd'] as const)" :key="k" :field="k" v-model="v[k]"/>
      </StudioSection>
      <StudioSection title="Lettering" :value="v.cstyle">
      <label>Style<select v-model="v.cstyle">
        <option value="raised">Embossed</option><option value="engraved">Engraved</option><option value="none">None</option>
      </select></label>
      <template v-if="v.cstyle!=='none'">
        <label>Text<input type="text" v-model="v.ct" placeholder="Your name or message" maxlength="60"></label>
        <label>Font<select v-model="v.cfont"><option v-for="f in typefaces" :key="f">{{ f }}</option></select></label>
        <PrintRange field="ch" v-model="v.ch"/>
        <template v-if="v.cstyle==='raised'">
          <PrintRange field="craised" v-model="v.craised"/>
          <PrintColors label="Raised text color" v-model="v.cink"/>
        </template>
        <PrintRange v-else field="ce" v-model="v.ce"/>
      </template>
      </StudioSection>
      <StudioSection title="Rings" :value="v.cn+' rings'">
      <PrintRange v-for="k in (['ci','co','cz','cn'] as const)" :key="k" :field="k" v-model="v[k]"/>
      </StudioSection>
      <PrintColors label="Stand and rings" v-model="v.cc"/>
      <button type="button" class="detail-link" @click="resetCalendar">Reset defaults</button>
    </template>
  </div>
</template>
<style scoped>
.fields :deep(label){display:block;font-weight:600}
.fields :deep(label.flex){display:flex}
.fields :deep(input[type=text]),.fields :deep(input[type=number]),.fields :deep(select),.fields textarea{display:block;width:100%;padding:.65rem;border:1px solid #c7bcd2;border-radius:.6rem;margin:.35rem 0;background:white;font-weight:400}
.fields :deep(input[type=range]){display:block}
.fields :deep(summary){cursor:pointer;color:var(--purple);font-weight:650;margin-bottom:.5rem}
</style>
