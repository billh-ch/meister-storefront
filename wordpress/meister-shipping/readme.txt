=== Meister Shipping ===
Requires at least: 6.5
Requires PHP: 8.1
Stable tag: 1.0.0
License: GPL-2.0-or-later

Shipping rules for the Meister headless storefront.

== Description ==

* Shipping method "Meister courier (by weight)", added per shipping zone. Price up to a base weight plus a price for every started kilogram above it, entered including VAT. The method returns the VAT-exclusive cost whose cost + VAT equals the entered price exactly.
* New storefront (REST) orders get a private note and meta with the parcel weight (`_meister_parcel_weight_kg`) and, for BOX NOW, the locker size to book (`_meister_locker_size`: small, medium, large, too_big, does_not_fit). Items without dimensions count as Large.
* WooCommerce → Meister Shipping: a read-only report of published products and variations missing weight or dimensions, or too large for a locker.
* Does not change product prices, order totals or which delivery methods are offered. BOX NOW keeps its own price setting.

Full documentation: docs/guides/shipping-by-weight.md in the storefront repository.
