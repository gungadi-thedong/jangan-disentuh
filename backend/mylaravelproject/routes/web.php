<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ReviewController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/dashboard', function () {
    return view('dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

Route::middleware(['auth'])->group(function () {
    Route::get('/review', [ReviewController::class, 'index'])
        ->name('review.index');
});

require __DIR__.'/auth.php';

// Respond to CORS preflight for /api/* during local development
Route::options('/api/{any}', function (Request $request) {
    $origin = $request->header('Origin');
    $allowed = ['http://localhost:3000', 'http://127.0.0.1:3000'];
    $ao = in_array($origin, $allowed) ? $origin : $allowed[0];

    return response('', 200)
        ->header('Access-Control-Allow-Origin', $ao)
        ->header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS')
        ->header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With')
        ->header('Access-Control-Allow-Credentials', 'true');
})->where('any', '.*');

// Also respond to CORS preflight for /login (some frontends may call /login without /api prefix)
Route::options('/login', function (Request $request) {
    $origin = $request->header('Origin');
    $allowed = ['http://localhost:3000', 'http://127.0.0.1:3000'];
    $ao = in_array($origin, $allowed) ? $origin : $allowed[0];

    return response('', 200)
        ->header('Access-Control-Allow-Origin', $ao)
        ->header('Access-Control-Allow-Methods', 'POST, OPTIONS')
        ->header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With')
        ->header('Access-Control-Allow-Credentials', 'true');
});

// NOTE: login/logout/session handlers moved to `routes/api.php` and are registered there
// to ensure the `/api/*` endpoints are handled consistently with API middleware.
