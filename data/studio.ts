import { products } from './products'
import type { Design } from './keychain'
import { initialClicker, layoutSize, type Clicker } from './clicker'
import { layoutPrice, rates } from './rates'

// Sample dimensions in mm and indicative PHP amounts only.
export const studioProducts = [
  {
    id: 'name-keychain', name: 'Personalized Name Keychain',
    description: 'Choose your lettering and colors. The backing follows the shape of your name.',
    catalog: ['personalized-bag-tag'], estimate: rates.keychain,
    dimensions: { width: 68, height: 26, depth: 3 },
  },
  {
    id: 'clicker', name: 'Custom Mechanical Clicker',
    description: 'Choose a layout, then select a key in the preview or grid to customize it.',
    catalog: ['mini-keyboard-clicker', 'clicker-keychain'], estimate: layoutPrice(1, 1),
    dimensions: { ...layoutSize(1, 3), depth: 12 },
  },
] as const

export type StudioProduct = typeof studioProducts[number]
export const studioPath = (item: StudioProduct) => '/studio/' + item.id + '/'
export const studioFor = (slug: string) =>
  studioProducts.find(item => item.catalog.some(source => source === slug))
export const sampleImage = (item: StudioProduct) =>
  products.find(product => product.slug === item.catalog[0])!.images[0]!

export const filament = [
  { name: 'Lavender', color: '#9b6dce' },
  { name: 'Ocean', color: '#397c97' },
  { name: 'Rose', color: '#d56783' },
  { name: 'Sage', color: '#58957c' },
  { name: 'Cream', color: '#fff8ef' }, { name: 'Lilac', color: '#b490e4' },
  { name: 'Pink', color: '#db537b' }, { name: 'Yellow', color: '#ffd43b' },
  { name: 'Sky', color: '#91d6e7' }, { name: 'Charcoal', color: '#30293a' },
  { name: 'White', color: '#ffffff' },
].map(f => ({ ...f, material: 'PLA', available: true, extra: 0 }))
export const finishes = filament.filter(f => f.available)
export interface PreviewConfig {
  version: 1
  targetLength?: number
  product: StudioProduct['id']
  color: string
  depthMm: number
  design?: Design
  board?: Clicker
}
export function initialPreview(item: StudioProduct): PreviewConfig {
  return {
    version: 1, product: item.id, color: finishes[0]!.color, depthMm: item.dimensions.depth,
    targetLength: item.id === 'name-keychain' ? item.dimensions.width : undefined,
    board: item.id === 'clicker' ? initialClicker() : undefined,
    design: item.id === 'name-keychain' ? {
      text: 'Samantha', font: 'pacifico', ink: '#ffffff', quantity: 1, attachment: 'Split ring',
    } : undefined,
  }
}
