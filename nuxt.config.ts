import { storefrontPaths } from './data/site'

export default defineNuxtConfig({
  modules: ['@nuxtjs/tailwindcss'],
  tailwindcss: { cssPath: '~/assets/css/main.css' },
  runtimeConfig: { public: { inquiryDestination: '' } },
  nitro: {
    prerender: {
      routes: [...storefrontPaths, '/robots.txt', '/sitemap.xml'],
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
