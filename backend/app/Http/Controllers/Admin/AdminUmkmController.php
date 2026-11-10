<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\UmkmRequest;
use App\Http\Resources\UmkmResource;
use App\Models\UmkmCommodity;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class AdminUmkmController extends Controller
{
    /**
     * Display a listing of all UMKMs (DRAFT, PUBLISHED, ARCHIVED).
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = UmkmCommodity::query()
            ->with('products')
            ->orderBy('created_at', 'desc');

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('category') && $request->category !== 'ALL') {
            $query->where('category', $request->category);
        }

        return UmkmResource::collection($query->get());
    }

    /**
     * Store a newly created UMKM in storage.
     */
    public function store(UmkmRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $umkm = UmkmCommodity::create($validated);

        return response()->json([
            'message' => 'Data UMKM berhasil disimpan.',
            'data' => new UmkmResource($umkm),
        ], 201);
    }

    /**
     * Display the specified UMKM.
     */
    public function show(string $id): JsonResponse
    {
        $umkm = UmkmCommodity::with('products')->findOrFail($id);

        return response()->json([
            'data' => new UmkmResource($umkm),
        ]);
    }

    /**
     * Update the specified UMKM in storage.
     */
    public function update(UmkmRequest $request, string $id): JsonResponse
    {
        $umkm = UmkmCommodity::findOrFail($id);
        $validated = $request->validated();

        $umkm->update($validated);

        return response()->json([
            'message' => 'Data UMKM berhasil diperbarui.',
            'data' => new UmkmResource($umkm->fresh()),
        ]);
    }

    /**
     * Remove the specified UMKM: Soft-archives to ARCHIVED to preserve harvest records.
     */
    public function destroy(Request $request, string $id): JsonResponse
    {
        $umkm = UmkmCommodity::findOrFail($id);

        if ($request->boolean('force')) {
            $umkm->delete();
            return response()->json([
                'message' => 'UMKM berhasil dihapus permanen.',
            ]);
        }

        // Standard requirement: soft-archive to ARCHIVED
        $umkm->update(['status' => 'ARCHIVED']);

        return response()->json([
            'message' => 'UMKM berhasil diarsipkan untuk menjaga integritas data panen.',
            'data' => new UmkmResource($umkm),
        ]);
    }
}
