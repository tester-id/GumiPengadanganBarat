<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class GumiApiTest extends TestCase
{
    public function test_health_check_endpoint(): void
    {
        $response = $this->getJson('/api/v1/health');

        $response->assertStatus(200)
            ->assertJson([
                'status' => 'ok',
                'app' => 'Gumi Pengadangan Barat API',
                'version' => '2.0.0',
            ]);
    }

    public function test_public_umkm_list_endpoint(): void
    {
        $response = $this->getJson('/api/v1/umkm');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    '*' => [
                        'id',
                        'slug',
                        'name',
                        'category',
                        'status',
                        'latitude',
                        'longitude',
                    ]
                ]
            ]);
    }

    public function test_public_dusun_geojson_endpoint(): void
    {
        $response = $this->getJson('/api/v1/geo/dusun');

        $response->assertStatus(200)
            ->assertJson([
                'type' => 'FeatureCollection',
            ])
            ->assertJsonStructure([
                'type',
                'features' => [
                    '*' => [
                        'type',
                        'id',
                        'properties',
                        'geometry',
                    ]
                ]
            ]);
    }

    public function test_public_trails_geojson_endpoint(): void
    {
        $response = $this->getJson('/api/v1/trails');

        $response->assertStatus(200)
            ->assertJson([
                'type' => 'FeatureCollection',
            ]);
    }

    public function test_admin_authentication_and_user_profile(): void
    {
        // 1. Attempt login with valid seeded credentials
        $loginResponse = $this->postJson('/api/v1/auth/login', [
            'email' => 'admin@pengadanganbarat.desa.id',
            'password' => 'PengadanganBarat2026!',
        ]);

        $loginResponse->assertStatus(200)
            ->assertJsonStructure([
                'message',
                'token',
                'data' => [
                    'id',
                    'email',
                    'role',
                ]
            ]);

        $token = $loginResponse->json('token');

        // 2. Fetch authenticated user profile using token
        $userResponse = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/auth/user');

        $userResponse->assertStatus(200)
            ->assertJsonPath('data.email', 'admin@pengadanganbarat.desa.id')
            ->assertJsonPath('data.role', 'ADMIN');
    }

    public function test_protected_routes_reject_unauthenticated_requests(): void
    {
        $response = $this->getJson('/api/v1/auth/user');
        $response->assertStatus(401);

        $adminUmkm = $this->getJson('/api/v1/admin/umkm');
        $adminUmkm->assertStatus(401);
    }
}
