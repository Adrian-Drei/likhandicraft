import { products } from './data/products'

export default defineNuxtConfig({
  modules: ['@nuxtjs/tailwindcss'],
  tailwindcss: { cssPath: '~/assets/css/main.css' },
  runtimeConfig: { public: { inquiryDestination: '' } },
  nitro: {
    prerender: {
      routes: ['/', ...products.map(product => '/products/' + product.slug)],
      failOnError: true,
    },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'en-PH' },
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },
})
