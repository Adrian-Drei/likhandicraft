import { products } from './products'
import { studioPath, studioProducts } from './studio'

export const siteName = 'Likhandicraft'
export const siteUrl = 'https://likhandicraft.com'
export const productPath = (slug: string) => '/products/' + encodeURIComponent(slug)
export const storefrontPaths = ['/', '/studio/', ...studioProducts.map(studioPath), ...products.map(product => productPath(product.slug))]

export const socialImage = {
  src: '/images/likhandicraft-og.jpg',
  alt: 'Likhandicraft’s “Your ideas, printed in 3D” banner with a miniature Filipino wedding couple, lavender clicker, and floral place card',
  width: 1200,
  height: 630,
}
