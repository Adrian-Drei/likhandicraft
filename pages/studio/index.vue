<script setup lang="ts">

useStoreSeo({
  path: '/studio/', title: 'Create Your Own | Likhandicraft Studio',
  description: 'Explore 3D previews of personalized name keychains and mechanical clickers from Likhandicraft.',
  structuredData: [],
})
</script>

<template>
  <section class="shell py-10">
    <h1 class="text-4xl">Choose your product</h1>
    <p class="mt-3 mb-7">Customize in 3D and see your estimated price as you go.</p>
    <StudioCatalog />
    <NuxtLink class="detail-link mt-6 inline-block" to="/studio/print/?product=calendar">Calendar stand and ring settings</NuxtLink>
  </section>
</template>
