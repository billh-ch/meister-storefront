<?php
/**
 * Pure shipping rules (no WordPress calls), so they are unit-tested directly:
 * the courier price by weight, the VAT-exclusive cost that gives an exact
 * VAT-inclusive price, and the BOX NOW locker size from item dimensions.
 */
if (!defined('ABSPATH') && !(defined('WP_CLI') && WP_CLI)) exit;

final class MSH_Core {
    /** BOX NOW locker inner sizes in cm: every size has a 45 × 60 floor. */
    public const LOCKER_WIDTH = 45.0;
    public const LOCKER_DEPTH = 60.0;
    public const LOCKER_HEIGHTS = ['small' => 8.0, 'medium' => 17.0, 'large' => 36.0];

    /**
     * VAT-inclusive courier price: `$base` covers up to `$baseKg`; every
     * started kilogram above that adds `$perKg` (4.2 kg with a 4 kg base is
     * one extra kg). Weight is rounded to whole grams first so float noise
     * such as 4.0000001 never adds a kilogram.
     */
    public static function courier_gross(float $weightKg, float $base, float $baseKg, float $perKg): float {
        $grams = (int) round(max(0.0, $weightKg) * 1000);
        $overGrams = max(0, $grams - (int) round(max(0.0, $baseKg) * 1000));
        $extraKg = intdiv($overGrams + 999, 1000);
        return round($base + $extraKg * $perKg, 2);
    }

    /**
     * WooCommerce shipping costs exclude VAT and the storefront charges
     * cost + VAT, each rounded to cents. Finds the 2-decimal cost whose
     * cost + rounded VAT equals `$gross` exactly (e.g. €20.50, not €20.51).
     * `$tax` returns the unrounded VAT for a cost. If no cost hits the
     * price exactly, the nearest one below it is used (never overcharge).
     */
    public static function net_for_gross(float $gross, callable $tax): float {
        $gross = round($gross, 2);
        $rate = $gross > 0 ? ((float) $tax(100.0)) / 100.0 : 0.0;
        if ($rate <= 0) return $gross;
        $start = round($gross / (1 + $rate), 2);
        $best = null;
        for ($step = -3; $step <= 3; $step++) {
            $net = round($start + $step / 100, 2);
            if ($net < 0) continue;
            $total = round($net + round((float) $tax($net), 2), 2);
            if (abs($total - $gross) < 0.001) return $net;
            if ($total < $gross && ($best === null || $net > $best)) $best = $net;
        }
        return $best ?? $start;
    }

    /** An item fits a locker if, lying on its smallest side, it fits the floor and the tallest locker. */
    public static function fits_locker(array $dimsCm): bool {
        $d = self::sorted($dimsCm);
        return $d !== null && $d[0] <= self::LOCKER_HEIGHTS['large'] && $d[1] <= self::LOCKER_WIDTH && $d[2] <= self::LOCKER_DEPTH;
    }

    /**
     * Locker size for a parcel. Items lie flat and are stacked (never placed
     * side by side), so the result is cautious: it may choose a bigger locker
     * than strictly needed, never a smaller one. An item without dimensions
     * makes the parcel at least Large.
     *
     * @param array<int, array{name:string, qty:int, dims:?array}> $items
     * @return array{size:string, height:float, missing:string[], oversize:string[]}
     *   size: small | medium | large | too_big (stack above 36 cm) | does_not_fit
     */
    public static function locker_size(array $items): array {
        $height = 0.0; $missing = []; $oversize = [];
        foreach ($items as $item) {
            $qty = max(0, (int) ($item['qty'] ?? 0));
            if ($qty === 0) continue;
            $d = self::sorted($item['dims'] ?? null);
            if ($d === null) { $missing[] = (string) $item['name']; continue; }
            if (!self::fits_locker($d)) { $oversize[] = (string) $item['name']; continue; }
            $height += $d[0] * $qty;
        }
        $height = round($height, 1);
        if ($oversize) $size = 'does_not_fit';
        elseif ($height > self::LOCKER_HEIGHTS['large']) $size = 'too_big';
        elseif ($missing) $size = 'large';
        else {
            $size = 'large';
            foreach (self::LOCKER_HEIGHTS as $name => $limit) if ($height <= $limit) { $size = $name; break; }
        }
        return ['size' => $size, 'height' => $height, 'missing' => array_values(array_unique($missing)), 'oversize' => array_values(array_unique($oversize))];
    }

    /** Positive dimensions sorted smallest first, or null when any is missing. */
    private static function sorted($dims): ?array {
        if (!is_array($dims) || count($dims) !== 3) return null;
        $values = array_map('floatval', array_values($dims));
        foreach ($values as $value) if (!($value > 0)) return null;
        sort($values);
        return $values;
    }

    /** Human label for an order note. */
    public static function size_label(string $size): string {
        return ['small' => 'Small', 'medium' => 'Medium', 'large' => 'Large', 'too_big' => 'Too big for one locker', 'does_not_fit' => 'Does not fit a locker'][$size] ?? $size;
    }
}
