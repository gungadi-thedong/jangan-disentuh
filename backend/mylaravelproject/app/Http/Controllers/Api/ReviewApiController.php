<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Review;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;

class ReviewApiController extends Controller
{
    // Return all reviews
    public function index()
    {
        $reviews = Review::all()->map(function ($review) {
                // Build full image URLs (leave storage asset path as-is)
                $review->gambar_1 = $review->gambar_1 ? asset('storage/' . $review->gambar_1) : null;
                $review->gambar_2 = $review->gambar_2 ? asset('storage/' . $review->gambar_2) : null;

                // Attach product and category (produk -> kategori) for frontend filtering
                $product = DB::table('produk')->where('id_produk', $review->id_produk)->first();
                if ($product) {
                    $kategori = DB::table('kategori')->where('id_kategori', $product->id_kategori)->value('nama_kategori');
                    $review->kategori = $kategori;
                    $review->product = $product;
                } else {
                    $review->kategori = null;
                }

                return $review;
        });

        return response()->json([
            'success' => true,
            'data' => $reviews
        ]);
    }

    // Return a single review
    public function show($id)
    {
        $review = Review::findOrFail($id);

            $review->gambar_1 = $review->gambar_1 ? asset('storage/' . $review->gambar_1) : null;
            $review->gambar_2 = $review->gambar_2 ? asset('storage/' . $review->gambar_2) : null;

            $product = DB::table('produk')->where('id_produk', $review->id_produk)->first();
            if ($product) {
                $kategori = DB::table('kategori')->where('id_kategori', $product->id_kategori)->value('nama_kategori');
                $review->kategori = $kategori;
                $review->product = $product;
            } else {
                $review->kategori = null;
            }

            return response()->json([
                'success' => true,
                'data' => $review
            ]);
    }

    // Optional: featured reviews
    public function featured()
    {
        // Example: featured if rating >= 4
        $featured = Review::where('rating', '>=', 4)->get()->map(function ($review) {
                $review->gambar_1 = $review->gambar_1 ? asset('storage/' . $review->gambar_1) : null;
                $review->gambar_2 = $review->gambar_2 ? asset('storage/' . $review->gambar_2) : null;

                $product = DB::table('produk')->where('id_produk', $review->id_produk)->first();
                if ($product) {
                    $kategori = DB::table('kategori')->where('id_kategori', $product->id_kategori)->value('nama_kategori');
                    $review->kategori = $kategori;
                    $review->product = $product;
                } else {
                    $review->kategori = null;
                }

                return $review;
        });

        return response()->json([
            'success' => true,
            'data' => $featured
        ]);
    }
}
