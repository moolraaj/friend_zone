<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ActivityLog extends Model
{
    protected $fillable = [
        'user_id',
        'post_id',
        'type',
        'description',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public static function record(int $userId, string $type, string $description, ?int $postId = null): void
    {
        static::create([
            'user_id' => $userId,
            'post_id' => $postId,
            'type' => $type,
            'description' => $description,
        ]);
    }

    public static function pruneExpired(): int
    {
        return static::where('created_at', '<', now()->subMonth())->delete();
    }
}
