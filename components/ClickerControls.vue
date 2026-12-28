<script setup lang="ts">
import { blankKey, distribute, layouts, motifs, type Clicker, type Key } from '~/data/clicker'
import { fonts, nameError } from '~/data/keychain'
import { finishes, swatch } from '~/data/filament'
import { layoutPrice, pesos } from '~/data/rates'

const board = defineModel<Clicker>({ required: true })
const color = defineModel<string>('color', { required: true })
const count = computed(() => board.value.rows * board.value.columns)
const current = computed(() => board.value.keys[board.value.selected]!)
const palette = finishes
const keys = ref<{expand:()=>void}>()
defineExpose({editKey:()=>keys.value?.expand()})
const search = ref('')
const category = ref('All')
const word = ref('')
const categories = ['All', ...new Set(motifs.map(m => m.category))]
const results = computed(() => motifs.filter(m => m.available &&
  (category.value === 'All' || m.category === category.value) &&
  m.name.toLowerCase().includes(search.value.trim().toLowerCase())))
const wordError = computed(() => word.value.length > count.value
  ? 'Use up to ' + count.value + ' characters for this layout.'
  : word.value && (nameError(word.value) || ([...word.value].some(c => c !== ' ' && nameError(c))
    ? 'Use letters, numbers and spaces only.' : '')))
const modes: Key['mode'][] = ['Blank', 'Text', 'Design']
const status = ref('')
function layout(rows: number, columns: number) {
  Object.assign(board.value, { rows, columns, selected: Math.min(board.value.selected, rows * columns - 1) })
  status.value = ''
}
function apply(allColors: boolean) {
  const { color: shade, ...design } = current.value
  for (const key of board.value.keys.slice(0, count.value))
    Object.assign(key, allColors ? { color: shade } : design)
  status.value = allColors ? 'Keycap color applied to all keys.' : 'Design applied to all keys.'
}
function duplicate() {
  const next = (board.value.selected + 1) % count.value
  board.value.keys[next] = { ...current.value }
  board.value.selected = next
  status.value = 'Copied to key ' + (next + 1) + '.'
}
function reset(all: boolean) {
  if (all) board.value.keys = board.value.keys.map(blankKey)
  else board.value.keys[board.value.selected] = blankKey()
  status.value = all ? 'All keys reset.' : 'Key reset.'
}
function setShade(layer: string, value: string) {
  if (layer === 'Keycap') current.value.color = value
  else if (layer === 'Accent') current.value.accent = value
  else current.value.ink = value
}
function shade(layer: string) {
  return layer === 'Keycap' ? current.value.color :
    layer === 'Accent' ? current.value.accent : current.value.ink
}
function icon(key: Key) {
  return motifs.find(m => m.id === key.motif)!
}
const inks = computed(() => current.value.mode === 'Blank' ? [] :
  current.value.mode === 'Text' ? ['Text'] : icon(current.value).accent ? ['Design', 'Accent'] : ['Design'])
watch(() => board.value.selected, () => { search.value = ''; category.value = 'All' })
</script>

