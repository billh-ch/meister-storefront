'use client'
import { useTranslation, useLocale } from '@/components/i18n/locale-provider'
import { translateOption } from '@/lib/i18n/options'
import type { ResolvedCartLine } from '@/lib/cart/resolve'
import { cartLineKey } from '@/lib/cart/line-key'
import { formatVariationLabel } from '@/lib/cart/variation-label'
import AddonLines from '@/components/cart/addon-lines'
import { formatPrice } from '@/lib/mock-data'

const MONO = 'var(--font-space-mono), monospace'

interface OrderSummaryProps {
  lines: ResolvedCartLine[]
  subtotal: number
  /** `undefined` when no delivery method is selected yet (or none exists
   *  for the country) — shown as "—" rather than a misleading €0. */
  shippingCost?: number
  /** Euro discount from a validated coupon; the charged amount is recomputed server-side. */
  discount?: number
  couponCode?: string
}

/** The cart-lines + subtotal/shipping/total sidebar on `/checkout`. Moved out
 *  of `app/checkout/page.tsx` into a component `CheckoutForm` renders
 *  alongside itself, because shipping cost now depends on the delivery
 *  method the shopper picks in that same form — a plain server-rendered
 *  total can't react to that; this can, since its parent owns the selection
 *  state and passes the resolved cost down as a prop each render. */
export default function OrderSummary({ lines, subtotal, shippingCost, discount = 0, couponCode }: OrderSummaryProps) {
  const t = useTranslation()
  const locale = useLocale()

  const total = subtotal - discount + (shippingCost ?? 0)

  return (
    <div className="w-full lg:w-80 lg:flex-shrink-0" style={{ border: '1px solid #444444' }}>
      <div className="flex flex-col gap-3 p-4">
        {lines.map((line) => (
          <div
            key={cartLineKey(line)}
            className="flex items-start justify-between gap-3 text-xs"
            style={{ fontFamily: MONO }}
          >
            <span className="flex min-w-0 flex-col text-[#CCCCCC]">
              <span>
                {line.quantity} × {line.name}
              </span>
              {Object.keys(line.attributes).length > 0 && (
                <span className="mt-0.5 text-[#999999]">{formatVariationLabel(line.attributes, ' · ', name => translateOption(locale, name), value => translateOption(locale, value))}</span>
              )}
              <AddonLines addons={line.chosenAddons} className="mt-0.5 text-[#999999]" />
            </span>
            <span className="whitespace-nowrap text-white">{formatPrice(line.unitPrice * line.quantity)}</span>
          </div>
        ))}

        <div
          className="flex items-center justify-between pt-2 text-xs"
          style={{ fontFamily: MONO, borderTop: '1px solid #222222', color: '#999999' }}
        >
          <span>{t("SUBTOTAL")}</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        {discount > 0 && (
          <div className="flex items-center justify-between gap-3 text-xs" style={{ fontFamily: MONO, color: '#999999' }}>
            <span className="min-w-0 break-words">{t("DISCOUNT")}{couponCode ? ` (${couponCode})` : ''}</span>
            <span className="whitespace-nowrap text-[#FFD700]">− {formatPrice(discount)}</span>
          </div>
        )}
        <div className="flex items-center justify-between text-xs" style={{ fontFamily: MONO, color: '#999999' }}>
          <span>{t("SHIPPING")}</span>
          <span>
            {shippingCost === undefined ? '—' : shippingCost === 0 ? t("FREE") : formatPrice(shippingCost)}
          </span>
        </div>
        <div
          className="flex items-center justify-between pt-2 text-base font-bold"
          style={{ fontFamily: MONO, borderTop: '1px solid #444444' }}
        >
          <span className="text-white">{t("TOTAL")}</span>
          <span className="text-[#FFD700]">{shippingCost === undefined ? t("Pending delivery") : formatPrice(total)}</span>
        </div>
      </div>
    </div>
  )
}
