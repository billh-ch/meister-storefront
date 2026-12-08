# Products that can't go by BOX NOW

Some products don't fit a BOX NOW locker: long fins, spearguns, long gun bags. A cart containing any of them can't use BOX NOW. A product is ruled out in either of two ways:

- **Automatically, by its boxed dimensions.** If length, width and height are all filled in and the box can't lie flat in the largest locker, it is ruled out. The largest locker is 36 cm high with a 45 × 60 cm floor. See `docs/guides/shipping-by-weight.md`.
- **Manually, with the WooCommerce shipping class `no-box-now`.** Use this for items whose dimensions are missing, or that fit on paper but not in practice.

## What the customer sees

- **Checkout:** BOX NOW is still listed but greyed out and can't be selected. Under it: *"BOX NOW isn't available for this order because it contains items that don't fit in a locker: …"*, naming those items. Courier and store pickup work as normal. If BOX NOW was selected, the checkout switches to courier.
- **Product page:** under the stock line, *"Not available for BOX NOW lockers."* For a variable product the note follows the chosen variation. Before a choice, a product where only some variations are marked says *"Some options of this product can't be sent to BOX NOW lockers."*

The server enforces it too: a payment can't be created with BOX NOW for such a cart (`lib/checkout/actions.ts`).

## Setting it up (WooCommerce admin)

1. WooCommerce → Settings → Shipping → **Classes** → add **"No BOX NOW"** with slug **`no-box-now`**. Leave any class costs empty. A class with no cost doesn't change your other delivery prices.
2. Mark products:
   - **One product:** Product → Product data → Shipping → Shipping class → **No BOX NOW** → Update.
   - **Many at once:** Products → filter by category → select all → Bulk actions → **Edit** → Shipping class → **No BOX NOW** → Update.
3. **Variations** default to "Same as parent". To allow BOX NOW for one variation of a marked product (e.g. a short blade), give that variation a different shipping class. A variation can also be marked on its own when its parent isn't.

The slug must be exactly `no-box-now`. The display name can be anything.

## Notes

- The BOX NOW plugin itself may leave its rate out when an item is too large. For a Greek address the storefront then still lists BOX NOW, greyed out with the items named, instead of it silently disappearing (`withUnavailableBoxNow`). That stand-in shows no price and can't be chosen.
- A product with no dimensions and no `no-box-now` class can still be sent with BOX NOW. WooCommerce → Meister Shipping lists products missing dimensions.
- It applies to the WooCommerce the storefront reads. When the storefront moves to another backend (back to the Pi, or managed hosting), recreate the class and mark the products there too.
- Changes show on the product page within about 30 seconds (or right away via the product webhook). Checkout always reads products fresh.

## Code

- Rule: `lib/checkout/box-now-restriction.ts` (`NO_BOX_NOW_SHIPPING_CLASS`, `exceedsBoxNowLocker`). The plugin uses the same fit rule (`MSH_Core::fits_locker`).
- Product data: `shipping_class` from WooCommerce REST, mapped to `noBoxNow` in `lib/woocommerce/mappers/map-product-detail.ts`; carried on cart lines by `lib/cart/resolve.ts`.
- Quote: `lib/checkout/shipping.ts` marks BOX NOW with `blockedBy` (item names).
- UI: `components/checkout/delivery-methods.tsx`, `components/product/product-buy-box.tsx`.
- Tests: `tests/box-now-restriction.test.mjs`, `tests/box-now-session.test.mjs`.
