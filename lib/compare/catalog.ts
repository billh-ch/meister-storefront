import { wcFetch } from '@/lib/woocommerce/client'
import type { CompareProduct, MeasurementUnits } from './model'
import { mapCompareProduct } from './map-product'
import type { WcProductDetail } from '@/lib/woocommerce/queries/get-product-by-slug'
import { products as mockProducts, toMockProductDetail } from '@/lib/mock-data'

export async function fetchCompareCatalog(ids: string[], locale: string = 'en'): Promise<{ products: CompareProduct[]; units: MeasurementUnits }> {
  if (process.env.NEXT_PUBLIC_USE_MOCK_DATA === 'true') return {
    products: mockProducts.filter(product => ids.includes(product.id)).map(product => {
      const detail = toMockProductDetail(product)
      return { ...detail, attributes: detail.attributes.map(attribute => ({ ...attribute, key: `custom:${attribute.name.trim().toLowerCase()}` })) }
    }), units: {},
  }
  const raw = await wcFetch<WcProductDetail[]>('/products', { include: ids.join(','), status: 'publish', per_page: '4' }, { revalidate: 30, tags: ['products'] })
  const products = raw.filter(product => product.status === 'publish').map(product => mapCompareProduct(product, locale))
  // Weight/dimensions are shipping data (see lib/compare/model.ts), so no unit lookup.
  const units: MeasurementUnits = {}
  return { products, units }
}
