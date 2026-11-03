<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PhotoBoothEvent extends Model
{
    protected $fillable = [
        'slug', 'title', 'venue', 'starts_at', 'welcome_title', 'welcome_message',
        'welcome_media_url', 'theme_color', 'background_color', 'overlay_text',
        'overlay_font', 'props_notes', 'hands_free_settings', 'gallery_pin_hash', 'gallery_enabled', 'is_active',
    ];

    protected function casts(): array
    {
        return [
            'starts_at' => 'datetime',
            'hands_free_settings' => 'array',
            'gallery_enabled' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    public function captures(): HasMany
    {
        return $this->hasMany(PhotoBoothCapture::class, 'event_id');
    }
}
