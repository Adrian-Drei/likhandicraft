<script setup lang="ts">
import { siteName, siteUrl } from '~/data/site'

useStoreSeo({
  title: 'Personalized Name Keychains and Mechanical Clickers | ' + siteName,
  description: 'Design a personalized name keychain or mechanical clicker in 3D. Choose colors, fonts and keycaps, then submit your design for review.',
  path: '/',
  structuredData: [
    { '@type': 'WebSite', '@id': siteUrl + '/#website', name: siteName, url: siteUrl + '/', inLanguage: 'en-PH', publisher: { '@id': siteUrl + '/#organization' } },
    { '@type': 'Organization', '@id': siteUrl + '/#organization', name: siteName, url: siteUrl + '/' },
  ],
})

</script>

<template>
  <section id="shop" class="shell py-12">
    <div class="text-center mb-8">
      <h1 class="text-4xl sm:text-5xl">Make it yours</h1>
      <p class="mt-4">Personalize a name keychain or mechanical clicker and preview it in 3D.</p>
    </div>
    <StudioCatalog />
    <p class="sample-note text-center">Prices are estimates. We review each design before production.</p>
  </section>
</template>
