<?php

namespace Tests\Feature;

use App\Models\FriendRequest;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FriendRequestTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_user_can_send_accept_and_decline_friend_requests(): void
    {
        $sender = User::factory()->create(['name' => 'Aarav']);
        $sender->assignRole('user');

        $receiver = User::factory()->create(['name' => 'Meera']);
        $receiver->assignRole('user');

        // Send friend request
        $this->actingAs($sender)
            ->post("/friends/request/{$receiver->id}")
            ->assertRedirect();

        $friendRequest = FriendRequest::where('sender_id', $sender->id)
            ->where('receiver_id', $receiver->id)
            ->firstOrFail();

        $this->assertSame(FriendRequest::STATUS_PENDING, $friendRequest->status);

        // Receiver sees the incoming request on /friend-requests
        $this->actingAs($receiver)
            ->get('/friend-requests')
            ->assertOk()
            ->assertSee('Aarav');

        // Stranger cannot accept
        $stranger = User::factory()->create();
        $this->actingAs($stranger)
            ->post("/friends/requests/{$friendRequest->id}/accept")
            ->assertForbidden();

        // Receiver accepts
        $this->actingAs($receiver)
            ->post("/friends/requests/{$friendRequest->id}/accept")
            ->assertRedirect();

        $this->assertSame(FriendRequest::STATUS_ACCEPTED, $friendRequest->fresh()->status);

        // Decline / remove connection
        $this->actingAs($receiver)
            ->post("/friends/requests/{$friendRequest->id}/decline")
            ->assertRedirect();

        $this->assertDatabaseCount('friend_requests', 0);
    }
}
