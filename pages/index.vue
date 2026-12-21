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
  <section class="showcase">
    <div class="shell showcase-inner">
      <div>
        <span class="kicker">✦ &nbsp; Custom 3D prints</span>
        <h1>Make it <span>yours.</span></h1>
        <p>Pick your colors, add a name or decorate each key. See your design in 3D before you order.</p>
        <a class="button button-primary" href="#shop">Start designing <span aria-hidden="true">↓</span></a>
      </div>
      <div class="samples" aria-hidden="true">
        <svg viewBox="0 0 600 400" fill="none">
          <path d="M44 100Q78 112 82 145Q88 112 120 100Q88 94 82 56Q76 94 44 100" fill="#ffbc35"/>
          <path d="M475 257Q504 250 508 218Q515 250 543 257Q515 265 508 295Q503 265 475 257" fill="#ff86a8"/>
          <path d="M537 205l10-20m6 34 23-9M77 318l-19 16m35-6-6 22" stroke="#8854c6" stroke-width="6" stroke-linecap="round"/>
        </svg>
        <img src="/images/name-keychain.svg#transparent" alt="">
        <img src="/images/clicker.svg#transparent" alt="">
      </div>
    </div>
  </section>
  <section id="shop" class="shell py-12">
    <h2 class="text-center text-3xl sm:text-4xl mb-8">Choose your product</h2>
    <StudioCatalog />
    <p class="sample-note text-center">Prices are estimates. We review each design before production.</p>
  </section>
</template>

<style scoped>
.showcase { background: linear-gradient(115deg, #fff2f6, #f2e7ff 55%, #e3efff); }
.showcase-inner { display: grid; grid-template-columns: 46% 54%; align-items: center; padding-block: clamp(2rem, 4vw, 4rem); }
.kicker { font-size: .8rem; text-transform: uppercase; letter-spacing: .12em; font-weight: 750; color: var(--purple); }
h1 { font-size: clamp(3rem, 6.4vw, 5.4rem); margin-top: .8rem; letter-spacing: -.055em; }
h1 span { color: var(--purple); }
p { margin: 1rem 0 1.6rem; max-width: 25rem; font-size: 1.125rem; line-height: 1.55; }
.samples { position: relative; aspect-ratio: 3/2; }
.samples img { position: absolute; width: 86%; right: 0; top: -1%; }
.samples img + img { left: 0; top: 48%; }
@media (max-width: 740px) {
  .showcase-inner { grid-template-columns: 1fr; text-align: center; gap: 1rem; }
  .samples { width: min(100%, 26rem); margin: auto; }
  p { margin: .8rem auto 1.2rem; font-size: 1rem; }
}
</style>
