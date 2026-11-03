<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('photo_booth_events', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('title');
            $table->string('venue')->nullable();
            $table->dateTime('starts_at')->nullable();
            $table->string('welcome_title')->nullable();
            $table->text('welcome_message')->nullable();
            $table->string('welcome_media_url')->nullable();
            $table->string('theme_color', 20)->default('#ff4f96');
            $table->string('background_color', 20)->default('#fff7fa');
            $table->string('overlay_text')->nullable();
            $table->string('overlay_font')->default('Inter');
            $table->text('props_notes')->nullable();
            $table->string('gallery_pin_hash')->nullable();
            $table->boolean('gallery_enabled')->default(true);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('photo_booth_events');
    }
};
