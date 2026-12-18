<script setup lang="ts">
const menuOpen = ref(false)
const { count, storageError } = useStudioCart()
const menuButton = ref<HTMLButtonElement>()
const links = [
  { label: 'Shop', to: '/#shop' },
  { label: 'Weddings & Events', to: '/#weddings-events' },
  { label: 'Custom Printing', to: '/#custom-printing' },
]
function dismissMenu() {
  if (!menuOpen.value) return
  menuOpen.value = false
  menuButton.value?.focus()
}
</script>

<template>
  <header class="site-header" @keydown.esc="dismissMenu">
    <div class="shell header-inner">
      <NuxtLink to="/" class="wordmark" @click="menuOpen = false">
        <img src="/likhandicraft-logo.png" alt="Likhandicraft" width="1028" height="252">
      </NuxtLink>
      <button
        ref="menuButton"
        type="button"
        class="menu-toggle"
        :aria-expanded="menuOpen"
        aria-controls="primary-nav"
        @click="menuOpen = !menuOpen"
      >{{ menuOpen ? 'Close' : 'Menu' }}</button>
      <nav id="primary-nav" aria-label="Main" class="primary-nav" :class="{ 'is-open': menuOpen }">
        <NuxtLink to="/studio/" class="text-purple-800 font-bold" @click="menuOpen = false">Create Your Own</NuxtLink>
        <NuxtLink v-for="link in links" :key="link.to" :to="link.to" @click="menuOpen = false">{{ link.label }}</NuxtLink>
        <NuxtLink to="/cart/" class="text-purple-800" @click="menuOpen = false">Cart ({{ count }})</NuxtLink>
      </nav>
    </div>
  </header>
  <p v-if="storageError" class="shell text-red-800" role="status">{{ storageError }}</p>
</template>
