import { BUSINESS_CONTACT } from './business-contact'
import { localizeAddons, parseAddons, type AddonGroupView } from './addons/contract'
/**
 * Mock/fallback data layer. Product shapes here (`Product`) are the contract
 * `lib/woocommerce` maps real WooCommerce REST data into — this file's
 * `products` array is also the fallback used when NEXT_PUBLIC_USE_MOCK_DATA
 * is set or the WooCommerce API is unreachable.
 *
 * Cache strategy when live:
 *   - Product listings: ISR 60s
 *   - Product details:  ISR 30s
 *   - Cart:             no-store
 */

export interface Product {
  id: string
  slug: string
  name: string
  price: number
  options: string
  /** Empty when the product has no photo in WooCommerce — 9 currently don't. */
  image: string
  /** Listing photos, in the same order as the product's WooCommerce gallery. */
  gallery?: ProductImage[]
  swatches: string[]
  category: string
  /**
   * Manufacturer, from WooCommerce's `Εταιρία` (`pa_εταιρία`) product
   * attribute. `null` when the store leaves it unset. Used to keep the
   * homepage category rail to Meister's own gear.
   */
  brand: string | null
  stockStatus: StockStatus
  onSale: boolean
  /** True only when variants genuinely differ in price, so `price` is a floor. */
  priceFrom: boolean
  /**
   * WooCommerce's own product type. `'variable'` means real size/attribute
   * variants exist and must be chosen on the PDP before it's purchasable —
   * grid/carousel cards route those to the PDP instead of adding directly.
   */
  type: 'simple' | 'variable'
}

/* ----------------------------------------------------------------
   Product detail types

   `ProductDetail extends Product` rather than widening `Product` with
   optional fields: the listing components (ProductCard, ProductCarousel,
   CategoriesSection) stay untouched and a ProductDetail remains assignable
   anywhere a Product is expected, while the PDP gets non-optional fields
   with no defensive `?.` chains.
   ---------------------------------------------------------------- */

export type StockStatus = 'instock' | 'outofstock' | 'onbackorder'

export interface ProductImage {
  src: string
  alt: string
}

export interface ProductAttribute {
  name: string
  values: string[]
  /** True when WooCommerce marks this attribute as "used for variations". */
  isVariationAxis: boolean
}

export interface ProductVariant {
  id: string
  price: number
  regularPrice: number
  onSale: boolean
  stockStatus: StockStatus
  image: string | null
  /** e.g. `{ "Μέγεθος": "L" }`. Empty when the WP variation data is incomplete. */
  attributes: Record<string, string>
  /** Can't be sent with BOX NOW (`no-box-now` shipping class, own or inherited). */
  noBoxNow?: boolean
}

export interface ProductDetail extends Product {
  gallery: ProductImage[]
  descriptionHtml: string
  shortDescriptionHtml: string
  sku: string
  stockQuantity: number | null
  regularPrice: number
  salePrice: number | null
  attributes: ProductAttribute[]
  variants: ProductVariant[]
  weight: string
  dimensions: { length: string; width: string; height: string }
  /** Paid extras (`lib/addons`), already validated and localized. Display
   *  only: the cart stores ids and every price is re-resolved server-side. */
  addons?: AddonGroupView[]
  /** The product's shipping class is `no-box-now`. Variants carry their own flag. */
  noBoxNow?: boolean
}

/* ----------------------------------------------------------------
   Mock gallery

   A real WooCommerce product carries several photos, but a mock `Product`
   carries exactly one — and ProductGallery only draws its tile grid at two
   or more images. A one-image mock gallery therefore hides the entire
   tile-selection UI from anyone browsing on the fallback data, which is
   every visitor to the deployed site while the store is local-only.

   So the mock re-frames its single Unsplash shot into several crops. They
   are the same photograph, not different angles — this exists to exercise
   the gallery layout, not to look like real product photography.
   ---------------------------------------------------------------- */

