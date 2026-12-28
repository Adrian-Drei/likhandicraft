<script setup lang="ts">
defineProps<{title:string, value?:string}>()
const root = ref<HTMLDetailsElement>()
function reveal() {
  const el = root.value
  if (!el?.open) return
  const pane = el.closest('.controls')
  if (!pane) return
  const box = el.getBoundingClientRect()
  const bounds = pane.getBoundingClientRect()
  if (box.bottom > bounds.bottom || box.top < bounds.top)
    pane.scrollTop += box.top - bounds.top - 8
}
function afterClick() {
  requestAnimationFrame(reveal)
}
function expand() {
  if (root.value) root.value.open = true
  nextTick(reveal)
}
defineExpose({expand})
</script>
<template>
  <details ref="root" class="fold">
    <summary @click="afterClick"><span>{{ title }}</span><span class="selection"><slot name="sample"/>{{ value }}</span></summary>
    <div class="options"><slot/></div>
  </details>
</template>
