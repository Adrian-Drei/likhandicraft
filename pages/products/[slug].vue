<script setup lang="ts">
import { products } from '~/data/products'
import { productPath, siteName, siteUrl } from '~/data/site'

const route = useRoute()
const product = products.find(item => item.slug === route.params.slug)
if (!product) throw createError({ statusCode: 404, statusMessage: 'Product not found', fatal: true })

const path = productPath(product.slug)
const primaryImage = product.images[0]
const structuredData: Record<string, unknown>[] = [{
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Shop Products', item: siteUrl + '/#shop' },
    { '@type': 'ListItem', position: 2, name: product.name, item: siteUrl + path },
  ],
}]

if (product.pricePhp !== undefined) {
  structuredData.push({
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.images.map(photo => siteUrl + photo.src),
    brand: { '@type': 'Brand', name: siteName },
    offers: { '@type': 'Offer', url: siteUrl + path, price: product.pricePhp, priceCurrency: 'PHP' },
  })
}

useStoreSeo({
  title: product.name + ' | ' + siteName,
  description: product.seoDescription,
  path,
  image: primaryImage.width >= 600 && primaryImage.height >= 315 ? primaryImage : undefined,
  structuredData,
})
const pesos = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' })
</script>

<template>
  <div v-if="product" class="shell product-page">
    <nav aria-label="Breadcrumb" class="breadcrumb"><NuxtLink to="/#shop">Shop Products</NuxtLink><span aria-hidden="true"> / </span><span aria-current="page">{{ product.name }}</span></nav>
    <div class="product-detail">
      <figure>
        <img v-for="(photo, index) in product.images" :key="photo.src" :src="photo.src" :alt="photo.alt"
          :width="photo.width" :height="photo.height" :loading="index === 0 ? 'eager' : 'lazy'"
          :fetchpriority="index === 0 ? 'high' : undefined">
        <figcaption class="sample-note">Sample imagery for illustration.</figcaption>
      </figure>
      <div>
        <h1>{{ product.name }}</h1>
        <p class="product-description">{{ product.description }}</p>
        <p v-if="product.pricePhp !== undefined" class="price">{{ pesos.format(product.pricePhp) }}</p>
        <h2>Customization options</h2>
        <ul>
          <li v-for="option in product.options" :key="option">{{ option }}</li>
        </ul>
        <p v-if="product.inquiryType === 'couple'" class="order-note">You can send your reference photo in the inquiry conversation.</p>
        <p v-if="product.inquiryType === 'wedding'" class="order-note">Include your event date, quantity, and preferred colors in your inquiry.</p>
        <InquiryAction :type="product.inquiryType" :product="product.name" />
      </div>
    </div>
  </div>
</template>
