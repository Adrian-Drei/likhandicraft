<?php

namespace App\Http\Middleware;

use Closure;
use App\Models\User;
use Illuminate\Http\Request;

class OrderAccess
{
    public function handle(Request $request, Closure $next)
    {
        $key = (string) config('orders.service_key');
        abort_if(strlen($key) < 32, 503);
        abort_unless(hash_equals($key, (string) $request->header('X-Orders-Key')), 401);
        if ($request->is('api/admin/*') && !$request->is('api/admin/login', 'api/admin/register')) {
            $token = $request->bearerToken();
            abort_unless($token && User::where('is_admin', true)
                ->where('admin_token_hash', hash('sha256', $token))
                ->where('admin_expires_at', '>', now())->exists(), 401);
        }

        return $next($request)->header('Cache-Control', 'private, no-store');
    }
}