/** imgix params Unsplash honours; each yields a visibly different framing. */
const MOCK_GALLERY_FRAMINGS: readonly { params: string; label: string }[] = [
  { params: 'fit=crop&crop=entropy', label: 'main view' },
  { params: 'fit=crop&crop=left', label: 'left detail' },
  { params: 'fit=crop&crop=right', label: 'right detail' },
  { params: 'fit=crop&crop=top', label: 'top detail' },
  { params: 'flip=h', label: 'reverse view' },
]

const MOCK_GALLERY_SIZE = 'w=800&h=800&q=80'

/**
 * Non-Unsplash images (the local `/images/...` category art) come back as a
 * single-entry gallery: the query params would be inert on them, so five
 * identical tiles would be worse than one honest image.
 */
function buildMockGallery(image: string, productName: string): ProductImage[] {
  if (!image) return []

  if (!image.includes('images.unsplash.com')) {
    return [{ src: image, alt: productName }]
  }

  const [baseUrl] = image.split('?')

  return MOCK_GALLERY_FRAMINGS.map(({ params, label }) => ({
    src: `${baseUrl}?${MOCK_GALLERY_SIZE}&${params}`,
    alt: `${productName} — ${label}`,
  }))
}

/**
 * Widens a mock `Product` into a `ProductDetail` so every mock slug still
 * has a working PDP when WooCommerce is unreachable. `options` on the mock
 * products is a "S / M / L"-style string, which becomes a single display-only
 * attribute for simple products, or selectable variants for variable fixtures.
 */
/**
 * Sample add-ons for one mock wetsuit, so browser tests can exercise the
 * add-on selector and cart without WooCommerce. Written as the raw meta JSON
 * and run through the real parser, like a WooCommerce product would be.
 */
const MOCK_ADDONS_JSON: Record<string, string> = {
  '4': JSON.stringify({
    version: 1,
    groups: [
      { id: 'camo', type: 'single', name: { en: 'Camo pattern', el: 'Μοτίβο παραλλαγής' }, options: [
        { id: 'split', name: { en: 'Split camo pattern', el: 'Μερικό μοτίβο παραλλαγής' }, price: '30.00' },
        { id: 'full', name: { en: 'Full camo pattern', el: 'Πλήρες μοτίβο παραλλαγής' }, price: '40.00' },
      ] },
      { id: 'extras', type: 'multi', name: { en: 'Extras', el: 'Επιπλέον' }, options: [
        { id: 'knee-pads', name: { en: 'Knee pads', el: 'Επιγονατίδες' }, price: '25.00' },
        { id: 'velcro', name: { en: 'Velcro', el: 'Velcro' }, price: '20.00' },
      ] },
    ],
  }),
}

export function mockAddons(productId: string, locale: string = 'en'): AddonGroupView[] {
  const raw = MOCK_ADDONS_JSON[productId]
  return raw ? localizeAddons(parseAddons(raw), locale) : []
}

export function toMockProductDetail(product: Product, locale: string = 'en'): ProductDetail {
  const sizeValues = product.options
    .split('/')
    .map((value) => value.trim())
    .filter(Boolean)

  return {
    ...product,
    gallery: buildMockGallery(product.image, product.name),
    descriptionHtml: `<p>${product.name} — premium diving equipment, hand-picked by the Meister team. Live product details are unavailable right now, so this is placeholder copy.</p>`,
    shortDescriptionHtml: '',
    sku: product.id.toUpperCase(),
    stockQuantity: null,
    // `product` already carries stockStatus, onSale and priceFrom via the
    // spread above — re-stating them here would silently discard the seeded
    // out-of-stock, backorder and sale states.
    regularPrice: product.price,
    salePrice: null,
    attributes:
      sizeValues.length > 0
        ? [{ name: 'Options', values: sizeValues, isVariationAxis: product.type === 'variable' }]
        : [],
    variants: product.type === 'variable' ? sizeValues.map((value, index) => ({
      id: `${product.id}${index + 1}`,
      price: product.price,
      regularPrice: product.price,
      onSale: product.onSale,
      stockStatus: product.stockStatus,
      image: null,
      attributes: { Options: value },
    })) : [],
    weight: '',
    dimensions: { length: '', width: '', height: '' },
    addons: mockAddons(product.id, locale),
  }
}

/* ----------------------------------------------------------------
   Static PDP copy — storefront design data, same as categoryDetails
   ---------------------------------------------------------------- */