<template>
  <div class="builder">
    <StudioSection title="Layout" :value="board.rows+' × '+board.columns+' · '+pesos(layoutPrice(board.rows,board.columns))">
      <template #sample>
        <span class="grid gap-[2px]" :style="{gridTemplateColumns:'repeat('+board.columns+', 6px)'}">
          <span v-for="n in count" :key="n" class="h-1.5 rounded-sm bg-current"/>
        </span>
      </template>
      <div class="grid grid-cols-3 gap-2">
        <button v-for="[rows, columns] in layouts" :key="rows + '-' + columns"
          :aria-label="rows + ' × ' + columns"
          :aria-pressed="rows === board.rows && columns === board.columns" class="layout"
          @click="layout(rows, columns)">
          <span class="grid gap-[2px]" :style="{ gridTemplateColumns: 'repeat(' + columns + ', 7px)' }">
            <span v-for="n in rows * columns" :key="n" class="block h-[7px] rounded-[2px] bg-current" />
          </span>
          {{ rows }} × {{ columns }}
          <span class="w-full text-xs font-normal">{{ pesos(layoutPrice(rows, columns)) }}</span>
        </button>
      </div>
    </StudioSection>
    <StudioSection title="Base" :value="palette.find(p=>p.color===color)?.name">
      <template #sample><i class="dot" :style="{background:swatch(color)}"/></template>
      <div class="flex flex-wrap">
        <button v-for="p in palette" :key="p.name" :title="p.name" class="swatch" :style="{background:swatch(p.color)}"
          :aria-label="'Base '+p.name" :aria-pressed="color===p.color" @click="color=p.color"/>
      </div>
    </StudioSection>
    <StudioSection ref="keys" title="Customize keys" :value="'Key '+(board.selected+1)+' · '+current.mode" open>
        <p class="text-sm mb-3">Choose a key here or on the model.</p>
        <div class="keys" :style="{ gridTemplateColumns: 'repeat(' + board.columns + ', minmax(0, 1fr))' }">
          <button v-for="(key, i) in board.keys.slice(0, count)" :key="i"
            :aria-pressed="board.selected === i" :aria-label="'Key ' + (i + 1)"
            :style="{ background: swatch(key.color) }" @click="board.selected = i; status = ''">
            <span>{{ i + 1 }}</span>
            <svg v-if="key.mode === 'Design'" viewBox="0 0 24 24" width="22" aria-hidden="true">
              <path :d="icon(key).primary" :fill="key.ink" />
              <path :d="icon(key).accent" :fill="key.accent" />
            </svg>
            <small v-else-if="key.mode === 'Text'" :style="{ color: key.ink }">{{ key.text }}</small>
          </button>
        </div>
        <div class="mt-4">
      <div class="grid grid-cols-3 gap-2">
        <button v-for="mode in modes" :key="mode" :aria-pressed="current.mode === mode" @click="current.mode = mode">{{ mode }}</button>
      </div>
      <div v-if="current.mode === 'Text'" class="mt-3">
        <label>Letter, number or initials
          <input v-model="current.text" maxlength="3" placeholder="ABC">
        </label>
        <p v-if="nameError(current.text)" role="status" class="text-red-800">{{ nameError(current.text) }}</p>
        <label>Font
          <select v-model="current.font">
            <option v-for="font in fonts" :key="font.id" :value="font.id">{{ font.name }}</option>
          </select>
        </label>
      </div>
      <div v-if="current.mode === 'Design'" class="mt-3">
        <div class="grid grid-cols-2 gap-2">
          <input v-model="search" type="search" placeholder="Search designs" aria-label="Search designs">
          <select v-model="category" aria-label="Category"><option v-for="c in categories" :key="c">{{ c }}</option></select>
        </div>
        <div class="gallery grid grid-cols-3 gap-2">
          <button v-for="m in results" :key="m.id" :aria-pressed="m.id === current.motif" @click="current.motif = m.id">
            <svg viewBox="0 0 24 24" class="mx-auto w-8 mb-1" :style="{ background: swatch(current.color) }" aria-hidden="true">
              <path :d="m.primary" :fill="current.ink" /><path :d="m.accent" :fill="current.accent" />
            </svg>
            {{ m.name }}
          </button>
        </div>
        <p v-if="!results.length" role="status">No matching designs.</p>
        <p class="sample-note">Prototype designs · {{ icon(current).name }} selected</p>
      </div>
        </div>
    <fieldset v-for="layer in ['Keycap',...inks]" :key="layer">
      <legend>{{ layer }} color · {{ palette.find(p => p.color === shade(layer))?.name }}</legend>
      <div class="flex flex-wrap">
        <button v-for="p in palette" :key="p.name" :title="p.name" class="swatch" :style="{ background: swatch(p.color) }"
          :aria-label="layer + ' ' + p.name" :aria-pressed="shade(layer) === p.color" @click="setShade(layer, p.color)" />
      </div>
    </fieldset>
    <StudioSection title="More actions">
    <div class="actions grid grid-cols-2 gap-2">
      <template v-if="count > 1">
        <button @click="apply(true)">Apply color to all</button>
        <button @click="apply(false)">Apply design to all</button>
        <button class="col-span-2" @click="duplicate">Duplicate to key {{ (board.selected + 1) % count + 1 }}</button>
      </template>
      <button @click="reset(false)">Reset key</button>
      <button @click="reset(true)">Reset all keys</button>
    </div>
    <p role="status" class="text-purple-800">{{ status }}</p>
    <fieldset v-if="count > 1">
      <legend>One letter per key</legend>
      <input v-model="word" aria-label="Word to distribute" :placeholder="'Up to ' + count + ' characters'">
      <p v-if="wordError" role="status" class="text-red-800">{{ wordError }}</p>
      <button :disabled="!word || !!wordError" @click="distribute(board, word); status = 'Word applied from key 1.'">Spread word across keys</button>
    </fieldset>
    </StudioSection>
    </StudioSection>
    <StudioSection title="Accessories" :value="board.loop?'Keyring loop':'None'">
      <label class="flex items-center min-h-11 gap-3"><input v-model="board.loop" type="checkbox"> Include keyring loop</label>
    </StudioSection>
  </div>
</template>

<style scoped>
.builder { font-size: .93rem; }
fieldset, .actions { min-width: 0; margin: 1rem 0; }
legend { font-weight: 550; margin-bottom: .65rem; font-size: 1.05rem; }
button, select, input:not([type=checkbox]) { border: 1px solid #c7bcd2; border-radius: .6rem; min-height: 44px; padding: .4rem; background: white; }
input:not([type=checkbox]), select { display: block; width: 100%; margin: .35rem 0 .75rem; min-width: 0; }
button { color: var(--plum); font-weight: 550; }
button:hover { border-color: var(--purple); }
button:disabled { opacity: .55; }
button:not(.swatch)[aria-pressed=true] { background: var(--lavender); box-shadow: inset 0 0 0 1px var(--purple); border-color: var(--purple); }
.layout, .keys button { display: flex; align-items: center; justify-content: center; gap: .45rem; flex-wrap: wrap; }
.keys { display: grid; gap: .45rem; width: 100%; max-width: 100%; }
.keys button { min-width: 0; width: 100%; max-width: 100%; min-height: 52px; padding: .2rem; gap: .2rem; }
.keys span { background: white; border-radius: 50%; width: 1.45rem; }

.keys button[aria-pressed=true] { box-shadow: 0 0 0 2px white, 0 0 0 4px var(--purple); }
.gallery button, .actions button { overflow-wrap:anywhere; font-size: .82rem; }
</style>
