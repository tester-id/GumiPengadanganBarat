<?php

namespace App\Http\Controllers;

use App\Http\Resources\HeritageSiteResource;
use App\Models\HeritageSite;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;

class HistoryController extends Controller
{
    /**
     * Get published heritage sites ordered by sequence in historic trail.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $sites = HeritageSite::query()
            ->published()
            ->ordered()
            ->get();

        return HeritageSiteResource::collection($sites);
    }

    /**
     * Get single published heritage site by slug or ID.
     */
    public function show(string $slug): JsonResponse
    {
        $site = HeritageSite::query()
            ->where(function ($q) use ($slug) {
                $q->where('slug', $slug);
                if (Str::isUuid($slug)) {
                    $q->orWhere('id', $slug);
                }
            })
            ->published()
            ->first();

        if (!$site) {
            return response()->json([
                'error' => 'Situs bersejarah tidak ditemukan atau belum berstatus terbit.',
            ], 404);
        }

        return response()->json([
            'data' => new HeritageSiteResource($site),
        ]);
    }
}
