<?php

namespace App\Http\Controllers;

use App\Http\Resources\ProductionRecordResource;
use App\Models\ProductionRecord;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TrendController extends Controller
{
    /**
     * Get annual harvest production records with optional filters.
     */
    public function trends(Request $request): JsonResponse
    {
        $query = ProductionRecord::query()
            ->with('dusun')
            ->orderBy('year', 'asc');

        if ($request->filled('commodity') && $request->commodity !== 'ALL') {
            $query->where('commodity_name', $request->commodity);
        }

        if ($request->filled('group') && $request->group !== 'ALL') {
            $query->where('farmer_group', $request->group);
        }

        if ($request->filled('dusun') && $request->dusun !== 'ALL') {
            $query->where('dusun_id', $request->dusun);
        }

        $records = $query->get();

        return response()->json([
            'data' => ProductionRecordResource::collection($records),
        ]);
    }
}
