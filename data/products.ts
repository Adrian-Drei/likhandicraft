export const filters = ['All Products', 'Clickers', 'Weddings', 'Gifts', 'Business'] as const
export type Category = typeof filters[number]
export type InquiryType = 'product' | 'couple' | 'wedding' | 'custom'

interface Product {
  slug: string
  name: string
  categories: Exclude<Category, 'All Products'>[]
  images: { src: string; alt: string }[]
  description: string
  options: string[]
  inquiryType: InquiryType
  featured?: boolean
  pricePhp?: number
}

export const products: Product[] = [
  {
    slug: 'custom-3d-couple-keychain',
    name: 'Custom 3D Couple Keychain',
    categories: ['Gifts'],
    images: [{ src: '/images/couple.jpg', alt: 'A couple’s reference photo beside their miniature figures together on one keyring' }],
    description: 'Turn your favorite couple photo into a mini 3D keepsake.',
    options: ['Outfits and colors', 'Pose', 'Small details from your reference photo'],
    inquiryType: 'couple',
    featured: true,
  },
  {
    slug: 'clicker-keychain',
    name: 'Clicker Keychain',
    categories: ['Clickers', 'Gifts'],
    images: [{ src: '/images/clicker.jpg', alt: 'Lavender single-key clicker with a clear base and silver keyring' }],
    description: 'A pocket-sized mechanical clicker you can clip onto your keys or bag.',
    options: ['Keycap color', 'Base color'],
    inquiryType: 'product',
  },
  {
    slug: 'mini-keyboard-clicker',
    name: 'Mini Keyboard Clicker',
    categories: ['Clickers', 'Gifts'],
    images: [{ src: '/images/keyboard.jpg', alt: 'Three lavender mechanical keys on a clear keychain base' }],
    description: 'Three mechanical keys in a compact keychain for a satisfying click on the go.',
    options: ['Keycap color combination', 'Base color'],
    inquiryType: 'product',
  },
  {
    slug: 'wedding-favor-keychain',
    name: 'Wedding Favor Keychain',
    categories: ['Weddings'],
    images: [{ src: '/images/favor.jpg', alt: 'Ivory round wedding favor keychain with raised initials and a leaf wreath' }],
    description: 'A personalized keepsake for guests, with raised initials and a decorative border.',
    options: ['Initials or short text', 'Border style', 'Colors'],
    inquiryType: 'wedding',
  },
  {
    slug: 'guest-name-place-card',
    name: 'Guest Name Place Card',
    categories: ['Weddings'],
    images: [{ src: '/images/place.jpg', alt: 'White tent-style place card with Isabella in raised script' }],
    description: 'A freestanding place card with raised lettering that guests can take home.',
    options: ['Guest names', 'Lettering style', 'Base and lettering colors'],
    inquiryType: 'wedding',
  },
  {
    slug: 'personalized-bag-tag',
    name: 'Personalized Bag Tag',
    categories: ['Gifts'],
    images: [{ src: '/images/tag.jpg', alt: 'Lavender bag tag with a matching loop and the raised name Miguel' }],
    description: 'A raised-letter name tag to make a backpack, tote, or luggage easy to spot.',
    options: ['Name or short text', 'Colors', 'Decorative motif'],
    inquiryType: 'product',
  },
  {
    slug: 'custom-qr-code-stand',
    name: 'Custom QR Code Stand',
    categories: ['Business'],
    images: [{ src: '/images/qr.jpg', alt: 'Purple freestanding plaque with a sample QR code and leaf details' }],
    description: 'A countertop display for your menu, social profile, or other customer link.',
    options: ['Destination URL', 'Color combination', 'Decorative details'],
    inquiryType: 'product',
  },
]
