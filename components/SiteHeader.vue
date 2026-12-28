<script setup lang="ts">
const menuOpen = ref(false)
const route = useRoute()
const home = computed(() => route.path === '/')
const workspace = computed(()=>/^\/studio\/(name-keychain|clicker|print)\/?$/.test(route.path))
function switchProduct(event:Event) {
  const path = (event.target as HTMLSelectElement).value
  return navigateTo(path === '/studio/print' ? path + '/?product=calendar' : path + '/')
}
const sections = [
  { label: 'Shop', to: '/#shop' },
  { label: 'How it works', to: '/#how-it-works' },
  { label: 'Gallery', to: '/#gallery' },
  { label: 'FAQ', to: '/#faq' },
]
const { count, storageError } = useStudioCart()
const menuButton = ref<HTMLButtonElement>()
const links = [
  { label: 'Shop', to: '/#shop' },
  { label: 'Name Keychain', to: '/studio/name-keychain/' },
  { label: 'Clicker', to: '/studio/clicker/' },
  { label: 'Calendar', to: '/studio/print/?product=calendar' },
]
function dismissMenu() {
  if (!menuOpen.value) return
  menuOpen.value = false
  menuButton.value?.focus()
}
</script>

<template>
  <header v-if="workspace" class="work-nav">
    <NuxtLink to="/" class="studio-brand"><BrandLogo /></NuxtLink>
    <select aria-label="Switch product" :value="route.path.replace(/\/$/,'')" @change="switchProduct">
      <option value="/studio/name-keychain">Keychain</option>
      <option value="/studio/clicker">Clicker</option>
      <option value="/studio/print">Calendar</option>
      <option value="/studio">All products</option>
    </select>
    <NuxtLink class="shop-link" to="/#shop">Shop</NuxtLink>
    <NuxtLink class="bag" to="/cart/" :aria-label="'Cart ('+count+')'">
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4.5 7.5h15l1.2 13h-17zM8.5 10V6a3.5 3.5 0 0 1 7 0v4"/></svg>{{ count }}
    </NuxtLink>
  </header>
  <header v-else class="site-header" :class="{ storefront: home }" @keydown.esc="dismissMenu">
    <div class="shell header-inner">
      <NuxtLink to="/" class="wordmark" @click="menuOpen = false">
        <BrandLogo />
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
        <NuxtLink v-if="!home" to="/studio/" class="text-purple-800 font-bold" @click="menuOpen = false">Create Your Own</NuxtLink>
        <NuxtLink v-for="link in home ? sections : links" :key="link.to" :to="link.to" @click="menuOpen = false">{{ link.label }}</NuxtLink>
        <NuxtLink v-if="!home" to="/cart/" class="text-purple-800" @click="menuOpen = false">Cart ({{ count }})</NuxtLink>
        <NuxtLink v-else class="min-[1001px]:hidden" to="/studio/" @click="menuOpen = false">Open studio</NuxtLink>
      </nav>
      <div v-if="home" class="actions">
        <NuxtLink class="bag" to="/cart/" :aria-label="'Cart (' + count + ')'" @click="menuOpen = false">
          <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
            <path d="M4.5 7.5h15l1.2 13h-17z" stroke-linejoin="round"/><path d="M8.5 10V6a3.5 3.5 0 0 1 7 0v4"/>
          </svg>
          <span v-if="count">{{ count }}</span>
        </NuxtLink>
        <NuxtLink class="launch" to="/studio/">Open studio <span aria-hidden="true">↗</span></NuxtLink>
      </div>
    </div>
  </header>
  <p v-if="storageError" class="shell text-red-800" role="status">{{ storageError }}</p>
</template>

<style scoped>
.storefront { border-bottom: 1px solid #eeebf2; color: #211b2b }
.storefront .wordmark { width: clamp(9rem, 16vw, 11.5rem) }
.storefront .primary-nav { font-size: .94rem; font-weight: 550; column-gap: clamp(1rem,2.4vw,2.15rem) }
.actions,.bag,.launch { display:flex; align-items:center }
.actions { margin-left:auto; gap: 1rem }
.bag { min-width:44px; min-height:44px; justify-content:center; gap:4px }
.bag:hover {color:var(--purple)}
.launch {display:none; min-height:44px; padding:0 1.1rem; border:1px solid #ded6ee; color:#5925af; font-size:.92rem; font-weight:650; gap:10px; border-radius:10px}
.launch:hover {background:#f6f1ff}
.storefront .menu-toggle {order:3}
@media(min-width:1001px) {
  .storefront .header-inner { min-height:5.25rem }
  .actions {margin-left:0}
  .launch {display:flex}
}
</style>
