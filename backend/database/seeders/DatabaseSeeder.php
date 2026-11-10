<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::firstOrCreate(
            ['email' => 'admin@pengadanganbarat.desa.id'],
            [
                'name' => 'Admin Desa Pengadangan Barat',
                'password' => Hash::make('PengadanganBarat2026!'),
                'role' => 'ADMIN',
                'email_verified_at' => now(),
            ]
        );
    }
}
