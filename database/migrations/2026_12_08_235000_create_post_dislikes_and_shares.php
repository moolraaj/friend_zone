<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('post_dislikes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('post_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['post_id', 'user_id']);
        });

        Schema::table('posts', function (Blueprint $table) {
            $table->unsignedInteger('shares_count')->default(0)->after('media_type');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('post_dislikes');
        Schema::table('posts', function (Blueprint $table) {
            $table->dropColumn('shares_count');
        });
    }
};
