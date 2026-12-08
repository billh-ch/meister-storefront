'use client'
import { useTranslation } from '@/components/i18n/locale-provider'
import { PICKUP_ADDRESS, PICKUP_HOURS } from '@/lib/checkout/pickup-location'

const MONO = 'var(--font-space-mono), monospace'

/** Shown instead of an address form when the customer collects from the store. */
export default function PickupInfo() {
  const t = useTranslation()
  return (
    <div className="flex flex-col gap-2 p-3 text-xs text-white" style={{ fontFamily: MONO, border: '1px solid #444444' }}>
      <p className="font-bold tracking-wide uppercase">{t('Pickup from our store')}</p>
      <p>{t(PICKUP_ADDRESS)}</p>
      <div>
        <p className="text-[#999999]">{t('Opening hours')}</p>
        <ul className="mt-1 flex flex-col gap-0.5">
          {PICKUP_HOURS.map(line => <li key={line}>{t(line)}</li>)}
        </ul>
      </div>
      <p className="text-[#999999]">{t("We'll email you when your order is ready to collect.")}</p>
    </div>
  )
}
