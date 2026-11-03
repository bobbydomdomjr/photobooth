<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PhotoBoothSession extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'session_code',
        'image_path',
        'frame_color',
        'filter',
        'photo_count',
        'timer_seconds',
        'decorations',
        'created_at',
    ];

    protected function casts(): array
    {
        return [
            'decorations' => 'array',
            'created_at' => 'datetime',
            'photo_count' => 'integer',
            'timer_seconds' => 'integer',
        ];
    }
}
