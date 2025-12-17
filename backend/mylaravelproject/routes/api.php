<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ProductController;

use App\Http\Controllers\Api\ReviewApiController;
use Illuminate\Support\Facades\DB;

// Public Review APIs
Route::get('/reviews', [ReviewApiController::class, 'index']);
Route::get('/reviews/{id}', [ReviewApiController::class, 'show']);
Route::get('/featured-reviews', [ReviewApiController::class, 'featured']);

// Categories endpoint (returns all categories)
Route::get('/categories', function () {
    $cats = DB::table('kategori')->select('id_kategori as id', 'nama_kategori as name')->get();
    return response()->json(['success' => true, 'data' => $cats]);
});




Route::apiResource('products', ProductController::class);



Route::get('/test', function () {
    return response()->json(['message' => 'API working!']);
});