export interface TrustItem {
  readonly id: string
  readonly title: string
  readonly detail: string
  /** Optional link, e.g. `tel:` for the support line. */
  readonly href?: string
}

/** Verified published shop support line (dive-meister.com). */
export const SUPPORT_PHONE = BUSINESS_CONTACT.displayTelephone

export const trustItems: readonly TrustItem[] = [
  {
    id: 'shipping',
    title: 'FAST DELIVERY',
    detail: 'Courier delivery or free pickup in-store',
  },
  {
    id: 'returns',
    title: '14-DAY RETURNS',
    detail: 'Changed your mind? Send it back, no questions',
  },
  {
    id: 'secure',
    title: 'SECURE CHECKOUT',
    detail: 'Encrypted payment, your card details stay private',
  },
  {
    id: 'help',
    title: 'NEED HELP?',
    detail: SUPPORT_PHONE,
    href: `tel:${SUPPORT_PHONE.replace(/\s/g, '')}`,
  },
]

export const shippingReturnsCopy = [
  {
    headline: 'Delivery',
    body: 'In-stock orders are dispatched within 1 working day. Courier delivery in Greece costs €3 up to 4 kg (+€1.50 for each started kg above that) and usually takes 1–3 working days, or 2–5 to the islands. BOX NOW lockers (€3) and free store pickup are also available, and we ship to Cyprus. The exact charge is shown at checkout; see the Shipping page for details.',
  },
  {
    headline: 'Returns',
    body: 'You can withdraw from your purchase within 14 days of receiving it, without giving a reason, and you may try items on as you would in a shop. Tell us by email or phone, then send the items back; you pay the return postage and we refund you, including the original standard delivery charge, within 14 days. Made-to-measure and custom items are excluded. Faulty items are covered by the 2-year legal guarantee. See the Returns page for details.',
  },
  {
    headline: 'Not sure about sizing?',
    body: `Call us on ${SUPPORT_PHONE}. We dive this gear ourselves and would rather spend five minutes on the phone than have you send something back.`,
  },
] as const

/**
 * Homepage FAQ copy. Storefront content, not backend data. Kept deliberately
 * short: the four questions that most often stall a purchase (fit, returns,
 * shipping, brand trust).
 */
export const homepageFaqs = [
  {
    q: 'Will it fit, and what if it does not?',
    a: 'Every wetsuit and fin page has a size chart. A wetsuit should feel snug with no gaps at the neck, wrists or ankles. For fin foot pockets, order your normal shoe size, or one size up if you dive with socks. Not sure which size to pick? Email us at info@dive-meister.com before you order, because we dive this gear ourselves. If it still is not right, you can return it within 14 days of receiving it.',
  },
  {
    q: 'What is your return and exchange policy?',
    a: 'You can withdraw from your purchase within 14 days of receiving it, without giving a reason, and try items on as you would in a shop. Tell us at info@dive-meister.com, then send the items back; you pay the return postage, and we refund you, including the original standard delivery charge, within 14 days. For a different size, return the item and place a new order. Made-to-measure and custom items are excluded. If an item arrives faulty or we sent the wrong one, the 2-year legal guarantee applies and we cover the return shipping.',
  },
  {
    q: 'How much is shipping and how fast will it arrive?',
    a: 'In-stock orders are dispatched within 1 working day. Courier delivery in Greece costs €3 up to 4 kg (+€1.50 for each started kg above that) and usually takes 1–3 working days, or 2–5 to the islands. BOX NOW lockers cost €3, store pickup in Egaleo is free, and we also ship to Cyprus. The exact charge is shown at checkout before you pay.',
  },
  {
    q: 'Who makes this gear, and is it genuine?',
    a: 'Meister designs and makes its own fins, blades, wetsuits and much of the equipment you see here, built and tested by freedivers and spearos. We also stock select gear from trusted brands such as Mares, C4 and Pathos where they do it best. Everything on the site is genuine and officially sourced, shipped from our store in Egaleo, Athens.',
  },
] as const

export interface Testimonial {
  id: string
  name: string
  rating: number
  quote: string
  /** Link to the original public review, so visitors can verify it is genuine. */
  reviewUrl: string
}

