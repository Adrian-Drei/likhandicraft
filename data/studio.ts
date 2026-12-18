import { products } from './products'

// Sample dimensions in mm and indicative PHP amounts only.
export const studioProducts = [
  {
    id: 'name-keychain', name: 'Personalized Name Keychain',
    description: 'Raised white script on a keychain shaped around the name Samantha.',
    catalog: ['personalized-bag-tag'], estimate: 99,
    dimensions: { width: 62, height: 15.8, depth: 3 },
  },
  {
    id: 'clicker', name: 'Custom Mechanical Clicker',
    description: 'A pocket-sized mechanical clicker with three contrasting keycaps.',
    catalog: ['mini-keyboard-clicker', 'clicker-keychain'], estimate: 199,
    dimensions: { width: 62, height: 24, depth: 9 },
  },
] as const

export type StudioProduct = typeof studioProducts[number]
export const studioPath = (item: StudioProduct) => '/studio/' + item.id
export const studioFor = (slug: string) =>
  studioProducts.find(item => item.catalog.some(source => source === slug))
export const sampleImage = (item: StudioProduct) =>
  products.find(product => product.slug === item.catalog[0])!.images[0]!

export const finishes = [
  { name: 'Lavender', color: '#9b6dce' },
  { name: 'Ocean', color: '#397c97' },
  { name: 'Rose', color: '#d56783' },
  { name: 'Sage', color: '#58957c' },
] as const
export interface PreviewConfig {
  product: StudioProduct['id']
  color: string
  depthMm: number
}
export function initialPreview(item: StudioProduct): PreviewConfig {
  return { product: item.id, color: finishes[0].color, depthMm: item.dimensions.depth }
}
