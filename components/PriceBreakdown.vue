<script setup lang="ts">
import type { PreviewConfig } from '~/data/studio'
import { quote, validQuantity } from '~/data/commerce'
import { pesos } from '~/data/rates'

const props = defineProps<{ config: PreviewConfig }>()
const price = computed(() => quote(props.config))
</script>

<template>
  <dl class="my-3 space-y-2 text-sm">
    <div v-for="line in price.lines" :key="line.label" class="flex justify-between gap-2">
      <dt>{{ line.label }}</dt><dd>{{ pesos(line.amount) }}</dd>
    </div>
    <div class="flex justify-between border-t pt-2">
      <dt>Unit price</dt><dd>{{ pesos(price.unit) }}</dd>
    </div>
    <div class="flex justify-between"><dt>Quantity</dt><dd>{{ price.count }}</dd></div>
    <div v-if="price.discount" class="flex justify-between">
      <dt>Quantity discount</dt><dd>−{{ pesos(price.discount) }}</dd>
    </div>
    <div class="flex justify-between font-bold text-base">
      <dt>Subtotal</dt><dd>{{ validQuantity(price.count) ? pesos(price.subtotal) : '—' }}</dd>
    </div>
  </dl>
</template>
