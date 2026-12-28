<?php

use Illuminate\Support\Facades\Route;

Route::redirect('/', '/admin');

Route::get('/admin', fn () => redirect()->away(
    rtrim(config('app.frontend_url'), '/').'/admin/'
));
