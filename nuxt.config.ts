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
      link: [{ rel: 'icon', type: 'image/png', sizes: '64x64', href: '/favicon.png' }],
    },
  },
})
