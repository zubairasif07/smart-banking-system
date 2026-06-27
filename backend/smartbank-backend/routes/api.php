<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\TransactionController;

Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [UserController::class, 'profile']);
    Route::patch('/user', [UserController::class, 'update']);
    Route::post('/user/password', [UserController::class, 'changePassword']);
    Route::get('/transactions', [TransactionController::class, 'index']);
    Route::post('/transactions', [TransactionController::class, 'store']);
    Route::post('/transactions/{id}/approve', [TransactionController::class, 'approve']);
    Route::post('/transactions/{id}/reject', [TransactionController::class, 'reject']);

    // loans
    Route::get('/loans', [\App\Http\Controllers\LoanController::class, 'index']);
    Route::post('/loans', [\App\Http\Controllers\LoanController::class, 'store']);
    Route::post('/loans/{id}/approve', [\App\Http\Controllers\LoanController::class, 'approve']);
    Route::post('/loans/{id}/reject', [\App\Http\Controllers\LoanController::class, 'reject']);

    // cards
    Route::get('/cards', [\App\Http\Controllers\CardController::class, 'index']);
    Route::post('/cards', [\App\Http\Controllers\CardController::class, 'store']);
    Route::post('/cards/{id}/block', [\App\Http\Controllers\CardController::class, 'block']);
    Route::post('/cards/{id}/unblock', [\App\Http\Controllers\CardController::class, 'unblock']);

    // notifications
    Route::get('/notifications', [\App\Http\Controllers\NotificationController::class, 'index']);
    Route::post('/notifications', [\App\Http\Controllers\NotificationController::class, 'store']);
    Route::post('/notifications/{id}/read', [\App\Http\Controllers\NotificationController::class, 'markRead']);

    // admin
    Route::get('/admin/users', [\App\Http\Controllers\AdminController::class, 'users']);
    Route::post('/admin/users/{id}/balance', [\App\Http\Controllers\AdminController::class, 'updateBalance']);
    Route::post('/admin/users/{id}/status', [\App\Http\Controllers\AdminController::class, 'setStatus']);

    Route::post('/logout', [AuthController::class, 'logout']);
});

// health
Route::get('/status', function () { return response()->json(['status' => 'ok']); });
