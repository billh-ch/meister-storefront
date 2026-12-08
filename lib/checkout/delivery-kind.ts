import { requiresBoxNowLocker } from './box-now'

/**
 * What a delivery method needs from the customer besides contact details:
 * - `address`: a full street address (courier / home delivery);
 * - `locker`: a verified BOX NOW locker, no street address;
 * - `pickup`: nothing, the customer collects from the store.
 */
export type DeliveryKind = 'address' | 'locker' | 'pickup'

export function deliveryKind(country: string, method: { isPickup: boolean; wcMethodId: string } | undefined): DeliveryKind {
  if (!method) return 'address'
  if (method.isPickup) return 'pickup'
  return requiresBoxNowLocker(country, method.wcMethodId) ? 'locker' : 'address'
}
