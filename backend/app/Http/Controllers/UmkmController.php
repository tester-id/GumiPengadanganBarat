<?php

namespace App\Http\Controllers;

use App\Http\Resources\UmkmResource;
use App\Models\UmkmCommodity;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;

class UmkmController extends Controller
{
    /**
     * Get published UMKM list with optional category and search filters.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = UmkmCommodity::query()
            ->published()
            ->with(['products' => function ($q) {
                $q->published();
            }])
            ->orderBy('created_at', 'desc');

        if ($request->filled('category') && $request->category !== 'ALL') {
            $query->where('category', $request->category);
        }

        if ($request->filled('search')) {
            $search = '%' . $request->search . '%';
            $query->where(function ($q) use ($search) {
                $q->where('name', 'ilike', $search)
                  ->orWhere('description', 'ilike', $search)
                  ->orWhere('owner_name', 'ilike', $search);
            });
        }

        if ($request->filled('limit')) {
            $query->limit((int) $request->limit);
        }

        return UmkmResource::collection($query->get());
    }

    /**
     * Get detail of a published UMKM by slug or ID.
     */
    public function show(string $slug): JsonResponse
    {
        $umkm = UmkmCommodity::query()
            ->where(function ($q) use ($slug) {
                $q->where('slug', $slug);
                if (Str::isUuid($slug)) {
                    $q->orWhere('id', $slug);
                }
            })
            ->published()
            ->with(['products' => function ($q) {
                $q->published();
            }])
            ->first();

        if (!$umkm) {
            return response()->json([
                'error' => 'UMKM tidak ditemukan atau belum berstatus terbit.',
            ], 404);
        }

        return response()->json([
            'data' => new UmkmResource($umkm),
        ]);
    }
}
