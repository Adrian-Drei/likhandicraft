<script setup lang="ts">
import { fontFiles as fonts } from '~/data/fontFiles'
import { attachments, maxCharacters, nameError, lengthRange, validLength, type Design } from '~/data/keychain'
import { finishes, swatch } from '~/data/filament'

const design = defineModel<Design>({ required: true })
const color = defineModel<string>('color', { required: true })
const length = defineModel<number>('length')
function updateLength(event: Event) {
  const field = event.target as HTMLInputElement
  if (validLength(field.valueAsNumber)) length.value = field.valueAsNumber
  else if (event.type === 'change') {
    const value = Math.round(field.valueAsNumber)
    if (Number.isFinite(value)) length.value = Math.max(lengthRange.min, Math.min(value, lengthRange.max))
    field.value = String(length.value)
  }
}
const palette = finishes
const label = (hex:string) => palette.find(p=>p.color===hex)?.name
const fontName = computed(()=>fonts.find(f=>f.id===design.value.font)?.name)
const error = computed(() => nameError(design.value.text))
onMounted(() => {
  for (const font of fonts) {
    const family = 'studio-' + font.id
    if ([...document.fonts].some(face => face.family === family)) continue
    document.fonts.add(new FontFace(family, 'url("' + font.url + '")'))
  }
})
</script>

<template>
  <label for="name" class="flex justify-between font-bold">Name or text
    <span class="font-normal">{{ design.text.length }} / {{ maxCharacters }}</span>
  </label>
  <input id="name" v-model="design.text" :maxlength="maxCharacters" autocomplete="off"
    :aria-invalid="!!error" aria-describedby="name-error" placeholder="Enter a name">
  <p id="name-error" role="status" class="text-red-800 text-sm">{{ error }}</p>
  <StudioSection title="Font" :value="fontName">
    <template #sample><span class="truncate max-w-24 text-lg" :style="{fontFamily:'studio-'+design.font}">{{ design.text }}</span></template>
    <div class="grid grid-cols-2 gap-2">
      <button v-for="f in fonts" :key="f.id" class="font-choice" :aria-pressed="design.font === f.id"
        @click="design.font = f.id">
        <span class="block text-xl truncate leading-9" :style="{ fontFamily: 'studio-' + f.id }">{{ design.text.trim() || 'Samantha' }}</span>
        <span class="text-xs">{{ f.name }}</span>
      </button>
    </div>
  </StudioSection>
  <StudioSection title="Colors" :value="label(color)+' / '+label(design.ink)">
    <template #sample><i v-for="(tone,i) in [color,design.ink]" :key="i" class="dot" :style="{background:swatch(tone)}"/></template>
  <fieldset v-for="layer in ['Backing', 'Letters']" :key="layer" class="mb-3">
    <legend class="font-bold mb-3">{{ layer }} · {{ palette.find(p => p.color === (layer === 'Backing' ? color : design.ink))?.name }}</legend>
    <div class="flex flex-wrap gap-0">
      <button v-for="p in palette" :key="p.name" :title="p.name" :aria-label="layer + ' ' + p.name" class="shade"
        :style="{ background: swatch(p.color) }" :aria-pressed="(layer === 'Backing' ? color : design.ink) === p.color"
        @click="layer === 'Backing' ? color = p.color : design.ink = p.color" />
    </div>
  </fieldset>
  <p v-if="color === design.ink" role="status" class="sample-note">Choose contrasting colors for easier reading.</p>
  </StudioSection>
  <StudioSection title="Size" :value="length+' mm'">
    <div class="flex items-center justify-between gap-3">
      <label for="length">Target length (mm)</label>
      <input id="length" type="number" style="width: 5.5rem" :value="length" v-bind="lengthRange"
        @input="updateLength" @change="updateLength">
    </div>
    <input v-model.number="length" type="range" aria-label="Adjust length in millimeters" v-bind="lengthRange" class="accent-purple-800">
    <div class="flex justify-between text-xs"><span>{{ lengthRange.min }} mm</span><span>{{ lengthRange.max }} mm</span></div>

    <p class="sample-note">Includes the loop. Height is limited to 26 mm.</p>
  </StudioSection>
  <StudioSection title="Attachment" :value="design.attachment">
    <label v-for="a in attachments" :key="a.name" class="flex items-center gap-3 min-h-11">
      <input type="radio" v-model="design.attachment" :value="a.name"> {{ a.name }}
      <span v-if="a.extra">+₱{{ a.extra }}</span>
    </label>
    <p class="sample-note">Hardware is separate from the 3D preview.</p>
  </StudioSection>
</template>

<style scoped>
#name, #length, .font-choice { width: 100%; min-width: 0; border: 1px solid #c7bcd2; border-radius: .65rem; padding: .55rem; background: white; }
input[type=range] { width: 100%; }
#name {margin-bottom:16px}
#name, #length { display: block; margin-top: .4rem; font-weight: normal; }
label { font-weight: 550; min-width: 0; }
.font-choice[aria-pressed=true] { background: var(--lavender); border-color: var(--purple); color: var(--purple); }
</style>
