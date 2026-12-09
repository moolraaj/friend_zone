<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\FriendRequest;
use App\Models\Message;
use App\Models\Post;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class PostController extends Controller
{
    public function index(Request $request): Response
    {
        $authUser = $request->user();

        if ($authUser) {
            $authUser->forceFill(['last_seen_at' => now()])->saveQuietly();
        }

        ActivityLog::pruneExpired();

        $posts = Post::query()
            ->with([
                'user:id,name,email,phone,avatar',
                'user.roles:id,name',
                'comments.user:id,name',
            ])
            ->withCount(['likes', 'dislikes'])
            ->latest()
            ->get()
            ->map(function (Post $post) use ($authUser) {
                $likedByMe = $authUser
                    ? $post->likes()->where('user_id', $authUser->id)->exists()
                    : false;
                $dislikedByMe = $authUser
                    ? $post->dislikes()->where('user_id', $authUser->id)->exists()
                    : false;
                $savedByMe = $authUser
                    ? $post->saves()->where('user_id', $authUser->id)->exists()
                    : false;

                return [
                    'id' => $post->id,
                    'post_type' => $post->post_type ?? 'post',
                    'heading' => $post->heading,
                    'caption' => $post->caption,
                    'image_url' => $post->image_path,
                    'media_url' => $post->image_path,
                    'media_type' => $post->media_type ?? ($post->image_path ? 'image' : null),
                    'created_at' => $post->created_at->diffForHumans(),
                    'likes_count' => $post->likes_count,
                    'dislikes_count' => $post->dislikes_count,
                    'shares_count' => (int) $post->shares_count,
                    'liked_by_me' => $likedByMe,
                    'disliked_by_me' => $dislikedByMe,
                    'saved_by_me' => $savedByMe,
                    'is_owner' => $authUser?->id === $post->user_id,
                    'user' => [
                        'id' => $post->user->id,
                        'name' => $post->user->name,
                        'email' => $post->user->email,
                        'phone' => $post->user->phone,
                        'avatar' => $post->user->avatar,
                        'role' => $post->user->getRoleNames()->first() ?? 'member',
                    ],
                    'comments' => $post->comments->map(fn ($comment) => [
                        'id' => $comment->id,
                        'body' => $comment->body,
                        'created_at' => $comment->created_at->diffForHumans(),
                        'user' => [
                            'id' => $comment->user->id,
                            'name' => $comment->user->name,
                        ],
                    ]),
                ];
            });

        $stories = User::query()
            ->select('id', 'name', 'avatar')
            ->latest()
            ->take(10)
            ->get()
            ->map(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'avatar' => $u->avatar,
            ]);

        $friendRelations = $authUser
            ? FriendRequest::where('sender_id', $authUser->id)
                ->orWhere('receiver_id', $authUser->id)
                ->get()
            : collect();

        $members = User::query()
            ->when($authUser, fn ($q) => $q->where('id', '!=', $authUser->id))
            ->where('is_banned', false)
            ->whereDoesntHave('roles', fn ($q) => $q->where('name', 'admin'))
            ->orderBy('name')
            ->get(['id', 'name', 'email', 'phone', 'avatar'])
            ->map(function (User $member) use ($authUser, $friendRelations) {
                $connectionStatus = 'none';
                $requestId = null;

                if ($authUser) {
                    $relation = $friendRelations->first(function (FriendRequest $fr) use ($authUser, $member) {
                        return ($fr->sender_id === $authUser->id && $fr->receiver_id === $member->id)
                            || ($fr->receiver_id === $authUser->id && $fr->sender_id === $member->id);
                    });

                    if ($relation) {
                        $requestId = $relation->id;
                        if ($relation->status === FriendRequest::STATUS_ACCEPTED) {
                            $connectionStatus = 'friends';
                        } elseif ($relation->sender_id === $authUser->id) {
                            $connectionStatus = 'pending_sent';
                        } else {
                            $connectionStatus = 'pending_received';
                        }
                    }
                }

                return [
                    'id' => $member->id,
                    'name' => $member->name,
                    'email' => $member->email,
                    'phone' => $member->phone,
                    'avatar' => $member->avatar,
                    'connection_status' => $connectionStatus,
                    'request_id' => $requestId,
                ];
            })
            ->filter(fn (array $member) => ! in_array($member['connection_status'], ['friends', 'pending_received'], true))
            ->values();

        $unreadBySender = $authUser
            ? Message::where('receiver_id', $authUser->id)
                ->whereNull('read_at')
                ->selectRaw('sender_id, count(*) as total')
                ->groupBy('sender_id')
                ->pluck('total', 'sender_id')
            : collect();

        $friends = $authUser
            ? FriendRequest::with(['sender:id,name,email,phone,avatar,last_seen_at', 'receiver:id,name,email,phone,avatar,last_seen_at'])
                ->where('status', FriendRequest::STATUS_ACCEPTED)
                ->where(function ($q) use ($authUser) {
                    $q->where('sender_id', $authUser->id)
                        ->orWhere('receiver_id', $authUser->id);
                })
                ->latest()
                ->get()
                ->map(function (FriendRequest $fr) use ($authUser, $unreadBySender) {
                    $friend = $fr->sender_id === $authUser->id ? $fr->receiver : $fr->sender;
                    $isOnline = $friend->last_seen_at && $friend->last_seen_at->greaterThanOrEqualTo(now()->subSeconds(30));

                    $lastMessage = Message::where(function ($q) use ($authUser, $friend) {
                        $q->where('sender_id', $authUser->id)->where('receiver_id', $friend->id);
                    })->orWhere(function ($q) use ($authUser, $friend) {
                        $q->where('sender_id', $friend->id)->where('receiver_id', $authUser->id);
                    })
                        ->latest()
                        ->value('body');

                    return [
                        'id' => $friend->id,
                        'name' => $friend->name,
                        'email' => $friend->email,
                        'phone' => $friend->phone,
                        'avatar' => $friend->avatar,
                        'is_online' => $isOnline,
                        'last_seen' => $friend->last_seen_at?->diffForHumans(),
                        'last_message' => $lastMessage,
                        'unread_count' => (int) ($unreadBySender[$friend->id] ?? 0),
                        'connected_at' => $fr->updated_at->diffForHumans(),
                    ];
                })
            : [];

        $pendingRequests = $authUser
            ? FriendRequest::with('sender:id,name,email,phone,avatar')
                ->where('receiver_id', $authUser->id)
                ->where('status', FriendRequest::STATUS_PENDING)
                ->latest()
                ->get()
                ->map(fn (FriendRequest $fr) => [
                    'id' => $fr->id,
                    'created_at' => $fr->created_at->diffForHumans(),
                    'sender' => [
                        'id' => $fr->sender->id,
                        'name' => $fr->sender->name,
                        'email' => $fr->sender->email,
                        'phone' => $fr->sender->phone,
                        'avatar' => $fr->sender->avatar,
                    ],
                ])
            : [];

        $sentRequests = $authUser
            ? FriendRequest::with('receiver:id,name,email')
                ->where('sender_id', $authUser->id)
                ->where('status', FriendRequest::STATUS_PENDING)
                ->latest()
                ->get()
                ->map(fn (FriendRequest $fr) => [
                    'id' => $fr->id,
                    'created_at' => $fr->created_at->diffForHumans(),
                    'receiver' => [
                        'id' => $fr->receiver->id,
                        'name' => $fr->receiver->name,
                        'email' => $fr->receiver->email,
                    ],
                ])
            : [];

        $sectionMap = [
            'home' => 'home',
            'page.create' => 'create',
            'page.profile' => 'profile',
            'page.requests' => 'requests',
            'page.friends' => 'friends',
            'page.saved' => 'saved',
            'page.chats' => 'chats',
            'page.settings' => 'settings',
        ];
        $initialSection = $sectionMap[$request->route()?->getName() ?? 'home'] ?? 'home';

        $myActivities = $authUser
            ? ActivityLog::where('user_id', $authUser->id)
                ->where('created_at', '>=', now()->subMonth())
                ->latest()
                ->get()
                ->map(fn (ActivityLog $a) => [
                    'id' => $a->id,
                    'post_id' => $a->post_id,
                    'type' => $a->type,
                    'description' => $a->description,
                    'time_ago' => $a->created_at->diffForHumans(),
                    'exact_time' => $a->created_at->format('M d, Y h:i A'),
                ])
            : [];

        $onlineUserIds = $authUser
            ? User::where('id', '!=', $authUser->id)
                ->where('last_seen_at', '>=', now()->subSeconds(60))
                ->pluck('id')
                ->values()
            : collect();

        return Inertia::render('Welcome', [
            'initialSection' => $initialSection,
            'posts' => $posts,
            'stories' => $stories,
            'members' => $members,
            'friends' => $friends,
            'pendingRequests' => $pendingRequests,
            'sentRequests' => $sentRequests,
            'myActivities' => $myActivities,
            'onlineUserIds' => $onlineUserIds,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        if ($request->user()->hasRole('admin')) {
            abort(403, 'Admin accounts are view-only and cannot create posts.');
        }

        $validated = $request->validate([
            'post_type' => ['nullable', 'in:post,story,article,photo,video'],
            'heading' => ['nullable', 'string', 'max:180'],
            'caption' => ['nullable', 'string', 'max:5000'],
            'media' => [
                'nullable',
                'file',
                'mimetypes:image/jpeg,image/png,image/gif,image/webp,video/mp4,video/webm,video/quicktime',
                'max:20480',
            ],
            'image' => ['nullable', 'image', 'max:5120'],
        ]);

        $postType = $validated['post_type'] ?? 'post';
        $file = $request->file('media') ?? $request->file('image');
        $cleanCaption = trim(strip_tags((string) ($validated['caption'] ?? '')));

        if ($postType === 'story') {
            if (! $file || ! str_starts_with((string) $file->getMimeType(), 'video/')) {
                return back()->withErrors([
                    'media' => 'Stories/Reels only accept a video file (MP4, WEBM, MOV).',
                ]);
            }
        }

        if (empty($validated['heading']) && $cleanCaption === '' && ! $file) {
            return back()->withErrors([
                'caption' => 'Please add a heading, caption, image, or video.',
            ]);
        }

        $mediaPath = null;
        $mediaType = null;

        if ($file) {
            $stored = $file->store('posts', 'public');
            $mediaPath = '/storage/' . $stored;
            $mime = (string) $file->getMimeType();
            $mediaType = str_starts_with($mime, 'video/') ? 'video' : 'image';
        }

        $createdPost = $request->user()->posts()->create([
            'post_type' => $postType,
            'heading' => $validated['heading'] ?? null,
            'caption' => $validated['caption'] ?? null,
            'image_path' => $mediaPath,
            'media_type' => $mediaType,
        ]);

        $label = $postType === 'story' ? 'story' : 'post';
        $snippet = trim(strip_tags((string) ($createdPost->heading ?: $createdPost->caption)));
        ActivityLog::record(
            $request->user()->id,
            $label,
            $snippet !== ''
                ? "Published a {$label}: \"" . str($snippet)->limit(70) . '"'
                : "Published a {$label}",
            $createdPost->id
        );

        return back()->with('success', $postType === 'story' ? 'Story shared!' : 'Post shared to feed!');
    }

    public function update(Request $request, Post $post): RedirectResponse
    {
        if ($request->user()->hasRole('admin') || $post->user_id !== $request->user()->id) {
            abort(403);
        }

        $validated = $request->validate([
            'post_type' => ['nullable', 'in:post,story,article,photo,video'],
            'heading' => ['nullable', 'string', 'max:180'],
            'caption' => ['nullable', 'string', 'max:5000'],
            'media' => [
                'nullable',
                'file',
                'mimetypes:image/jpeg,image/png,image/gif,image/webp,video/mp4,video/webm,video/quicktime',
                'max:20480',
            ],
            'remove_media' => ['nullable', 'boolean'],
        ]);

        $postType = $validated['post_type'] ?? ($post->post_type ?? 'post');
        $file = $request->file('media');
        $mediaPath = $post->image_path;
        $mediaType = $post->media_type;

        if ($postType === 'story' && $file && ! str_starts_with((string) $file->getMimeType(), 'video/')) {
            return back()->withErrors([
                'media' => 'Stories/Reels only accept a video file (MP4, WEBM, MOV).',
            ]);
        }

        if ($request->boolean('remove_media') && ! $file) {
            if ($mediaPath && str_starts_with($mediaPath, '/storage/')) {
                Storage::disk('public')->delete(substr($mediaPath, strlen('/storage/')));
            }
            $mediaPath = null;
            $mediaType = null;
        }

        if ($file) {
            if ($mediaPath && str_starts_with($mediaPath, '/storage/')) {
                Storage::disk('public')->delete(substr($mediaPath, strlen('/storage/')));
            }
            $stored = $file->store('posts', 'public');
            $mediaPath = '/storage/' . $stored;
            $mime = (string) $file->getMimeType();
            $mediaType = str_starts_with($mime, 'video/') ? 'video' : 'image';
        }

        $cleanCaption = trim(strip_tags((string) ($validated['caption'] ?? '')));
        if (empty($validated['heading']) && $cleanCaption === '' && ! $mediaPath) {
            return back()->withErrors([
                'caption' => 'Post cannot be empty. Add a heading, caption, image, or video.',
            ]);
        }

        $post->update([
            'post_type' => $validated['post_type'] ?? ($post->post_type ?? 'post'),
            'heading' => $validated['heading'] ?? null,
            'caption' => $validated['caption'] ?? null,
            'image_path' => $mediaPath,
            'media_type' => $mediaType,
        ]);

        return back()->with('success', 'Post updated!');
    }

    public function toggleLike(Request $request, Post $post): RedirectResponse
    {
        $userId = $request->user()->id;

        $existing = $post->likes()->where('user_id', $userId)->first();
        if ($existing) {
            $existing->delete();
        } else {
            $post->dislikes()->where('user_id', $userId)->delete();
            $post->likes()->create(['user_id' => $userId]);
            $ownerName = $post->user()->value('name') ?? 'someone';
            ActivityLog::record($userId, 'like', "Liked {$ownerName}'s post", $post->id);
        }

        return back();
    }

    public function toggleDislike(Request $request, Post $post): RedirectResponse
    {
        $userId = $request->user()->id;

        $existing = $post->dislikes()->where('user_id', $userId)->first();
        if ($existing) {
            $existing->delete();
        } else {
            $post->likes()->where('user_id', $userId)->delete();
            $post->dislikes()->create(['user_id' => $userId]);
            $ownerName = $post->user()->value('name') ?? 'someone';
            ActivityLog::record($userId, 'dislike', "Disliked {$ownerName}'s post", $post->id);
        }

        return back();
    }

    public function share(Request $request, Post $post): RedirectResponse
    {
        $post->increment('shares_count');
        if ($request->user()) {
            $ownerName = $post->user()->value('name') ?? 'someone';
            ActivityLog::record($request->user()->id, 'share', "Shared {$ownerName}'s post", $post->id);
        }

        return back();
    }

    public function toggleSave(Request $request, Post $post): RedirectResponse
    {
        $userId = $request->user()->id;

        $existing = $post->saves()->where('user_id', $userId)->first();
        if ($existing) {
            $existing->delete();
        } else {
            $post->saves()->create(['user_id' => $userId]);
            $ownerName = $post->user()->value('name') ?? 'someone';
            ActivityLog::record($userId, 'save', "Saved {$ownerName}'s post", $post->id);
        }

        return back();
    }

    public function storeComment(Request $request, Post $post): RedirectResponse
    {
        $validated = $request->validate([
            'body' => ['required', 'string', 'max:500'],
        ]);

        $post->comments()->create([
            'user_id' => $request->user()->id,
            'body' => $validated['body'],
        ]);

        $ownerName = $post->user()->value('name') ?? 'someone';
        ActivityLog::record(
            $request->user()->id,
            'comment',
            "Commented on {$ownerName}'s post: \"" . str($validated['body'])->limit(60) . '"',
            $post->id
        );

        return back();
    }

    public function destroy(Request $request, Post $post): RedirectResponse
    {
        $user = $request->user();

        if ($post->user_id !== $user->id && ! $user->hasRole('admin')) {
            abort(403);
        }

        if ($post->image_path && str_starts_with($post->image_path, '/storage/')) {
            $relativePath = substr($post->image_path, strlen('/storage/'));
            Storage::disk('public')->delete($relativePath);
        }

        $post->delete();

        return back()->with('success', 'Post deleted.');
    }
}
