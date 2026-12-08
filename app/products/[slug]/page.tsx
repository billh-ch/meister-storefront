import { getTranslator } from '@/lib/i18n/server'
import { getLocale } from '@/lib/i18n/server'
import { localePath, translate } from '@/lib/i18n'
import type { Metadata } from 'next'
import { buildProductMetadata } from '@/lib/seo/metadata'
import { notFound } from 'next/navigation'
import Navbar from '@/components/navbar'
import Footer from '@/components/footer'
import ProductCarousel from '@/components/product-carousel'
import ProductBreadcrumbs from '@/components/product/product-breadcrumbs'
import ProductBuyBox from '@/components/product/product-buy-box'
import ProductSpecsTable from '@/components/product/product-specs-table'
import AccordionItem from '@/components/product/accordion-item'
import { getProductBySlug, getProducts } from '@/lib/woocommerce'
import { shippingReturnsCopy } from '@/lib/mock-data'
import Link from '@/components/i18n/localized-link'
import { findCategory } from '@/lib/categories'
import { canonicalProductUrl, getPublicSiteUrl } from '@/lib/seo/site'
import { buildProductStructuredData, buildBreadcrumbStructuredData, serializeStructuredData } from '@/lib/seo/structured-data'

interface ProductPageProps {
  // `params` is a Promise in Next 16 and must be awaited. The generated
  // `PageProps<'/products/[slug]'>` helper only exists once `next dev` or
  // `next typegen` has seen this route, so the shape is written out here.
  params: Promise<{ slug: string }>
}

/**
 * Rendered per request rather than ISR-cached.
 *
 * Every product in this catalogue has a Greek slug, so the route pathname
 * contains non-Latin characters once decoded. Next tags every ISR-cached
 * response with an implicit `_N_T_/{pathname}` entry (see
 * `next/dist/server/lib/implicit-tags.js`) and ships those tags to the CDN
 * in the `x-next-cache-tags` HTTP header — where non-ASCII is illegal. The
 * result is ERR_INVALID_CHAR and a 500 on every Greek-named product, on
 * Vercel only, since `next start` never sets that header.
 *
 * The data is still cached: the `revalidate` on each wcFetch keeps the
 * WooCommerce responses in the Data Cache for 30s, so this re-renders HTML
 * per request but does not re-hit the store per request.
 *
 * The durable fix is ASCII (transliterated) product slugs, which would also
 * let the full route cache come back — worth doing before launch.
 */
export const dynamic = 'force-dynamic'

/** Slugs beyond the prerendered set render on demand rather than 404ing. */
export const dynamicParams = true

/**
 * WooCommerce returns Greek slugs already percent-encoded (WordPress stores
 * them that way in `post_name`), while Next expects *decoded* param values
 * here and percent-encodes them itself when building the path. Handing the
 * encoded form straight through would double-encode it and prerender
 * `/products/%25ce%25bc…`, which no real request ever hits.
 *
 * The same decode is needed on the way *in*. Next does not decode the path
 * segment before handing it to `params`, so a request for the encoded URL
 * that ProductCard links to arrives here still encoded; passing that to the
 * WooCommerce `?slug=` filter encodes the `%` signs a second time and
 * matches nothing, 404ing every Greek-named product. Decoding is a no-op on
 * an already-decoded slug, so both URL forms resolve to the same product.
 */
function decodeSlug(slug: string): string {
  try {
    return decodeURIComponent(slug)
  } catch {
    return slug
  }
}

/**
 * Prerendering is opt-in via PRERENDER_PRODUCTS=true.
 *
 * The store currently sits behind an ngrok free-tier tunnel that regularly
 * takes ~9s per request. Prerendering 50 products means 50–100 such calls,
 * and Next aborts any page taking over 60s — so the build fails outright on
 * a slow day, taking deploys with it. Nothing is lost by skipping it:
 * `dynamicParams` is on and `revalidate` is 30s, so each product renders on
 * its first visit and is cached from then on. Only that first visitor waits.
 *
 * Set PRERENDER_PRODUCTS=true once the store is on real hosting rather than
 * a tunnel, and product pages go back to being built ahead of time.
 */
