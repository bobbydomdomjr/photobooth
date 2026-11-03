<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('photo_booth_sessions', function (Blueprint $table) {
            $table->id();
            $table->string('session_code', 48)->unique();
            $table->string('image_path', 255);
            $table->char('frame_color', 7);
            $table->string('filter', 24);
            $table->unsignedTinyInteger('photo_count');
            $table->unsignedTinyInteger('timer_seconds');
            $table->json('decorations')->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('photo_booth_sessions');
    }
};
