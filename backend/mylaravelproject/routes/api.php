<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ProductController;

use App\Http\Controllers\Api\ReviewApiController;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

// Public Review APIs
Route::get('/reviews', [ReviewApiController::class, 'index']);
Route::get('/reviews/{id}', [ReviewApiController::class, 'show']);
Route::get('/featured-reviews', [ReviewApiController::class, 'featured']);

// Categories endpoint (returns all categories)
Route::get('/categories', function () {
    $cats = DB::table('kategori')->select('id_kategori as id', 'nama_kategori as name')->get();
    return response()->json(['success' => true, 'data' => $cats]);
});

// Products endpoint - returns all products with id and name
Route::get('/products-list', function () {
    $products = DB::table('produk')->select('id_produk', 'nama_produk')->get();
    return response()->json(['success' => true, 'data' => $products]);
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

// Article/Review endpoints for author management - wrapped with session middleware
Route::middleware([\Illuminate\Session\Middleware\StartSession::class])->group(function () {
    // GET all articles by current user (requires session)
    Route::get('/my-articles', function (Request $request) {
        $session = $request->session()->get('login');
        if (! $session || ! isset($session['id_user'])) {
            return response()->json(['success' => false, 'message' => 'Not authenticated'], 401);
        }

        $articles = DB::table('review')
            ->where('id_user', $session['id_user'])
            ->select('id_review', 'judul', 'rating', 'id_produk')
            ->orderBy('id_review', 'desc')
            ->get();

        return response()->json(['success' => true, 'data' => $articles]);
    });

    // GET single article by id
    Route::get('/articles/{id}', function (Request $request, $id) {
        $article = DB::table('review')
            ->where('id_review', intval($id))
            ->first();

        if (! $article) {
            return response()->json(['success' => false, 'message' => 'Article not found'], 404);
        }

        // Get product name
        $product = DB::table('produk')->where('id_produk', $article->id_produk)->first();

        return response()->json(['success' => true, 'data' => array_merge((array)$article, ['product_name' => $product?->nama_produk])]);
    });

    // POST new article with file upload
    Route::post('/articles/create', function (Request $request) {
        $session = $request->session()->get('login');
        if (! $session || ! isset($session['id_user'])) {
            return response()->json(['success' => false, 'message' => 'Not authenticated'], 401);
        }

        $data = $request->only(['id_produk', 'judul', 'rating', 'paragraf_buka', 'paragraf_jelaskan', 'paragraf_tutup']);
        
        // Validate required fields
        if (empty($data['id_produk']) || empty($data['judul']) || empty($data['rating'])) {
            return response()->json(['success' => false, 'message' => 'id_produk, judul and rating are required'], 400);
        }

        $gambar1 = null;
        $gambar2 = null;

        // Handle file uploads to storage/public
        if ($request->hasFile('gambar_1')) {
            try {
                $file = $request->file('gambar_1');
                $filename = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
                $file->storeAs('public', $filename); // stores in storage/public
                $gambar1 = $filename;
            } catch (\Exception $e) {
                return response()->json(['success' => false, 'message' => 'Upload gambar_1 failed: ' . $e->getMessage()], 400);
            }
        }

        if ($request->hasFile('gambar_2')) {
            try {
                $file = $request->file('gambar_2');
                $filename = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
                $file->storeAs('public', $filename);
                $gambar2 = $filename;
            } catch (\Exception $e) {
                return response()->json(['success' => false, 'message' => 'Upload gambar_2 failed: ' . $e->getMessage()], 400);
            }
        }

        $insertId = DB::table('review')->insertGetId([
            'id_produk' => intval($data['id_produk']),
            'id_user' => $session['id_user'],
            'judul' => $data['judul'],
            'rating' => intval($data['rating']),
            'paragraf_buka' => $data['paragraf_buka'] ?? '',
            'paragraf_jelaskan' => $data['paragraf_jelaskan'] ?? '',
            'paragraf_tutup' => $data['paragraf_tutup'] ?? '',
            'gambar_1' => $gambar1,
            'gambar_2' => $gambar2,
        ]);

        $article = DB::table('review')->where('id_review', $insertId)->first();

        if ($article->gambar_1) {
        $article->gambar_1 = asset('storage/' . $article->gambar_1);
        }

        if ($article->gambar_2) {
            $article->gambar_2 = asset('storage/' . $article->gambar_2);
        }

        return response()->json(['success' => true, 'data' => $article, 'id' => $insertId]);
    });

    //versi 2.0 with storage link untuk test
// Route::post('/articles/create', function (Request $request) {
//     $session = $request->session()->get('login');
//     if (!$session || !isset($session['id_user'])) {
//         return response()->json(['success' => false, 'message' => 'Not authenticated'], 401);
//     }

//     $data = $request->only(['id_produk', 'judul', 'rating', 'paragraf_buka', 'paragraf_jelaskan', 'paragraf_tutup']);
    
//     $gambar1 = null;
//     $gambar2 = null;

//     // Handle Gambar 1 (Input name: gambar1)
//     if ($request->hasFile('gambar1')) {
//         $file1 = $request->file('gambar1');
//         // Buat nama file: timestamp_namaasli.png
//         $filename1 = time() . '_' . $file1->getClientOriginalName();
//         // Simpan ke storage/app/public (otomatis muncul di public/storage)
//         $file1->storeAs('', $filename1, 'public');
//         $gambar1 = $filename1;
//     }

//     // Handle Gambar 2 (Input name: gambar2)
//     if ($request->hasFile('gambar2')) {
//         $file2 = $request->file('gambar2');
//         $filename2 = time() . '_' . $file2->getClientOriginalName();
//         $file2->storeAs('', $filename2, 'public');
//         $gambar2 = $filename2;
//     }

//     // Insert ke Database (Hanya nama filenya saja)
//     $insertId = DB::table('review')->insertGetId([
//         'id_produk'         => intval($data['id_produk']),
//         'id_user'           => $session['id_user'],
//         'judul'             => $data['judul'],
//         'rating'            => intval($data['rating']),
//         'paragraf_buka'     => $data['paragraf_buka'] ?? '',
//         'paragraf_jelaskan' => $data['paragraf_jelaskan'] ?? '',
//         'paragraf_tutup'    => $data['paragraf_tutup'] ?? '',
//         'gambar_1'          => $gambar1, 
//         'gambar_2'          => $gambar2,
//     ]);

//     return response()->json([
//         'success' => true, 
//         'message' => 'File disimpan melalui storage link',
//         'data' => [
//             'gambar_1' => $gambar1,
//             'gambar_2' => $gambar2
//         ]
//     ]);
// });

    // POST update article with file upload (using POST since PUT doesn't handle FormData well)
    Route::post('/articles/{id}/update', function (Request $request, $id) {
        $session = $request->session()->get('login');
        if (! $session || ! isset($session['id_user'])) {
            return response()->json(['success' => false, 'message' => 'Not authenticated'], 401);
        }

        $article = DB::table('review')->where('id_review', intval($id))->first();
        if (! $article) {
            return response()->json(['success' => false, 'message' => 'Article not found'], 404);
        }

        // Check if user is the author
        if ($article->id_user != $session['id_user']) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 403);
        }

        $data = $request->only(['id_produk', 'judul', 'rating', 'paragraf_buka', 'paragraf_jelaskan', 'paragraf_tutup']);
        
        $updateData = [];
        if (isset($data['id_produk'])) $updateData['id_produk'] = intval($data['id_produk']);
        if (isset($data['judul'])) $updateData['judul'] = $data['judul'];
        if (isset($data['rating'])) $updateData['rating'] = intval($data['rating']);
        if (isset($data['paragraf_buka'])) $updateData['paragraf_buka'] = $data['paragraf_buka'];
        if (isset($data['paragraf_jelaskan'])) $updateData['paragraf_jelaskan'] = $data['paragraf_jelaskan'];
        if (isset($data['paragraf_tutup'])) $updateData['paragraf_tutup'] = $data['paragraf_tutup'];

        // Handle file uploads - only update if new file is provided
        if ($request->hasFile('gambar_1')) {
            try {
                $file = $request->file('gambar_1');
                $filename = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
                $file->storeAs('public', $filename);
                $updateData['gambar_1'] = $filename;
                
                // Delete old file if exists
                if ($article->gambar_1 && \Storage::exists('public/' . $article->gambar_1)) {
                    \Storage::delete('public/' . $article->gambar_1);
                }
            } catch (\Exception $e) {
                return response()->json(['success' => false, 'message' => 'Upload gambar_1 failed: ' . $e->getMessage()], 400);
            }
        }

        if ($request->hasFile('gambar_2')) {
            try {
                $file = $request->file('gambar_2');
                $filename = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
                $file->storeAs('public', $filename);
                $updateData['gambar_2'] = $filename;
                
                // Delete old file if exists
                if ($article->gambar_2 && \Storage::exists('public/' . $article->gambar_2)) {
                    \Storage::delete('public/' . $article->gambar_2);
                }
            } catch (\Exception $e) {
                return response()->json(['success' => false, 'message' => 'Upload gambar_2 failed: ' . $e->getMessage()], 400);
            }
        }

        $updateData['updated_at'] = now();

        DB::table('review')->where('id_review', intval($id))->update($updateData);

        $updated = DB::table('review')->where('id_review', intval($id))->first();
        return response()->json(['success' => true, 'data' => $updated]);
    });

    // PUT update article (for backward compatibility, without files)
    Route::put('/articles/{id}', function (Request $request, $id) {
        $session = $request->session()->get('login');
        if (! $session || ! isset($session['id_user'])) {
            return response()->json(['success' => false, 'message' => 'Not authenticated'], 401);
        }

        $article = DB::table('review')->where('id_review', intval($id))->first();
        if (! $article) {
            return response()->json(['success' => false, 'message' => 'Article not found'], 404);
        }

        // Check if user is the author
        if ($article->id_user != $session['id_user']) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 403);
        }

        $data = $request->only(['id_produk', 'judul', 'rating', 'paragraf_buka', 'paragraf_jelaskan', 'paragraf_tutup']);
        
        $updateData = array_filter($data, fn($v) => $v !== null);
        $updateData['updated_at'] = now();

        DB::table('review')->where('id_review', intval($id))->update($updateData);

        $updated = DB::table('review')->where('id_review', intval($id))->first();
        return response()->json(['success' => true, 'data' => $updated]);
    });

    // DELETE article
    Route::delete('/articles/{id}', function (Request $request, $id) {
        $session = $request->session()->get('login');
        if (! $session || ! isset($session['id_user'])) {
            return response()->json(['success' => false, 'message' => 'Not authenticated'], 401);
        }

        $article = DB::table('review')->where('id_review', intval($id))->first();
        if (! $article) {
            return response()->json(['success' => false, 'message' => 'Article not found'], 404);
        }

        // Check if user is the author
        if ($article->id_user != $session['id_user']) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 403);
        }

        DB::table('review')->where('id_review', intval($id))->delete();
        return response()->json(['success' => true, 'message' => 'Article deleted']);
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

