<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolePermissionSeeder extends Seeder
{
    /**
     * Seed standard 'user' and 'admin' roles for InstaClone.
     */
    public function run(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $permissions = [
            'create post',
            'view all activities',
            'moderate posts',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission, 'guard_name' => 'web']);
        }

        $userRole = Role::firstOrCreate(['name' => 'user', 'guard_name' => 'web']);
        $adminRole = Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']);

        $userRole->syncPermissions(['create post']);
        $adminRole->syncPermissions($permissions);

        $admin = User::firstOrCreate(
            ['email' => 'admin@instaclone.test'],
            [
                'name' => 'Friend Zone Admin',
                'phone' => '+91 9000000000',
                'password' => Hash::make('password'),
            ]
        );
        $admin->syncRoles(['admin']);
    }
}
