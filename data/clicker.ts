import { colors } from './filament'
import type { Design } from './keychain'

export const layouts = [
  [1, 1], [1, 2], [1, 3], [1, 4], [1, 5],
  [2, 2], [2, 3], [2, 4], [3, 3],
] as const

// Sample millimetres only, pending measurements of the actual switches and caps.
export const hardware = {
  pitch: 20, opening: 19, wall: 1.6, floor: 1.4, plate: 1.2, socket: 14,
  cap: 18, capHeight: 10, inset: 2.5, ringRadius: 4.5, holeRadius: 2.4,
}
export function layoutSize(rows: number, columns: number) {
  const { pitch, opening, wall } = hardware
  const span = (count: number) => (count - 1) * pitch + opening + 2 * wall
  return { width: span(columns), height: span(rows) }
}

// Original paths in a 24 × 24 view box, shared by thumbnails and raised inserts.
function dot(x: number, y: number, r: number) {
  return `M${x - r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`
}
const eyes = dot(8, 11, 1.2) + dot(16, 11, 1.2)
const pad = 'M3 10H6V7H9V10H12V13H9V16H6V13H3Z'
const toes = dot(4, 9, 2.2) + dot(9, 5, 2.4) + dot(15, 5, 2.4) + dot(20, 9, 2.2)
function motif(id: string, name: string, category: string, primary: string, accent = '') {
  return { id, name, category, primary, accent, available: true, manufacturing: 'prototype', extra: 0 }
}
export const motifs = [
  motif('cat-paw', 'Cat paw', 'Animals', 'M5 18Q5 15 10 11Q12 9 14 11Q19 15 19 18Q19 22 15 21Q12 20 9 21Q5 22 5 18Z', toes),
  motif('dog-paw', 'Dog paw', 'Animals', 'M3 18Q3 15 8 14Q12 6 16 14Q21 15 21 18Q21 23 16 22Q12 21 8 22Q3 23 3 18Z', toes),
  motif('cat', 'Cat face', 'Animals', 'M2 13L3 2L9 6H15L21 2L22 13Q22 21 12 21Q2 21 2 13Z', eyes + 'M10 14H14L12 16Z'),
  motif('bear', 'Bear', 'Animals', 'M4 10C-3 6 5 -1 9 5Q12 4 15 5C19 -1 27 6 20 10C27 26 -3 26 4 10Z', eyes + dot(12, 15, 2)),
  motif('controller', 'Retro controller', 'Gaming', 'M1 17L3 8Q4 5 8 6H16Q20 5 21 8L23 17Q23 23 17 17H7Q1 23 1 17Z', pad + dot(16, 13, 1.4) + dot(19, 10, 1.4)),
  motif('dpad', 'Directional pad', 'Gaming', 'M8 2H16V8H22V16H16V22H8V16H2V8H8Z', dot(12, 12, 2.5)),
  motif('pixel', 'Pixel heart', 'Gaming', 'M2 6H5V3H10V6H14V3H19V6H22V13H19V16H16V19H14V22H10V19H8V16H5V13H2Z', 'M5 7H9V10H5Z'),
  motif('handheld', 'Pocket console', 'Gaming', 'M5 2H19V18L15 22H5Z', 'M7 4H17V11H7ZM8 14H10V16H12V18H10V20H8V18H6V16H8Z' + dot(15, 15, 1.4)),
  motif('heart', 'Heart', 'Cute', 'M12 22C-10 7 7 -3 12 6C17 -3 34 7 12 22Z'),
  motif('star', 'Star', 'Cute', 'M12 1L15 8L23 9L17 14L19 22L12 18L5 22L7 14L1 9L9 8Z'),
  motif('flower', 'Flower', 'Cute', 'M8 6C8 0 16 0 16 6C23 2 26 12 19 13C26 20 15 25 12 18C9 25 -2 20 5 13C-2 12 1 2 8 6Z', dot(12, 12, 3.2)),
  motif('cloud', 'Cloud', 'Cute', 'M6 19C0 19 0 10 5 10C6 2 17 2 18 10C24 10 24 19 18 19Z'),
  motif('smile', 'Smiley face', 'Cute', dot(12, 12, 10), eyes + 'M6 14Q12 20 18 14Q12 24 6 14Z'),
  motif('moon', 'Moon', 'Cute', 'M16 2C-2 0 0 26 18 21L22 17C10 19 7 7 16 2Z'),
]

export interface Key {
  color: string
  ink: string
  accent: string
  mode: 'Blank' | 'Text' | 'Design'
  text: string
  font: Design['font']
  motif: string
}
export function blankKey(): Key {
  return { color: colors.White, ink: colors.Pink, accent: colors.Yellow, mode: 'Blank', text: '', font: 'fredoka', motif: 'flower' }
}
export function initialClicker() {
  return {
    rows: 1, columns: 3, selected: 0, loop: true, quantity: 1,
    keys: Array.from({ length: 9 }, (_, i) => ({
      ...blankKey(), color: i === 1 ? colors.Purple : colors.White,
    })),
  }
}
export type Clicker = ReturnType<typeof initialClicker>
export function distribute(board: Clicker, word: string) {
  Array.from(word).forEach((text, index) => {
    if (index < board.rows * board.columns)
      Object.assign(board.keys[index]!, { text, mode: text === ' ' ? 'Blank' : 'Text' })
  })
}
