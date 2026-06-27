<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;

// CSRF cookie is provided by Sanctum at /sanctum/csrf-cookie

Route::post('/login', [AuthController::class, 'spaLogin']);
Route::post('/logout', [AuthController::class, 'spaLogout']);
// keep the default welcome route
Route::get('/', function () {
    return view('welcome');
});
