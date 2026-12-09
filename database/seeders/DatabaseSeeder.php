<?php

namespace Database\Seeders;

use App\Models\Post;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            RolePermissionSeeder::class,
            AdminSeeder::class,
        ]);

        $rahul = User::firstOrCreate(
            ['email' => 'rahul@instaclone.test'],
            [
                'name' => 'Rahul Sharma',
                'phone' => '+91 9876543210',
                'password' => Hash::make('password'),
            ]
        );
        $rahul->syncRoles(['user']);

        $priya = User::firstOrCreate(
            ['email' => 'priya@instaclone.test'],
            [
                'name' => 'Priya Nair',
                'phone' => '+91 9876501234',
                'password' => Hash::make('password'),
            ]
        );
        $priya->syncRoles(['user']);

        if (Post::count() === 0) {
            $post1 = $rahul->posts()->create([
                'caption' => 'Morning coffee and clean Laravel + React code! Building our new Instagram-style feed today.',
            ]);
            $post1->comments()->create([
                'user_id' => $priya->id,
                'body' => 'Looking super clean! Love the minimalist UI.',
            ]);
            $post1->likes()->create(['user_id' => $priya->id]);

            $post2 = $priya->posts()->create([
                'caption' => 'Weekend photography walk in the city. Drop a heart if you love street shots!',
            ]);
            $post2->likes()->create(['user_id' => $rahul->id]);
        }
    }
}
