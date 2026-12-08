import type { Product, ProductDetail } from '@/lib/mock-data'
import { products as mockProducts, toMockProductDetail } from '@/lib/mock-data'
import type { Order } from '@/lib/orders'
import { fetchProducts } from './queries/get-products'
import { fetchProductBySlug, fetchVariations } from './queries/get-product-by-slug'
import { fetchProductById } from './queries/get-product-by-id'
import { fetchOrdersByCustomer } from './queries/get-orders-by-customer'
import { fetchWcCustomerById, type WcCustomerWithAddress } from './queries/get-customer-by-id'
import { fetchShippingRates, type StoreApiAddress } from './queries/get-shipping-rates'
import { mapProduct } from './mappers/map-product'
import { mapProductDetail } from './mappers/map-product-detail'
import { mapOrder } from './mappers/map-order'
import { shippingAmounts } from './mappers/map-shipping-rate'
import { cancelEligibility, cancelWindowMs } from '@/lib/orders/cancel'
import { asUnavailableProductPreview } from './preview-product'

const useMock = process.env.NEXT_PUBLIC_USE_MOCK_DATA === 'true'

/** Real published catalog for search engines. Never substitute outage/demo
 * products; callers return a retryable failure if the backend is unavailable. */
export async function getPublishedProducts(): Promise<Product[]> {
  if (process.env.NEXT_PUBLIC_USE_MOCK_DATA === 'true') {
    throw new Error('Demo products are not a published catalog.')
  }
  const products = await fetchProducts({ requireComplete: true })
  return products.filter(product => product.status === 'publish').map(product => mapProduct(product))
}

export async function getProducts(locale: string = 'en'): Promise<Product[]> {
  if (useMock) return mockProducts

  try {
    const wcProducts = await fetchProducts()
    return wcProducts.map(product => mapProduct(product, locale))
  } catch (error) {
    console.error('[WooCommerce] Failed to fetch products, falling back to mock data:', error)
    return mockProducts.map(asUnavailableProductPreview)
  }
}

function findMockDetail(slug: string, locale: string = 'en'): ProductDetail | null {
  const product = mockProducts.find((candidate) => candidate.slug === slug)
  return product ? toMockProductDetail(product, locale) : null
}

/** Strict public detail lookup for agent tools: never return demo/outage data. */
export async function getPublishedProductBySlug(slug: string): Promise<ProductDetail | null> {
  if (process.env.NEXT_PUBLIC_USE_MOCK_DATA === 'true') throw new Error('Public catalog is unavailable in demo mode.')
  const product = await fetchProductBySlug(slug)
  if (!product || product.status !== 'publish') return null
  const variants = product.type === 'variable' ? await fetchVariations(product.id, { publishedOnly: true }) : []
  return mapProductDetail(product, variants)
}

/**
 * The error handling here is deliberately asymmetric:
 *
 * - A `null` from WooCommerce means the product genuinely doesn't exist, so
 *   it propagates as `null` and the route renders a real 404. Falling back
 *   to mock data on a genuine miss would resurrect deleted products as
 *   phantom pages that search engines would happily index.
 * - A *thrown* error means the store is unreachable (tunnel down, bad
 *   credentials), so it falls back to mock data exactly like getProducts().
 */
export async function getProductBySlug(slug: string, locale: string = 'en'): Promise<ProductDetail | null> {
  if (useMock) return findMockDetail(slug, locale)

  try {
    const wcProduct = await fetchProductBySlug(slug)
    if (!wcProduct) return null

    const variations =
      wcProduct.type === 'variable' ? await fetchVariations(wcProduct.id) : []

    return mapProductDetail(wcProduct, variations, locale)
  } catch (error) {
    console.error(
      `[WooCommerce] Failed to fetch product "${slug}", falling back to mock data:`,
      error,
    )
    const preview = findMockDetail(slug)
    // Sample add-ons belong to demo mode only, never to an outage preview of a real product.
    return preview ? asUnavailableProductPreview({ ...preview, addons: [] }) : null
  }
}

/**
 * Fetches a single product by numeric id — used to re-resolve cart lines
 * against live price/stock. Deliberately **no mock-data fallback on a
 * thrown error**, unlike `getProducts`/`getProductBySlug` above: silently
 * repricing a real shopper's cart against fake data on a WooCommerce outage
 * is worse than the read-only browsing fallback those use. A thrown error
 * here should surface as an explicit "couldn't verify your cart" state.
 */
