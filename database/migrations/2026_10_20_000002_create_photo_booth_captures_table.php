<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('photo_booth_captures', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->nullable()->constrained('photo_booth_events')->nullOnDelete();
            $table->string('token', 64)->unique();
            $table->string('mode', 30)->default('classic');
            $table->string('media_path');
            $table->string('original_name')->default('photobooth-media');
            $table->string('mime_type', 100);
            $table->unsignedBigInteger('size_bytes')->default(0);
            $table->json('metadata')->nullable();
            $table->boolean('show_in_gallery')->default(true);
            $table->timestamps();
            $table->index(['event_id', 'show_in_gallery', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('photo_booth_captures');
    }
};
