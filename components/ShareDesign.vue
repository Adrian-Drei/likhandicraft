<script setup lang="ts">
import { encodeDesign } from '~/studio/share'
import type { PreviewConfig } from '~/data/studio'
const props = defineProps<{config:PreviewConfig, invalid:boolean}>()
const link = ref('')
const copied = ref(false)
watch(()=>props.config, ()=>{link.value='';copied.value=false}, {deep:true})
async function copy() {
  const url = location.origin + '/studio/' + props.config.product + '/#design=' + encodeDesign(props.config)
  link.value = url
  try {
    await navigator.clipboard.writeText(url)
    copied.value = link.value === url
  } catch { copied.value = false }
}
</script>
<template>
  <div>
    <button class="share" :disabled="invalid" @click="copy">
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M9 15l6-6M7 11l-2 2a5 5 0 0 0 7 7l3-3M17 13l2-2a5 5 0 0 0-7-7l-3 3"/></svg>
      Share design
    </button>
    <div role="status" class="text-sm">
      <p v-if="copied">Link copied. Anyone with it can see this design.</p>
      <label v-else-if="link">Copy this design link
        <input readonly :value="link" class="block w-full border rounded-lg px-2" @focus="($event.target as HTMLInputElement).select()">
      </label>
    </div>
  </div>
</template>
<style scoped>
.share{display:flex;align-items:center;gap:8px;color:var(--purple);font-size:14px;font-weight:550}
.share:disabled{opacity:.5}
</style>
