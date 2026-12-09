<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\FriendRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FriendRequestController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        $incomingRequests = FriendRequest::with('sender:id,name,email')
            ->where('receiver_id', $user->id)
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
                ],
            ]);

        $sentRequests = FriendRequest::with('receiver:id,name,email')
            ->where('sender_id', $user->id)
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
            ]);

        $friends = FriendRequest::with(['sender:id,name,email,phone', 'receiver:id,name,email,phone'])
            ->where('status', FriendRequest::STATUS_ACCEPTED)
            ->where(function ($q) use ($user) {
                $q->where('sender_id', $user->id)
                    ->orWhere('receiver_id', $user->id);
            })
            ->latest()
            ->get()
            ->map(function (FriendRequest $fr) use ($user) {
                $friend = $fr->sender_id === $user->id ? $fr->receiver : $fr->sender;

                return [
                    'request_id' => $fr->id,
                    'id' => $friend->id,
                    'name' => $friend->name,
                    'email' => $friend->email,
                    'phone' => $friend->phone,
                    'connected_at' => $fr->updated_at->diffForHumans(),
                ];
            });

        return Inertia::render('Friends/Requests', [
            'incomingRequests' => $incomingRequests,
            'sentRequests' => $sentRequests,
            'friends' => $friends,
        ]);
    }

    public function send(Request $request, User $user): RedirectResponse
    {
        $sender = $request->user();

        if ($sender->hasRole('admin')) {
            abort(403, 'Admin accounts are view-only.');
        }

        if ($sender->id === $user->id) {
            return back()->with('error', 'You cannot connect with yourself.');
        }

        $exists = FriendRequest::where(function ($q) use ($sender, $user) {
            $q->where('sender_id', $sender->id)->where('receiver_id', $user->id);
        })->orWhere(function ($q) use ($sender, $user) {
            $q->where('sender_id', $user->id)->where('receiver_id', $sender->id);
        })->exists();

        if (! $exists) {
            FriendRequest::create([
                'sender_id' => $sender->id,
                'receiver_id' => $user->id,
                'status' => FriendRequest::STATUS_PENDING,
            ]);
            ActivityLog::record($sender->id, 'friend', "Sent a friend request to {$user->name}");
        }

        return back()->with('success', "Friend request sent to {$user->name}.");
    }

    public function accept(Request $request, FriendRequest $friendRequest): RedirectResponse
    {
        if ($friendRequest->receiver_id !== $request->user()->id) {
            abort(403);
        }

        $friendRequest->update([
            'status' => FriendRequest::STATUS_ACCEPTED,
        ]);

        $senderName = $friendRequest->sender()->value('name') ?? 'a member';
        ActivityLog::record($request->user()->id, 'friend', "Accepted friend request from {$senderName}");

        return back()->with('success', 'Friend request accepted!');
    }

    public function decline(Request $request, FriendRequest $friendRequest): RedirectResponse
    {
        $userId = $request->user()->id;

        if ($friendRequest->receiver_id !== $userId && $friendRequest->sender_id !== $userId) {
            abort(403);
        }

        $otherId = $friendRequest->sender_id === $userId ? $friendRequest->receiver_id : $friendRequest->sender_id;
        $otherName = User::where('id', $otherId)->value('name') ?? 'a member';
        $friendRequest->delete();
        ActivityLog::record($userId, 'friend', "Rejected friend request with {$otherName}");

        return back()->with('success', 'Friend request removed.');
    }
}
