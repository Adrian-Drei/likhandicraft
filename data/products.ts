export const filters = ['All Products', 'Clickers', 'Weddings', 'Gifts', 'Business'] as const
export type Category = typeof filters[number]
export type InquiryType = 'product' | 'couple' | 'wedding' | 'custom'

export interface StoreImage {
  src: string
  alt: string
  width: number
  height: number
}

interface Product {
  slug: string
  name: string
  categories: Exclude<Category, 'All Products'>[]
  images: [StoreImage, ...StoreImage[]]
  description: string
  seoDescription: string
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
    images: [{ src: '/images/couple.jpg', width: 525, height: 261, alt: 'A couple’s reference photo beside their miniature figures together on one keyring' }],
    description: 'Turn your favorite couple photo into a mini 3D keepsake.',
    seoDescription: 'Turn a favorite couple photo into a personalized 3D printed keychain. Choose the pose, outfits, and colors for your miniature keepsake.',
    options: ['Outfits and colors', 'Pose', 'Small details from your reference photo'],
    inquiryType: 'couple',
    featured: true,
  },
  {
    slug: 'clicker-keychain',
    name: 'Clicker Keychain',
    categories: ['Clickers', 'Gifts'],
    images: [{ src: '/images/clicker.jpg', width: 319, height: 150, alt: 'Lavender single-key clicker with a clear base and silver keyring' }],
    description: 'A pocket-sized mechanical clicker you can clip onto your keys or bag.',
    seoDescription: 'Personalize a pocket-sized mechanical clicker keychain for your keys or bag. Choose the keycap and base colors from Likhandicraft.',
    options: ['Keycap color', 'Base color'],
    inquiryType: 'product',
  },
  {
    slug: 'mini-keyboard-clicker',
    name: 'Mini Keyboard Clicker',
    categories: ['Clickers', 'Gifts'],
    images: [{ src: '/images/keyboard.jpg', width: 320, height: 150, alt: 'Three lavender mechanical keys on a clear keychain base' }],
    description: 'Three mechanical keys in a compact keychain for a satisfying click on the go.',
    seoDescription: 'Customize a mini keyboard keychain with three mechanical clickers. Pick a mix of keycap colors and a matching or contrasting base.',
    options: ['Keycap color combination', 'Base color'],
    inquiryType: 'product',
  },
  {
    slug: 'wedding-favor-keychain',
    name: 'Wedding Favor Keychain',
    categories: ['Weddings'],
    images: [{ src: '/images/favor.jpg', width: 319, height: 150, alt: 'Ivory round wedding favor keychain with raised initials and a leaf wreath' }],
    description: 'A personalized keepsake for guests, with raised initials and a decorative border.',
    seoDescription: 'Personalize 3D printed wedding favor keychains with raised initials, your wedding colors, and a decorative border. Request a bulk quote.',
    options: ['Initials or short text', 'Border style', 'Colors'],
    inquiryType: 'wedding',
  },
  {
    slug: 'guest-name-place-card',
    name: 'Guest Name Place Card',
    categories: ['Weddings'],
    images: [{ src: '/images/place.jpg', width: 319, height: 135, alt: 'White tent-style place card with Isabella in raised script' }],
    description: 'A freestanding place card with raised lettering that guests can take home.',
    seoDescription: 'Preview 3D printed guest name place cards for weddings and events. Choose the lettering style and colors, then request a bulk quote.',
    options: ['Guest names', 'Lettering style', 'Base and lettering colors'],
    inquiryType: 'wedding',
  },
  {
    slug: 'personalized-bag-tag',
    name: 'Personalized Bag Tag',
    categories: ['Gifts'],
    images: [{ src: '/images/tag.jpg', width: 320, height: 135, alt: 'Lavender bag tag with a matching loop and the raised name Miguel' }],
    description: 'A raised-letter name tag to make a backpack, tote, or luggage easy to spot.',
    seoDescription: 'Make a backpack, tote, or suitcase easy to spot with a custom 3D printed bag tag. Choose a name, colors, and a decorative motif.',
    options: ['Name or short text', 'Colors', 'Decorative motif'],
    inquiryType: 'product',
  },
  {
    slug: 'custom-qr-code-stand',
    name: 'Custom QR Code Stand',
    categories: ['Business'],
    images: [{ src: '/images/qr.jpg', width: 319, height: 135, alt: 'Purple freestanding plaque with a sample QR code and leaf details' }],
    description: 'A countertop display for your menu, social profile, or other customer link.',
    seoDescription: 'Customize a 3D printed QR code stand for your menu or business link. Choose your destination URL, colors, and decorative details.',
    options: ['Destination URL', 'Color combination', 'Decorative details'],
    inquiryType: 'product',
  },
]
