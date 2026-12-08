<?php
// Runs via tests/shipping-php-run.py: $bundle (plugin files, base64) is prepended.
// Stubs WordPress/WooCommerce at their boundary; production classes run unmodified.
error_reporting(E_ALL);
set_error_handler(function ($no, $str, $file, $line) { throw new ErrorException($str, 0, $no, $file, $line); });
define('ABSPATH', '/stub/');
$GLOBALS['hooks'] = []; $GLOBALS['options'] = ['woocommerce_weight_unit' => 'kg', 'woocommerce_dimension_unit' => 'cm'];
function add_action($name, $cb, $p = 10, $a = 1) { $GLOBALS['hooks'][$name][] = $cb; }
function add_filter($name, $cb, $p = 10, $a = 1) { $GLOBALS['hooks'][$name][] = $cb; }
function absint($v) { return abs((int) $v); }
function get_option($k) { return $GLOBALS['options'][$k] ?? ''; }
function wc_tax_enabled() { return $GLOBALS['tax_enabled'] ?? true; }
// Converts from the store unit like WooCommerce does.
function wc_get_weight($w, $to) { return get_option('woocommerce_weight_unit') === 'g' ? $w / 1000 : $w; }
function wc_get_dimension($d, $to) { return get_option('woocommerce_dimension_unit') === 'mm' ? $d / 10 : $d; }
// 24% Greek VAT on shipping, unrounded, as WC_Tax returns it.
class WC_Tax {
    static function get_shipping_tax_rates() { return [1 => ['rate' => 24.0]]; }
    static function calc_shipping_tax($cost, $rates) { $out = []; foreach ($rates as $id => $r) $out[$id] = $cost * $r['rate'] / 100; return $out; }
}
class WC_Shipping_Method {
    public $id; public $instance_id; public $method_title; public $method_description; public $supports; public $instance_form_fields; public $title; public $tax_status; public $rates = [];
    public static $settings = [];
    function init_instance_settings() {}
    function get_option($k) { return self::$settings[$k] ?? $this->instance_form_fields[$k]['default']; }
    function add_rate($rate) { $this->rates[] = $rate; }
}
class P {
    function __construct(public string $name, public $weight = '', public array $dims = ['', '', ''], public int $parent = 0) {}
    function get_name() { return $this->name; }
    function get_weight() { return $this->weight; }
    function get_length() { return $this->dims[0]; }
    function get_width() { return $this->dims[1]; }
    function get_height() { return $this->dims[2]; }
}
class Line { function __construct(public ?P $p, public int $qty) {} function get_product() { return $this->p; } function get_quantity() { return $this->qty; } function get_name() { return 'line'; } }
class Ship { function __construct(public string $id) {} function get_method_id() { return $this->id; } }
class Order {
    public $meta = []; public $notes = []; public $saved = 0;
    function __construct(public array $lines, public string $method) {}
    function get_items($type) { return $this->lines; }
    function get_shipping_methods() { return [new Ship($this->method)]; }
    function update_meta_data($k, $v) { $this->meta[$k] = $v; }
    function save() { $this->saved++; }
    function add_order_note($n) { $this->notes[] = $n; }
}

foreach (['core.php', 'woocommerce.php', 'admin.php', 'method.php'] as $file) eval('?>' . base64_decode($bundle[$file]));
eval('?>' . base64_decode($bundle['meister-shipping.php']));

function check($cond, $msg) { if (!$cond) { fwrite(STDERR, "FAIL: $msg\n"); exit(1); } }
function eq($a, $b, $msg) { check($a === $b, $msg . ' — expected ' . var_export($b, true) . ', got ' . var_export($a, true)); }

// Hooks are registered.
foreach (['woocommerce_shipping_init', 'woocommerce_shipping_methods', 'woocommerce_rest_insert_shop_order_object', 'admin_menu'] as $hook) check(isset($GLOBALS['hooks'][$hook]), "hook $hook");
eq(MSH_WooCommerce::methods([])['meister_courier'], 'MSH_Courier_Method', 'method registered');

// Courier price: Greece €3 up to 4 kg, +€1.50 per started kg.
foreach ([[0, 3.0], [4.0, 3.0], [4.0000001, 3.0], [4.001, 4.5], [4.2, 4.5], [5.0, 4.5], [5.001, 6.0], [12.3, 16.5]] as [$kg, $price]) eq(MSH_Core::courier_gross($kg, 3, 4, 1.5), $price, "Greece $kg kg");
// Cyprus €15 up to 2 kg, +€5.50 per started kg.
foreach ([[1.5, 15.0], [2.0, 15.0], [2.5, 20.5], [3.0, 20.5], [3.2, 26.0]] as [$kg, $price]) eq(MSH_Core::courier_gross($kg, 15, 2, 5.5), $price, "Cyprus $kg kg");

