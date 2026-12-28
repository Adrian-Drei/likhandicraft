import { isConfig, validation } from '~/data/commerce'
import { initialPreview, type PreviewConfig, type StudioProduct } from '~/data/studio'

// The URL fragment stays in the browser. Never include cart IDs, inactive keys or customer details.
export function encodeDesign(config: PreviewConfig) {
  const { design, board, color } = config
  const fields = design
    ? [design.text, design.font, design.ink, design.attachment, config.targetLength, design.quantity]
    : [board!.rows, board!.columns, board!.loop, board!.quantity,
        board!.keys.slice(0, board!.rows * board!.columns).map(k => [
          k.color, k.mode, k.ink, k.accent, k.font, k.mode === 'Text' ? k.text : '', k.motif,
        ])]
  const bytes = new TextEncoder().encode(JSON.stringify([1, config.product, color, fields]))
  return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/, '')
}

export function decodeDesign(item: StudioProduct, token: string): PreviewConfig | undefined {
  if (!/^[a-zA-Z0-9_-]{1,2048}$/.test(token)) return
  try {
    const bytes = Uint8Array.from(atob(token.replaceAll('-','+').replaceAll('_','/')), c=>c.charCodeAt(0))
    const [version, product, color, fields] = JSON.parse(new TextDecoder().decode(bytes))
    if (version !== 1 || product !== item.id || !Array.isArray(fields)) return
    const config = initialPreview(item)
    config.color = color
    if (config.design) {
      const [text, font, ink, attachment, length, quantity] = fields
      config.design = { text, font, ink, attachment, quantity }
      config.targetLength = length
    } else if (config.board) {
      const [rows, columns, loop, quantity, keys] = fields
      if (!Array.isArray(keys) || keys.length > 9 || keys.length !== rows * columns) return
      Object.assign(config.board, { rows, columns, loop, quantity })
      keys.forEach(([color, mode, ink, accent, font, text, motif], index) => {
        config.board!.keys[index] = { color, mode, ink, accent, font, text, motif }
      })
    }
    if (isConfig(config) && !validation(config)) return config
  } catch { return }
}
