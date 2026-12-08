/**
 * Products that don't fit a BOX NOW locker (long fins, guns, long bags) carry
 * the WooCommerce shipping class `no-box-now`. A cart with any of them can't
 * use BOX NOW: checkout shows the method disabled with the items named, and
 * the server refuses it. See docs/guides/box-now-restrictions.md.
 */
import { BOX_NOW_METHOD_ID } from './box-now'

export const NO_BOX_NOW_SHIPPING_CLASS = 'no-box-now'

/** A variation set to "Same as parent" reports no class of its own (or the
 *  parent's): either way it follows the parent product. */
export function blocksBoxNow(productClass?: string | null, variationClass?: string | null): boolean {
  const own = variationClass?.trim()
  return (own || productClass?.trim() || '') === NO_BOX_NOW_SHIPPING_CLASS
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

export function isMethodSelectable(method: { blockedBy?: string[] }): boolean {
  return !method.blockedBy?.length
}
