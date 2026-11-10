<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Dusun;
use Illuminate\Http\JsonResponse;

class AdminDusunController extends Controller
{
    /**
     * Get list of all dusuns for dropdown selectors.
     */
    public function index(): JsonResponse
    {
        $dusuns = Dusun::query()
            ->select('id', 'name', 'slug')
            ->orderBy('name')
            ->get();

        return response()->json([
            'data' => $dusuns,
        ]);
    }
}
