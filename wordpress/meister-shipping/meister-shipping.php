<?php
/**
 * Plugin Name: Meister Shipping
 * Description: Courier price by parcel weight (per started kg, prices incl. VAT), BOX NOW locker size and parcel weight on storefront orders, and a report of products missing shipping weight or dimensions.
 * Version: 1.0.0
 * Requires at least: 6.5
 * Requires PHP: 8.1
 * Requires Plugins: woocommerce
 * License: GPL-2.0-or-later
 */
if (!defined('ABSPATH') && !(defined('WP_CLI') && WP_CLI)) exit;
foreach (['MSH_Core' => 'core.php', 'MSH_WooCommerce' => 'woocommerce.php', 'MSH_Admin' => 'admin.php'] as $class => $file) if (!class_exists($class)) require_once __DIR__ . '/' . $file;
$meister_shipping_register_hooks = static function (): void {
    add_action('woocommerce_shipping_init', [MSH_WooCommerce::class, 'load_method']);
    add_filter('woocommerce_shipping_methods', [MSH_WooCommerce::class, 'methods']);
    add_action('woocommerce_rest_insert_shop_order_object', [MSH_WooCommerce::class, 'record_parcel'], 20, 3);
    add_action('admin_menu', [MSH_Admin::class, 'menu'], 60);
};
if (function_exists('add_action')) $meister_shipping_register_hooks();
elseif (defined('WP_CLI') && WP_CLI) WP_CLI::add_hook('after_wp_load', $meister_shipping_register_hooks);
