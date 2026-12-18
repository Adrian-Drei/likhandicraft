<script setup lang="ts">
import { studioProducts, studioPath, sampleImage, initialPreview, finishes } from '~/data/studio'

definePageMeta({ key: route => route.path })
const route = useRoute()
const item = studioProducts.find(entry => entry.id === route.params.product)
if (!item) throw createError({ statusCode: 404, statusMessage: 'Unknown studio product' })
const config = reactive(initialPreview(item))
useStoreSeo({
  path: studioPath(item), title: item.name + ' | Likhandicraft Studio',
  description: item.description, image: sampleImage(item), structuredData: [],
})
</script>

<template>
  <div class="shell product-page">
    <NuxtLink class="detail-link mb-5" to="/studio">← Likhandicraft Studio</NuxtLink>
    <div class="customizer">
      <div class="preview">
        <ClientOnly>
          <LazyProductViewport :item="item" :config="config" />
          <template #fallback>Loading 3D preview…</template>
        </ClientOnly>
      </div>
      <section class="min-w-0">
        <h1 class="text-3xl">{{ item.name }}</h1>
        <p class="mt-3 mb-6">{{ item.description }}</p>
        <fieldset>
          <legend class="font-bold mb-3">Sample color · {{ finishes.find(f => f.color === config.color)?.name }}</legend>
          <div class="flex gap-3">
            <button v-for="finish in finishes" :key="finish.name" class="swatch"
              :style="{ background: finish.color }" :aria-pressed="config.color === finish.color"
              :aria-label="finish.name" @click="config.color = finish.color" />
          </div>
        </fieldset>
        <label class="block my-6 font-bold">Sample base thickness · {{ config.depthMm }} mm
          <input v-model.number="config.depthMm" class="block w-full mt-3 accent-purple-800"
            type="range" :min="item.dimensions.depth - 1" :max="item.dimensions.depth + 3">
        </label>
        <p class="sample-note">Preview only. Full personalization and ordering are coming later.</p>
        <div class="summary">
          <strong>Sample estimate ₱{{ item.estimate }}</strong>
          <button class="button" disabled>Continue</button>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.customizer { display: grid; grid-template-columns: 1.6fr 1fr; gap: 4%; align-items: start; }
.preview { position: sticky; min-width: 0; top: 1rem; height: clamp(24rem, 70dvh, 42rem); background: #f6f5f8; border-radius: 1rem; z-index: 1; }
.swatch { width: 44px; height: 44px; border-radius: 50%; }
.swatch[aria-pressed=true] { box-shadow: 0 0 0 2px white, 0 0 0 4px var(--plum); }
.summary { display: flex; align-items: center; justify-content: space-between; gap: .5rem; position: sticky; bottom: 0; background: white; padding: 1rem 0; margin-top: 2rem; border-top: 1px solid var(--border); }
@media(max-width: 840px) {
  .customizer { display: block; }
  .preview { top: 0; height: clamp(15rem, 43dvh, 26rem); margin-bottom: 1.5rem; }
  .summary { padding-bottom: max(1rem, env(safe-area-inset-bottom)); }
}
@media(max-height: 550px) { .preview { position: relative; top: 0; } }
</style>