// VAT-exclusive cost gives the exact VAT-inclusive price.
$vat = fn(float $net): float => array_sum(WC_Tax::calc_shipping_tax($net, WC_Tax::get_shipping_tax_rates()));
$total = fn(float $net): float => round($net + round($vat($net), 2), 2);
eq(MSH_Core::net_for_gross(3.0, $vat), 2.42, '€3 → 2.42');
eq(MSH_Core::net_for_gross(20.5, $vat), 16.53, '€20.50 → 16.53');
// Cent-rounded VAT cannot reach every price; then the total is one cent less,
// never more. Unreachable up to 30 extra kg: Greece from 15 kg (€19.50…),
// Cyprus at 7 kg (€42.50), 9 kg (€53.50), 18, 20, 29, 31 kg.
$unreachable = ['19.5', '21', '22.5', '24', '25.5', '27', '42.5', '53.5', '103', '114', '163.5', '174.5'];
for ($n = 0; $n <= 30; $n++) foreach ([[3, 1.5], [15, 5.5]] as [$base, $step]) {
    $gross = round($base + $n * $step, 2);
    $got = $total(MSH_Core::net_for_gross($gross, $vat));
    if (in_array((string) $gross, $unreachable, true)) eq($got, round($gross - 0.01, 2), "€$gross is one cent less");
    else eq($got, $gross, "exact total for €$gross");
}
// A price that no 2-decimal cost can reach is never overcharged: €4.00 → €3.99.
eq($total(MSH_Core::net_for_gross(4.0, $vat)), 3.99, '€4 is not reachable exactly; never above');
eq(MSH_Core::net_for_gross(3.0, fn($net) => 0.0), 3.0, 'no VAT: cost is the price');

// Locker size: items lie on their smallest side and stack.
eq(MSH_Core::fits_locker([30, 40, 5]), true, 'mask box fits');
eq(MSH_Core::fits_locker([100, 25, 10]), false, 'long fins do not fit');
eq(MSH_Core::locker_size([['name' => 'Mask', 'qty' => 2, 'dims' => [20, 15, 3]]])['size'], 'small', '2 × 3 cm = 6 cm → Small');
eq(MSH_Core::locker_size([['name' => 'Suit', 'qty' => 2, 'dims' => [40, 30, 8]]])['size'], 'medium', '2 × 8 cm = 16 cm → Medium');
eq(MSH_Core::locker_size([['name' => 'Suit', 'qty' => 3, 'dims' => [40, 30, 8]]])['size'], 'large', '24 cm → Large');
eq(MSH_Core::locker_size([['name' => 'Suit', 'qty' => 5, 'dims' => [40, 30, 8]]])['size'], 'too_big', '40 cm → too big');
$unknown = MSH_Core::locker_size([['name' => 'Mask', 'qty' => 1, 'dims' => [20, 15, 3]], ['name' => 'Gloves', 'qty' => 1, 'dims' => null]]);
eq([$unknown['size'], $unknown['missing']], ['large', ['Gloves']], 'missing dimensions → Large, named');
$fins = MSH_Core::locker_size([['name' => 'Fins', 'qty' => 1, 'dims' => [90, 25, 12]], ['name' => 'Gloves', 'qty' => 1, 'dims' => null]]);
eq([$fins['size'], $fins['oversize']], ['does_not_fit', ['Fins']], 'oversize item → does not fit');

