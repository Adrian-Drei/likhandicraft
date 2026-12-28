<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrderAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_requires_both_credentials(): void
    {
        $key = bin2hex(random_bytes(32));
        $password = bin2hex(random_bytes(24));
        config(['orders.service_key' => $key, 'orders.admin_password' => $password]);
        $this->withToken($password)->getJson('/api/admin/orders')->assertUnauthorized();
        $this->withHeader('X-Orders-Key', $key)->withToken('wrong')
            ->getJson('/api/admin/orders')->assertUnauthorized();
        $this->withToken($password)->getJson('/api/admin/orders')->assertUnauthorized();
        $credentials = ['email' => 'owner@example.com', 'password' => 'long-test-password'];
        $registration = $credentials + ['name' => 'Owner', 'password_confirmation' => $credentials['password']];
        $this->postJson('/api/admin/register', $registration)->assertForbidden();
        $this->postJson('/api/admin/register', $registration + ['invite' => $password])->assertOk();
        $this->postJson('/api/admin/register', $registration + ['invite' => $password])->assertConflict();
        $this->postJson('/api/admin/login', ['password' => 'wrong'] + $credentials)->assertUnauthorized();
        $token = $this->postJson('/api/admin/login', $credentials)->assertOk()->json('token');
        $this->withToken($token)->getJson('/api/admin/orders')->assertOk()->assertExactJson([]);
        $this->patchJson('/api/admin/orders', ['id' => str_repeat('a', 24), 'status' => 'Paid'])
            ->assertUnprocessable();
        $this->postJson('/api/orders', [])->assertUnprocessable();
        $this->postJson('/api/admin/logout')->assertOk();
        $this->getJson('/api/admin/orders')->assertUnauthorized();
    }
}
