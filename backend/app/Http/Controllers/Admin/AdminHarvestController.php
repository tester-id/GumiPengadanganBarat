<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\ProductionRecordRequest;
use App\Http\Resources\ProductionRecordResource;
use App\Models\ProductionRecord;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class AdminHarvestController extends Controller
{
    /**
     * Display a listing of all harvest records.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = ProductionRecord::query()
            ->with('dusun')
            ->orderBy('year', 'desc');

        if ($request->filled('commodity')) {
            $query->where('commodity_name', $request->commodity);
        }

        if ($request->filled('dusun_id')) {
            $query->where('dusun_id', $request->dusun_id);
        }

        return ProductionRecordResource::collection($query->get());
    }

    /**
     * Store a newly created harvest record.
     */
    public function store(ProductionRecordRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $record = ProductionRecord::create($validated);

        return response()->json([
            'message' => 'Data riwayat panen berhasil disimpan.',
            'data' => new ProductionRecordResource($record->load('dusun')),
        ], 201);
    }

    /**
     * Display the specified harvest record.
     */
    public function show(string $id): JsonResponse
    {
        $record = ProductionRecord::with('dusun')->findOrFail($id);

        return response()->json([
            'data' => new ProductionRecordResource($record),
        ]);
    }

    /**
     * Update the specified harvest record.
     */
    public function update(ProductionRecordRequest $request, string $id): JsonResponse
    {
        $record = ProductionRecord::findOrFail($id);
        $validated = $request->validated();

        $record->update($validated);

        return response()->json([
            'message' => 'Data riwayat panen berhasil diperbarui.',
            'data' => new ProductionRecordResource($record->fresh()->load('dusun')),
        ]);
    }

    /**
     * Remove the specified harvest record.
     */
    public function destroy(string $id): JsonResponse
    {
        $record = ProductionRecord::findOrFail($id);
        $record->delete();

        return response()->json([
            'message' => 'Data riwayat panen berhasil dihapus.',
        ]);
    }
}
