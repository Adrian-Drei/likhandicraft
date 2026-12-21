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
  <div class="mt-5">
    <div class="flex items-center justify-between gap-3">
      <label for="length">Target length (mm)</label>
      <input id="length" type="number" style="width: 5.5rem" :value="length" v-bind="lengthRange"
        @input="updateLength" @change="updateLength">
    </div>
    <input v-model.number="length" type="range" aria-label="Adjust length in millimeters" v-bind="lengthRange" class="accent-purple-800">
    <div class="flex justify-between text-xs"><span>{{ lengthRange.min }} mm</span><span>{{ lengthRange.max }} mm</span></div>
    <p class="sample-note">Includes the loop. Short names may be smaller to keep the height within 26 mm.</p>
  </div>
  <fieldset class="mt-5">
    <legend class="font-bold mb-2">Lettering</legend>
    <div class="grid grid-cols-2 gap-2">
      <button v-for="f in fonts" :key="f.id" class="font-choice" :aria-pressed="design.font === f.id"
        @click="design.font = f.id">
        <span class="block text-xl truncate leading-9" :style="{ fontFamily: 'studio-' + f.id }">{{ design.text.trim() || 'Samantha' }}</span>
        <span class="text-xs">{{ f.name }}</span>
      </button>
    </div>
  </fieldset>
  <fieldset v-for="layer in ['Backing', 'Letters']" :key="layer" class="mt-5">
    <legend class="font-bold mb-3">{{ layer }} · {{ palette.find(p => p.color === (layer === 'Backing' ? color : design.ink))?.name }}</legend>
    <div class="flex flex-wrap gap-3">
      <button v-for="p in palette" :key="p.name" :title="p.name" :aria-label="p.name" class="shade"
        :style="{ background: swatch(p.color) }" :aria-pressed="(layer === 'Backing' ? color : design.ink) === p.color"
        @click="layer === 'Backing' ? color = p.color : design.ink = p.color" />
    </div>
  </fieldset>
  <p v-if="color === design.ink" role="status" class="sample-note">Choose contrasting colors for easier reading.</p>
  <div class="grid grid-cols-[1fr_6rem] gap-3 mt-6">
    <label>Attachment
      <select v-model="design.attachment">
        <option v-for="a in attachments" :key="a.name" :value="a.name">{{ a.name }}{{ a.extra ? ' +₱' + a.extra : '' }}</option>
      </select>
    </label>
    <label>Quantity<input v-model.number="design.quantity" type="number" min="1" max="99" required></label>
  </div>
  <p v-if="!Number.isInteger(design.quantity) || design.quantity < 1 || design.quantity > 99" role="status" class="text-red-800">Enter a quantity from 1 to 99.</p>
  <p class="sample-note">Hardware is separate and isn’t shown in the preview.</p>
</template>

<style scoped>
input:not([type=range]), select, .font-choice { width: 100%; min-width: 0; border: 1px solid #c7bcd2; border-radius: .65rem; padding: .55rem; background: white; }
input[type=range] { width: 100%; }
input, select { display: block; margin-top: .4rem; font-weight: normal; }
label { font-weight: 700; min-width: 0; }
.font-choice[aria-pressed=true] { background: var(--lavender); border-color: var(--purple); color: var(--purple); }
.shade { width: 38px; height: 38px; border: 1px solid #0002; border-radius: 50%; }
.shade[aria-pressed=true] { box-shadow: 0 0 0 2px white, 0 0 0 4px var(--plum); }
</style>
