# Shipping by weight, and BOX NOW locker sizes

Delivery prices come from WooCommerce. At checkout the storefront asks WooCommerce for rates with a temporary Store API cart (`lib/woocommerce/queries/get-shipping-rates.ts`). Any WooCommerce shipping method therefore appears at checkout without storefront changes.

The plugin **Meister Shipping** (`wordpress/meister-shipping`) provides:

- **Courier price by weight:** the method "Meister courier (by weight)", added per shipping zone.
  - Greece: €3 up to 4 kg, plus €1.50 for each started kg above that.
  - Cyprus: €15 up to 2 kg, plus €5.50 for each started kg above that.
  - Prices are entered **including VAT**. The method returns the VAT-exclusive cost WooCommerce expects, chosen so that cost + VAT equals the entered price to the cent.
  - With cent-rounded VAT a few prices can't be reached exactly. The customer then pays one cent less, never more. Up to 30 kg this happens for Greece from 15 kg upwards and for Cyprus at 7, 9, 18 and 20 kg.
- **Parcel details on every new storefront order:** a private order note and meta.
  - `_meister_parcel_weight_kg`: the parcel weight.
  - `_meister_locker_size`, for BOX NOW orders: `small`, `medium`, `large`, `too_big` or `does_not_fit`, so you know which voucher to create.
  - An item with no dimensions counts as **Large**, and the note names it.
- **A report:** WooCommerce → **Meister Shipping** lists every published product or variation that is missing a weight or dimensions, or is too large for a locker.

The plugin doesn't change product prices or order totals, and doesn't remove delivery methods. BOX NOW keeps its own price setting: **2.42** (net of VAT, = €3.00) everywhere in Greece.

## What weight and dimensions mean now

- **Weight** = shipping weight of one unit **including packaging**, in kg.
- **Length × width × height** = the **boxed** size, in cm.
- A variation without its own values uses the parent product's.
- They are no longer shown as specifications on the compare page. Put a product's own weight in its description or specs if customers need it.

## BOX NOW fit (storefront and plugin use the same rule)

- An item fits if it lies flat on its smallest side within the largest locker: up to 36 cm high on a 45 × 60 cm floor.
- Items that don't fit are blocked from BOX NOW at checkout, with the item named, and the product page says so (`exceedsBoxNowLocker` in `lib/checkout/box-now-restriction.ts`).
- The `no-box-now` shipping class still works as a manual override.
- Unknown dimensions never block BOX NOW.
- For the locker size, the plugin stacks items on their smallest side:
  - up to 8 cm: Small;
  - up to 17 cm: Medium;
  - up to 36 cm: Large;
  - above 36 cm: `too_big`, which may need two vouchers.

  This never places items side by side, so it can suggest a bigger locker than needed, never a smaller one.

## Setup on the WooCommerce site (staging first)

1. **WooCommerce → Settings → Products → General:**
   - Weight unit **kg**.
   - Dimensions unit **cm**. The storefront reads dimensions as centimetres.
2. **Install the plugin:**
   - Plugins → Add New → Upload Plugin → `wordpress/dist/meister-shipping-1.0.0.zip` → Activate.
   - Rebuild the ZIP with `python3 wordpress/build-zip.py --plugin meister-shipping`.
3. **Greece zone** (WooCommerce → Settings → Shipping → Greece):
   - Add the shipping method **Meister courier (by weight)**.
   - Settings: name `Courier`, price up to base weight `3.00`, base weight `4`, each started kg `1.50`, tax status Taxable.
   - Disable or remove the old **Flat rate** courier. Otherwise customers see two courier options.
   - Set the BOX NOW method's price to `2.42`.
4. **Cyprus zone:**
   - Add **Meister courier (by weight)**: `15.00`, base weight `2`, each started kg `5.50`.
   - Disable the old flat rate.
5. **WooCommerce → Meister Shipping:** fill in the weight and dimensions of every product listed.
6. **Test on the storefront checkout:**
   - a cart under 4 kg (€3);
   - one just over 4 kg, e.g. 4.2 kg (€4.50);
   - a Cyprus address (€15 up to 2 kg);
   - BOX NOW (€3);
   - fins (BOX NOW disabled, fins named);
   - a paid BOX NOW test order: its note shows the locker size.

If the Cyprus VAT answer from the accountant changes the rate charged (OSS), no plugin change is needed. The method calculates from whatever VAT rate WooCommerce applies. The prices entered stay VAT-inclusive.

## Tests

```sh
python3 tests/shipping-php-run.py            # plugin rules with WordPress stubbed
python3 tests/shipping-php-package.test.py   # reproducible ZIP
pnpm test                                    # storefront (BOX NOW fit, compare)
```
