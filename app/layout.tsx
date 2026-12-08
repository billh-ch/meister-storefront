import { getLocale } from '@/lib/i18n/server'
import { LocaleProvider } from '@/components/i18n/locale-provider'
import type { Metadata } from 'next'
import { Cascadia_Mono, Space_Mono, Syne, Zalando_Sans_Expanded } from 'next/font/google'
import './globals.css'
import CompareProvider from '@/components/compare/provider'
import WishlistProvider from '@/components/wishlist/provider'
import CartDrawer from '@/components/cart/cart-drawer'
import CartAddedBanner from '@/components/cart/cart-added-banner'
import { buildPageMetadata } from '@/lib/seo/metadata'
import { getPublicSiteUrl } from '@/lib/seo/site'

/**
 * Zalando Sans Expanded — display heading font.
 * Loaded as a variable font (wght 200–900) because headings request both
 * 700 and 800; a single static weight would force the browser to fake the
 * heavier one with synthetic bold.
 */
const zalandoSansExpanded = Zalando_Sans_Expanded({
  style: 'normal',
  subsets: ['latin'],
  variable: '--font-english-display',
  display: 'swap',
})

/** Syne — bold Greek heading font, including native Greek glyphs. */
const syne = Syne({
  weight: '700',
  subsets: ['latin', 'greek'],
  variable: '--font-syne',
  display: 'swap',
})

/** Syne again, Greek letters only and not preloaded: on English pages it
 *  draws Greek characters inside Zalando Sans headings (Zalando has no Greek).
 *  Variable, so 800-weight headings don't get synthetic bold. */
const syneGreekFallback = Syne({
  subsets: ['greek'],
  preload: false,
  variable: '--font-syne-greek',
  display: 'swap',
})

/** Space Mono — monospace body font used throughout the design. No Greek
 *  letters: see `primaryFamily` below. */
const spaceMono = Space_Mono({
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--font-english-mono',
  display: 'swap',
})

const cascadiaMono = Cascadia_Mono({
  style: 'normal', subsets: ['latin', 'greek'], variable: '--font-cascadia-mono', display: 'swap',
})

/** The font's own family name, without the metric-adjusted fallback Next
 *  appends ("Space Mono Fallback" = local Arial scaled 137%). Space Mono and
 *  Zalando Sans have no Greek letters, so on English pages that Arial face drew
 *  every Greek letter before the Greek-capable font was reached. globals.css
 *  puts the Greek-capable font straight after these names and the full
 *  next/font stack (with its fallback) last. `adjustFontFallback: false` is
 *  ignored by Turbopack, hence this. */
function primaryFamily(font: { style: { fontFamily: string } }): string {
  return font.style.fontFamily.split(',')[0].trim()
}

const englishFontNames = {
  '--font-english-mono-name': primaryFamily(spaceMono),
  '--font-english-display-name': primaryFamily(zalandoSansExpanded),
} as React.CSSProperties

export async function generateMetadata(): Promise<Metadata> {
  return {
  metadataBase: getPublicSiteUrl(),
  // The SVG switches black/white with the browser's light/dark theme. The ICO
  // (black) is the fallback for browsers without SVG favicons; it is declared
  // 32x32, not "any", so Chrome prefers the SVG.
  icons: {
    icon: [{ url: '/favicon.ico', sizes: '32x32' }, { url: '/icon.svg', type: 'image/svg+xml' }],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
  ...buildPageMetadata({
    title: 'Meister — Freediving & Spearfishing Equipment',
    description: 'Explore freediving and spearfishing equipment at Meister: fins, wetsuits, spearguns and diving accessories. Browse product specifications and available options.',
    path: '/', locale: await getLocale(),
  }),
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const locale = await getLocale()
  return (
    <html
      lang={locale}
      dir="ltr"
      style={locale === 'el' ? undefined : englishFontNames}
      className={`${locale === 'el' ? syne.variable : `${zalandoSansExpanded.variable} ${syneGreekFallback.variable}`} ${spaceMono.variable} ${cascadiaMono.variable}`}
    >
      <body className="min-h-screen antialiased">
        <LocaleProvider locale={locale}>
          <WishlistProvider>
            <CompareProvider>{children}<CartDrawer /><CartAddedBanner /></CompareProvider>
          </WishlistProvider>
        </LocaleProvider>
      </body>
    </html>
  )
}
