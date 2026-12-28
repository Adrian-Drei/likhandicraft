<script setup lang="ts">
import { measurements, type Measurement } from '~/data/printSettings'
const props = defineProps<{ field: Measurement }>()
const value = defineModel<number>({ required: true })
const spec = computed(() => measurements[props.field])
const limits = computed(() => ({ min: spec.value[1], max: spec.value[2], step: spec.value[3] }))
</script>
<template>
  <div>
    <label class="flex justify-between items-center gap-2 font-semibold">
      {{ spec[0] }}
      <input type="number" v-model.number="value" v-bind="limits" style="width:6rem" required>
    </label>
    <input class="w-full accent-purple-800" type="range" v-model.number="value" :aria-label="'Adjust '+spec[0]" v-bind="limits">
  </div>
</template>