export async function getProductById(id: string, locale: string = 'en'): Promise<ProductDetail | null> {
  if (useMock) {
    const product = mockProducts.find((candidate) => candidate.id === id)
    return product ? toMockProductDetail(product, locale) : null
  }

  const wcProduct = await fetchProductById(id)
  if (!wcProduct) return null

  const variations =
    wcProduct.type === 'variable' ? await fetchVariations(wcProduct.id, { fresh: true }) : []

  return mapProductDetail(wcProduct, variations, locale)
}

/** No mock fallback and no mock data at all here — there's no real order
 *  history to fabricate for a mock signed-in shopper. */
export async function getOrdersByCustomer(customerId: number): Promise<Order[]> {
  if (useMock) return []

  const orders = await fetchOrdersByCustomer(customerId)
  const now = Date.now()
  const windowMs = cancelWindowMs()
  return orders.map(order => {
    const eligible = cancelEligibility(order, { customerId, now, windowMs })
    return { ...mapOrder(order), ...(eligible.ok ? { cancellableUntil: new Date(eligible.deadline).toISOString() } : {}) }
  })
}

/** No mock fallback — same reasoning as getOrdersByCustomer/getProductById:
 *  never fabricate a signed-in customer's own saved address. */
export async function getWcCustomerById(id: number): Promise<WcCustomerWithAddress | null> {
  if (useMock) return null
  return fetchWcCustomerById(id)
}

/** Customer-facing delivery choice, resolved from whatever a shop admin has
 *  actually configured in WooCommerce → Settings → Shipping — no method
 *  type is hardcoded beyond recognizing `local_pickup` for pickup-specific
 *  UI, so a courier method, a locker-network plugin (BOX NOW Delivery), or
 *  anything else an admin adds shows up automatically with its real,
 *  live-computed title/cost. */
export interface ShippingMethod {
  /** WooCommerce's own Store API `rate_id` (e.g. `flat_rate:1`,
   *  `box_now_delivery`) — used to identify the shopper's selection through
   *  the checkout form and re-validate it server-side; never itself sent to
   *  the order-creation endpoint (see `wcMethodId` for that). */
  id: string
  /** WooCommerce's method *type* (`flat_rate`, `free_shipping`,
   *  `local_pickup`, or a plugin's own slug) — this is what an order's
   *  `shipping_lines[].method_id` expects. */
  wcMethodId: string
  title: string
  /** What the customer pays for delivery, VAT included. */
  cost: number
  /** The same rate before VAT, as WooCommerce stores it (order shipping line). */
  netCost: number
  isPickup: boolean
  /** Set when this method can't be used for the cart (BOX NOW with items
   *  that don't fit a locker): the names of those items. Shown disabled. */
  blockedBy?: string[]
}

export interface ShippingCartItem {
  productId: string
  quantity: number
  /** Every variation axis the shopper picked (`ResolvedCartLine.attributes`)
   *  — empty/omitted for a simple product. */
  attributes?: Record<string, string>
}

/** Delivery and pickup fixtures for mock-data mode — there's no mock
 *  WooCommerce shipping config to read, and checkout must still render
 *  something. Never reached against the live store. */
const MOCK_SHIPPING_METHODS: ShippingMethod[] = [
  { id: 'mock:1', wcMethodId: 'flat_rate', title: 'Standard Delivery', cost: 5, netCost: 5, isPickup: false },
  { id: 'mock:pickup', wcMethodId: 'local_pickup', title: 'Store pickup', cost: 0, netCost: 0, isPickup: true },
]

/**
 * Resolves the delivery methods a shopper can actually pick, by running
 * their real cart + shipping address through WooCommerce's own Store API
 * rate calculation (`fetchShippingRates`) — so what's shown here is exactly
 * what `createCheckoutSessionAction` (`lib/checkout/actions.ts`)
 * re-validates and charges, computed the same way a native WooCommerce
 * checkout would compute it (zone matching, free-shipping eligibility, and
 * any plugin's own runtime pricing all handled by WooCommerce itself, not
 * reimplemented here).
 */
export async function getShippingMethods(
  items: ShippingCartItem[],
  address: StoreApiAddress,
): Promise<ShippingMethod[]> {
  if (useMock) return MOCK_SHIPPING_METHODS

  const rates = await fetchShippingRates(
    items.map((item) => ({
      productId: Number(item.productId),
      quantity: item.quantity,
      variationAttributes: item.attributes,
    })),
    address,
  )

  return rates.map((rate) => ({
    id: rate.rate_id,
    wcMethodId: rate.method_id,
    title: rate.name,
    ...shippingAmounts(rate),
    isPickup: rate.method_id === 'local_pickup',
  }))
}
