'use client'
import { useState } from 'react'
import { useLocale, useTranslation } from '@/components/i18n/locale-provider'

const QUERY = 'Leoforos Athinon 387, 12243 Egaleo, Greece'

/**
 * Click-to-load Google Maps. The iframe would send the visitor's IP address
 * to Google and may set cookies, so nothing loads until the visitor asks for
 * it (Privacy Policy → Cookies). The external link works without JavaScript.
 */
export default function FooterMap() {
  const t = useTranslation()
  const locale = useLocale()
  const [show, setShow] = useState(false)
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(QUERY)}`

  if (show) {
    return <div className="w-full max-w-[280px] overflow-hidden" style={{ height: '230px' }}>
      <iframe
        title={t("Meister Dive store location — Egaleo, Athens")}
        src={`https://www.google.com/maps?q=${encodeURIComponent(QUERY)}&hl=${locale}&output=embed`}
        width="280"
        height="230"
        style={{ width: '100%', border: 0, filter: 'grayscale(0.8) brightness(0.8)' }}
        allowFullScreen={false}
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  }
  return <div
    data-footer-map="placeholder"
    className="flex w-full max-w-[280px] flex-col items-center justify-center gap-3 px-4 text-center"
    style={{ height: '230px', border: '1px solid #444444', fontFamily: 'var(--font-space-mono), monospace' }}
  >
    <button type="button" onClick={() => setShow(true)} className="btn-gold px-5 py-2 text-xs tracking-[0.1em] uppercase">
      {t("Show map")}
    </button>
    <p className="text-[11px] leading-5 text-[#999999]">{t("The map loads from Google Maps, which may set cookies and receive your IP address.")}</p>
    <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-[#999999] underline transition-colors hover:text-[#FFD700]">
      {t("Open in Google Maps")}
    </a>
  </div>
}
