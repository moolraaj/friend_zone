<?php

use App\Http\Controllers\AdminActivityController;
use App\Http\Controllers\FriendRequestController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\PostController;
use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Friend Zone feed (requires login; guests redirect to /login)
Route::get('/', [PostController::class, 'index'])
    ->middleware(['auth', 'verified'])
    ->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/create', [PostController::class, 'index'])->name('page.create');
    Route::get('/my-profile', [PostController::class, 'index'])->name('page.profile');
    Route::get('/requests', [PostController::class, 'index'])->name('page.requests');
    Route::get('/friends', [PostController::class, 'index'])->name('page.friends');
    Route::get('/saved-posts', [PostController::class, 'index'])->name('page.saved');
    Route::get('/chats', [PostController::class, 'index'])->name('page.chats');
    Route::get('/history', [PostController::class, 'index'])->name('page.settings');

    Route::get('/dashboard', function (\Illuminate\Http\Request $request) {
        return $request->user()->hasRole('admin')
            ? redirect()->route('admin.panel')
            : redirect()->route('home');
    })->name('dashboard');

    Route::post('/posts', [PostController::class, 'store'])->name('posts.store');
    Route::patch('/posts/{post}', [PostController::class, 'update'])->name('posts.update');
    Route::delete('/posts/{post}', [PostController::class, 'destroy'])->name('posts.destroy');
    Route::post('/posts/{post}/like', [PostController::class, 'toggleLike'])->name('posts.like');
    Route::post('/posts/{post}/dislike', [PostController::class, 'toggleDislike'])->name('posts.dislike');
    Route::post('/posts/{post}/share', [PostController::class, 'share'])->name('posts.share');
    Route::post('/posts/{post}/save', [PostController::class, 'toggleSave'])->name('posts.save');
    Route::post('/posts/{post}/comments', [PostController::class, 'storeComment'])->name('posts.comments.store');

    Route::get('/friend-requests', [FriendRequestController::class, 'index'])->name('friends.index');
    Route::post('/friends/request/{user}', [FriendRequestController::class, 'send'])->name('friends.send');
    Route::post('/friends/requests/{friendRequest}/accept', [FriendRequestController::class, 'accept'])->name('friends.accept');
    Route::post('/friends/requests/{friendRequest}/decline', [FriendRequestController::class, 'decline'])->name('friends.decline');

    Route::get('/chats/unread', [MessageController::class, 'unreadSummary'])->name('chats.unread');
    Route::post('/presence/status', [MessageController::class, 'updatePresence'])->name('presence.status');
    Route::post('/chats/delete-selected', [MessageController::class, 'destroySelected'])->name('chats.destroySelected');
    Route::delete('/chats', [MessageController::class, 'destroyAll'])->name('chats.destroyAll');
    Route::delete('/chats/messages/{message}', [MessageController::class, 'destroyMessage'])->name('chats.messages.destroy');
    Route::delete('/chats/{friend}', [MessageController::class, 'destroyConversation'])->name('chats.destroy');
    Route::get('/chats/{friend}/messages', [MessageController::class, 'index'])->name('chats.messages');
    Route::post('/chats/{friend}/messages', [MessageController::class, 'store'])->name('chats.send');

    Route::get('/admin', [AdminActivityController::class, 'index'])
        ->middleware('role:admin')
        ->name('admin.panel');

    Route::get('/admin/users', [AdminActivityController::class, 'index'])
        ->middleware('role:admin')
        ->name('admin.users');

    Route::get('/admin/posts', [AdminActivityController::class, 'index'])
        ->middleware('role:admin')
        ->name('admin.posts');

    Route::get('/admin/stories', [AdminActivityController::class, 'index'])
        ->middleware('role:admin')
        ->name('admin.stories');

    Route::get('/admin/settings', [AdminActivityController::class, 'index'])
        ->middleware('role:admin')
        ->name('admin.settings');

    Route::get('/admin/activities', [AdminActivityController::class, 'index'])
        ->middleware('role:admin')
        ->name('admin.activities');

    Route::post('/admin/users/{user}/toggle-ban', [AdminActivityController::class, 'toggleBan'])
        ->middleware('role:admin')
        ->name('admin.users.toggleBan');
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
