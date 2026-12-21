import { isConfig, validation } from '~/data/commerce'
import type { PreviewConfig } from '~/data/studio'
import { previousColors } from '~/data/filament'

export interface CartLine {
  id: string
  config: PreviewConfig
  snapshot: string
}
export interface StudioState {
  drafts: Record<string, PreviewConfig>
  cart: CartLine[]
}
export const emptyState = (): StudioState => ({ drafts: {}, cart: [] })
export const copyConfig = (config: PreviewConfig): PreviewConfig => JSON.parse(JSON.stringify(config))
const storageKey = 'likhandicraft.studio.v1'

export function loadStudio(storage: Storage) {
  const state = emptyState()
  const raw = storage.getItem(storageKey)
  if (!raw) return state
  // Replace retired preview swatches only in color fields. Keep text and other options intact.
  const saved = JSON.parse(raw, (key, value) => {
    if (['color', 'ink', 'accent'].includes(key) && typeof value === 'string' && Object.hasOwn(previousColors, value))
      return previousColors[value]
    return value
  }) as StudioState
  for (const line of saved.cart) {
    if (!line || typeof line.id !== 'string' || !/^line-[a-z0-9-]+$/.test(line.id) ||
      !isConfig(line.config) || validation(line.config) || state.cart.some(l => l.id === line.id)) continue
    const snapshot = typeof line.snapshot === 'string' && /^data:image\/(webp|png);base64,/.test(line.snapshot) ? line.snapshot : ''
    state.cart.push({ id: line.id, config: line.config, snapshot })
  }
  for (const [id, draft] of Object.entries(saved.drafts)) {
    if (isConfig(draft) && (id === draft.product ||
      state.cart.some(line => line.id === id && line.config.product === draft.product))) state.drafts[id] = draft
  }
  return state
}

export function saveStudio(storage: Storage, state: StudioState) {
  try {
    storage.setItem(storageKey, JSON.stringify(state))
  } catch {
    // Keep the complete editable configurations even if thumbnail storage is full.
    storage.setItem(storageKey, JSON.stringify(state, (key, value) => key === 'snapshot' ? '' : value))
  }
}

export function commitDraft(state: StudioState, id: string, snapshot: string) {
  const config = state.drafts[id]
  if (!config || !isConfig(config) || validation(config)) return false
  const index = state.cart.findIndex(line => line.id === id)
  if (index < 0 && id !== config.product) return false
  const line = {
    id: index < 0 ? 'line-' + crypto.getRandomValues(new Uint32Array(4)).join('-') : id,
    config: copyConfig(config), snapshot,
  }
  if (index < 0) state.cart.push(line)
  else state.cart[index] = line
  delete state.drafts[id]
  return true
}
