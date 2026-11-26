import type { InquiryType } from '~/data/products'

export function useInquiry(type: InquiryType, product?: string) {
  const configured = useRuntimeConfig().public.inquiryDestination
  const subject = product ?? (type === 'wedding' ? 'Weddings & Events' : 'Custom Printing')
  const prompts: Record<InquiryType, string[]> = {
    product: ['Quantity:', 'Customization preferences:'],
    couple: ['Quantity:', 'Customization preferences:', 'I can share my reference photo here.'],
    wedding: ['Event date:', 'Quantity:', 'Preferred colors:'],
    custom: ['Item:', 'Approximate dimensions:', 'Quantity:', 'Target date:'],
  }
  const message = ['Hi Likhandicraft! I’d like to inquire about ' + subject + '.', '', ...prompts[type]].join('\n')
  const label: Record<InquiryType, string> = {
    product: 'Inquire About This Product',
    couple: 'Inquire About a Couple Keychain',
    wedding: 'Request a Bulk Quote',
    custom: 'Request a Custom Quote',
  }

  let href: string | undefined
  let contactLabel: string | undefined
  try {
    const destination = configured.trim()
    const url = new URL(destination.replaceAll('{message}', encodeURIComponent(message)))
    if (url.protocol === 'mailto:' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(decodeURIComponent(url.pathname))) {
      url.searchParams.set('subject', 'Likhandicraft inquiry: ' + subject)
      url.searchParams.set('body', message)
      url.search = url.search.replaceAll('+', '%20')
      href = url.href
      contactLabel = 'Email Us'
    } else if (url.protocol === 'https:' && url.hostname && !url.username && !url.password) {
      href = url.href
      contactLabel = 'Message Us'
    }
  } catch {
    // Missing or invalid contact configuration leaves inquiries unavailable.
  }

  return { href, label: label[type], contactLabel }
}
