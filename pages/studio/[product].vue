<script setup lang="ts">
import { studioProducts, studioPath, sampleImage, initialPreview } from '~/data/studio'
import { quote, validation, validQuantity } from '~/data/commerce'
import { pesos } from '~/data/rates'
import { copyConfig } from '~/studio/storage'

definePageMeta({ key: route => route.fullPath })
const route = useRoute()
const item = studioProducts.find(entry => entry.id === route.params.product)
if (!item) throw createError({ statusCode: 404, statusMessage: 'Unknown studio product' })
const { ready, state, cart } = useStudioCart()
const id = typeof route.query.edit === 'string' ? route.query.edit : item.id
const config = ref(initialPreview(item))
const missing = ref(false)
watch(ready, loaded => {
  if (!loaded) return
  const line = cart.value.find(l => l.id === id && l.config.product === item.id)
  if (id !== item.id && !line) {
    missing.value = true
    return
  }
  state.value.drafts[id] ??= line ? copyConfig(line.config) : config.value
  config.value = state.value.drafts[id]!
}, { immediate: true })
const price = computed(() => quote(config.value))
const error = computed(() => validation(config.value))
function review() {
  if (!error.value && ready.value) return navigateTo({ path: '/studio/review/', query: { draft: id } })
}
useStoreSeo({
  path: studioPath(item), title: item.name + ' | Likhandicraft Studio',
  description: item.description, image: sampleImage(item), structuredData: [],
})
</script>

<template>
  <div class="shell product-page">
    <NuxtLink class="detail-link mb-5" to="/studio/">← Likhandicraft Studio</NuxtLink>
    <p v-if="missing">This item is no longer in your cart. <NuxtLink class="detail-link" to="/cart/">View cart</NuxtLink></p>
    <StudioEditor v-else-if="ready" :product="item.id" :order="config">
        <h1 class="text-3xl">{{ item.name }}</h1>
        <p class="mt-3 mb-6">{{ item.description }}</p>
        <NameControls v-if="config.design" v-model="config.design" v-model:color="config.color" v-model:length="config.targetLength" />
        <ClickerControls v-if="config.board" v-model="config.board" v-model:color="config.color" />
        <p class="sample-note">Sample prices. Printed colors may vary slightly from the preview.</p>
        <details class="mt-3">
          <summary class="cursor-pointer font-semibold text-purple-800">Price breakdown</summary>
          <PriceBreakdown :config="config" />
        </details>
        <p v-if="error" class="text-red-800 mt-3" role="status">{{ error }}</p>
        <StudioDownload :config="config" :invalid="!!error" />
        <div class="summary">
          <strong aria-live="polite">Estimate {{ validQuantity(price.count) ? pesos(price.subtotal) : '—' }}</strong>
          <button class="button button-primary" :disabled="!!error" @click="review">Continue</button>
        </div>
    </StudioEditor>
    <p v-else role="status">Loading studio…</p>
  </div>
</template>
