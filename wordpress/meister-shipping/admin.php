<?php
/**
 * WooCommerce → Meister Shipping: how prices are set, and a read-only report
 * of every published product or variation missing a shipping weight or boxed
 * dimensions (and whether it fits a BOX NOW locker).
 */
if (!defined('ABSPATH') && !(defined('WP_CLI') && WP_CLI)) exit;

final class MSH_Admin {
    public static function menu(): void {
        add_submenu_page('woocommerce', 'Meister Shipping', 'Meister Shipping', 'manage_woocommerce', 'meister-shipping', [self::class, 'page']);
    }

    /** @return array<int, array{id:int, parent:int, name:string, sku:string, missing:string[], fits:string}> */
    public static function report(): array {
        $rows = [];
        $products = wc_get_products(['status' => 'publish', 'limit' => -1, 'type' => ['simple', 'variable'], 'orderby' => 'title', 'order' => 'ASC']);
        foreach ($products as $product) {
            $units = $product->is_type('variable') ? array_filter(array_map('wc_get_product', $product->get_children()), static fn($child) => $child && $child->get_status() === 'publish') : [$product];
            foreach ($units as $unit) {
                $missing = [];
                if (MSH_WooCommerce::product_weight_kg($unit) <= 0) $missing[] = 'weight';
                foreach (['length' => $unit->get_length(), 'width' => $unit->get_width(), 'height' => $unit->get_height()] as $field => $value) if (!((float) $value > 0)) $missing[] = $field;
                $dims = MSH_WooCommerce::product_dims_cm($unit);
                $fits = $dims === null ? 'unknown (counted as Large)' : (MSH_Core::fits_locker($dims) ? 'yes' : 'no');
                if ($missing || $fits === 'no') $rows[] = ['id' => $unit->get_id(), 'parent' => $unit->get_parent_id() ?: $unit->get_id(), 'name' => $unit->get_name(), 'sku' => (string) $unit->get_sku(), 'missing' => $missing, 'fits' => $fits];
            }
        }
        return $rows;
    }

    public static function page(): void {
        if (!current_user_can('manage_woocommerce')) return;
        $weightUnit = (string) get_option('woocommerce_weight_unit');
        $dimensionUnit = (string) get_option('woocommerce_dimension_unit');
        $rows = self::report();
        $missing = count(array_filter($rows, static fn($row) => $row['missing']));
        echo '<div class="wrap"><h1>Meister Shipping</h1>';
        echo '<h2>Prices</h2><p>Courier prices are set per shipping zone: WooCommerce → Settings → Shipping → (Greece or Cyprus) → <strong>Meister courier (by weight)</strong>. Enter prices <strong>including VAT</strong>. The BOX NOW price is set in the BOX NOW method itself, <strong>without VAT</strong> (2.42 = €3.00).</p>';
        echo '<p>Weight is the <strong>shipping weight including packaging</strong>; dimensions are the <strong>boxed</strong> size. Store units: weight <code>' . esc_html($weightUnit) . '</code>, dimensions <code>' . esc_html($dimensionUnit) . '</code>.';
        if ($dimensionUnit !== 'cm') echo ' <strong>The storefront reads dimensions as centimetres: set WooCommerce → Settings → Products → Dimensions unit to cm.</strong>';
        echo '</p>';
        echo '<h2>Products to check (' . (int) $missing . ' missing data, ' . (count($rows) - $missing) . ' too large for BOX NOW)</h2>';
        if (!$rows) { echo '<p>Every published product and variation has a weight and dimensions.</p></div>'; return; }
        echo '<table class="widefat striped"><thead><tr><th>Product</th><th>SKU</th><th>Missing</th><th>Fits a BOX NOW locker</th></tr></thead><tbody>';
        foreach ($rows as $row) {
            $link = get_edit_post_link($row['parent']);
            echo '<tr><td><a href="' . esc_url((string) $link) . '">' . esc_html($row['name']) . '</a></td><td>' . esc_html($row['sku']) . '</td><td>' . esc_html($row['missing'] ? implode(', ', $row['missing']) : '—') . '</td><td>' . esc_html($row['fits']) . '</td></tr>';
        }
        echo '</tbody></table></div>';
    }
}
