<?php

use App\Http\Controllers\OrderController;
use App\Http\Controllers\AdminController;
use App\Http\Middleware\OrderAccess;
use Illuminate\Support\Facades\Route;

Route::middleware(OrderAccess::class)->group(function () {
    Route::get('admin/session', fn () => ['admin' => true]);
    Route::post('admin/register', [AdminController::class, 'register'])->middleware('throttle:10,1');
    Route::post('admin/login', [AdminController::class, 'login'])->middleware('throttle:10,1');
    Route::post('admin/logout', [AdminController::class, 'logout']);
    Route::post('orders', [OrderController::class, 'store']);
    Route::get('admin/orders', [OrderController::class, 'index']);
    Route::patch('admin/orders', [OrderController::class, 'update']);
});
