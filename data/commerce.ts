import { layouts, motifs } from './clicker'
import { attachments, fonts, maxCharacters, nameError, validLength } from './keychain'
import { studioProducts, type PreviewConfig } from './studio'
import { filament } from './filament'
import { housingPrice, rates } from './rates'

export const productFor = (config: PreviewConfig) => studioProducts.find(p => p.id === config.product)!
export const colorName = (hex: string) => filament.find(f => f.color === hex)?.name ?? 'Unavailable'
export const fontName = (id: string) => fonts.find(f => f.id === id)?.name ?? 'Unavailable'
export const quantity = (config: PreviewConfig) => config.board?.quantity ?? config.design!.quantity
export const validQuantity = (n: number) => Number.isInteger(n) && n >= 1 && n <= 99

// Slot IDs stay stable across layout changes and duplication. Only visible slots are ordered.
export function activeKeys({ board }: PreviewConfig) {
  if (!board) return []
  return board.keys.slice(0, board.rows * board.columns).map((key, i) => ({
    ...key, id: 'key-' + (i + 1), row: Math.floor(i / board.columns) + 1, column: i % board.columns + 1,
  }))
}

export function orderConfig(config: PreviewConfig) {
  if (!config.board) return config
  return { ...config, board: { ...config.board, keys: activeKeys(config) } }
}

function colors(config: PreviewConfig) {
  const used = new Set([config.color])
  if (config.design) used.add(config.design.ink)
  for (const key of activeKeys(config)) {
    used.add(key.color)
    if (key.mode !== 'Blank') used.add(key.ink)
    if (key.mode === 'Design' && motifs.find(m => m.id === key.motif)?.accent) used.add(key.accent)
  }
  return used
}

export function validation(config: PreviewConfig) {
  if (!validQuantity(quantity(config))) return 'Enter a quantity from 1 to 99.'
  if (config.design && nameError(config.design.text)) return nameError(config.design.text)
  if (config.design && !validLength(config.targetLength)) return 'Choose a length from 30 to 100 mm.'
  for (const [i, key] of activeKeys(config).entries()) {
    if (key.mode === 'Text' && (nameError(key.text) || key.text.length > 3))
      return 'Enter valid text on key ' + (i + 1) + ' or choose Blank.'
    if (key.mode === 'Design' && !motifs.some(m => m.id === key.motif && m.available))
      return 'Choose an available design on key ' + (i + 1) + '.'
  }
  for (const color of colors(config))
    if (!filament.some(f => f.color === color && f.available)) return 'Replace unavailable filament colors.'
  return ''
}

// Drafts can have unfinished inputs. Reject malformed or incompatible data before rendering.
export function isConfig(value: unknown): value is PreviewConfig {
  const c = value as PreviewConfig
  if (!c || c.version !== 1 || !studioProducts.some(p => p.id === c.product)) return false
  const hasColor = (v: string) => filament.some(f => f.color === v)
  const hasFont = (v: string) => fonts.some(f => f.id === v)
  const input = (v: unknown) => v === '' || typeof v === 'number'
  if (!hasColor(c.color) || c.depthMm !== productFor(c).dimensions.depth) return false
  const { board: b, design: d } = c
  if (c.product === 'name-keychain') return !b && !!d && validLength(c.targetLength) &&
    typeof d.text === 'string' && d.text.length <= maxCharacters && hasColor(d.ink) && hasFont(d.font) &&
    attachments.some(a => a.name === d.attachment) && input(d.quantity)
  return !d && !!b && layouts.some(([r, col]) => b.rows === r && b.columns === col) &&
    Number.isInteger(b.selected) && b.selected >= 0 && b.selected < b.rows * b.columns &&
    typeof b.loop === 'boolean' && input(b.quantity) && Array.isArray(b.keys) && b.keys.length === 9 &&
    b.keys.every(k => k && hasColor(k.color) && hasColor(k.ink) && hasColor(k.accent) &&
      ['Blank', 'Text', 'Design'].includes(k.mode) && hasFont(k.font) && typeof k.text === 'string' &&
      k.text.length <= 3 && motifs.some(m => m.id === k.motif))
}

export function quote(config: PreviewConfig) {
  const lines: { label: string, amount: number }[] = []
  function add(label: string, amount: number) {
    if (amount) lines.push({ label, amount })
  }
  const { board, design } = config
  if (board) {
    const keys = activeKeys(config)
    add(`${board.rows} × ${board.columns} housing`, housingPrice(board.rows))
    add(`Keycaps × ${keys.length}`, rates.cap * keys.length)
    add(`Mechanical switches × ${keys.length}`, rates.mechanicalSwitch * keys.length)
    if (board.loop) add('Keyring loop', rates.loop)
    for (const [i, key] of keys.entries()) {
      if (key.mode === 'Text') add('Lettering on key ' + (i + 1), rates.lettering)
      if (key.mode === 'Design') {
        const motif = motifs.find(m => m.id === key.motif)!
        add(motif.name + ' on key ' + (i + 1), motif.extra)
      }
    }
  } else if (design) {
    add('Name keychain', rates.keychain)
    add(design.attachment, attachments.find(a => a.name === design.attachment)!.extra)
  }
  const used = colors(config)
  for (const f of filament) if (used.has(f.color)) add(f.name + ' filament', f.extra)
  const unit = lines.reduce((sum, line) => sum + line.amount, 0)
  const count = quantity(config)
  const gross = validQuantity(count) ? unit * count : 0
  const discount = count >= rates.volume.minimum ? Math.round(gross * rates.volume.percent) / 100 : 0
  return { lines, unit, count, discount, subtotal: gross - discount }
}
