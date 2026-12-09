<?php

namespace Tests\Feature;

use App\Models\Post;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PostFeedTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_home_page_requires_login_and_displays_all_users_posts(): void
    {
        $this->get('/')->assertRedirect('/login');

        $user1 = User::factory()->create(['name' => 'Aarav']);
        $user2 = User::factory()->create(['name' => 'Meera']);

        $user1->posts()->create(['caption' => 'First sunset shot']);
        $user2->posts()->create(['caption' => 'Weekend studio vibes']);

        $response = $this->actingAs($user1)->get('/');

        $response->assertOk();
        $response->assertSee('First sunset shot');
        $response->assertSee('Weekend studio vibes');
    }

    public function test_authenticated_user_can_create_like_comment_and_delete_own_post(): void
    {
        $user = User::factory()->create();
        $user->assignRole('user');

        // Create post with heading and caption
        $this->actingAs($user)
            ->post('/posts', [
                'heading' => 'My First Heading',
                'caption' => '<p>Hello Friend Zone!</p>',
            ])
            ->assertRedirect();

        $post = Post::where('heading', 'My First Heading')->firstOrFail();

        // Owner can edit post
        $this->actingAs($user)
            ->patch("/posts/{$post->id}", [
                'heading' => 'Updated Heading',
                'caption' => '<p>Updated paragraph</p>',
            ])
            ->assertRedirect();

        $this->assertSame('Updated Heading', $post->fresh()->heading);

        // Like post
        $this->actingAs($user)
            ->post("/posts/{$post->id}/like")
            ->assertRedirect();
        $this->assertDatabaseCount('post_likes', 1);

        // Unlike post
        $this->actingAs($user)
            ->post("/posts/{$post->id}/like")
            ->assertRedirect();
        $this->assertDatabaseCount('post_likes', 0);

        // Save & unsave post
        $this->actingAs($user)
            ->post("/posts/{$post->id}/save")
            ->assertRedirect();
        $this->assertDatabaseCount('saved_posts', 1);

        $this->actingAs($user)
            ->post("/posts/{$post->id}/save")
            ->assertRedirect();
        $this->assertDatabaseCount('saved_posts', 0);

        // Dislike & Share post
        $this->actingAs($user)
            ->post("/posts/{$post->id}/dislike")
            ->assertRedirect();
        $this->assertDatabaseCount('post_dislikes', 1);

        $this->actingAs($user)
            ->post("/posts/{$post->id}/share")
            ->assertRedirect();
        $this->assertSame(1, $post->fresh()->shares_count);

        // Comment on post
        $this->actingAs($user)
            ->post("/posts/{$post->id}/comments", ['body' => 'Awesome post!'])
            ->assertRedirect();
        $this->assertDatabaseHas('post_comments', [
            'post_id' => $post->id,
            'body' => 'Awesome post!',
        ]);

        // Another user cannot delete it
        $otherUser = User::factory()->create();
        $otherUser->assignRole('user');
        $this->actingAs($otherUser)
            ->delete("/posts/{$post->id}")
            ->assertForbidden();

        // Owner can delete it
        $this->actingAs($user)
            ->delete("/posts/{$post->id}")
            ->assertRedirect();
        $this->assertDatabaseCount('posts', 0);
    }

    public function test_user_can_create_story_and_article_posts(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();
        $user->assignRole('user');

        $videoFile = UploadedFile::fake()->create('reel.mp4', 100, 'video/mp4');

        $this->actingAs($user)
            ->post('/posts', [
                'post_type' => 'story',
                'heading' => 'Weekend Story',
                'caption' => '<p>Having fun!</p>',
                'media' => $videoFile,
            ])
            ->assertRedirect();

        $this->actingAs($user)
            ->post('/posts', [
                'post_type' => 'post',
                'heading' => 'Regular Post',
                'caption' => '<p>Deep dive into Laravel.</p>',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('posts', [
            'user_id' => $user->id,
            'post_type' => 'story',
            'heading' => 'Weekend Story',
            'media_type' => 'video',
        ]);

        $this->assertDatabaseHas('posts', [
            'user_id' => $user->id,
            'post_type' => 'post',
            'heading' => 'Regular Post',
        ]);
    }

    public function test_only_admin_can_view_all_activities_and_moderate_posts(): void
    {
        $admin = User::where('email', 'admin@instaclone.test')->firstOrFail();
        $user = User::factory()->create();
        $user->assignRole('user');

        $post = $user->posts()->create(['caption' => 'User post']);

        $this->actingAs($user)
            ->get('/admin/activities')
            ->assertForbidden();

        $this->actingAs($admin)
            ->get('/admin/activities')
            ->assertOk()
            ->assertSee('User post');

        $this->actingAs($admin)
            ->delete("/posts/{$post->id}")
            ->assertRedirect();

        $this->assertDatabaseCount('posts', 0);
    }
}
