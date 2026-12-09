<?php

namespace Tests\Feature;

use App\Models\ActivityLog;
use App\Models\User;
use Database\Seeders\AdminSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminPanelTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_seeder_creates_demo_admin_and_can_login_to_admin_panel(): void
    {
        $this->seed(AdminSeeder::class);

        $admin = User::where('email', 'admin@friendzone.com')->first();
        $this->assertNotNull($admin);
        $this->assertTrue($admin->hasRole('admin'));

        $this->post('/login', [
            'email' => 'admin@friendzone.com',
            'password' => 'admin12345',
        ])->assertRedirect('/admin');

        $this->actingAs($admin)
            ->get('/admin')
            ->assertOk();
    }

    public function test_admin_is_view_only_and_can_ban_and_unban_users(): void
    {
        $this->seed(AdminSeeder::class);

        $admin = User::where('email', 'admin@friendzone.com')->first();

        $member = User::factory()->create(['name' => 'Bad Actor']);
        $member->assignRole('user');

        // Admin cannot create posts or send friend requests
        $this->actingAs($admin)
            ->post('/posts', ['heading' => 'Admin Post'])
            ->assertForbidden();

        $this->actingAs($admin)
            ->post("/friends/request/{$member->id}")
            ->assertForbidden();

        // Admin bans member
        $this->actingAs($admin)
            ->post("/admin/users/{$member->id}/toggle-ban")
            ->assertRedirect();

        $this->assertTrue($member->fresh()->is_banned);

        // Log out admin before testing banned member login
        $this->post('/logout');

        // Banned member cannot login
        $this->post('/login', [
            'email' => $member->email,
            'password' => 'password',
        ])->assertSessionHasErrors('email');

        // Banned member with active session gets logged out
        $this->actingAs($member->refresh())
            ->get('/')
            ->assertRedirect('/login');

        // Admin unbans member
        $this->actingAs($admin)
            ->post("/admin/users/{$member->id}/toggle-ban")
            ->assertRedirect();

        $this->assertFalse($member->fresh()->is_banned);
    }

    public function test_activity_history_keeps_one_month_and_prunes_older_records(): void
    {
        $this->seed(AdminSeeder::class);

        $member = User::factory()->create(['name' => 'History User']);
        $member->assignRole('user');

        $oldLog = ActivityLog::create([
            'user_id' => $member->id,
            'type' => 'post',
            'description' => 'Very old post from 2 months ago',
        ]);
        $oldLog->forceFill(['created_at' => now()->subMonths(2)])->saveQuietly();

        $recentLog = ActivityLog::create([
            'user_id' => $member->id,
            'type' => 'like',
            'description' => 'Liked a recent post',
        ]);

        $this->actingAs($member)
            ->get('/history')
            ->assertOk();

        $this->assertDatabaseMissing('activity_logs', ['id' => $oldLog->id]);
        $this->assertDatabaseHas('activity_logs', ['id' => $recentLog->id]);
    }
}
