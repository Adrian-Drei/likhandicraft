<script setup lang="ts">
import type { PreviewConfig } from '~/data/studio'
const props = defineProps<{ config: PreviewConfig, invalid: boolean }>()
const allowed = ref(false)
const busy = ref(false)
const message = ref('')
onMounted(async () => { allowed.value = await hasStudioAccess() })
async function download() {
  busy.value = true
  message.value = ''
  try {
    if (!await hasStudioAccess()) {
      message.value = 'Sign in to admin again to download.'
      return
    }
    const { exportProject } = await import('~/studio/exportProject')
    const thin = await exportProject(props.config, 'Likhandicraft-' + props.config.product)
    message.value = thin ? 'Check thin lettering before printing.' : 'Project prepared. Check the slice preview.'
  } catch {
    message.value = 'Could not export this design. Check the settings and try again.'
  } finally { busy.value = false }
}
</script>
<template>
  <div v-if="allowed" class="mt-5">
    <button class="button button-outline" :disabled="invalid || busy" @click="download">
      {{ busy ? 'Preparing…' : 'Download 3MF' }}
    </button>
    <p v-if="message" role="status">{{ message }}</p>
  </div>
</template>
