<script setup lang="ts">
import { filters, products, type Category } from '~/data/products'
import { studioFor, studioPath } from '~/data/studio'
import { productPath, siteName, siteUrl } from '~/data/site'

useStoreSeo({
  title: 'Custom 3D Printing in the Philippines | ' + siteName,
  description: 'Browse Filipino-made 3D printed keychains, wedding favors, personalized gifts, and business displays. Inquire about a custom print from Likhandicraft.',
  path: '/',
  structuredData: [
    { '@type': 'WebSite', '@id': siteUrl + '/#website', name: siteName, url: siteUrl + '/', inLanguage: 'en-PH', publisher: { '@id': siteUrl + '/#organization' } },
    { '@type': 'Organization', '@id': siteUrl + '/#organization', name: siteName, url: siteUrl + '/' },
  ],
})

const selected = ref<Category>('All Products')
const visible = computed(() => products.filter(product => selected.value === 'All Products' || product.categories.some(category => category === selected.value)))
const featured = computed(() => visible.value.find(product => product.featured))
const catalog = computed(() => visible.value.filter(product => !product.featured))
const pesos = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' })
</script>

<template>
  <section class="hero" aria-labelledby="hero-title">
    <img class="hero-photo" src="/images/hero.jpg" alt="Lavender clicker and bag tag beside a white printed place card" width="569" height="428" fetchpriority="high">
    <div class="shell hero-inner">
      <h1 id="hero-title">Your ideas,<br> printed in 3D.</h1>
      <p>Custom 3D printing in the Philippines for everyday items, meaningful events, and one-of-a-kind gifts.</p>
      <div class="hero-actions">
        <a href="#shop" class="button button-primary">Shop Products</a>
        <InquiryAction type="custom" outline />
      </div>
    </div>
  </section>

  <section id="shop" class="shell shop-section" aria-labelledby="shop-title">
    <h2 id="shop-title">Shop Products</h2>
    <div class="filters" role="group" aria-label="Filter products">
      <button v-for="filter in filters" :key="filter" type="button" :aria-pressed="selected === filter" @click="selected = filter">{{ filter }}</button>
    </div>
    <p class="sr-only" role="status">{{ visible.length }} products shown</p>
    <article v-if="featured" class="feature">
      <NuxtLink :to="productPath(featured.slug)" :aria-label="'View ' + featured.name" class="feature-photo">
        <img :src="featured.images[0].src" :alt="featured.images[0].alt" :width="featured.images[0].width" :height="featured.images[0].height">
      </NuxtLink>
      <div class="feature-copy">
        <h3><NuxtLink :to="productPath(featured.slug)">{{ featured.name }}</NuxtLink></h3>
        <p>{{ featured.description }}</p>
        <p v-if="featured.pricePhp !== undefined">{{ pesos.format(featured.pricePhp) }}</p>
        <InquiryAction :type="featured.inquiryType" :product="featured.name" />
      </div>
    </article>
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <article v-for="product in catalog" :key="product.slug" class="product-card flex flex-col">
        <NuxtLink :to="productPath(product.slug)">
          <img :src="product.images[0].src" :alt="product.images[0].alt" :width="product.images[0].width" :height="product.images[0].height" loading="lazy">
          <div class="card-copy">
            <h3>{{ product.name }}</h3>
            <p v-if="product.pricePhp !== undefined">{{ pesos.format(product.pricePhp) }}</p>
            <span class="detail-link">View Details <span aria-hidden="true">›</span></span>
          </div>
        </NuxtLink>
        <div v-if="studioFor(product.slug)" class="px-4 pb-4">
          <NuxtLink class="detail-link" :to="studioPath(studioFor(product.slug)!)">Create Your Own →</NuxtLink>
        </div>
      </article>
    </div>
    <p class="sample-note">Sample imagery for illustration.</p>
  </section>

  <div class="shell service-grid">
    <section id="weddings-events" class="service" aria-labelledby="weddings-title">
      <img src="/images/weddings.jpg" alt="Wedding place card and monogram favor on lavender fabric" width="229" height="178" loading="lazy">
      <div class="service-copy">
        <h2 id="weddings-title">Weddings &amp; Events</h2>
        <p>Personalized 3D prints for weddings, parties, and special celebrations. Share your event date, quantity, and preferred colors.</p>
        <InquiryAction type="wedding" />
      </div>
    </section>
    <section id="custom-printing" class="service" aria-labelledby="custom-title">
      <img src="/images/custom.jpg" alt="Lavender printed gears and an open lattice cube" width="249" height="178" loading="lazy">
      <div class="service-copy">
        <h2 id="custom-title">Custom Printing</h2>
        <p>Tell us the item, approximate dimensions, quantity, and target date. You can send a sketch, photo, or 3D file in the conversation.</p>
        <InquiryAction type="custom" />
      </div>
    </section>
  </div>
</template>
