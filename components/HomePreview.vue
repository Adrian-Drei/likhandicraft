<script setup lang="ts">
import { initialPreview, studioPath, studioProducts } from '~/data/studio'
import { colors } from '~/data/filament'
const dialog = ref<HTMLDialogElement>()
const active = ref<0 | 1>(0)
const item = computed(() => studioProducts[active.value])
const visible = ref(false)
const config = computed(() => {
  const c = initialPreview(item.value)
  if (c.design) {
    c.design.text = 'Eliza'
    c.design.ink = colors.Pink
    c.color = colors.Black
  }
  if (c.board) {
    c.color = colors['Dark Blue']
    c.board.selected = -1
    c.board.keys.slice(0,3).forEach((key,index) => {
      Object.assign(key, {
        mode:index === 2 ? 'Design' : 'Text', motif:'heart', text:['K','Y',''][index],
        color:colors['Light Blue'], ink:colors.White,
      })
    })
  }
  return c
})
function open() {
  visible.value = true
  dialog.value?.showModal()
}
</script>

<template>
  <div class="still">
    <div class="photo">
      <img v-if="active===0" src="/images/name-trio.webp" width="480" height="853" fetchpriority="high"
        alt="Eliza, Jaime and Kyla keychains with pink and blue script on black backings">
      <img v-else src="/images/blue-keys.webp" width="480" height="640"
        alt="Blue K Y heart clicker with a purple single-key clicker">
    </div>
    <div class="photo-controls">
      <div role="group" aria-label="Featured product" class="switch">
        <button v-for="(entry,i) in studioProducts" :key="entry.id" :aria-pressed="active===i"
          @click="active=i===0?0:1">{{ i===0?'Keychains':'Clickers' }}</button>
      </div>
      <button class="preview-button" aria-haspopup="dialog" @click="open">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true">
        <path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5"/>
      </svg>
      View in 3D
    </button>
    </div>
    <dialog ref="dialog" aria-label="Interactive product preview" @close="visible=false">
      <div class="flex items-center gap-2 mb-3">
        <button v-for="(entry,i) in studioProducts" :key="entry.id" class="option" :aria-pressed="active===i"
          @click="active=i===0?0:1">{{ i===0?'Keychain':'Clicker' }}</button>
        <button class="ml-auto text-3xl w-11 h-11" aria-label="Close preview" @click="dialog?.close()">×</button>
      </div>
      <div class="stage">
        <LazyProductViewport v-if="visible" :key="item.id" :item="item" :config="config" />
      </div>
      <div class="flex items-center justify-between flex-wrap gap-3 mt-4">
        <p class="text-sm">Drag to rotate. Pinch or scroll to zoom.</p>
        <NuxtLink :to="studioPath(item)" class="button button-primary">Customize {{ active===0?'keychain':'clicker' }} →</NuxtLink>
      </div>
    </dialog>
  </div>
</template>

<style scoped>
.still {min-width:0;max-width:38rem;width:100%;margin:auto}
.photo {background:#f5effe;overflow:hidden;border-radius:1.4rem;aspect-ratio:1.21}
.photo img {display:block;width:100%;height:100%;object-fit:cover;object-position:50% 41%;filter:brightness(1.045) contrast(1.02)}
.photo img[src$="name-trio.webp"] {object-position:50% 46%;mix-blend-mode:multiply;transform:scale(.89);filter:brightness(1.06)}
.photo-controls,.switch {display:flex;align-items:center}
.photo-controls {justify-content:space-between;margin-top:.75rem;gap:.4rem;flex-wrap:wrap}
.switch {gap:1.2rem}
.switch button {min-height:44px;border-bottom:2px solid transparent;color:#66606d;font-size:.94rem;font-weight:600}
.switch button[aria-pressed=true] {border-color:var(--purple);color:var(--purple)}
.preview-button {background:#fff;border:1px solid #ded5ea;display:flex;align-items:center;gap:.55rem;font-size:.9rem;font-weight:650;color:#302442;border-radius:2rem;box-shadow:0 3px 12px #39225312;min-height:44px;padding:0 1rem}
.preview-button svg {color:var(--purple)}
.preview-button:hover {color:var(--purple);box-shadow:0 3px 16px #39225330}
@media(max-width:420px){
  .switch {gap:.7rem}
  .switch button,.preview-button {font-size:.84rem}
  .preview-button {padding:0 .65rem;gap:.3rem}
}
dialog {margin:auto;background:white;color:var(--plum);width:min(46rem,95vw);border-radius:1rem;padding:clamp(.7rem,2vw,1.3rem)}
dialog::backdrop {background:#160e26a3}
.stage {height:clamp(17rem,52dvh,30rem);border-radius:1rem}
.option {min-height:44px;padding:0 1rem;border-radius:.7rem;font-weight:600}
.option[aria-pressed=true] {background:var(--lavender);color:var(--purple)}
</style>
