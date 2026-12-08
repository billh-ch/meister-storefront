/**
 * Products that don't fit a BOX NOW locker (long fins, guns, long bags) can't
 * use BOX NOW: either their boxed dimensions are too large for the biggest
 * locker, or they carry the WooCommerce shipping class `no-box-now` (manual
 * override). Checkout shows the method disabled with the items named, and the
 * server refuses it. See docs/guides/box-now-restrictions.md.
 */
import { BOX_NOW_METHOD_ID } from './box-now'

export const NO_BOX_NOW_SHIPPING_CLASS = 'no-box-now'

/** Inner size of the largest BOX NOW locker in cm (every size has a 45 × 60 floor).
 *  Same rule as the WordPress plugin `wordpress/meister-shipping` (MSH_Core::fits_locker). */
export const BOX_NOW_LOCKER_CM = { height: 36, width: 45, depth: 60 } as const

export interface BoxedDimensions { length?: string; width?: string; height?: string }

/** All three boxed dimensions as positive numbers (WooCommerce stores cm), or null. */
export function completeDimensions(dims?: BoxedDimensions | null): [number, number, number] | null {
  const values = [dims?.length, dims?.width, dims?.height].map(value => Number(value))
  return values.every(value => Number.isFinite(value) && value > 0) ? values as [number, number, number] : null
}

/** True only when the boxed item can't lie on its smallest side in the largest
 *  locker. Unknown dimensions don't block (the plugin books those as Large). */
export function exceedsBoxNowLocker(dims?: BoxedDimensions | null): boolean {
  const values = completeDimensions(dims)
  if (!values) return false
  const [small, middle, large] = [...values].sort((a, b) => a - b)
  return small > BOX_NOW_LOCKER_CM.height || middle > BOX_NOW_LOCKER_CM.width || large > BOX_NOW_LOCKER_CM.depth
}

/** A variation set to "Same as parent" reports no class of its own (or the
 *  parent's): either way it follows the parent product. */
export function blocksBoxNow(productClass?: string | null, variationClass?: string | null, dims?: BoxedDimensions | null): boolean {
  const own = variationClass?.trim()
  return (own || productClass?.trim() || '') === NO_BOX_NOW_SHIPPING_CLASS || exceedsBoxNowLocker(dims)
}

/** Unique names of the cart lines that rule BOX NOW out, in cart order. */
export function boxNowBlockingItems(lines: readonly { name: string; noBoxNow?: boolean }[]): string[] {
  return Array.from(new Set(lines.filter(line => line.noBoxNow).map(line => line.name)))
}

export function isBoxNowMethod(method: { wcMethodId: string }): boolean {
  return method.wcMethodId === BOX_NOW_METHOD_ID
}

/** Marks BOX NOW methods unavailable (with the items to blame). Other methods
 *  are returned unchanged. */
export function applyBoxNowRestriction<M extends { wcMethodId: string }>(methods: M[], blockingItems: string[]): (M & { blockedBy?: string[] })[] {
  if (!blockingItems.length) return methods
  return methods.map(method => isBoxNowMethod(method) ? { ...method, blockedBy: blockingItems } : method)
}

/** Rate id of the stand-in below. It is never a WooCommerce rate, so it can't
 *  be chosen even by a forged request (checkout only accepts quoted rates and
 *  refuses blocked ones). */
export const BOX_NOW_UNAVAILABLE_ID = 'meister:box-now-unavailable'

/** When items don't fit a locker, the BOX NOW plugin can leave its rate out
 *  altogether (it checks the boxed sizes too). Customers in Greece should still
 *  see BOX NOW, greyed out, with the items to blame, so it is added back as a
 *  disabled stand-in. BOX NOW only serves Greece, so nothing is added elsewhere. */
export function withUnavailableBoxNow<M extends { wcMethodId: string }>(
  methods: (M & { blockedBy?: string[] })[],
  blockingItems: string[],
  country: string,
  standIn: () => M,
): (M & { blockedBy?: string[] })[] {
  if (!blockingItems.length || country !== 'GR' || methods.some(isBoxNowMethod)) return methods
  return [...methods, { ...standIn(), blockedBy: blockingItems }]
}

export function isMethodSelectable(method: { blockedBy?: string[] }): boolean {
  return !method.blockedBy?.length
}