export interface AccordionItem {
  readonly headline: string
  readonly body: string
}

export interface CategoryDetail {
  readonly id: string
  readonly slug: string
  readonly name: string
  readonly label: string
  readonly tagline: string
  readonly marqueeText: string
  readonly image: string
  readonly accordionItems: readonly AccordionItem[]
}

/**
 * Formats a price number to a Greek-locale EUR string, e.g. 249 → "249,00 €".
 * Note the trailing symbol, the comma decimal separator, and the U+00A0
 * non-breaking space before "€" — never string-split the result, and give
 * every price element `whitespace-nowrap` so it can't break mid-value.
 */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat('el-GR', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
  }).format(price)
}

/**
 * Everything a mock product declares by hand. The three merchandising flags
 * are optional here and defaulted below, so a seed only mentions one when it
 * deliberately differs — which keeps the list readable and means adding a
 * fourth flag later doesn't mean touching all sixteen entries.
 */
type MockProductSeed = Omit<
  Product,
  'brand' | 'stockStatus' | 'onSale' | 'priceFrom' | 'type'
> &
  Partial<Pick<Product, 'brand' | 'stockStatus' | 'onSale' | 'priceFrom' | 'type'>>

/**
 * A handful of seeds carry non-default states on purpose. The deployed stable
 * link runs on mock data, so without them the out-of-stock, backorder, sale
 * and "From" treatments would be invisible to anyone reviewing the site.
 */
