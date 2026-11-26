import { siteName, siteUrl, socialImage } from '~/data/site'
import type { StoreImage } from '~/data/products'

interface StoreSeo {
  title: string
  description: string
  path: string
  image?: StoreImage
  structuredData: Record<string, unknown>[]
}

export function useStoreSeo({ title, description, path, image = socialImage, structuredData }: StoreSeo) {
  const canonical = siteUrl + path
  const preview = siteUrl + image.src
  useSeoMeta({
    title, description,
    robots: 'index, follow, max-image-preview:large',
    ogTitle: title, ogDescription: description, ogType: 'website', ogLocale: 'en_PH',
    ogSiteName: siteName, ogUrl: canonical, ogImage: preview, ogImageAlt: image.alt,
    ogImageWidth: image.width, ogImageHeight: image.height,
    twitterCard: 'summary_large_image', twitterTitle: title, twitterDescription: description,
    twitterImage: preview, twitterImageAlt: image.alt,
  })
  useHead({
    link: [{ rel: 'canonical', href: canonical }],
    script: [{
      key: 'storefront-structured-data',
      type: 'application/ld+json',
      textContent: JSON.stringify({ '@context': 'https://schema.org', '@graph': structuredData }).replaceAll('<', '\\u003c'),
    }],
  })
}
