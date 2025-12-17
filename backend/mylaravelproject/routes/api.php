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

// Comments endpoint: get comments by review id
Route::group([], function () {
    // GET comments for a review, include username and permission from login table
    Route::get('/comments', function (Request $request) {
        $reviewId = $request->query('review_id');
        if (! $reviewId) {
            return response()->json(['success' => false, 'message' => 'review_id required'], 400);
        }

        $comments = DB::table('komentar as k')
            ->leftJoin('login as l', 'k.username', '=', 'l.username')
            ->where('k.id_review', $reviewId)
            ->orderBy('k.id_komentar', 'asc')
            ->select('k.*', 'l.permission')
            ->get();

        return response()->json(['success' => true, 'data' => $comments]);
    });

    // POST new comment
    Route::post('/comments', function (Request $request) {
        $data = $request->only(['id_review', 'id_user', 'username', 'komentar']);
        if (empty($data['id_review']) || empty($data['username']) || empty($data['komentar'])) {
            return response()->json(['success' => false, 'message' => 'id_review, username and komentar are required'], 400);
        }

        $insertId = DB::table('komentar')->insertGetId([
            'id_review' => $data['id_review'],
            'id_user' => $data['id_user'] ?? null,
            'username' => $data['username'],
            'komentar' => $data['komentar'],
        ]);

        $new = DB::table('komentar as k')
            ->leftJoin('login as l', 'k.username', '=', 'l.username')
            ->where('k.id_komentar', $insertId)
            ->select('k.*', 'l.permission')
            ->first();

        return response()->json(['success' => true, 'data' => $new]);
    });
});

// Session/login/logout routes. Use only the session middleware (StartSession) to enable
// session handling without the full web middleware group or CSRF checks (safe for local dev API).
Route::middleware([\Illuminate\Session\Middleware\StartSession::class])->group(function () {
    Route::post('/login', function (Request $request) {
        $username = $request->input('username');
        $password = $request->input('password');

        if (! $username || ! $password) {
            return response()->json(['success' => false, 'message' => 'username and password required'], 400);
        }

        $record = DB::table('login')->where('username', $username)->first();
        if (! $record) {
            return response()->json(['success' => false, 'message' => 'invalid credentials'], 401);
        }

        // Check password: try plaintext comparison first (database may store plaintext), then bcrypt
        $passwordMatches = false;
        if (isset($record->password)) {
            // Direct plaintext comparison
            if ($password === $record->password) {
                $passwordMatches = true;
            }
            // Try bcrypt check if password looks like a hash (starts with $2y$ or $2a$ or $2b$)
            elseif (strpos($record->password, '$2') === 0) {
                try {
                    if (\Illuminate\Support\Facades\Hash::check($password, $record->password)) {
                        $passwordMatches = true;
                    }
                } catch (\Exception $e) {
                    // Hash::check failed, password is not bcrypt
                }
            }
        }

        if (! $passwordMatches) {
            return response()->json(['success' => false, 'message' => 'invalid credentials'], 401);
        }

        // store minimal session info
        $request->session()->put('login', [
            'id' => $record->id_login ?? $record->id ?? null,
            'username' => $record->username,
            'permission' => $record->permission ?? null,
            'id_user' => $record->id_user ?? null,
        ]);

        return response()->json(['success' => true, 'data' => $request->session()->get('login')]);
    });

    Route::post('/logout', function (Request $request) {
        $request->session()->forget('login');
        return response()->json(['success' => true]);
    });

    Route::get('/session', function (Request $request) {
        $login = $request->session()->get('login');
        return response()->json(['success' => true, 'data' => $login]);
    });
});

