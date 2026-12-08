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
    Route::get('/dashboard', function (\Illuminate\Http\Request $request) {
        return $request->user()->hasRole('admin')
            ? redirect()->route('admin.activities')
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
    Route::get('/chats/{friend}/messages', [MessageController::class, 'index'])->name('chats.messages');
    Route::post('/chats/{friend}/messages', [MessageController::class, 'store'])->name('chats.send');

    Route::get('/admin/activities', [AdminActivityController::class, 'index'])
        ->middleware('role:admin')
        ->name('admin.activities');
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
