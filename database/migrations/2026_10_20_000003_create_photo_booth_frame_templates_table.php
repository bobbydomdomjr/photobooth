<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('photo_booth_frame_templates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->nullable()->constrained('photo_booth_events')->nullOnDelete();
            $table->string('name', 120);
            $table->string('description', 255)->nullable();
            $table->string('layout_key', 40)->default('any');
            $table->string('image_path');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->index(['event_id', 'is_active', 'layout_key']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('photo_booth_frame_templates');
    }
};
