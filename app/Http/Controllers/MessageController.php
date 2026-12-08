<?php

namespace App\Http\Controllers;

use App\Events\MessageSent;
use App\Models\FriendRequest;
use App\Models\Message;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MessageController extends Controller
{
    private function ensureFriends(int $authId, int $otherId): void
    {
        $areFriends = FriendRequest::where('status', FriendRequest::STATUS_ACCEPTED)
            ->where(function ($q) use ($authId, $otherId) {
                $q->where(function ($sub) use ($authId, $otherId) {
                    $sub->where('sender_id', $authId)->where('receiver_id', $otherId);
                })->orWhere(function ($sub) use ($authId, $otherId) {
                    $sub->where('sender_id', $otherId)->where('receiver_id', $authId);
                });
            })
            ->exists();

        if (! $areFriends) {
            abort(403, 'You can only chat with accepted friends.');
        }
    }

    public function index(Request $request, User $friend): JsonResponse
    {
        $authId = $request->user()->id;
        $this->ensureFriends($authId, $friend->id);

        Message::where('sender_id', $friend->id)
            ->where('receiver_id', $authId)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        $messages = Message::where(function ($q) use ($authId, $friend) {
            $q->where('sender_id', $authId)->where('receiver_id', $friend->id);
        })->orWhere(function ($q) use ($authId, $friend) {
            $q->where('sender_id', $friend->id)->where('receiver_id', $authId);
        })
            ->orderBy('created_at')
            ->get()
            ->map(fn (Message $m) => [
                'id' => $m->id,
                'sender_id' => $m->sender_id,
                'receiver_id' => $m->receiver_id,
                'body' => $m->body,
                'created_at' => $m->created_at->diffForHumans(),
            ]);

        return response()->json([
            'messages' => $messages,
        ]);
    }

    public function store(Request $request, User $friend): JsonResponse
    {
        $authId = $request->user()->id;
        $this->ensureFriends($authId, $friend->id);

        $validated = $request->validate([
            'body' => ['required', 'string', 'max:2000'],
        ]);

        $message = Message::create([
            'sender_id' => $authId,
            'receiver_id' => $friend->id,
            'body' => $validated['body'],
        ]);

        $message->load('sender:id,name,avatar');

        try {
            broadcast(new MessageSent($message))->toOthers();
        } catch (\Throwable) {
            // If Reverb WebSocket server is offline, message is still persisted cleanly.
        }

        return response()->json([
            'message' => [
                'id' => $message->id,
                'sender_id' => $message->sender_id,
                'receiver_id' => $message->receiver_id,
                'body' => $message->body,
                'created_at' => $message->created_at->diffForHumans(),
            ],
        ]);
    }

    public function unreadSummary(Request $request): JsonResponse
    {
        $user = $request->user();
        $authId = $user->id;

        $user->forceFill(['last_seen_at' => now()])->saveQuietly();

        $counts = Message::where('receiver_id', $authId)
            ->whereNull('read_at')
            ->selectRaw('sender_id, count(*) as total')
            ->groupBy('sender_id')
            ->pluck('total', 'sender_id');

        $onlineUserIds = User::where('id', '!=', $authId)
            ->where('last_seen_at', '>=', now()->subSeconds(30))
            ->pluck('id')
            ->values();

        $recentMessages = Message::where('sender_id', $authId)
            ->orWhere('receiver_id', $authId)
            ->latest()
            ->take(100)
            ->get();

        $lastMessagesByFriend = [];
        foreach ($recentMessages as $msg) {
            $otherId = $msg->sender_id === $authId ? $msg->receiver_id : $msg->sender_id;
            if (! isset($lastMessagesByFriend[$otherId])) {
                $lastMessagesByFriend[$otherId] = $msg->body;
            }
        }

        return response()->json([
            'total_unread' => $counts->sum(),
            'by_sender' => $counts,
            'online_user_ids' => $onlineUserIds,
            'last_messages_by_friend' => $lastMessagesByFriend,
        ]);
    }
}
