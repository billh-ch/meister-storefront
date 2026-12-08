<?php
/**
 * WooCommerce glue: registers the courier method, measures parcels and, on
 * every new storefront (REST) order, records the parcel weight and the BOX NOW
 * locker size as order meta plus a private order note for whoever packs it.
 * Nothing here changes prices, totals or which methods are offered.
 */
if (!defined('ABSPATH') && !(defined('WP_CLI') && WP_CLI)) exit;

final class MSH_WooCommerce {
    public const BOX_NOW_METHOD = 'box_now_delivery';

    public static function load_method(): void {
        if (!class_exists('MSH_Courier_Method')) require_once __DIR__ . '/method.php';
    }

    public static function methods(array $methods): array {
        self::load_method();
        $methods['meister_courier'] = 'MSH_Courier_Method';
        return $methods;
    }

    /** Shipping weight of one unit in kg (variations inherit the parent's weight). */
    public static function product_weight_kg($product): float {
        if (!$product || !method_exists($product, 'get_weight')) return 0.0;
        $weight = (float) $product->get_weight();
        return $weight > 0 ? (float) wc_get_weight($weight, 'kg') : 0.0;
    }

    /** Boxed dimensions of one unit in cm, or null if any is missing. */
    public static function product_dims_cm($product): ?array {
        if (!$product || !method_exists($product, 'get_length')) return null;
        $dims = [(float) $product->get_length(), (float) $product->get_width(), (float) $product->get_height()];
        foreach ($dims as $value) if (!($value > 0)) return null;
        return array_map(static fn(float $value): float => (float) wc_get_dimension($value, 'cm'), $dims);
    }

    /** Total weight of a cart package (`contents` items carry `data` and `quantity`). */
    public static function package_weight_kg(array $contents): float {
        $total = 0.0;
        foreach ($contents as $item) $total += self::product_weight_kg($item['data'] ?? null) * max(0, (int) ($item['quantity'] ?? 0));
        return round($total, 3);
    }

    /**
     * After the storefront creates an order through the REST API.
     * Hook: woocommerce_rest_insert_shop_order_object ($order, $request, $creating).
     */
    public static function record_parcel($order, $request = null, $creating = false): void {
        if (!$creating || !$order || !method_exists($order, 'get_items')) return;
        $weight = 0.0; $items = []; $noWeight = [];
        foreach ($order->get_items('line_item') as $line) {
            $product = $line->get_product();
            $qty = max(0, (int) $line->get_quantity());
            $name = $product ? $product->get_name() : $line->get_name();
            $unit = self::product_weight_kg($product);
            if ($unit <= 0) $noWeight[] = $name;
            $weight += $unit * $qty;
            $items[] = ['name' => $name, 'qty' => $qty, 'dims' => self::product_dims_cm($product)];
        }
        $weight = round($weight, 3);
        $notes = [sprintf('Parcel weight: %s kg.', number_format($weight, 3, '.', ''))];
        $order->update_meta_data('_meister_parcel_weight_kg', (string) $weight);
        if ($noWeight) $notes[] = 'No weight set for: ' . implode(', ', array_unique($noWeight)) . '.';

        $boxNow = false;
        foreach ($order->get_shipping_methods() as $shipping) if ($shipping->get_method_id() === self::BOX_NOW_METHOD) $boxNow = true;
        if ($boxNow) {
            $locker = MSH_Core::locker_size($items);
            $order->update_meta_data('_meister_locker_size', $locker['size']);
            $line = sprintf('BOX NOW locker size: %s (items stacked: %s cm).', MSH_Core::size_label($locker['size']), number_format($locker['height'], 1, '.', ''));
            if (in_array($locker['size'], ['small', 'medium', 'large'], true)) $line .= sprintf(' Create a %s voucher.', MSH_Core::size_label($locker['size']));
            $notes[] = $line;
            if ($locker['missing']) $notes[] = 'No dimensions set for: ' . implode(', ', $locker['missing']) . '. Assumed Large.';
            if ($locker['oversize']) $notes[] = 'Too large for a locker: ' . implode(', ', $locker['oversize']) . '. Contact the customer.';
            if ($locker['size'] === 'too_big') $notes[] = 'The items may need more than one locker. Check before creating the voucher.';
        }
        $order->save();
        $order->add_order_note(implode(' ', $notes));
    }
}
