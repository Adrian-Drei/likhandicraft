import { storefrontPaths } from './data/site'

export default defineNuxtConfig({
  modules: ['@nuxtjs/tailwindcss'],
  tailwindcss: { cssPath: '~/assets/css/main.css' },
  runtimeConfig: {
    adminPassword: '', ordersRedisUrl: '', ordersRedisToken: '',
    public: { inquiryDestination: '' },
  },
  routeRules: {
    '/products/clicker-keychain': { redirect: '/studio/clicker/' },
    '/products/mini-keyboard-clicker': { redirect: '/studio/clicker/' },
    '/admin/**': { headers: { 'cache-control': 'private, no-store' } },
    '/api/**': { headers: { 'cache-control': 'private, no-store' } },
  },
  vite: { server: { fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.data/**'] } } },
  nitro: {
    prerender: {
      routes: [...storefrontPaths, '/studio/review/', '/cart/', '/checkout/', '/robots.txt', '/sitemap.xml'],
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
