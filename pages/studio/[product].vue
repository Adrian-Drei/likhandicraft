<script setup lang="ts">
import { studioProducts, studioPath, sampleImage, initialPreview } from '~/data/studio'
import { quote, validation, validQuantity } from '~/data/commerce'
import { pesos } from '~/data/rates'
import { decodeDesign } from '~/studio/share'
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
const designPath = studioPath(item)
const shared = shallowRef<ReturnType<typeof decodeDesign>>()
const badLink = ref(false)
onMounted(()=>{
  if (id !== item.id || !location.hash.startsWith('#design=')) return
  shared.value = decodeDesign(item, location.hash.slice(8))
  badLink.value = !shared.value
})
function resolveLink(accept:boolean) {
  if (accept && shared.value) {
    state.value.drafts[id] = shared.value
    config.value = state.value.drafts[id]!
  }
  shared.value = undefined
  badLink.value = false
  return navigateTo(designPath, {replace:true})
}
const price = computed(() => quote(config.value))
const error = computed(() => validation(config.value))
const controls = ref<{editKey:()=>void}>()
const quantity = computed({
  get:()=> (config.value.design ?? config.value.board)!.quantity,
  set:n=>{ (config.value.design ?? config.value.board)!.quantity=n },
})
function review() {
  if (!error.value && ready.value) return navigateTo({ path: '/studio/review/', query: { draft: id } })
}
useStoreSeo({
  path: studioPath(item), title: item.name + ' | Likhandicraft Studio',
  description: item.description, image: sampleImage(item), structuredData: [],
})
</script>

<template>
  <div>
    <p v-if="missing" class="shell py-8">This item is no longer in your cart. <NuxtLink class="detail-link" to="/cart/">View cart</NuxtLink></p>
    <StudioEditor v-else-if="ready" :product="item.id" :order="config" @select="controls?.editKey()">
        <h1 tabindex="-1">{{ config.design ? 'Name keychain' : 'Mechanical clicker' }}</h1>
        <div v-if="shared || badLink" class="mb-4 text-sm bg-zinc-50 rounded-lg p-3" role="status">
          <template v-if="shared">
            <p>Open the shared design for {{ shared.design?.text || shared.board?.rows+' × '+shared.board?.columns+' keys' }}? This replaces your current draft.</p>
            <button class="detail-link mr-4" @click="resolveLink(true)">Open design</button>
          </template>
          <p v-else>This link is invalid or outdated.</p>
          <button @click="resolveLink(false)">{{ shared?'Keep mine':'Dismiss' }}</button>
        </div>
        <NameControls v-if="config.design" v-model="config.design" v-model:color="config.color" v-model:length="config.targetLength" />
        <ClickerControls ref="controls" v-if="config.board" v-model="config.board" v-model:color="config.color" />
        <ShareDesign :config="config" :invalid="!!error"/>
        <StudioDownload :config="config" :invalid="!!error" />
        <template #purchase>
          <p v-if="error" class="text-red-800 text-sm" role="status">{{ error }}</p>
          <details class="estimate">
            <summary>Estimate <strong aria-live="polite">{{ validQuantity(price.count) ? pesos(price.subtotal) : '—' }}</strong></summary>
            <PriceBreakdown :config="config" />
            <p class="sample-note">Sample prices. Printed colors may vary slightly.</p>
          </details>
          <div class="flex gap-3">
            <QuantitySelector v-model="quantity"/>
            <button class="button button-primary flex-1" :disabled="!!error" @click="review">Continue</button>
          </div>
        </template>
    </StudioEditor>
    <p v-else role="status">Loading studio…</p>
  </div>
</template>
