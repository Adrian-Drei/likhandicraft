<script setup lang="ts">

useStoreSeo({
  path: '/studio/', title: 'Create Your Own | Likhandicraft Studio',
  description: 'Explore 3D previews of personalized name keychains and mechanical clickers from Likhandicraft.',
  structuredData: [],
})
</script>

<template>
  <section class="shell py-10">
    <h1 class="text-4xl">Likhandicraft Studio</h1>
    <p class="mt-3 mb-7">Choose a product to explore in 3D. Prices are sample estimates.</p>
    <StudioCatalog />
  </section>
</template>
