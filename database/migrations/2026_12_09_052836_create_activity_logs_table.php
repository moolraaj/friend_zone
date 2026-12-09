<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('activity_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('type', 40);
            $table->text('description');
            $table->timestamps();

            $table->index(['user_id', 'created_at']);
            $table->index('created_at');
        });

        $cutoff = now()->subMonth();
        $rows = [];

        foreach (DB::table('users')->where('created_at', '>=', $cutoff)->get() as $u) {
            $rows[] = [
                'user_id' => $u->id,
                'type' => 'register',
                'description' => "Joined Friend Zone ({$u->email})",
                'created_at' => $u->created_at,
                'updated_at' => $u->created_at,
            ];
        }

        foreach (DB::table('posts')->where('created_at', '>=', $cutoff)->get() as $p) {
            $isStory = ($p->post_type ?? 'post') === 'story';
            $label = $isStory ? 'story' : 'post';
            $text = trim(strip_tags((string) ($p->heading ?: $p->caption)));
            $desc = $text !== ''
                ? "Published a {$label}: \"" . mb_substr($text, 0, 80) . '"'
                : "Published a {$label}";
            $rows[] = [
                'user_id' => $p->user_id,
                'type' => $label,
                'description' => $desc,
                'created_at' => $p->created_at,
                'updated_at' => $p->created_at,
            ];
        }

        foreach (DB::table('post_likes')->where('created_at', '>=', $cutoff)->get() as $l) {
            $postOwner = DB::table('posts')
                ->join('users', 'posts.user_id', '=', 'users.id')
                ->where('posts.id', $l->post_id)
                ->value('users.name');
            $rows[] = [
                'user_id' => $l->user_id,
                'type' => 'like',
                'description' => $postOwner ? "Liked {$postOwner}'s post" : 'Liked a post',
                'created_at' => $l->created_at,
                'updated_at' => $l->created_at,
            ];
        }

        foreach (DB::table('post_comments')->where('created_at', '>=', $cutoff)->get() as $c) {
            $postOwner = DB::table('posts')
                ->join('users', 'posts.user_id', '=', 'users.id')
                ->where('posts.id', $c->post_id)
                ->value('users.name');
            $snippet = mb_substr(trim((string) $c->body), 0, 60);
            $rows[] = [
                'user_id' => $c->user_id,
                'type' => 'comment',
                'description' => $postOwner
                    ? "Commented on {$postOwner}'s post: \"{$snippet}\""
                    : "Commented: \"{$snippet}\"",
                'created_at' => $c->created_at,
                'updated_at' => $c->created_at,
            ];
        }

        if (! empty($rows)) {
            DB::table('activity_logs')->insert($rows);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('activity_logs');
    }
};
