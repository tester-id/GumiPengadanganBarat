<?php

namespace App\Http\Controllers;

use App\Models\HeritageSite;
use App\Models\UmkmCommodity;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class GeoController extends Controller
{
    /**
     * Get GeoJSON boundaries of dusun with aggregated production tonnage for choropleth mapping.
     */
    public function dusun(Request $request): JsonResponse
    {
        $targetYear = $request->query('year');
        $targetCommodity = $request->query('commodity');

        $query = DB::table('dusun as d')
            ->leftJoin('production_records as p', function ($join) use ($targetYear, $targetCommodity) {
                $join->on('p.dusun_id', '=', 'd.id');
                if ($targetYear) {
                    $join->where('p.year', '=', (int) $targetYear);
                }
                if ($targetCommodity && $targetCommodity !== 'ALL') {
                    $join->where('p.commodity_name', '=', $targetCommodity);
                }
            })
            ->select(
                'd.id',
                'd.slug',
                'd.name',
                DB::raw('COALESCE(SUM(p.volume_tonnes), 0)::NUMERIC as total_tonnes'),
                DB::raw('COUNT(p.id) as record_count'),
                DB::raw('ST_AsGeoJSON(d.boundary, 5) as geojson')
            )
            ->groupBy('d.id', 'd.slug', 'd.name', 'd.boundary')
            ->orderBy('d.name');

        $rows = $query->get();

        $features = $rows->map(function ($row) {
            $totalTonnes = (float) $row->total_tonnes;
            return [
                'type' => 'Feature',
                'id' => (string) $row->id,
                'properties' => [
                    'id' => (string) $row->id,
                    'slug' => (string) $row->slug,
                    'name' => (string) $row->name,
                    'total_tonnes' => $totalTonnes,
                    'totalTonnes' => $totalTonnes,
                    'record_count' => (int) $row->record_count,
                ],
                'geometry' => json_decode($row->geojson, true),
            ];
        });

        return response()->json([
            'type' => 'FeatureCollection',
            'features' => $features,
        ]);
    }

    /**
     * Get GeoJSON FeatureCollection of all PUBLISHED UMKM commodities as Points.
     */
    public function production(Request $request): JsonResponse
    {
        $category = $request->query('category');

        $query = UmkmCommodity::query()
            ->published()
            ->orderBy('created_at', 'desc');

        if ($category && $category !== 'ALL') {
            $query->where('category', $category);
        }

        $umkms = $query->get();

        $features = $umkms->map(function (UmkmCommodity $item) {
            return [
                'type' => 'Feature',
                'id' => (string) $item->id,
                'properties' => [
                    'id' => (string) $item->id,
                    'slug' => (string) $item->slug,
                    'name' => (string) $item->name,
                    'category' => (string) $item->category,
                    'status' => (string) $item->status,
                    'owner_name' => (string) $item->owner_name,
                    'ownerName' => (string) $item->owner_name,
                    'phone_number' => (string) $item->phone_number,
                    'phoneNumber' => (string) $item->phone_number,
                    'description' => $item->description,
                    'address' => $item->address,
                    'gallery_images' => $item->gallery_images ?? [],
                    'galleryImages' => $item->gallery_images ?? [],
                ],
                'geometry' => [
                    'type' => 'Point',
                    'coordinates' => [(float) $item->longitude, (float) $item->latitude],
                ],
            ];
        });

        return response()->json([
            'type' => 'FeatureCollection',
            'features' => $features,
        ]);
    }

    /**
     * Get GeoJSON of the historic trail (LineString + site Points ordered chronologically).
     */
    public function trails(Request $request): JsonResponse
    {
        $sites = HeritageSite::query()
            ->published()
            ->ordered()
            ->get();

        $lineCoordinates = [];
        $siteFeatures = [];

        foreach ($sites as $site) {
            $coord = [(float) $site->longitude, (float) $site->latitude];
            $lineCoordinates[] = $coord;

            $siteFeatures[] = [
                'type' => 'Feature',
                'id' => (string) $site->id,
                'properties' => [
                    'id' => (string) $site->id,
                    'slug' => (string) $site->slug,
                    'name' => (string) $site->name,
                    'subcategory' => (string) $site->subcategory,
                    'order_in_trail' => (int) $site->order_in_trail,
                    'orderInTrail' => (int) $site->order_in_trail,
                    'address' => (string) $site->address,
                    'short_desc' => (string) $site->short_desc,
                    'shortDesc' => (string) $site->short_desc,
                    'google_maps_url' => (string) $site->google_maps_url,
                    'googleMapsUrl' => (string) $site->google_maps_url,
                    'image_url' => $site->image_url,
                    'imageUrl' => $site->image_url,
                ],
                'geometry' => [
                    'type' => 'Point',
                    'coordinates' => $coord,
                ],
            ];
        }

        $features = [];

        // Add LineString connecting all stops in sequence
        if (count($lineCoordinates) >= 2) {
            $features[] = [
                'type' => 'Feature',
                'properties' => [
                    'name' => 'Rute Napak Tilas Wisata Sejarah Religi Pengadangan Barat',
                    'stop_count' => count($lineCoordinates),
                ],
                'geometry' => [
                    'type' => 'LineString',
                    'coordinates' => $lineCoordinates,
                ],
            ];
        }

        // Add point markers
        foreach ($siteFeatures as $siteFeature) {
            $features[] = $siteFeature;
        }

        return response()->json([
            'type' => 'FeatureCollection',
            'features' => $features,
        ]);
    }
}
