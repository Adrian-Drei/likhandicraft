<script setup lang="ts">
import { filament } from '~/data/filament'
const color = defineModel<string>({required:true})
defineProps<{label:string}>()
</script>
<template>
  <fieldset>
    <legend class="font-semibold mb-2">{{ label }}</legend>
    <div class="flex gap-2 flex-wrap items-center">
      <button type="button" v-for="f in filament" :key="f.name" :aria-label="label+' '+f.name" :title="f.name"
        :aria-pressed="color === f.color" @click="color=f.color" :style="{background:f.color}"
        class="border rounded-full w-7 h-7" :class="color===f.color ? 'ring-2 ring-purple-800 ring-offset-2' : ''"/>
      <input type="color" :aria-label="'Custom '+label" v-model="color" class="w-9 h-8 cursor-pointer">
      <small>{{ color }}</small>
    </div>
  </fieldset>
</template>
