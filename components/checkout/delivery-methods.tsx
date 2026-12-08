'use client'
import { useTranslation } from '@/components/i18n/locale-provider'
import type { ShippingMethod } from '@/lib/woocommerce'
import { formatPrice } from '@/lib/mock-data'
import { isMethodSelectable } from '@/lib/checkout/box-now-restriction'

const MONO = 'var(--font-space-mono), monospace'

interface DeliveryMethodsProps {
  methods: ShippingMethod[]
  selectedId: string
  onSelect: (id: string) => void
}

/** Radio group of whatever delivery methods WooCommerce actually returns for
 *  the shopper's country/cart (`getShippingMethods`, `lib/woocommerce/index.ts`)
 *  — a courier flat rate, free shipping once eligible, in-store pickup, or
 *  any future method (e.g. a BoxNow locker) an admin adds in WooCommerce.
 *  Nothing here hardcodes which methods exist; only `isPickup` gets a
 *  distinct icon/label treatment. */
export default function DeliveryMethods({ methods, selectedId, onSelect }: DeliveryMethodsProps) {
  const t = useTranslation()

  if (methods.length === 0) {
    return (
      <p className="text-xs" style={{ fontFamily: MONO, color: '#FF6B6B' }}>
        {t("No delivery options are available for this cart and address. Complete your address or contact us for help.")}
      </p>
    )
  }

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-xs font-bold tracking-wide text-white uppercase" style={{ fontFamily: MONO }}>
        {t("Delivery method")}
      </legend>
      {methods.map((method) => {
        const blocked = !isMethodSelectable(method)
        const noteId = `delivery-blocked-${method.id.replace(/[^a-zA-Z0-9_-]/g, '-')}`
        return (
        <div key={method.id} className="flex flex-col gap-1">
        <label
          className={`flex min-h-11 items-center justify-between gap-3 px-3 py-2 text-sm text-white ${blocked ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
          style={{
            border: `1px solid ${selectedId === method.id && !blocked ? '#FFD700' : '#444444'}`,
            fontFamily: MONO,
          }}
        >
          <span className="flex items-center gap-2">
            <input
              type="radio"
              name="deliveryMethod"
              value={method.id}
              checked={selectedId === method.id && !blocked}
              onChange={() => onSelect(method.id)}
              disabled={blocked}
              aria-describedby={blocked ? noteId : undefined}
              required
              className="accent-[#FFD700]"
            />
            {t(method.title)}
            {method.isPickup && (
              <span className="text-[10px] tracking-wide text-[#999999] uppercase">{t("Pickup")}</span>
            )}
          </span>
          {!blocked && (
            <span className="whitespace-nowrap text-[#CCCCCC]">
              {method.cost === 0 ? t("FREE") : formatPrice(method.cost)}
            </span>
          )}
        </label>
        {blocked && (
          <p id={noteId} className="text-xs leading-relaxed text-[#CCCCCC]" style={{ fontFamily: MONO }} data-box-now-blocked>
            {t("BOX NOW isn't available for this order because it contains items that don't fit in a locker: {items}.", { items: method.blockedBy!.join(', ') })}
          </p>
        )}
        </div>
        )
      })}
    </fieldset>
  )
}
