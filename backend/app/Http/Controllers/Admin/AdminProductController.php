<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\ProductRequest;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class AdminProductController extends Controller
{
    /**
     * Display a listing of all products.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Product::query()
            ->with('umkm')
            ->orderBy('created_at', 'desc');

        if ($request->filled('umkm_id')) {
            $query->where('umkm_id', $request->umkm_id);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        return ProductResource::collection($query->get());
    }

    /**
     * Store a newly created product.
     */
    public function store(ProductRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $product = Product::create($validated);

        return response()->json([
            'message' => 'Produk katalog berhasil ditambahkan.',
            'data' => new ProductResource($product->load('umkm')),
        ], 201);
    }

    /**
     * Display the specified product.
     */
    public function show(string $id): JsonResponse
    {
        $product = Product::with('umkm')->findOrFail($id);

        return response()->json([
            'data' => new ProductResource($product),
        ]);
    }

    /**
     * Update the specified product.
     */
    public function update(ProductRequest $request, string $id): JsonResponse
    {
        $product = Product::findOrFail($id);
        $validated = $request->validated();

        $product->update($validated);

        return response()->json([
            'message' => 'Produk katalog berhasil diperbarui.',
            'data' => new ProductResource($product->fresh()->load('umkm')),
        ]);
    }

    /**
     * Remove the specified product.
     */
    public function destroy(string $id): JsonResponse
    {
        $product = Product::findOrFail($id);
        $product->delete();

        return response()->json([
            'message' => 'Produk katalog berhasil dihapus.',
        ]);
    }
}
