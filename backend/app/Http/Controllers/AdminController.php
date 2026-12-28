<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Database\UniqueConstraintViolationException;

class AdminController extends Controller
{
    public function register(Request $request)
    {
        $invite = (string) config('orders.admin_password');
        abort_unless(strlen($invite) >= 24 && is_string($request->input('invite'))
            && hash_equals($invite, $request->input('invite')), 403);

        $data = $request->validate([
            'name' => 'required|string|max:120',
            'email' => 'required|string|email|max:254',
            'password' => 'required|string|min:12|confirmed|different:invite',
        ]);
        abort_if(strlen($data['password']) > 72, 422);
        $user = new User($data);
        $user->email = strtolower($user->email);
        $user->is_admin = true;
        try {
            $user->save();
        } catch (UniqueConstraintViolationException) {
            abort(409);
        }

        return ['registered' => true];
    }

    public function login(Request $request)
    {
        $data = $request->validate([
            'email' => 'required|string|email|max:254',
            'password' => 'required|string|max:72',
        ]);
        $user = User::where('is_admin', true)->where('email', strtolower($data['email']))->first();
        abort_unless($user && Hash::check($data['password'], $user->password), 401);

        $token = bin2hex(random_bytes(32));
        $user->admin_token_hash = hash('sha256', $token);
        $user->admin_expires_at = now()->addHours(8);
        $user->save();

        return ['token' => $token];
    }

    public function logout(Request $request)
    {
        User::where('admin_token_hash', hash('sha256', $request->bearerToken()))
            ->update(['admin_token_hash' => null, 'admin_expires_at' => null]);

        return ['signedOut' => true];
    }
}
