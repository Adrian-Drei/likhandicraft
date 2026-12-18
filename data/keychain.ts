import face0 from '@fontsource/pacifico/files/pacifico-latin-400-normal.woff?url'
import face1 from '@fontsource/lobster/files/lobster-latin-400-normal.woff?url'
import face2 from '@fontsource/fredoka/files/fredoka-latin-700-normal.woff?url'
import face3 from '@fontsource/poppins/files/poppins-latin-700-normal.woff?url'
import face4 from '@fontsource/montserrat/files/montserrat-latin-700-normal.woff?url'
import face5 from '@fontsource/goldman/files/goldman-latin-700-normal.woff?url'
import face6 from '@fontsource/bebas-neue/files/bebas-neue-latin-400-normal.woff?url'
import face7 from '@fontsource/oswald/files/oswald-latin-700-normal.woff?url'

export const fonts = [
  { id: 'pacifico', name: 'Pacifico', url: face0 },
  { id: 'lobster', name: 'Lobster', url: face1 },
  { id: 'fredoka', name: 'Fredoka Bold', url: face2 },
  { id: 'poppins', name: 'Poppins Bold', url: face3 },
  { id: 'montserrat', name: 'Montserrat Bold', url: face4 },
  { id: 'goldman', name: 'Goldman Bold', url: face5 },
  { id: 'bebas-neue', name: 'Bebas Neue', url: face6 },
  { id: 'oswald', name: 'Oswald Bold', url: face7 },
] as const

export const attachments = [
  { name: 'Split ring', extra: 0 },
  { name: 'Ball chain', extra: 10 },
  { name: 'No hardware', extra: 0 },
] as const

export interface Design {
  text: string
  font: typeof fonts[number]['id']
  ink: string
  attachment: typeof attachments[number]['name']
  quantity: number
}

export const maxCharacters = 16
export function nameError(text: string) {
  if (!text.trim()) return 'Enter a name to preview your keychain.'
  if (text.length > maxCharacters) return 'Use up to 16 characters.'
  if (!/^[A-Za-zÀ-ÖØ-öø-ÿ0-9 .&'’-]+$/.test(text) || !/[A-Za-zÀ-ÖØ-öø-ÿ0-9]/.test(text))
    return 'Use Latin letters or numbers. Spaces, periods, apostrophes, & and hyphens are welcome.'
  return ''
}
