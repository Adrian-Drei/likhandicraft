<script setup lang="ts">
import { typefaces, type Settings, type NameRow } from '~/data/printSettings'
const props = defineProps<{ values: Settings, row?: NameRow }>()
function option<K extends keyof Settings>(field: K) {
  return computed({
    get: () => props.row?.settings[field] ?? props.values[field],
    set: (value: Settings[K]) => {
      if (props.row) props.row.settings[field] = value
      else props.values[field] = value
    },
  })
}
const font = option('styleChoice')
const mode = option('mode')
const length = option('totalLength')
const size = option('sizeInput')
const border = option('edgeGap')
const hole = option('diam')
const base = option('base')
const ink = option('ink')
</script>
<template>
  <div class="space-y-4">
    <label>Lettering<select v-model="font"><option v-for="f in typefaces" :key="f">{{ f }}</option></select></label>
    <label>Print style<select v-model="mode">
      <option value="raised">Raised · face up</option><option value="flat">Flush · face down</option>
    </select></label>
    <p class="sample-note">Minimum font size + length · Dimensions in mm. Longer names grow to fit.</p>
    <PrintRange field="totalLength" v-model="length"/>
    <PrintRange field="sizeInput" v-model="size"/>
    <PrintRange field="edgeGap" v-model="border"/>
    <PrintRange field="diam" v-model="hole"/>
    <PrintColors label="Base color" v-model="base"/>
    <PrintColors label="Letter color" v-model="ink"/>
    <button v-if="row" type="button" class="detail-link" @click="row.settings={}">Use defaults</button>
  </div>
</template>
