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

    public function test_user_can_delete_message_single_chat_and_all_chats(): void
    {
        $alice = User::factory()->create(['name' => 'Alice']);
        $alice->assignRole('user');

        $bob = User::factory()->create(['name' => 'Bob']);
        $bob->assignRole('user');

        $carol = User::factory()->create(['name' => 'Carol']);
        $carol->assignRole('user');

        $stranger = User::factory()->create(['name' => 'Stranger']);
        $stranger->assignRole('user');

        FriendRequest::create([
            'sender_id' => $alice->id,
            'receiver_id' => $bob->id,
            'status' => FriendRequest::STATUS_ACCEPTED,
        ]);

        FriendRequest::create([
            'sender_id' => $alice->id,
            'receiver_id' => $carol->id,
            'status' => FriendRequest::STATUS_ACCEPTED,
        ]);

        $msg1 = $this->actingAs($alice)
            ->postJson("/chats/{$bob->id}/messages", ['body' => 'Msg 1'])
            ->assertOk()
            ->json('message.id');

        $this->actingAs($alice)
            ->postJson("/chats/{$bob->id}/messages", ['body' => 'Msg 2'])
            ->assertOk();

        $this->actingAs($alice)
            ->postJson("/chats/{$carol->id}/messages", ['body' => 'Hi Carol'])
            ->assertOk();

        // Stranger cannot delete Alice/Bob message
        $this->actingAs($stranger)
            ->deleteJson("/chats/messages/{$msg1}")
            ->assertForbidden();

        // Alice deletes single message
        $this->actingAs($alice)
            ->deleteJson("/chats/messages/{$msg1}")
            ->assertOk()
            ->assertJsonPath('status', 'deleted');

        $this->actingAs($alice)
            ->getJson("/chats/{$bob->id}/messages")
            ->assertOk()
            ->assertJsonCount(1, 'messages');

        // Alice deletes single chat with Bob (Carol chat stays intact)
        $this->actingAs($alice)
            ->deleteJson("/chats/{$bob->id}")
            ->assertOk()
            ->assertJsonPath('status', 'deleted');

        $this->actingAs($alice)
            ->getJson("/chats/{$bob->id}/messages")
            ->assertOk()
            ->assertJsonCount(0, 'messages');

        $this->actingAs($alice)
            ->getJson("/chats/{$carol->id}/messages")
            ->assertOk()
            ->assertJsonCount(1, 'messages');

        // Alice deletes all chats at once
        $this->actingAs($alice)
            ->deleteJson('/chats')
            ->assertOk()
            ->assertJsonPath('status', 'deleted');

        $this->actingAs($alice)
            ->getJson("/chats/{$carol->id}/messages")
            ->assertOk()
            ->assertJsonCount(0, 'messages');

        // Alice sends messages again and deletes selected chats
        $this->actingAs($alice)
            ->postJson("/chats/{$bob->id}/messages", ['body' => 'Back Bob'])
            ->assertOk();
        $this->actingAs($alice)
            ->postJson("/chats/{$carol->id}/messages", ['body' => 'Back Carol'])
            ->assertOk();

        $this->actingAs($alice)
            ->postJson('/chats/delete-selected', ['friend_ids' => [$bob->id]])
            ->assertOk()
            ->assertJsonPath('status', 'deleted');

        $this->actingAs($alice)
            ->getJson("/chats/{$bob->id}/messages")
            ->assertOk()
            ->assertJsonCount(0, 'messages');

        $this->actingAs($alice)
            ->getJson("/chats/{$carol->id}/messages")
            ->assertOk()
            ->assertJsonCount(1, 'messages');
    }
}
