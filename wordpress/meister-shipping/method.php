<?php
/**
 * "Meister courier (by weight)": a shipping method added per zone (one for
 * Greece, one for Cyprus). Prices are entered INCLUDING VAT; the method
 * returns the VAT-exclusive cost that WooCommerce expects, chosen so that
 * cost + VAT is exactly the price entered.
 */
if (!defined('ABSPATH') && !(defined('WP_CLI') && WP_CLI)) exit;

if (class_exists('WC_Shipping_Method') && !class_exists('MSH_Courier_Method')) {
    class MSH_Courier_Method extends WC_Shipping_Method {
        public function __construct($instance_id = 0) {
            $this->id = 'meister_courier';
            $this->instance_id = absint($instance_id);
            $this->method_title = 'Meister courier (by weight)';
            $this->method_description = 'Courier price by total parcel weight: a price up to a base weight, plus a price for every started kilogram above it. Enter prices including VAT.';
            $this->supports = ['shipping-zones', 'instance-settings', 'instance-settings-modal'];
            $this->instance_form_fields = [
                'title' => ['title' => 'Name shown to customers', 'type' => 'text', 'default' => 'Courier'],
                'base_cost' => ['title' => 'Price up to the base weight (€, incl. VAT)', 'type' => 'text', 'default' => '3.00', 'sanitize_callback' => [self::class, 'decimal']],
                'base_weight' => ['title' => 'Base weight (kg)', 'type' => 'text', 'default' => '4', 'sanitize_callback' => [self::class, 'decimal']],
                'extra_cost' => ['title' => 'Price for each started kg above the base weight (€, incl. VAT)', 'type' => 'text', 'default' => '1.50', 'sanitize_callback' => [self::class, 'decimal']],
                'tax_status' => ['title' => 'Tax status', 'type' => 'select', 'default' => 'taxable', 'options' => ['taxable' => 'Taxable', 'none' => 'None']],
            ];
            $this->init_instance_settings();
            $this->title = $this->get_option('title');
            $this->tax_status = $this->get_option('tax_status');
            add_action('woocommerce_update_options_shipping_' . $this->id, [$this, 'process_admin_options']);
        }

        /** Non-negative decimal; anything else is refused by WooCommerce's settings screen. */
        public static function decimal($value): string {
            $value = str_replace(',', '.', trim((string) $value));
            if (!is_numeric($value) || (float) $value < 0) throw new Exception('Enter a number of 0 or more.');
            return (string) round((float) $value, 3);
        }

        public function calculate_shipping($package = []): void {
            $weight = MSH_WooCommerce::package_weight_kg($package['contents'] ?? []);
            $gross = MSH_Core::courier_gross($weight, (float) $this->get_option('base_cost'), (float) $this->get_option('base_weight'), (float) $this->get_option('extra_cost'));
            $taxable = $this->tax_status === 'taxable' && function_exists('wc_tax_enabled') && wc_tax_enabled();
            $rates = $taxable ? WC_Tax::get_shipping_tax_rates() : [];
            $cost = $taxable ? MSH_Core::net_for_gross($gross, static fn(float $net): float => array_sum(WC_Tax::calc_shipping_tax($net, $rates))) : $gross;
            $this->add_rate(['label' => $this->title, 'cost' => $cost, 'package' => $package]);
        }
    }
}
