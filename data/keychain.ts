export const fonts = [
  { id: 'pacifico', name: 'Pacifico' },
  { id: 'lobster', name: 'Lobster' },
  { id: 'fredoka', name: 'Fredoka Bold' },
  { id: 'poppins', name: 'Poppins Bold' },
  { id: 'montserrat', name: 'Montserrat Bold' },
  { id: 'goldman', name: 'Goldman Bold' },
  { id: 'bebas-neue', name: 'Bebas Neue' },
  { id: 'oswald', name: 'Oswald Bold' },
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
export const lengthRange = { min: 30, max: 100 }
export function validLength(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= lengthRange.min && value <= lengthRange.max
}
export function nameError(text: string) {
  if (!text.trim()) return 'Enter a name to preview your keychain.'
  if (text.length > maxCharacters) return 'Use up to 16 characters.'
  if (!/^[A-Za-zÀ-ÖØ-öø-ÿ0-9 .&'’-]+$/.test(text) || !/[A-Za-zÀ-ÖØ-öø-ÿ0-9]/.test(text))
    return 'Use Latin letters or numbers. Spaces, periods, apostrophes, & and hyphens are welcome.'
  return ''
}
