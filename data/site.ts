import { studioPath, studioProducts } from './studio'

export const siteName = 'Likhandicraft'
export const siteUrl = 'https://likhandicraft.com'
export const storefrontPaths = ['/', '/studio/', '/studio/print/', ...studioProducts.map(studioPath)]

export const socialImage = {
  src: '/likhandicraft-logo.png?v=ed15fcc1',
  alt: 'Likhandicraft',
  width: 480,
  height: 480,
}
