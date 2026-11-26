export function useStoreSeo(title: string, description: string, path: string, image = '/images/hero.jpg', imageAlt = 'Lavender and white 3D printed gifts') {
  const canonical = 'https://likhandicraft.com' + path
  const preview = 'https://likhandicraft.com' + image
  useSeoMeta({
    title, description,
    ogTitle: title, ogDescription: description, ogType: 'website',
    ogSiteName: 'Likhandicraft', ogUrl: canonical, ogImage: preview, ogImageAlt: imageAlt,
    twitterCard: 'summary_large_image', twitterTitle: title, twitterDescription: description,
    twitterImage: preview, twitterImageAlt: imageAlt,
  })
  useHead({ link: [{ rel: 'canonical', href: canonical }] })
}
