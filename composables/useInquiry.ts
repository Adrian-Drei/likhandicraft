export function useInquiry() {
  const configured = useRuntimeConfig().public.inquiryDestination
  const subject = 'Name keychains and mechanical clickers'
  const message = 'Hi Likhandicraft! I have a question about your name keychains and mechanical clickers.'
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

  return { href, contactLabel }
}
