<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Post;
use App\Models\PostComment;
use App\Models\PostDislike;
use App\Models\PostLike;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminActivityController extends Controller
{
    public function index(Request $request): Response
    {
        ActivityLog::pruneExpired();

        $stats = [
            'users' => User::whereDoesntHave('roles', fn ($q) => $q->where('name', 'admin'))->count(),
            'banned_users' => User::where('is_banned', true)->whereDoesntHave('roles', fn ($q) => $q->where('name', 'admin'))->count(),
            'posts' => Post::where(function ($q) {
                $q->where('post_type', '!=', 'story')->orWhereNull('post_type');
            })->count(),
            'stories' => Post::where('post_type', 'story')->count(),
            'likes' => PostLike::count(),
            'dislikes' => PostDislike::count(),
            'shares' => (int) Post::sum('shares_count'),
            'comments' => PostComment::count(),
        ];

        $activities = ActivityLog::with('user:id,name')
            ->where('created_at', '>=', now()->subMonth())
            ->latest()
            ->get()
            ->map(fn (ActivityLog $log) => [
                'id' => $log->id,
                'type' => $log->type,
                'actor' => $log->user?->name ?? 'User',
                'description' => $log->description,
                'time_ago' => $log->created_at->diffForHumans(),
                'exact_time' => $log->created_at->format('M d, Y h:i A'),
            ]);

        $users = User::with('roles:id,name')
            ->whereDoesntHave('roles', fn ($q) => $q->where('name', 'admin'))
            ->withCount([
                'posts',
                'posts as stories_count' => fn ($q) => $q->where('post_type', 'story'),
            ])
            ->latest()
            ->get()
            ->map(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'phone' => $u->phone,
                'avatar' => $u->avatar,
                'role' => $u->getRoleNames()->first() ?? 'user',
                'is_banned' => (bool) $u->is_banned,
                'posts_count' => $u->posts_count,
                'stories_count' => $u->stories_count,
                'joined_at' => $u->created_at->diffForHumans(),
            ]);

        $posts = Post::with('user:id,name')
            ->withCount(['likes', 'dislikes', 'comments'])
            ->latest()
            ->get()
            ->map(fn (Post $p) => [
                'id' => $p->id,
                'user_id' => $p->user_id,
                'post_type' => $p->post_type ?? 'post',
                'author' => $p->user->name,
                'heading' => $p->heading,
                'caption' => trim(strip_tags((string) $p->caption)),
                'caption_html' => $p->caption,
                'media_url' => $p->image_path,
                'media_type' => $p->media_type,
                'likes_count' => $p->likes_count,
                'dislikes_count' => $p->dislikes_count,
                'shares_count' => (int) $p->shares_count,
                'comments_count' => $p->comments_count,
                'created_at' => $p->created_at->diffForHumans(),
            ]);

        $tabMap = [
            'admin.panel' => 'dashboard',
            'admin.activities' => 'dashboard',
            'admin.users' => 'users',
            'admin.posts' => 'posts',
            'admin.stories' => 'stories',
            'admin.settings' => 'settings',
        ];
        $initialTab = $tabMap[$request->route()?->getName() ?? 'admin.panel'] ?? 'dashboard';

        return Inertia::render('Admin/Activities', [
            'initialTab' => $initialTab,
            'stats' => $stats,
            'activities' => $activities,
            'users' => $users,
            'posts' => $posts,
        ]);
    }

    public function toggleBan(Request $request, User $user): RedirectResponse
    {
        if ($user->id === $request->user()->id || $user->hasRole('admin')) {
            return back()->with('error', 'Admin accounts cannot be banned.');
        }

        $user->is_banned = ! $user->is_banned;
        $user->save();

        ActivityLog::record(
            $user->id,
            $user->is_banned ? 'banned' : 'unbanned',
            $user->is_banned ? 'Account banned by Administrator' : 'Account unbanned by Administrator'
        );

        return back()->with(
            'success',
            $user->is_banned
                ? "{$user->name} has been banned."
                : "{$user->name} has been unbanned."
        );
    }
}
