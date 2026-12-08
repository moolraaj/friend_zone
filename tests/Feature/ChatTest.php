<?php

namespace Tests\Feature;

use App\Models\FriendRequest;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ChatTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_only_accepted_friends_can_chat_and_track_unread_counts(): void
    {
        $alice = User::factory()->create(['name' => 'Alice']);
        $alice->assignRole('user');

        $bob = User::factory()->create(['name' => 'Bob']);
        $bob->assignRole('user');

        // Not friends yet -> 403
        $this->actingAs($alice)
            ->postJson("/chats/{$bob->id}/messages", ['body' => 'Hi Bob'])
            ->assertForbidden();

        // Become friends
        FriendRequest::create([
            'sender_id' => $alice->id,
            'receiver_id' => $bob->id,
            'status' => FriendRequest::STATUS_ACCEPTED,
        ]);

        // Alice sends message to Bob
        $this->actingAs($alice)
            ->postJson("/chats/{$bob->id}/messages", ['body' => 'Hey Bob!'])
            ->assertOk()
            ->assertJsonPath('message.body', 'Hey Bob!');

        // Bob sees 1 unread message
        $this->actingAs($bob)
            ->getJson('/chats/unread')
            ->assertOk()
            ->assertJsonPath('total_unread', 1);

        // Bob opens conversation -> marks as read
        $this->actingAs($bob)
            ->getJson("/chats/{$alice->id}/messages")
            ->assertOk()
            ->assertJsonCount(1, 'messages');

        $this->actingAs($bob)
            ->getJson('/chats/unread')
            ->assertOk()
            ->assertJsonPath('total_unread', 0);
    }
}
