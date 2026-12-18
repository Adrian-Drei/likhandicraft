<script setup lang="ts">
import { productFor, validation } from '~/data/commerce'
import { studioPath } from '~/data/studio'

useSeoMeta({ title: 'Review your design | Likhandicraft', robots: 'noindex' })
definePageMeta({ key: route => route.fullPath })
const route = useRoute()
const { ready, state, commit } = useStudioCart()
const id = String(route.query.draft ?? '')
const config = computed(() => Object.hasOwn(state.value.drafts, id) ? state.value.drafts[id] : undefined)
const snapshot = ref<string>()
const editing = id.startsWith('line-')
const busy = ref(false)
async function save(path: string) {
  if (busy.value || snapshot.value === undefined) return
  busy.value = true
  if (commit(id, snapshot.value)) await navigateTo(path, { replace: true })
  else busy.value = false
}
</script>

<template>
  <section class="shell py-8">
    <h1 class="text-3xl mb-6">Review your design</h1>
    <p v-if="!ready || busy" role="status">Loading…</p>
    <div v-else-if="config" class="grid lg:grid-cols-2 gap-7 items-start">
      <div class="lg:sticky lg:top-4 min-w-0">
        <div class="h-[clamp(270px,52dvh,540px)] rounded-xl bg-[#f6f5f8]">
          <LazyProductViewport v-if="!validation(config)" :config="config" :item="productFor(config)" review @snapshot="snapshot = $event" />
        </div>
        <NuxtLink class="detail-link mt-4" :to="{ path: studioPath(productFor(config)), query: editing ? { edit: id } : {} }">← Edit design</NuxtLink>
      </div>
      <div class="min-w-0">
        <h2 class="text-2xl mb-4">{{ productFor(config).name }}</h2>
        <DesignSummary :config="config" />
        <h3 class="text-xl mt-6">Estimated price</h3>
        <PriceBreakdown :config="config" />
        <p class="sample-note">Sample prices. Shipping is calculated at checkout.</p>
        <p v-if="validation(config)" class="text-red-800">{{ validation(config) }}</p>
        <div v-else class="mt-5 flex flex-wrap gap-3">
          <button class="button button-outline" :disabled="snapshot === undefined" @click="save('/cart/')">{{ editing ? 'Update cart' : 'Add to cart' }}</button>
          <button class="button button-primary" :disabled="snapshot === undefined" @click="save('/checkout/')">{{ editing ? 'Update and checkout' : 'Add and checkout' }}</button>
        </div>
      </div>
    </div>
    <p v-else>This review is no longer active. <NuxtLink class="detail-link" to="/cart/">View cart</NuxtLink></p>
  </section>
</template>
