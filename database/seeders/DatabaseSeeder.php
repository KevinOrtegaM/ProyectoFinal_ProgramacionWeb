<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $demoPassword = Hash::make('PerfilDemo2026!');

        $members = [
            ['name' => 'Kevin Ortega', 'email' => 'kevin.ortega@example.test'],
            ['name' => 'Ryan Alegria', 'email' => 'ryan.alegria@example.test'],
            ['name' => 'Monserrat Gallardo', 'email' => 'monserrat.gallardo@example.test'],
        ];

        foreach ($members as $member) {
            $user = User::firstOrCreate(
                ['email' => $member['email']],
                ['name' => $member['name'], 'password' => $demoPassword],
            );

            $user->profile()->firstOrCreate([], [
                'professional_title' => 'Estudiante de Bachiller',
                'presentation' => 'Presentacion profesional pendiente de completar.',
                'education' => 'Formacion academica pendiente de completar.',
            ]);
        }
    }
}