const productSeeds: MockProductSeed[] = [
  // --- FINS ---
  {
    id: '1',
    slug: 'carbon-blade-fins',
    name: 'Carbon Blade Freediving Fins',
    price: 349,
    options: 'S / M / L / XL',
    image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=600&q=80',
    swatches: ['#969696', '#E8510C', '#FF0000'],
    category: 'fins',
    priceFrom: true,
  },
  {
    id: '7',
    slug: 'fiberglass-fins',
    name: 'Fiberglass Freediving Fins',
    price: 219,
    options: 'S / M / L / XL',
    image: 'https://images.unsplash.com/photo-1682687220742-aba13b6e50ba?w=600&q=80',
    swatches: ['#969696', '#4A5568'],
    category: 'fins',
  },
  {
    id: '8',
    slug: 'training-fins',
    name: 'Pool Training Fins',
    price: 129,
    options: 'S / M / L',
    image: 'https://images.unsplash.com/photo-1504753793650-d4a2b783c15e?w=600&q=80',
    swatches: ['#1B1B18', '#E8510C'],
    category: 'fins',
    stockStatus: 'outofstock',
  },
  {
    id: '9',
    slug: 'carbon-pro-fins',
    name: 'Carbon Pro Competition Fins',
    price: 489,
    options: 'M / L / XL',
    image: 'https://images.unsplash.com/photo-1583119022894-919a68a3d0e3?w=600&q=80',
    swatches: ['#1B1B18', '#969696', '#FF0000'],
    category: 'fins',
    onSale: true,
    priceFrom: true,
  },
  // --- SUITS ---
  {
    id: '4',
    slug: 'wetsuit-3mm',
    name: 'Camouflage Wetsuit 3mm',
    price: 289,
    options: 'XS / S / M / L',
    image: 'https://images.unsplash.com/photo-1537519883498-f7e6d8df3ef6?w=600&q=80',
    swatches: ['#969696', '#4A5568'],
    category: 'suits',
  },
  {
    id: '10',
    slug: 'wetsuit-5mm',
    name: 'Open Cell Wetsuit 5mm',
    price: 389,
    options: 'S / M / L / XL',
    image: 'https://images.unsplash.com/photo-1601024445121-e5b82f020549?w=600&q=80',
    swatches: ['#1B1B18', '#4A5568'],
    category: 'suits',
    stockStatus: 'onbackorder',
    priceFrom: true,
  },
  {
    id: '11',
    slug: 'rashguard',
    name: 'UV Protection Rashguard',
    price: 69,
    options: 'XS / S / M / L / XL',
    image: 'https://images.unsplash.com/photo-1564415637254-92c66292cd64?w=600&q=80',
    swatches: ['#1B1B18', '#969696', '#E8510C'],
    category: 'suits',
  },
  {
    id: '12',
    slug: 'hood-3mm',
    type: 'variable',
    name: 'Neoprene Hood 3mm',
    price: 49,
    options: 'S / M / L',
    image: 'https://images.unsplash.com/photo-1682695796954-bad0d0f59ff1?w=600&q=80',
    swatches: ['#1B1B18'],
    category: 'suits',
  },
  // --- ACCESSORIES ---
  {
    id: '2',
    slug: 'roller-speargun-90cm',
    name: 'Roller Speargun 90cm',
    price: 529,
    options: '90cm / 110cm',
    image: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=600&q=80',
    swatches: ['#969696', '#1B1B18'],
    category: 'accessories',
    // Third-party gear — stands in for the non-Meister brands the real store
    // stocks, so the "Meister made" rail filter is visible in mock mode too.
    brand: 'Pathos',
  },
  {
    id: '3',
    slug: 'low-volume-mask',
    name: 'Low-Volume Freediving Mask',
    price: 119,
    options: 'Clear / Dark',
    image: 'https://images.unsplash.com/photo-1512101176959-07636cac869c?w=600&q=80',
    swatches: ['#969696', '#1B1B18', '#E8510C'],
    category: 'accessories',
  },
  {
    id: '5',
    slug: 'weight-belt',
    name: 'Rubber Weight Belt',
    price: 69,
    options: 'Standard / Long',
    image: 'https://images.unsplash.com/photo-1530870110042-98b2cb110834?w=600&q=80',
    swatches: ['#1B1B18', '#969696'],
    category: 'accessories',
  },
  {
    id: '6',
    slug: 'dive-knife',
    name: 'Titanium Dive Knife',
    price: 89,
    options: 'Left / Right hand',
    image: 'https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=600&q=80',
    swatches: ['#969696', '#E8510C'],
    category: 'accessories',
  },
  // --- MERCH ---
  {
    id: '13',
    slug: 'meister-tee',
    name: 'Meister Logo Tee',
    price: 39,
    options: 'S / M / L / XL',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80',
    swatches: ['#1B1B18', '#969696'],
    category: 'merch',
  },
  {
    id: '14',
    slug: 'meister-hoodie',
    name: 'Meister Heavyweight Hoodie',
    price: 79,
    options: 'S / M / L / XL',
    image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&q=80',
    swatches: ['#1B1B18', '#4A5568'],
    category: 'merch',
  },
  {
    id: '15',
    slug: 'meister-cap',
    name: 'Meister Dive Cap',
    price: 29,
    options: 'One Size',
    // Deliberately empty — stands in for the 9 live products WooCommerce has
    // no photo for, so the placeholder tile is visible in mock mode too.
    image: '',
    swatches: ['#1B1B18', '#969696', '#E8510C'],
    category: 'merch',
  },
  {
    id: '16',
    slug: 'meister-drybag',
    name: 'Meister Dry Bag 20L',
    price: 49,
    options: '20L / 40L',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80',
    swatches: ['#1B1B18', '#E8510C'],
    category: 'merch',
  },
]

/** Seeds spread last so an explicit flag always wins over its default. */
export const products: Product[] = productSeeds.map((seed) => ({
  brand: 'Meister',
  stockStatus: 'instock',
  onSale: false,
  priceFrom: false,
  type: 'simple',
  gallery: buildMockGallery(seed.image, seed.name),
  ...seed,
}))

