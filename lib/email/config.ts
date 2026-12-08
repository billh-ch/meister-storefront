import { BUSINESS_CONTACT, LEGAL_ENTITY } from '@/lib/business-contact'
import { localePath, type Locale } from '@/lib/i18n'
import { getBaseUrl } from '@/lib/url'

/** Sender must belong to a domain verified in Resend (orders.meister.gr). */
export const emailFrom = () => process.env.EMAIL_FROM || 'Meister & Meister Dive <orders@orders.meister.gr>'
export const emailReplyTo = () => process.env.EMAIL_REPLY_TO || BUSINESS_CONTACT.email
/** Where the shop owner's "new order" alert goes. */
export const orderAlertRecipient = () => process.env.ORDER_ALERT_EMAIL || BUSINESS_CONTACT.email

/** Where email images are hosted (the storefront's public/ folder). Overridable for local previews. */
export const emailAssetBase = () => (process.env.EMAIL_ASSET_BASE_URL || getBaseUrl()).replace(/\/$/, '')

/** Absolute storefront link for emails, in the reader's language (e.g. the Returns page). */
export const storefrontLink = (path: string, locale: Locale = 'en') => `${getBaseUrl().replace(/\/$/, '')}${localePath(path, locale)}`

/** Seller identity shown in every customer email footer (env vars override the registered details). */
export function sellerIdentity() {
  return {
    legalName: process.env.BUSINESS_LEGAL_NAME || LEGAL_ENTITY.name,
    vatNumber: process.env.BUSINESS_VAT_NUMBER || LEGAL_ENTITY.vatNumber,
    address: `${BUSINESS_CONTACT.streetAddress}, ${BUSINESS_CONTACT.postalCode} ${BUSINESS_CONTACT.addressLocality}, ${BUSINESS_CONTACT.addressCountry}`,
    email: BUSINESS_CONTACT.email,
    telephone: BUSINESS_CONTACT.displayTelephone,
    privacyUrl: storefrontLink('/privacy'),
  }
}

/** Email clients ignore CSS variables, so the storefront palette (app/globals.css) lives here once. */
export const emailTheme = {
  page: '#DCDEE2', card: '#1B1B18', header: '#000000', gold: '#FFD700',
  text: '#FFFFFF', soft: '#CCCCCC', muted: '#999999', line: '#6A6A66', onGold: '#1B1B18',
  /** Space Mono is the storefront body font; Courier is the safe monospace fallback. */
  font: "'Space Mono', 'Cascadia Mono', 'Courier New', Courier, monospace",
  displayEn: "'Zalando Sans Expanded', 'Arial Black', Arial, sans-serif",
  displayEl: "'Syne', 'Arial Black', Arial, sans-serif",
} as const
