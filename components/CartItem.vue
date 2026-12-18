<script setup lang="ts">
import type { CartLine } from '~/studio/storage'
import { productFor, quote } from '~/data/commerce'
import { pesos } from '~/data/rates'
import { studioPath } from '~/data/studio'

const props = defineProps<{ line: CartLine, editable?: boolean }>()
const price = computed(() => quote(props.line.config))
const item = computed(() => productFor(props.line.config))
const { remove } = useStudioCart()
</script>

<template>
  <article class="py-5 border-b">
    <div class="flex items-center gap-4">
      <img v-if="line.snapshot" class="w-1/3 max-w-48 rounded-xl bg-[#f6f5f8]" :src="line.snapshot" :alt="item.name + ' preview'">
      <div class="flex-1 min-w-0">
        <h2 class="text-xl">{{ item.name }}</h2>
        <p class="mt-2">{{ price.count }} × {{ pesos(price.unit) }} · <strong>{{ pesos(price.subtotal) }}</strong></p>
        <div class="flex gap-4 text-sm items-baseline mt-1">
          <NuxtLink class="detail-link" :to="{ path: studioPath(item), query: { edit: line.id } }">Edit design</NuxtLink>
          <button v-if="editable" class="underline" @click="remove(line.id)">Remove</button>
        </div>
      </div>
    </div>
    <div class="mt-4">
      <DesignSummary :config="line.config" />
      <details class="mt-2 text-sm">
        <summary class="cursor-pointer text-purple-800 font-semibold">Price breakdown</summary>
        <PriceBreakdown :config="line.config" />
      </details>
    </div>
  </article>
</template>
