<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class UploadController extends Controller
{
    /**
     * Upload an image, convert to WebP, and store in Supabase Storage or local fallback.
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'file' => ['required', 'file', 'mimes:jpeg,jpg,png,webp,avif', 'max:5120'], // Max 5MB
            'folder' => ['nullable', 'string', 'regex:/^[a-zA-Z0-9_\-\/]+$/'],
        ], [
            'file.required' => 'Berkas gambar wajib disertakan.',
            'file.mimes' => 'Format berkas harus berupa JPG, PNG, WebP, atau AVIF.',
            'file.max' => 'Ukuran berkas maksimal 5 MB.',
        ]);

        $file = $request->file('file');
        $folder = trim($request->input('folder', 'products'), '/');
        $safeFolder = preg_replace('/[^a-zA-Z0-9_\-\/]/', '_', $folder);

        // Convert to WebP using GD
        $imageString = file_get_contents($file->getRealPath());
        $image = @imagecreatefromstring($imageString);

        if (!$image) {
            return response()->json([
                'error' => 'Berkas tidak dapat diproses sebagai gambar.',
            ], 422);
        }

        // Preserve alpha transparency
        if (function_exists('imagepalettetotruecolor')) {
            imagepalettetotruecolor($image);
        }
        imagealphablending($image, true);
        imagesavealpha($image, true);

        ob_start();
        imagewebp($image, null, 85);
        $webpData = ob_get_clean();
        imagedestroy($image);

        if (!$webpData) {
            return response()->json([
                'error' => 'Gagal mengonversi gambar ke format WebP.',
            ], 500);
        }

        $filename = time() . '_' . Str::random(8) . '.webp';
        $relativePath = "{$safeFolder}/{$filename}";

        $supabaseUrl = rtrim(config('services.supabase.url', env('SUPABASE_URL', '')), '/');
        $supabaseKey = env('SUPABASE_SERVICE_ROLE_KEY', env('SUPABASE_ANON_KEY', ''));
        $bucket = env('SUPABASE_STORAGE_BUCKET', 'umkm-products');

        $uploadedToSupabase = false;
        $publicUrl = '';

        // Attempt Supabase Storage Upload
        if (!empty($supabaseUrl) && !empty($supabaseKey)) {
            try {
                $uploadEndpoint = "{$supabaseUrl}/storage/v1/object/{$bucket}/{$relativePath}";
                $response = Http::withHeaders([
                    'Authorization' => "Bearer {$supabaseKey}",
                    'apikey' => $supabaseKey,
                    'Content-Type' => 'image/webp',
                    'x-upsert' => 'true',
                ])->withBody($webpData, 'image/webp')->post($uploadEndpoint);

                if ($response->successful()) {
                    $uploadedToSupabase = true;
                    $publicUrl = "{$supabaseUrl}/storage/v1/object/public/{$bucket}/{$relativePath}";
                }
            } catch (\Throwable $e) {
                // Log and fallback to local storage
                report($e);
            }
        }

        // Fallback to local public disk if Supabase Storage unavailable
        if (!$uploadedToSupabase) {
            Storage::disk('public')->put("uploads/{$relativePath}", $webpData);
            $publicUrl = asset("storage/uploads/{$relativePath}");
        }

        return response()->json([
            'message' => 'Gambar berhasil dioptimasi ke WebP dan disimpan.',
            'data' => [
                'url' => $publicUrl,
                'path' => $relativePath,
                'provider' => $uploadedToSupabase ? 'supabase' : 'local',
            ],
        ], 201);
    }
}
