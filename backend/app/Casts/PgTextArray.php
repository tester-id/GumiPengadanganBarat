<?php

namespace App\Casts;

use Illuminate\Contracts\Database\Eloquent\CastsAttributes;
use Illuminate\Database\Eloquent\Model;

/**
 * Cast between PostgreSQL `text[]` array literals and PHP string arrays.
 */
class PgTextArray implements CastsAttributes
{
    /**
     * Cast the given value from PostgreSQL `text[]` (or JSON/array) to a PHP array.
     *
     * @param  array<string, mixed>  $attributes
     * @return array<int, string>
     */
    public function get(Model $model, string $key, mixed $value, array $attributes): array
    {
        if ($value === null || $value === '' || $value === '{}') {
            return [];
        }

        if (is_array($value)) {
            return array_values(array_filter(array_map('strval', $value), fn (string $v) => $v !== ''));
        }

        $str = trim((string) $value);

        if (str_starts_with($str, '[')) {
            $decoded = json_decode($str, true);
            if (is_array($decoded)) {
                return array_values(array_filter(array_map('strval', $decoded), fn (string $v) => $v !== ''));
            }
            return [];
        }

        if (str_starts_with($str, '{') && str_ends_with($str, '}')) {
            $inner = substr($str, 1, -1);
            if ($inner === '') {
                return [];
            }

            $items = [];
            $current = '';
            $inQuotes = false;
            $escaped = false;
            $len = strlen($inner);

            for ($i = 0; $i < $len; $i++) {
                $ch = $inner[$i];

                if ($escaped) {
                    $current .= $ch;
                    $escaped = false;
                    continue;
                }

                if ($ch === '\\') {
                    $escaped = true;
                    continue;
                }

                if ($ch === '"') {
                    $inQuotes = !$inQuotes;
                    continue;
                }

                if ($ch === ',' && !$inQuotes) {
                    if ($current !== '' && strtoupper($current) !== 'NULL') {
                        $items[] = $current;
                    }
                    $current = '';
                    continue;
                }

                $current .= $ch;
            }

            if ($current !== '' && strtoupper($current) !== 'NULL') {
                $items[] = $current;
            }

            return $items;
        }

        return [$str];
    }

    /**
     * Prepare the given value for storage as a PostgreSQL `text[]` literal.
     *
     * @param  array<string, mixed>  $attributes
     */
    public function set(Model $model, string $key, mixed $value, array $attributes): ?string
    {
        if ($value === null) {
            return '{}';
        }

        if (is_string($value)) {
            $trimmed = trim($value);
            if ($trimmed === '' || $trimmed === '{}') {
                return '{}';
            }
            if (str_starts_with($trimmed, '{') && str_ends_with($trimmed, '}')) {
                return $trimmed;
            }
            $decoded = json_decode($trimmed, true);
            $value = is_array($decoded) ? $decoded : [$trimmed];
        }

        if (!is_array($value)) {
            return '{}';
        }

        $clean = array_values(array_filter(
            array_map(fn ($v) => is_scalar($v) ? trim((string) $v) : '', $value),
            fn (string $v) => $v !== ''
        ));

        if (empty($clean)) {
            return '{}';
        }

        $escaped = array_map(function (string $item): string {
            $item = str_replace(['\\', '"'], ['\\\\', '\\"'], $item);
            return '"' . $item . '"';
        }, $clean);

        return '{' . implode(',', $escaped) . '}';
    }
}
