<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PhotoBoothFrameTemplate extends Model
{
    protected $fillable = [
        'event_id', 'name', 'description', 'layout_key', 'image_path', 'is_active',
    ];

    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }

    public function event(): BelongsTo
    {
        return $this->belongsTo(PhotoBoothEvent::class, 'event_id');
    }

    public function scopeAvailableFor(Builder $query, ?PhotoBoothEvent $event): Builder
    {
        return $query->where('is_active', true)->where(function (Builder $scope) use ($event) {
            $scope->whereNull('event_id');
            if ($event) {
                $scope->orWhere('event_id', $event->id);
            }
        });
    }
}
