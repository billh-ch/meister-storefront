import { getTranslator } from '@/lib/i18n/server'
import Image from 'next/image'
import Marquee from './marquee'
import Link from '@/components/i18n/localized-link'
import { BUSINESS_CONTACT } from '@/lib/agents/content'
import { LEGAL_ENTITY } from '@/lib/business-contact'
import FooterMap from './footer-map'

const CUSTOMER_CARE_LINKS = [
  { label: 'Shipping', href: '/shipping' },
  { label: 'Returns Policy', href: '/returns' },
  { label: 'Terms of Sale', href: '/terms' },
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Contact', href: '/contact' },
  { label: 'About', href: '/about' },
] as const

const SOCIAL_LINKS = [
  { label: 'Instagram', href: 'https://instagram.com' },
  { label: 'TikTok', href: 'https://tiktok.com' },
  { label: 'YouTube', href: 'https://youtube.com' },
  { label: 'Facebook', href: 'https://facebook.com' },
] as const

const MARQUEE_TEXT = 'PREMIUM EQUIPMENT FOR PREMIUM DIVES'

export default async function Footer() {
  const t = await getTranslator()

  return (
    <footer
      className="relative w-full"
      style={{
        backgroundImage: 'url(/images/footer-section-image.JPG)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      {/* Dark overlay */}
      <div
        className="absolute inset-0"
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.85)' }}
      />

      {/* Content wrapper */}
      <div className="relative z-10 flex w-full flex-col">
        {/* ── Row 1: Marquee ── */}
        <Marquee
          text={t(MARQUEE_TEXT)}
          className="mt-10 h-[200px] w-full font-display text-[200px] leading-[200px] font-extrabold tracking-[-0.02em] text-white"
        />

        {/* ── Row 2: Logo + Newsletter ── */}
        <div className="flex w-full flex-col md:flex-row">
          {/* Stack the logo above the newsletter on narrow screens. */}
          <div
            className="flex min-w-0 items-center justify-center px-6 py-6 md:w-1/5"
            style={{
              border: '1px solid #ffffff',
            }}
          >
            <Image
              src="/meister-logo.svg"
              alt={t("Meister")}
              width={170}
              height={40}
              className="h-auto max-w-full"
            />
          </div>

          {/* Newsletter keeps its intrinsic input/button widths contained. */}
          <div
            className="flex min-w-0 flex-1 flex-col items-center gap-4 px-6 py-6 lg:flex-row lg:gap-6 lg:px-10"
            style={{
              border: '1px solid #ffffff',
            }}
          >
            <p
              className="text-center text-xs tracking-[0.05em] text-white lg:max-w-xs lg:text-left"
              style={{ fontFamily: 'var(--font-space-mono), monospace' }}
            >
              {t("SIGN UP TO OUR NEWSLETTER TO RECEIVE LATEST UPDATES")}
            </p>

            <div className="flex w-full min-w-0 flex-1 items-center gap-2">
              <label htmlFor="footer-email" className="sr-only">
                {t("Email address")}
              </label>
              <input
                id="footer-email"
                type="email"
                placeholder={t("your@email.com")}
                className="w-full min-w-0 cursor-not-allowed bg-transparent px-3 py-2 text-xs text-white placeholder-[#666666] outline-none md:text-sm"
                style={{
                  border: '1px solid #444444',
                  fontFamily: 'var(--font-space-mono), monospace',
                }}
                disabled
              />
              <button
                type="button"
                className="btn-gold shrink-0 px-5 py-2 text-xs tracking-[0.1em] uppercase disabled:opacity-50 md:text-sm"
                disabled
                aria-label={t("Newsletter signup coming soon")}
              >
                {t("COMING SOON")}
              </button>
            </div>

            <span
              className="hidden shrink-0 text-xs text-[#666666] sm:block"
              style={{ fontFamily: 'var(--font-space-mono), monospace' }}
            >
              {t("Not live yet")}
            </span>
          </div>
        </div>

        {/* ── Row 3: Links grid ── */}
        <div className="grid w-full grid-cols-1 gap-10 px-6 py-14 md:grid-cols-4 md:px-10 lg:px-16">
          {/* Column 1 — Customer Care */}
          <div className="flex flex-col items-center gap-4 text-center">
            <h3
              className="text-base font-bold tracking-[0.1em] text-white underline"
              style={{ fontFamily: 'var(--font-space-mono), monospace' }}
            >
              {t("Customer Care")}
            </h3>
            <ul className="flex flex-col items-center gap-2" role="list">
              {CUSTOMER_CARE_LINKS.map(({ label, href }) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="text-base text-[#999999] transition-colors hover:text-[#FFD700]"
                    style={{ fontFamily: 'var(--font-space-mono), monospace' }}
                  >
                    {t(label)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2 — Links */}
          <div className="flex flex-col items-center gap-4 text-center">
            <h3
              className="text-base font-bold tracking-[0.1em] text-white underline"
              style={{ fontFamily: 'var(--font-space-mono), monospace' }}
            >
              {t("Links")}
            </h3>
            <ul className="flex flex-col items-center gap-2" role="list">
              {SOCIAL_LINKS.map(({ label, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-base text-[#999999] transition-colors hover:text-[#FFD700]"
                    style={{ fontFamily: 'var(--font-space-mono), monospace' }}
                  >
                    {t(label)}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3 — Location */}
          <div className="flex flex-col items-center gap-4 text-center">
            <h3
              className="text-base font-bold tracking-[0.1em] text-white underline"
              style={{ fontFamily: 'var(--font-space-mono), monospace' }}
            >
              {t("Location")}
            </h3>
            <address
              className="flex flex-col items-center gap-2 text-base not-italic text-[#999999]"
              style={{ fontFamily: 'var(--font-space-mono), monospace' }}
            >
              {/* The shop's preferred English spelling; the Greek is Αιγάλεω. */}
              <p>{t(BUSINESS_CONTACT.streetAddress)}, {t('Egaleo')} {BUSINESS_CONTACT.postalCode}</p>
              <a
                href={`mailto:${BUSINESS_CONTACT.email}`}
                className="transition-colors hover:text-[#FFD700]"
              >
                {BUSINESS_CONTACT.email}
              </a>
              <a href={`tel:${BUSINESS_CONTACT.telephone}`} className="transition-colors hover:text-[#FFD700]">{BUSINESS_CONTACT.displayTelephone}</a>
            </address>
          </div>

          {/* Column 4 — Google Maps */}
          <div className="flex flex-col items-center gap-0">
            <FooterMap />
          </div>
        </div>

        {/* ── Row 4: Copyright ── */}
        <div
          className="w-full px-6 py-5"
          style={{ borderTop: '1px solid #ffffff' }}
        >
          <p
            className="text-center text-xs text-[#999999]"
            style={{ fontFamily: 'var(--font-space-mono), monospace' }}
          >
            {t("©Meister & Meister Dive 2025 | All rights reserved.")}
          </p>
          <p
            data-legal-entity
            className="mt-2 text-center text-[11px] text-[#999999]"
            style={{ fontFamily: 'var(--font-space-mono), monospace' }}
          >
            {LEGAL_ENTITY.name} · {t('VAT No. (ΑΦΜ) {vat}', { vat: LEGAL_ENTITY.vatNumber })} · {t('Tax office {office}', { office: LEGAL_ENTITY.taxOffice })} · {t('GEMI No. {gemi}', { gemi: LEGAL_ENTITY.gemiNumber })}
          </p>
        </div>
      </div>
    </footer>
  )
}
