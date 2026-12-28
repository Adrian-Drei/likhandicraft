<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->boolean('is_admin')->default(false);
            $table->char('admin_token_hash', 64)->nullable()->unique();
            $table->timestamp('admin_expires_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['admin_token_hash']);
            $table->dropColumn(['is_admin', 'admin_token_hash', 'admin_expires_at']);
        });
    }
};
