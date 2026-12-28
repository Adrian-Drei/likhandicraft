<script setup lang="ts">
import type { CartLine } from '~/studio/storage'
import { productFor, quote } from '~/data/commerce'
import { pesos } from '~/data/rates'
import { studioPath } from '~/data/studio'

const props = defineProps<{ line: CartLine, editable?: boolean }>()
const price = computed(() => quote(props.line.config))
const item = computed(() => productFor(props.line.config))
const { remove, state } = useStudioCart()
const amount = computed({
  get:()=>price.value.count,
  set:(n:number)=>{
    if (!Number.isInteger(n) || n<1 || n>99) return
    for (const config of [props.line.config,state.value.drafts[props.line.id]]) {
      if (config?.board) config.board.quantity=n
      if (config?.design) config.design.quantity=n
    }
  },
})
</script>

<template>
  <article class="py-5 border-b">
    <div class="flex items-center gap-4">
      <img v-if="line.snapshot" class="w-1/3 max-w-48 rounded-xl bg-[#f6f5f8]" :src="line.snapshot" :alt="item.name + ' preview'">
      <div class="flex-1 min-w-0">
        <h2 class="text-xl">{{ item.name }}</h2>
        <p class="text-sm text-zinc-600 mt-1 break-words">{{ line.config.design?.text || line.config.board?.rows+' × '+line.config.board?.columns }}</p>
        <p class="mt-2">{{ price.count }} × {{ pesos(price.unit) }} · <strong>{{ pesos(price.subtotal) }}</strong></p>
        <QuantitySelector v-if="editable" v-model="amount" class="mt-3"/>
        <div class="flex gap-4 text-sm items-baseline mt-1">
          <NuxtLink class="detail-link" :to="{ path: studioPath(item), query: { edit: line.id } }">Edit design</NuxtLink>
          <button v-if="editable" class="underline min-h-11" @click="remove(line.id)">Remove</button>
        </div>
      </div>
    </div>
    <details class="mt-2">
      <summary class="cursor-pointer text-sm py-3">Design and price details</summary>
      <DesignSummary :config="line.config" />
      <PriceBreakdown :config="line.config" />
    </details>
  </article>
</template>