export const categoryDetails: readonly CategoryDetail[] = [
  {
    id: 'cd1',
    slug: 'fins',
    name: 'FINS',
    label: '01 — DIVING FINS',
    tagline: 'Built for the Water. Shaped by Obsession.',
    marqueeText: 'Meister Carbon Diving Fins',
    image: '/images/diving-fins-category-image.jpg',
    accordionItems: [
      {
        headline: 'The Meister Approach',
        body: 'Every fin Meister makes begins the same way — with a question. How does the ocean actually move? How does a body respond under pressure? The answers live in the blade, the rail, the angle of the foot pocket. Not theory. Years of it.',
      },
      {
        headline: 'Carbon That Earns Its Place',
        body: "We don't add carbon fiber to say we use carbon fiber. Each layer is placed with intent — angle, thickness, sequence — to deliver a return of energy that feels less like equipment and more like instinct.",
      },
      {
        headline: 'The Foot Pocket Is Not an Afterthought',
        body: 'Most manufacturers design the blade and fit the pocket around it. We do the opposite. Where your foot meets the fin is where power is either transferred or lost. Ours loses nothing.',
      },
    ],
  },
  {
    id: 'cd2',
    slug: 'suits',
    name: 'SUITS',
    label: '02 — DIVING SUITS',
    tagline: 'Second Skin. First Choice.',
    marqueeText: 'Meister Diving Suits',
    image: '/images/diving-suits-category-image.jpg',
    accordionItems: [
      {
        headline: 'Designed to Disappear',
        body: "A suit that fits right disappears. You stop thinking about warmth, about drag, about the seam across your shoulder. You start thinking about depth. That's what Meister suits are made for — to get out of your way.",
      },
      {
        headline: 'Precision Cuts. No Compromise on Movement.',
        body: "The ocean demands full range — every stroke, every turn, every ascent. Our suits are patterned around movement first, then sealed for protection. The result is a suit that moves before you ask it to.",
      },
      {
        headline: 'Warmth You Can Trust at Depth',
        body: "Cold water doesn't negotiate. Our neoprene is selected for thermal consistency, not just thickness — because how a suit performs at 5 meters means nothing if it fails at 25.",
      },
    ],
  },
  {
    id: 'cd3',
    slug: 'accessories',
    name: 'ACCESSORIES',
    label: '03 — ACCESSORIES',
    tagline: 'The Details That Make a Difference.',
    marqueeText: 'Accessories',
    image: '/images/accessories-category-image.jpg',
    accordionItems: [
      {
        headline: 'The Things That Decide a Dive',
        body: "A mask strap that doesn't slip. A bag that drains completely. A glove that doesn't cost you feel. These aren't small things — they're the things that quietly decide how a dive goes. Meister accessories exist because we've had enough bad ones.",
      },
      {
        headline: 'Designed Around Real Dives',
        body: "Not photoshoots. Not spec sheets. The accessories we make came out of conversations with people who dive seriously — in cold water, on long boats, before early mornings. Everything here has a reason.",
      },
    ],
  },
  {
    id: 'cd4',
    slug: 'merch',
    name: 'MERCH',
    label: '04 — MERCH',
    tagline: 'Wear It Like You Mean It.',
    marqueeText: 'Meister Merch',
    image: '/images/meister-merch-category-image.png',
    accordionItems: [
      {
        headline: 'For the Salt-Stained',
        body: "This isn't branded sportswear. It's for the people who come home salt-stained and already thinking about the next one. Cut clean, made to last, and quiet enough that only the right people recognize it.",
      },
      {
        headline: "Craft Doesn't Clock Out",
        body: 'The same care that goes into our fins goes into the fabric we put our name on. Because if it carries the Meister mark, it has to be worth wearing.',
      },
    ],
  },
]

export const testimonials: Testimonial[] = [
  {
    id: 't1',
    name: 'Mattheos Kakaris',
    rating: 5,
    quote:
      'Excellent service and expertise in spearfishing. The advice helped me immensely in achieving better results. The products are of exceptional quality and very competitively priced.',
    reviewUrl: 'https://share.google/OcBdLod9GIPpsYfCp',
  },
  {
    id: 't2',
    name: 'Filip Andzelm',
    rating: 5,
    quote:
      'I am now embarking on my spearfishing adventure and the guys have stood by me in everything I needed and guided me in the right choice of gear. Great people, very good prices, great variety for every budget. Well done, that is all I can say.',
    reviewUrl: 'https://share.google/SgqUl4afisDRcQnTV',
  },
  {
    id: 't3',
    name: 'Nondas Despotidis',
    rating: 5,
    quote:
      'Excellent shop of its kind, very kind and experienced staff, I highly recommend it.',
    reviewUrl: 'https://share.google/6bnzgV86gKSDd9fTr',
  },
]
