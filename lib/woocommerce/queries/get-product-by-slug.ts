import { wcFetch } from '../client'
import type { WcImage, WcProduct, WcProductAttribute } from './get-products'

/** Detail-endpoint attributes are the listing shape plus a `position`. */
export interface WcAttribute extends WcProductAttribute {
  position?: number
}

export interface WcDimensions {
  length: string
  width: string
  height: string
}

/** The fields the listing type omits, only fetched on the detail route. */
export interface WcProductDetail extends WcProduct {
  description: string
  short_description: string
  sku: string
  regular_price: string
  sale_price: string
  on_sale: boolean
  stock_status: string
  stock_quantity: number | null
  attributes: WcAttribute[]
  weight: string
  dimensions: WcDimensions
  /** Shipping class slug ('' when none). `no-box-now` rules out BOX NOW. */
  shipping_class?: string
}

export interface WcVariationAttribute {
  id: number
  name: string
  option: string
}

export interface WcVariation {
  /** Required for strict published agent reads; legacy buyer fixtures may omit it. */
  status?: string
  id: number
  price: string
  regular_price: string
  sale_price: string
  on_sale: boolean
  stock_status: string
  image?: WcImage
  attributes: WcVariationAttribute[]
  /** '' or the parent's class when the variation is "Same as parent". */
  /** Boxed size; WooCommerce reports the parent's when the variation has none. */
  dimensions?: WcDimensions
  shipping_class?: string
}

/** ISR window for product details — matches the strategy noted in mock-data.ts. */
const DETAIL_REVALIDATE = 30

/**
 * WooCommerce can't fetch by slug on `/products/{id}`, so this filters the
 * collection endpoint instead and takes the single match.
 *
 * Returns `null` when no published product has that slug — callers must
 * treat that as a genuine 404, not as a transient failure.
 */
export async function fetchProductBySlug(
  slug: string,
): Promise<WcProductDetail | null> {
  const results = await wcFetch<WcProductDetail[]>(
    '/products',
    { slug, status: 'publish', per_page: '1' },
    {
      revalidate: DETAIL_REVALIDATE,
      // Percent-encoded because Next ships cache tags to the CDN in the
      // `x-next-cache-tags` HTTP header, and header values are ASCII-only.
      // A raw Greek slug throws ERR_INVALID_CHAR and 500s the page — on
      // Vercel only, since `next start` never sets that header locally.
      tags: ['products', `product:${encodeURIComponent(slug)}`],
    },
  )

  return results[0] ?? null
}

/** Only called for `type === 'variable'` products. */
export async function fetchVariations(
  productId: number,
  { fresh = false, publishedOnly = false }: { fresh?: boolean; publishedOnly?: boolean } = {},
): Promise<WcVariation[]> {
  const variants = await wcFetch<WcVariation[]>(
    `/products/${productId}/variations`,
    { per_page: '100', ...(publishedOnly && { status: 'publish' }) },
    {
      revalidate: fresh ? 0 : DETAIL_REVALIDATE,
      ...(fresh ? {} : { tags: ['products', `product:${productId}`, `product:${productId}:variations`] }),
    },
  )
  return publishedOnly ? variants.filter(variant => variant.status === 'publish') : variants
}
