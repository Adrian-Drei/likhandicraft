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
    <div v-else-if="ready" class="customizer">
      <div class="preview">
        <ClientOnly>
          <LazyProductViewport :item="item" :config="config" @select="index => { if (config.board) config.board.selected = index }" />
          <template #fallback>Loading 3D preview…</template>
        </ClientOnly>
      </div>
      <section class="min-w-0">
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
        <div class="summary">
          <strong aria-live="polite">Estimate {{ validQuantity(price.count) ? pesos(price.subtotal) : '—' }}</strong>
          <button class="button button-primary" :disabled="!!error" @click="review">Continue</button>
        </div>
      </section>
    </div>
    <p v-else role="status">Loading studio…</p>
  </div>
</template>

<style scoped>
.customizer { display: grid; grid-template-columns: 1.6fr 1fr; gap: 4%; align-items: start; }
.preview { position: sticky; min-width: 0; top: 1rem; height: clamp(24rem, 70dvh, 42rem); background: #f6f5f8; border-radius: 1rem; z-index: 1; }
.summary { display: flex; align-items: center; justify-content: space-between; gap: .5rem; position: sticky; bottom: 0; background: white; padding: 1rem 0; margin-top: 2rem; border-top: 1px solid var(--border); }
@media(max-width: 840px) {
  .customizer { display: block; }
  .preview { top: 0; height: clamp(15rem, 43dvh, 26rem); margin-bottom: 1.5rem; }
  .summary { padding-bottom: max(1rem, env(safe-area-inset-bottom)); }
}
@media(max-height: 550px) { .preview { position: relative; top: 0; } }
</style>
