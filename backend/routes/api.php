<?php

use App\Http\Controllers\Admin\AdminDusunController;
use App\Http\Controllers\Admin\AdminHarvestController;
use App\Http\Controllers\Admin\AdminHeritageController;
use App\Http\Controllers\Admin\AdminProductController;
use App\Http\Controllers\Admin\AdminUmkmController;
use App\Http\Controllers\Admin\UploadController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\GeoController;
use App\Http\Controllers\HistoryController;
use App\Http\Controllers\TrendController;
use App\Http\Controllers\UmkmController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes (Prefix: /api/v1)
|--------------------------------------------------------------------------
|
| Note: In bootstrap/app.php, apiPrefix is configured as 'api/v1'.
|
*/

// Health Check
Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'app' => 'Gumi Pengadangan Barat API',
        'version' => '2.0.0',
        'timestamp' => now()->toIso8601String(),
    ]);
});

// --------------------------------------------------------------------------
// Public Endpoints
// --------------------------------------------------------------------------
Route::get('/umkm', [UmkmController::class, 'index']);
Route::get('/umkm/{slug}', [UmkmController::class, 'show']);

Route::get('/geo/dusun', [GeoController::class, 'dusun']);
Route::get('/geo/production', [GeoController::class, 'production']);
Route::get('/trails', [GeoController::class, 'trails']);

Route::get('/production/trends', [TrendController::class, 'trends']);

Route::get('/histories', [HistoryController::class, 'index']);
Route::get('/histories/{slug}', [HistoryController::class, 'show']);

// Public Auth (Throttle: 5 attempts per minute per IP)
Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:5,1');

// --------------------------------------------------------------------------
// Protected Admin Endpoints (Auth: Sanctum Session / Token)
// --------------------------------------------------------------------------
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/auth/user', [AuthController::class, 'user']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    // Admin CRUD Resources
    Route::apiResource('admin/umkm', AdminUmkmController::class);
    Route::apiResource('admin/products', AdminProductController::class);
    Route::apiResource('admin/histories', AdminHeritageController::class);
    Route::apiResource('admin/harvests', AdminHarvestController::class);

    // Helpers
    Route::get('/admin/dusuns', [AdminDusunController::class, 'index']);
    Route::post('/admin/uploads', [UploadController::class, 'store']);
});