// Courier method: weights summed (grams converted), exact VAT-inclusive price.
$method = new MSH_Courier_Method(5);
eq([$method->id, $method->instance_id, $method->title, $method->tax_status], ['meister_courier', 5, 'Courier', 'taxable'], 'method defaults');
$method->calculate_shipping(['contents' => [['data' => new P('Suit', '1.8'), 'quantity' => 2], ['data' => new P('Mask', '0.4'), 'quantity' => 1]]]);
eq($method->rates[0]['cost'], 2.42, '1.8 × 2 + 0.4 = 4.0 kg → €3 → 2.42 net');
$method->rates = [];
$method->calculate_shipping(['contents' => [['data' => new P('Suit', '1.8'), 'quantity' => 2], ['data' => new P('Mask', '0.5'), 'quantity' => 1]]]);
eq($method->rates[0]['cost'], 3.63, '4.1 kg → €4.50 → 3.63 net');
$GLOBALS['options']['woocommerce_weight_unit'] = 'g';
WC_Shipping_Method::$settings = ['base_cost' => '15', 'base_weight' => '2', 'extra_cost' => '5.50', 'title' => 'Courier Cyprus'];
$cy = new MSH_Courier_Method(9);
$cy->calculate_shipping(['contents' => [['data' => new P('Suit', '2500'), 'quantity' => 1]]]);
eq([$cy->rates[0]['label'], $cy->rates[0]['cost']], ['Courier Cyprus', 16.53], '2500 g in Cyprus → €20.50 → 16.53 net');
$GLOBALS['tax_enabled'] = false; $cy->rates = [];
$cy->calculate_shipping(['contents' => [['data' => new P('Suit', '2500'), 'quantity' => 1]]]);
eq($cy->rates[0]['cost'], 20.5, 'taxes off: cost is the price');
$GLOBALS['tax_enabled'] = true; $GLOBALS['options']['woocommerce_weight_unit'] = 'kg'; WC_Shipping_Method::$settings = [];
eq(MSH_Courier_Method::decimal(' 1,5 '), '1.5', 'decimal accepts comma');
try { MSH_Courier_Method::decimal('-1'); check(false, 'negative refused'); } catch (Exception $e) {}

// Order note: weight always; BOX NOW size only for BOX NOW orders; never on updates.
$box = new Order([new Line(new P('Suit', '1.2', ['40', '30', '8']), 2), new Line(new P('Gloves', '', ['', '', '']), 1)], 'box_now_delivery');
MSH_WooCommerce::record_parcel($box, null, true);
eq($box->meta, ['_meister_parcel_weight_kg' => '2.4', '_meister_locker_size' => 'large'], 'BOX NOW meta');
check(str_contains($box->notes[0], 'Parcel weight: 2.400 kg.') && str_contains($box->notes[0], 'No weight set for: Gloves.') && str_contains($box->notes[0], 'BOX NOW locker size: Large') && str_contains($box->notes[0], 'No dimensions set for: Gloves. Assumed Large.'), 'BOX NOW note: ' . $box->notes[0]);
$small = new Order([new Line(new P('Mask', '0.3', ['20', '15', '3']), 1)], 'box_now_delivery');
MSH_WooCommerce::record_parcel($small, null, true);
check(str_contains($small->notes[0], 'Create a Small voucher.'), 'small voucher note');
$courier = new Order([new Line(new P('Fins', '2.5', ['90', '25', '12']), 1)], 'meister_courier');
MSH_WooCommerce::record_parcel($courier, null, true);
eq($courier->meta, ['_meister_parcel_weight_kg' => '2.5'], 'courier: weight only');
check(!str_contains($courier->notes[0], 'BOX NOW'), 'courier note has no locker');
$update = new Order([new Line(new P('Mask', '0.3'), 1)], 'box_now_delivery');
MSH_WooCommerce::record_parcel($update, null, false);
eq([$update->meta, $update->notes, $update->saved], [[], [], 0], 'updates are ignored');

// Admin report: published units missing weight/dimensions, or too large for a locker.
class RP extends P {
    public array $children = [];
    function __construct(string $name, $weight, array $dims, public int $id, int $parent = 0, public string $type = 'simple', public string $status = 'publish') { parent::__construct($name, $weight, $dims, $parent); }
    function is_type($t) { return $this->type === $t; }
    function get_children() { return array_keys($this->children); }
    function get_status() { return $this->status; }
    function get_id() { return $this->id; }
    function get_parent_id() { return $this->parent; }
    function get_sku() { return 'SKU' . $this->id; }
}
$variable = new RP('Suit', '', ['', '', ''], 10, 0, 'variable');
$variable->children = [11 => new RP('Suit - M', '1.2', ['40', '30', '8'], 11, 10, 'variation'), 12 => new RP('Suit - L', '', ['40', '30', ''], 12, 10, 'variation'), 13 => new RP('Suit - XL', '', ['', '', ''], 13, 10, 'variation', 'private')];
$GLOBALS['catalog'] = [new RP('Mask', '0.3', ['20', '15', '3'], 1), new RP('Fins', '2.5', ['90', '25', '12'], 2), $variable];
function wc_get_products($args) { return $GLOBALS['catalog']; }
function wc_get_product($id) { return $GLOBALS['catalog'][2]->children[$id] ?? null; }
$report = MSH_Admin::report();
eq(array_map(fn($r) => [$r['id'], $r['parent'], $r['missing'], $r['fits']], $report), [
    [2, 2, [], 'no'],
    [12, 10, ['weight', 'height'], 'unknown (counted as Large)'],
], 'report lists oversize and missing units, skips complete and unpublished ones');

echo "PHP checks passed\n";
