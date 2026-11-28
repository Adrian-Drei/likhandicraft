<script setup lang="ts">
import '@fontsource-variable/bricolage-grotesque/wght.css'

const contact = useInquiry('custom')
</script>

<template>
  <a class="skip-link" href="#main-content">Skip to content</a>
  <SiteHeader />
  <main id="main-content" tabindex="-1"><NuxtPage /></main>
  <footer class="site-footer">
    <div class="shell flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
      <NuxtLink to="/" class="wordmark">
        <img src="/likhandicraft-logo.png" alt="Likhandicraft" width="1028" height="252">
      </NuxtLink>
      <nav aria-label="Footer" class="flex flex-wrap gap-x-6 gap-y-2">
        <NuxtLink to="/#shop">Shop Products</NuxtLink>
        <NuxtLink to="/#custom-printing">Custom Printing</NuxtLink>
        <a v-if="contact.href" :href="contact.href">{{ contact.contactLabel }}</a>
      </nav>
    </div>
  </footer>
</template>
