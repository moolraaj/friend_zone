<?php

namespace App\Http\Controllers;

use App\Models\Post;
use App\Models\PostComment;
use App\Models\PostLike;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class AdminActivityController extends Controller
{
    public function index(): Response
    {
        $stats = [
            'users' => User::count(),
            'posts' => Post::count(),
            'likes' => PostLike::count(),
            'comments' => PostComment::count(),
        ];

        $postActivities = Post::with('user:id,name')
            ->latest()
            ->take(15)
            ->get()
            ->map(fn (Post $post) => [
                'id' => 'post-' . $post->id,
                'type' => 'post',
                'actor' => $post->user->name,
                'description' => $post->caption
                    ? 'Published a post: "' . str($post->caption)->limit(70) . '"'
                    : 'Published a photo post',
                'timestamp' => $post->created_at->toIso8601String(),
                'time_ago' => $post->created_at->diffForHumans(),
            ]);

        $likeActivities = PostLike::with(['user:id,name', 'post.user:id,name'])
            ->latest()
            ->take(15)
            ->get()
            ->map(fn (PostLike $like) => [
                'id' => 'like-' . $like->id,
                'type' => 'like',
                'actor' => $like->user->name,
                'description' => "Liked {$like->post->user->name}'s post",
                'timestamp' => $like->created_at->toIso8601String(),
                'time_ago' => $like->created_at->diffForHumans(),
            ]);

        $commentActivities = PostComment::with(['user:id,name', 'post.user:id,name'])
            ->latest()
            ->take(15)
            ->get()
            ->map(fn (PostComment $comment) => [
                'id' => 'comment-' . $comment->id,
                'type' => 'comment',
                'actor' => $comment->user->name,
                'description' => "Commented on {$comment->post->user->name}'s post: \"" . str($comment->body)->limit(60) . '"',
                'timestamp' => $comment->created_at->toIso8601String(),
                'time_ago' => $comment->created_at->diffForHumans(),
            ]);

        $activities = $postActivities
            ->concat($likeActivities)
            ->concat($commentActivities)
            ->sortByDesc('timestamp')
            ->values()
            ->take(30);

        $users = User::with('roles:id,name')
            ->withCount('posts')
            ->latest()
            ->get()
            ->map(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'phone' => $u->phone,
                'role' => $u->getRoleNames()->first() ?? 'user',
                'posts_count' => $u->posts_count,
                'joined_at' => $u->created_at->diffForHumans(),
            ]);

        $posts = Post::with('user:id,name')
            ->withCount(['likes', 'comments'])
            ->latest()
            ->get()
            ->map(fn (Post $p) => [
                'id' => $p->id,
                'author' => $p->user->name,
                'caption' => $p->caption,
                'image_url' => $p->image_path,
                'likes_count' => $p->likes_count,
                'comments_count' => $p->comments_count,
                'created_at' => $p->created_at->diffForHumans(),
            ]);

        return Inertia::render('Admin/Activities', [
            'stats' => $stats,
            'activities' => $activities,
            'users' => $users,
            'posts' => $posts,
        ]);
    }
}
