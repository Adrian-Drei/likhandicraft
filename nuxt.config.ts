import { mkdir, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { storefrontPaths } from './data/site'

export default defineNuxtConfig({
  css: ['~/assets/css/customizer.css'],
  modules: ['@nuxtjs/tailwindcss', (_, nuxt) => {
    if (!nuxt.options.dev) return
    nuxt.hook('build:before', async () => {
      // Vite can warm up before Nitro writes the development manifest.
      const file = nuxt.options.alias['#app-manifest']
      if (!file?.endsWith('.json')) return
      await mkdir(dirname(file), { recursive: true })
      try {
        await writeFile(file, JSON.stringify({ id: nuxt.options.buildId, timestamp: Date.now(), prerendered: [] }), { flag: 'wx' })
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error
      }
    })
  }],
  tailwindcss: { cssPath: '~/assets/css/main.css' },
  runtimeConfig: {
    ordersApi: 'http://127.0.0.1:8000', ordersServiceKey: '',
    public: { inquiryDestination: '' },
  },
  routeRules: {
    '/products/clicker-keychain': { redirect: '/studio/clicker/' },
    '/products/mini-keyboard-clicker': { redirect: '/studio/clicker/' },
    '/admin/**': { headers: { 'cache-control': 'private, no-store' } },
    '/api/**': { headers: { 'cache-control': 'private, no-store' } },
  },
  ignore: ['backend/**'],
  vite: { server: { fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.data/**', '**/backend/**', '**/server/assets/**'] } } },
  nitro: {
    prerender: {
      // The saved studio URL resolves by product query on each request.
      ignore: ['/studio/print/'],
      routes: [...storefrontPaths, '/studio/review/', '/cart/', '/checkout/', '/robots.txt', '/sitemap.xml'],
      failOnError: true,
    },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'en-PH' },
      link: [{ rel: 'icon', type: 'image/svg+xml', sizes: 'any', href: '/likhandicraft-icon.svg' }],
    },
  },
})
