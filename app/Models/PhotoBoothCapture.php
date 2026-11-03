<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PhotoBoothCapture extends Model
{
    protected $fillable = [
        'event_id', 'token', 'mode', 'media_path', 'original_name', 'mime_type',
        'size_bytes', 'metadata', 'show_in_gallery',
    ];

    protected function casts(): array
    {
        return ['metadata' => 'array', 'show_in_gallery' => 'boolean'];
    }

    public function event(): BelongsTo
    {
        return $this->belongsTo(PhotoBoothEvent::class, 'event_id');
    }

    public function isVideo(): bool
    {
        return str_starts_with($this->mime_type, 'video/');
    }

    public function isImage(): bool
    {
        return str_starts_with($this->mime_type, 'image/');
    }
}
