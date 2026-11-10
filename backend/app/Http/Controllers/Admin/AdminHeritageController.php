<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\HeritageSiteRequest;
use App\Http\Resources\HeritageSiteResource;
use App\Models\HeritageSite;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class AdminHeritageController extends Controller
{
    /**
     * Display a listing of all heritage sites.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = HeritageSite::query()->ordered();

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        return HeritageSiteResource::collection($query->get());
    }

    /**
     * Store a newly created heritage site.
     */
    public function store(HeritageSiteRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $site = HeritageSite::create($validated);

        return response()->json([
            'message' => 'Situs bersejarah berhasil ditambahkan.',
            'data' => new HeritageSiteResource($site),
        ], 201);
    }

    /**
     * Display the specified heritage site.
     */
    public function show(string $id): JsonResponse
    {
        $site = HeritageSite::findOrFail($id);

        return response()->json([
            'data' => new HeritageSiteResource($site),
        ]);
    }

    /**
     * Update the specified heritage site.
     */
    public function update(HeritageSiteRequest $request, string $id): JsonResponse
    {
        $site = HeritageSite::findOrFail($id);
        $validated = $request->validated();

        $site->update($validated);

        return response()->json([
            'message' => 'Situs bersejarah berhasil diperbarui.',
            'data' => new HeritageSiteResource($site->fresh()),
        ]);
    }

    /**
     * Remove the specified heritage site.
     */
    public function destroy(string $id): JsonResponse
    {
        $site = HeritageSite::findOrFail($id);
        $site->delete();

        return response()->json([
            'message' => 'Situs bersejarah berhasil dihapus.',
        ]);
    }
}