export async function generateStaticParams(): Promise<{ slug: string }[]> {
  if (process.env.PRERENDER_PRODUCTS !== 'true') return []

  // fetchProducts caps at per_page=50, so the remaining catalogue renders
  // on first request and is cached from then on.
  const products = await getProducts()
  return products.map((product) => ({ slug: decodeSlug(product.slug) }))
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params
  // Deduped with the page's own call by request memoisation — not a second fetch.
  const product = await getProductBySlug(decodeSlug(slug), await getLocale())

  if (!product) {
    return { title: translate(await getLocale(), 'Product not found — Meister'), alternates: { canonical: null }, robots: { index: false, follow: true } }
  }

  return buildProductMetadata(product, process.env, await getLocale())
}

const RELATED_LIMIT = 8

export default async function ProductPage({ params }: ProductPageProps) {
  const t = await getTranslator()

  const { slug } = await params
  const product = await getProductBySlug(decodeSlug(slug), await getLocale())

  // Must run before anything that could open a Suspense boundary: once the
  // response starts streaming, Next can only inject `noindex` instead of
  // returning a real 404 status. This is also why there is no loading.tsx.
  if (!product) notFound()

  const allProducts = await getProducts(await getLocale())
  const related = allProducts
    .filter((candidate) => candidate.category === product.category)
    .filter((candidate) => candidate.slug !== product.slug)
    .slice(0, RELATED_LIMIT)

  const specs = await ProductSpecsTable({ product })
  const locale = await getLocale()
  const canonicalUrl = canonicalProductUrl(product.slug, process.env, locale)
  const category = findCategory(product.category)
  const structuredData = [
    ...(process.env.NEXT_PUBLIC_USE_MOCK_DATA !== 'true' && /^\d+$/.test(product.id)
      ? [buildProductStructuredData(product, canonicalUrl)] : []),
    buildBreadcrumbStructuredData([
      { name: locale === 'el' ? 'Αρχική' : 'Home', url: new URL(localePath('/', locale), getPublicSiteUrl()).href },
      ...(category ? [{ name: t(category.name), url: new URL(localePath(`/${category.slug}`, locale), getPublicSiteUrl()).href }] : []),
      { name: product.name, url: canonicalUrl },
    ]),
  ]

  return (
    <main style={{ backgroundColor: '#1B1B18' }}>
      <Navbar />

      {/* pb-24 below lg keeps the sticky add-to-cart bar off the footer */}
      <div className="pb-24 lg:pb-0">
        <ProductBreadcrumbs
          categorySlug={product.category}
          productName={product.name}
        />

        <div className="mx-auto max-w-[1400px] px-4 pb-12 sm:px-6 md:px-10">
          <ProductBuyBox product={product} />

          {/* ── Details ──
              Full container width rather than a reading-width column: the
              accordion rows are the resting state of this block and a
              half-width strip under a full-width layout reads as unfinished. */}
          <div className="mt-12 lg:mt-16">
            {product.descriptionHtml && (
              <AccordionItem title={t("DESCRIPTION")} defaultOpen>
                <div
                  className="product-prose"
                  // Sanitised server-side in lib/sanitize.ts before it was
                  // cached — this string never contains untrusted markup.
                  dangerouslySetInnerHTML={{ __html: product.descriptionHtml }}
                />
              </AccordionItem>
            )}

            {specs && <AccordionItem title={t("SPECIFICATIONS")}>{specs}</AccordionItem>}

            <AccordionItem title={t("SHIPPING & RETURNS")}>
              <div className="product-prose">
                {shippingReturnsCopy.map((section) => (
                  <div key={section.headline}>
                    <h3>{t(section.headline)}</h3>
                    <p>{t(section.body)}</p>
                  </div>
                ))}
                <p data-legal-links>
                  <Link href="/shipping">{t("Shipping")}</Link>{' · '}<Link href="/returns">{t("Returns")}</Link>{' · '}<Link href="/terms">{t("Terms of Sale")}</Link>
                </p>
              </div>
            </AccordionItem>
          </div>
        </div>

        <ProductCarousel
          products={related}
          title={t("YOU MAY ALSO LIKE")}
          viewAllHref={`/${product.category}`}
          ariaLabel="Related products"
        />
      </div>

      <Footer />

      <script
        type="application/ld+json"
        // `<` must be escaped: JSON.stringify doesn't escape it, so an
        // unescaped `</script>` inside a product name/SKU (both sourced
        // from WooCommerce, outside this app's control) would close this
        // tag early and let the rest of the string execute as script.
        dangerouslySetInnerHTML={{
          __html: serializeStructuredData(structuredData),
        }}
      />
    </main>
  )
}
