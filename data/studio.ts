import { colors } from './filament'
import type { Design } from './keychain'
import { initialClicker, layoutSize, type Clicker } from './clicker'
import { layoutPrice, rates } from './rates'

// Sample dimensions in mm and indicative PHP amounts only.
export const studioProducts = [
  {
    id: 'name-keychain', name: 'Personalized Name Keychain',
    description: 'Choose your lettering and colors. The backing follows the shape of your name.',
    image: { src: '/images/name-keychain.svg', alt: 'Purple Samantha keychain with raised white lettering', width: 800, height: 380 },
    estimate: rates.keychain,
    dimensions: { width: 68, height: 26, depth: 3 },
  },
  {
    id: 'clicker', name: 'Custom Mechanical Clicker',
    description: 'Choose a layout, then select a key in the preview or grid to customize it.',
    image: { src: '/images/clicker.svg', alt: 'Three pastel keycaps in a purple clicker housing', width: 800, height: 380 },
    estimate: layoutPrice(1, 1),
    dimensions: { ...layoutSize(1, 3), depth: 12 },
  },
] as const

export type StudioProduct = typeof studioProducts[number]
export const studioPath = (item: StudioProduct) => '/studio/' + item.id + '/'
export const sampleImage = (item: StudioProduct) => item.image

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
    version: 1, product: item.id, color: colors.Purple, depthMm: item.dimensions.depth,
    targetLength: item.id === 'name-keychain' ? item.dimensions.width : undefined,
    board: item.id === 'clicker' ? initialClicker() : undefined,
    design: item.id === 'name-keychain' ? {
      text: 'Samantha', font: 'pacifico', ink: colors.White, quantity: 1, attachment: 'Split ring',
    } : undefined,
  }
}
