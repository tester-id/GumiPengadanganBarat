<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * Authenticate admin via Sanctum SPA session & cookie / token.
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $throttleKey = 'login:' . $request->ip();

        if (RateLimiter::tooManyAttempts($throttleKey, 5)) {
            $seconds = RateLimiter::availableIn($throttleKey);
            return response()->json([
                'error' => "Terlalu banyak percobaan login. Silakan tunggu {$seconds} detik.",
            ], 429);
        }

        $credentials = $request->only('email', 'password');

        if (!Auth::attempt($credentials, true)) {
            RateLimiter::hit($throttleKey, 60);
            return response()->json([
                'error' => 'Kombinasi email atau password salah. Pendaftaran publik ditutup.',
            ], 401);
        }

        RateLimiter::clear($throttleKey);

        $request->session()->regenerate();

        /** @var User $user */
        $user = Auth::user();

        // Create Sanctum token as well to support both Bearer token and Session Cookie
        $token = $user->createToken('admin-session')->plainTextToken;

        return response()->json([
            'message' => 'Login berhasil.',
            'token' => $token,
            'data' => new UserResource($user),
        ]);
    }

    /**
     * Get authenticated user profile.
     */
    public function user(Request $request): JsonResponse
    {
        $user = $request->user();

        if (!$user) {
            return response()->json(['error' => 'Unauthenticated.'], 401);
        }

        return response()->json([
            'data' => new UserResource($user),
        ]);
    }

    /**
     * Invalidate session and logout.
     */
    public function logout(Request $request): JsonResponse
    {
        if ($user = $request->user()) {
            $user->tokens()->delete();
        }

        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json([
            'message' => 'Sesi admin berhasil diakhiri.',
        ]);
    }
}
