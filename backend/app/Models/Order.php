<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    public $incrementing = false;
    protected $keyType = 'string';
    protected $fillable = ['id', 'customer', 'items', 'shipping', 'total'];
    protected $casts = [
        'items' => 'array', 'customer' => 'array',
        'shipping' => 'float', 'total' => 'float',
    ];
    protected $hidden = ['created_at', 'updated_at'];
    protected $appends = ['created'];

    public function getCreatedAttribute(): string
    {
        return $this->created_at->toISOString();
    }
}
